import { EventBus } from '../core/events';
import { GameState, newGame, knowledge, PendingLoot } from '../core/state';
import { SaveSystem, StorageAdapter } from '../core/save';
import { createRng } from '../core/rng';
import type { PoiDef, LootDrop, Condition, MinigameId } from '../core/types';
import { check } from '../systems/conditions';
import { ENCOUNTERS, SCENES, ZONES, COMBAT_BUFFS, LANTERN } from '../data/world';
import { ENDINGS } from '../data/story';
import { endingOptions, epilogueLines } from '../systems/endings';
import { ENEMIES } from '../data/enemies';
import { CARDS } from '../data/cards';
import { CombatEngine } from '../systems/combat/CombatEngine';
import { applyStoryEffects, travel, visiblePois, addCardToDeck } from '../systems/narrative';
import { updateLivingTreasures } from '../systems/living';
import { CHARACTERS } from '../data/characters';
import { generateLoot } from '../systems/loot';
import { equip } from '../systems/equipment';
import { runForge, addMaterial } from '../systems/forge';
import { applyEvolutions, grantXp } from '../systems/progression';
import { recordEvidence } from '../systems/archive';
import { applyRelationship } from '../systems/relationships';

// The Session is the single gameplay orchestrator. It contains no rendering or DOM code:
// the UI calls these methods and renders whatever state results. This keeps the entire
// gameplay loop testable headlessly (see tests/loop.test.ts).

export type PoiAction =
  | { type: 'scene'; scene: string; then?: PoiAction; opens?: PoiDef['opens'] }
  | { type: 'ending' }
  | { type: 'encounter'; encounter: string; minigame?: { type: MinigameId; pitch: string } }
  | { type: 'minigame'; minigame: MinigameId; poi: string }
  | { type: 'puzzle'; puzzle: string; poi: string }
  | { type: 'travel'; world: 'kasumi' | 'veil'; zone: string }
  | { type: 'none' };

export class Session {
  bus = new EventBus();
  saves: SaveSystem;
  state: GameState;
  combat: CombatEngine | null = null;
  recovered = false;

  constructor(storage: StorageAdapter, fresh = false, seed?: number) {
    this.saves = new SaveSystem(storage);
    const loaded = fresh ? { state: null, recovered: false } : this.saves.load();
    this.state = loaded.state ?? newGame(seed);
    this.recovered = loaded.recovered;
    if (this.state.combat) this.combat = new CombatEngine(this.state, this.bus); // resume interrupted battle
  }

  save() {
    this.saves.save(this.state);
    this.bus.emit({ type: 'saved' });
  }

  newGame(seed?: number) {
    this.state = newGame(seed);
    this.combat = null;
    this.save();
  }

  // ---------------------------------------------------------------- exploration
  pois(): PoiDef[] { return visiblePois(this.state); }
  zone() { return ZONES[this.state.location.zone]; }

  visited(poiId: string): boolean { return !!this.state.flags[`visited_${poiId}`]; }

  /** What happens when the player interacts with a point of interest. */
  poiAction(poiId: string): PoiAction {
    const poi = this.pois().find((p) => p.id === poiId);
    if (!poi) return { type: 'none' };
    const travelAct: PoiAction | undefined = poi.travel ? { type: 'travel', ...poi.travel } : undefined;
    if (poi.puzzle && !this.state.flags[`puzzle_${poi.puzzle}`]) return { type: 'puzzle', puzzle: poi.puzzle, poi: poi.id };
    if (poi.minigame) return { type: 'minigame', minigame: poi.minigame, poi: poi.id };
    if (poi.encounter) {
      const enc = ENCOUNTERS[poi.encounter];
      const mg = enc.minigame && !this.state.minigamesDone[enc.id] ? { type: enc.minigame.type, pitch: enc.minigame.pitch } : undefined;
      return { type: 'encounter', encounter: enc.id, minigame: mg };
    }
    if (poi.ending) return poi.scene ? { type: 'scene', scene: poi.scene, then: { type: 'ending' } } : { type: 'ending' };
    if (poi.lanternRoom) {
      const b = this.nextBanter(poi.lanternRoom);
      if (b) return { type: 'scene', scene: b };
    }
    let scene = poi.scene;
    const after = poi.sceneAfter ? (Array.isArray(poi.sceneAfter) ? poi.sceneAfter : [poi.sceneAfter]) : [];
    for (const a of after) if (this.conditionMet(a.when)) scene = a.scene;
    // Portals only play their scene the first time.
    if (scene && poi.travel && this.visited(poi.id)) scene = undefined;
    if (scene) return { type: 'scene', scene, then: travelAct, opens: poi.opens };
    return travelAct ?? { type: 'none' };
  }

  /** The Lantern: the next companion interaction for a room that has not been seen yet. */
  nextBanter(room: string): string | null {
    const b = LANTERN.find((x) => x.room === room && !this.state.lantern.seen.includes(x.id) && check(this.state, x.requires));
    return b ? b.id : null;
  }

  private conditionMet(c: Condition) {
    return check(this.state, c);
  }

