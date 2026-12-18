import { EventBus } from '../core/events';
import { GameState, newGame, knowledge, PendingLoot } from '../core/state';
import { SaveSystem, StorageAdapter } from '../core/save';
import { createRng } from '../core/rng';
import type { PoiDef, LootDrop, Condition } from '../core/types';
import { check } from '../systems/conditions';
import { ENCOUNTERS, SCENES, ZONES, COMBAT_BUFFS } from '../data/world';
import { ENEMIES } from '../data/enemies';
import { CARDS } from '../data/cards';
import { CombatEngine } from '../systems/combat/CombatEngine';
import { applyStoryEffects, travel, visiblePois } from '../systems/narrative';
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
  | { type: 'scene'; scene: string; then?: PoiAction }
  | { type: 'encounter'; encounter: string; minigame?: { type: 'neuralBreach' | 'mochiDiscovery'; pitch: string } }
  | { type: 'minigame'; minigame: 'neuralBreach' | 'mochiDiscovery'; poi: string }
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
    if (poi.minigame) return { type: 'minigame', minigame: poi.minigame, poi: poi.id };
    if (poi.encounter) {
      const enc = ENCOUNTERS[poi.encounter];
      const mg = enc.minigame && !this.state.minigamesDone[enc.id] ? { type: enc.minigame.type, pitch: enc.minigame.pitch } : undefined;
      return { type: 'encounter', encounter: enc.id, minigame: mg };
    }
    let scene = poi.scene;
    if (poi.sceneAfter && this.conditionMet(poi.sceneAfter.when)) scene = poi.sceneAfter.scene;
    // Portals only play their scene the first time.
    if (scene && poi.travel && this.visited(poi.id)) scene = undefined;
    if (scene) return { type: 'scene', scene, then: travelAct };
    return travelAct ?? { type: 'none' };
  }

  private conditionMet(c: Condition) {
    return check(this.state, c);
  }

  markVisited(poiId: string) { this.state.flags[`visited_${poiId}`] = true; }

  completeScene(sceneId: string) {
    const sc = SCENES[sceneId];
    if (!sc) throw new Error(`Unknown scene ${sceneId}`);
    applyStoryEffects(this.state, sc.effects, this.bus);
    this.state.flags[`seen_${sceneId}`] = true;
    this.save();
  }

  doTravel(world: 'kasumi' | 'veil', zone: string) {
    travel(this.state, world, zone);
    this.save();
  }

  setPosition(x: number, z: number) {
    this.state.location.x = x;
    this.state.location.z = z;
  }

  // ---------------------------------------------------------------- mini-games
  /** Resolves an optional mini-game. Failure or skip never blocks progress. */
  completeMinigame(context: { encounter?: string; poi?: string }, success: boolean): { buffs: string[]; scene?: string } {
    const buffs: string[] = [];
    if (context.encounter) {
      const enc = ENCOUNTERS[context.encounter];
      this.state.minigamesDone[enc.id] = true;
      if (success && enc.minigame) {
        this.state.player.identity.technology += 2;
        if (enc.minigame.reward.evidence) recordEvidence(this.state, enc.minigame.reward.evidence, this.bus);
        if (enc.minigame.reward.combatBuff) buffs.push(enc.minigame.reward.combatBuff);
      }
      return { buffs };
    }
    if (context.poi === 'ash_courtyard') {
      if (!success) return { buffs, scene: undefined };
      const already = !!this.state.archive.evidence.king_true_name;
      if (!this.state.mochi.discoveries.includes('ash_courtyard')) this.state.mochi.discoveries.push('ash_courtyard');
      this.state.flags.buff_mochi_ring = true;
      return { buffs, scene: already ? 'courtyard_empty' : 'courtyard_found' };
    }
    return { buffs };
  }

  // ---------------------------------------------------------------- combat
  startEncounter(encounterId: string, buffs: string[] = []): CombatEngine {
    if (encounterId === 'hollow_king' && this.state.flags.buff_mochi_ring) buffs = [...buffs, 'mochi_found_ring'];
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
        const n = this.state.deck.length + 1;
        this.state.deck.push({ uid: `c${n}_${Date.now().toString(36)}`, cardId: d.cardId, uses: { kasumi: 0, veil: 0 }, history: [] });
        if (!this.state.codex.cardsSeen.includes(d.cardId)) this.state.codex.cardsSeen.push(d.cardId);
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