  markVisited(poiId: string) { this.state.flags[`visited_${poiId}`] = true; }

  completeScene(sceneId: string) {
    const sc = SCENES[sceneId];
    if (!sc) throw new Error(`Unknown scene ${sceneId}`);
    if (!this.state.flags[`seen_${sceneId}`] || sc.repeatEffects) applyStoryEffects(this.state, sc.effects, this.bus);
    if (LANTERN.some((b) => b.id === sceneId) && !this.state.lantern.seen.includes(sceneId)) this.state.lantern.seen.push(sceneId);
    this.state.flags[`seen_${sceneId}`] = true;
    for (const ev of updateLivingTreasures(this.state, null)) this.bus.emit({ type: 'living', ...ev });
    this.save();
  }

  /** An optional reply at the end of a scene (see SceneDef.choices). Each scene's reply is chosen once. */
  chooseOption(sceneId: string, index: number) {
    const opt = SCENES[sceneId]?.choices?.[index];
    if (!opt) throw new Error(`Unknown choice ${sceneId}#${index}`);
    const key = `chose_${sceneId}`;
    if (this.state.flags[key] === undefined) {
      applyStoryEffects(this.state, opt.effects, this.bus);
      this.state.flags[key] = index;
    }
    this.save();
  }

  /** Endings on offer at the Last Memory Protocol. */
  endings() { return endingOptions(this.state); }

  /** Choose an ending: returns the ending scene and a relationship-aware epilogue scene. */
  chooseEnding(id: string): { scene: string; epilogue: string } {
    const e = ENDINGS.find((x) => x.id === id);
    if (!e || !check(this.state, e.requires)) throw new Error(`Ending ${id} is not available`);
    const scene = `ending_${id}`;
    const epilogue = `epilogue_${id}`;
    SCENES[scene] = { id: scene, cinematic: true, title: e.title.toUpperCase(), lines: e.lines };
    SCENES[epilogue] = { id: epilogue, cinematic: true, title: 'EPILOGUE', lines: epilogueLines(this.state, e), repeatEffects: true };
    this.state.flags[`ending_${id}`] = true;
    this.state.flags.game_complete = true;
    this.state.flags.last_ending = id;
    this.bus.emit({ type: 'ending', id });
    this.save();
    return { scene, epilogue };
  }

  doTravel(world: 'kasumi' | 'veil', zone: string) {
    travel(this.state, world, zone);
    if (zone === 'the_lantern') this.state.lantern.visits++;
    this.save();
  }

  setPosition(x: number, z: number) {
    this.state.location.x = x;
    this.state.location.z = z;
  }

  // ---------------------------------------------------------------- mini-games
  /** Resolves an optional mini-game. Failure or skip never blocks progress: an encounter's
   *  mini-game stays on offer until it succeeds, and every reward has another source. */
  completeMinigame(context: { encounter?: string; poi?: string }, success: boolean): { buffs: string[]; scene?: string } {
    const buffs: string[] = [];
    if (context.encounter) {
      const enc = ENCOUNTERS[context.encounter];
      if (!success || !enc.minigame) return { buffs };
      this.state.minigamesDone[enc.id] = true;
      this.state.player.identity.technology += 2;
      if (enc.minigame.reward.evidence) recordEvidence(this.state, enc.minigame.reward.evidence, this.bus);
      if (enc.minigame.reward.combatBuff) buffs.push(enc.minigame.reward.combatBuff);
      return { buffs };
    }
    const poi = context.poi ? this.pois().find((p) => p.id === context.poi) : undefined;
    const reward = poi?.minigameReward;
    if (!poi || !success || !reward) return { buffs };
    const already = reward.evidence ? !!this.state.archive.evidence[reward.evidence] : !!this.state.minigamesDone[`poi_${poi.id}`];
    this.state.minigamesDone[`poi_${poi.id}`] = true;
    if (poi.kind === 'discovery' && !this.state.mochi.discoveries.includes(poi.id)) this.state.mochi.discoveries.push(poi.id);
    if (reward.flag) this.state.flags[reward.flag] = true;
    if (reward.evidence && !reward.scene) recordEvidence(this.state, reward.evidence, this.bus);
    this.save();
    return { buffs, scene: already ? reward.repeatScene : reward.scene };
  }

  /** Environmental puzzles: solving one sets its flag and plays its scene. */
  completePuzzle(puzzleId: string): void {
    this.state.flags[`puzzle_${puzzleId}`] = true;
    this.state.player.identity.memory += 1;
    this.save();
  }

  // ---------------------------------------------------------------- companions
  /** Chooses who fights beside you (any recruited companion with a combat identity, or no one). */
  setActiveCompanion(id: string | null): boolean {
    if (this.state.combat) return false;
    if (id !== null && (!this.state.companions.recruited.includes(id) || !CHARACTERS[id]?.combat)) return false;
    this.state.companions.active = id;
    this.save();
    return true;
  }

  addCard(cardId: string) { addCardToDeck(this.state, cardId); }

  // ---------------------------------------------------------------- combat
  startEncounter(encounterId: string, buffs: string[] = []): CombatEngine {
    for (const fb of ENCOUNTERS[encounterId]?.flagBuffs ?? []) if (this.state.flags[fb.flag]) buffs = [...buffs, fb.buff];
    buffs = buffs.filter((b) => COMBAT_BUFFS[b]);
    this.combat = CombatEngine.start(this.state, encounterId, buffs, undefined, this.bus);
    this.save();
    return this.combat;
  }

  /** Called once combat has an outcome. Applies all consequences and prepares loot. */
  concludeCombat(): { outcome: 'victory' | 'defeat' | 'resolved'; pending: PendingLoot | null } {
    const c = this.state.combat;
    if (!c || !c.outcome) throw new Error('Combat has not concluded');
    const enc = ENCOUNTERS[c.encounterId];
    const def = ENEMIES[c.enemyId];
    const outcome = c.outcome;
    // Card usage counts toward evolution regardless of outcome: experience is never wasted.
    for (const p of c.plays) {
      const ci = this.state.deck.find((d) => d.uid === p.uid);
      if (ci) ci.uses[p.reality]++;
    }
    this.state.combat = null;
    this.combat = null;
    // Companions grow from every battle fought together, win or lose.
    if (c.companion) this.state.companionXp[c.companion.id] = (this.state.companionXp[c.companion.id] ?? 0) + 1;
    // Living Treasures grow from how you played.
    for (const ev of updateLivingTreasures(this.state, c)) this.bus.emit({ type: 'living', ...ev });

    if (outcome === 'defeat') {
      this.state.stats.defeats++;
      this.save();
      return { outcome, pending: null };
    }
    this.state.stats.victories++;
    const k = knowledge(this.state, def.id);
    k.defeats++;
    const flags = outcome === 'resolved' ? enc.resolvedFlags : enc.victoryFlags;
    for (const f of flags ?? []) this.state.flags[f] = true;
    if (outcome === 'resolved') {
      k.resolutions++;
      if (def.reawakening) {
        this.state.flags[`reawakened_${def.reawakening.characterId}`] = true;
        applyRelationship(this.state, def.reawakening.characterId, { understanding: 0 });
      }
    }
    const rng = createRng(this.state.seed ^ (this.state.stats.battles * 104729));
    const drops = generateLoot(this.state, def.lootTable, outcome, rng, c.lootLuck);
    const xp = (def.tier === 'boss' ? 60 : 25) + (outcome === 'resolved' ? 20 : 0);
    const evolutions = applyEvolutions(this.state);
    for (const ev of evolutions) this.bus.emit({ type: 'evolution', from: ev.from, to: ev.to });
    const scene = outcome === 'resolved' ? enc.resolvedScene : enc.victoryScene;
    this.state.pendingLoot = { source: def.id, outcome, drops, decided: {}, xp, evolutions, scene };
    grantXp(this.state, xp);
    // Materials and memories need no decision: they are applied immediately.
    drops.forEach((d, i) => {
      if (d.kind === 'material') { addMaterial(this.state, d.material, d.amount); this.state.pendingLoot!.decided[i] = 'forge'; }
      if (d.kind === 'memory') { recordEvidence(this.state, d.evidence, this.bus); this.state.pendingLoot!.decided[i] = 'adventure'; }
    });
    this.save();
    return { outcome, pending: this.state.pendingLoot };
  }

  /** One-touch loot decision: Adventure (equip/assign) or Auto-Forge (archive). */
  decideLoot(index: number, choice: 'adventure' | 'forge', preserve = false) {
    const p = this.state.pendingLoot;
    if (!p || p.decided[index] !== undefined) return;
    const d: LootDrop = p.drops[index];
    if (d.kind === 'item') {
      d.item.preserved = preserve || d.item.preserved;
      this.state.inventory.items.push(d.item);
      if (choice === 'adventure') equip(this.state, d.item.uid);
      else d.item.archived = true;
    } else if (d.kind === 'card') {
      if (choice === 'adventure') {
        addCardToDeck(this.state, d.cardId);
      } else {
        addMaterial(this.state, 'memory_dust', CARDS[d.cardId].rarity === 'common' ? 0 : 1);
        addMaterial(this.state, 'neon_scrap', 1);
      }
    }
    p.decided[index] = preserve ? (choice === 'adventure' ? 'preserve-adventure' : 'preserve-forge') : choice;
  }

  lootComplete(): boolean {
    const p = this.state.pendingLoot;
    return !!p && p.drops.every((_, i) => p.decided[i] !== undefined);
  }

  /** Closes the loot reveal: runs the Auto-Forge and returns the story scene to play. */
  finishLoot(): { forgeLog: string[]; scene?: string } {
    const p = this.state.pendingLoot;
    if (!p) return { forgeLog: [] };
    p.drops.forEach((_, i) => { if (p.decided[i] === undefined) this.decideLoot(i, 'forge'); });
    const forgeLog = runForge(this.state);
    this.state.pendingLoot = null;
    this.save();
    return { forgeLog, scene: p.scene };
  }
}
