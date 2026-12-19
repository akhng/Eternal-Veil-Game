import type { ElementId, Effect, EnemyDef, IntentDef, Reality, StatusId } from '../../core/types';
import type { GameState } from '../../core/state';
import { knowledge } from '../../core/state';
import type { EventBus } from '../../core/events';
import { RngState, createRng, shuffle } from '../../core/rng';
import { CARDS } from '../../data/cards';
import { ENEMIES } from '../../data/enemies';
import { ENCOUNTERS, COMBAT_BUFFS } from '../../data/world';
import { ELEMENTS } from '../../data/elements';
import { MOCHI_ABILITIES, MOCHI_GAUGE_MAX, MochiAbilityId } from '../../data/mochi';
import { findCombos } from './synergy';
import { evaluateHit, behaviourReaction, confirmBehaviour } from './weakness';
import { recordEvidence, setLayer } from '../archive';
import { computeStats } from '../progression';
import { CHARACTERS } from '../../data/characters';
import { relationship, STAGES } from '../relationships';

// ======================================================================================
// RESONANCE ENGINE — turn-based card combat across two overlapping realities.
// Pure game logic: no rendering, no DOM. The whole CombatState is serialisable so a
// battle can be saved mid-fight and resumed after an interrupted session.
// ======================================================================================

export const HAND_SIZE = 5;
export const SWITCH_COST = 1;

export interface CombatEnemy {
  id: string;
  hp: number;
  maxHp: number;
  block: number;
  phase: string;
  patternIdx: number;
  intent: string;
  intentCancelled: boolean;
  queued: string | null;
  statuses: Partial<Record<StatusId, number>>;
  resistRemoved: ElementId[];
  regenStopped: boolean;
  damageMult: number;
  fractured: boolean;
  distracted: boolean;
  adapted?: ElementId[];               // adaptive AI: elements it has learned to resist
  delayQueued?: boolean;               // the queued intent was pushed back by Delay
  cannotDelay?: boolean;               // the current intent was already delayed once
}

export interface CombatCompanion { id: string; cooldown: number; uses: number; level: number; combos: number }

export interface CombatLog { text: string; tone: 'info' | 'good' | 'bad' | 'mochi' | 'discovery' | 'combo' }

export interface CombatState {
  encounterId: string;
  enemyId: string;
  turn: number;
  reality: Reality;
  player: { hp: number; maxHp: number; block: number; resonance: number; maxResonance: number; carryBlock?: number; statuses?: Partial<Record<StatusId, number>> };
  power: Partial<Record<ElementId, number>>;
  enemy: CombatEnemy;
  hand: string[];
  draw: string[];
  discard: string[];
  cardIds: Record<string, string>;     // card instance uid -> card id (snapshot)
  chain: ElementId | null;
  mochi: { gauge: number; used: string[]; guardianUsed: boolean };
  revealed: number;
  log: CombatLog[];
  rng: RngState;
  outcome: null | 'victory' | 'defeat' | 'resolved';
  plays: { uid: string; reality: Reality }[];
  combosThisBattle: string[];
  observed: string[];
  lootLuck: number;
  buffs: string[];
  switches: number;
  elementPlays?: Partial<Record<ElementId, number>>;
  companion?: CombatCompanion | null;
}

/** Companion level from battles fought together (personal progression). */
export function companionLevel(game: GameState, id: string): number {
  return Math.min(5, 1 + Math.floor((game.companionXp?.[id] ?? 0) / 3));
}

/** Scales an ability's numbers by companion level (+10% per level above 1). */
function scaleEffects(effects: Effect[], level: number): Effect[] {
  const m = 1 + (level - 1) * 0.1;
  return effects.map((e) => ('amount' in e && (e.kind === 'damage' || e.kind === 'block' || e.kind === 'heal') ? { ...e, amount: Math.round(e.amount * m) } : e));
}

export interface OriginActions {
  fracture: null | { name: string; cost: number; ready: boolean; reason: string };
  resolve: null | { name: string; ready: boolean; reason: string };
}

export class CombatEngine {
  constructor(public game: GameState, public bus?: EventBus) {}

  get s(): CombatState {
    if (!this.game.combat) throw new Error('No active combat');
    return this.game.combat;
  }
  get def(): EnemyDef { return ENEMIES[this.s.enemyId]; }

  // ------------------------------------------------------------------ setup
  static start(game: GameState, encounterId: string, buffs: string[] = [], seed?: number, bus?: EventBus): CombatEngine {
    const enc = ENCOUNTERS[encounterId];
    if (!enc) throw new Error(`Unknown encounter ${encounterId}`);
    const def = ENEMIES[enc.enemy];
    const stats = computeStats(game);
    const rng = createRng(seed ?? (game.seed ^ (game.stats.battles * 7919)));
    const cardIds: Record<string, string> = {};
    for (const c of game.deck) cardIds[c.uid] = c.cardId;
    const firstPhase = def.phases[0];
    const state: CombatState = {
      encounterId, enemyId: def.id, turn: 1, reality: enc.startReality,
      player: { hp: stats.maxHp, maxHp: stats.maxHp, block: stats.startBlock, resonance: stats.resonance, maxResonance: stats.resonance },
      power: stats.power,
      enemy: {
        id: def.id, hp: def.maxHp, maxHp: def.maxHp, block: 0, phase: firstPhase.id, patternIdx: 1,
        intent: firstPhase.pattern[0], intentCancelled: false, queued: null, statuses: {}, resistRemoved: [],
        regenStopped: false, damageMult: 1, fractured: false, distracted: false,
      },
      hand: [], draw: shuffle(rng, game.deck.map((c) => c.uid)), discard: [], cardIds, chain: null,
      mochi: { gauge: stats.mochiGaugeStart, used: [], guardianUsed: false },
      revealed: 0, log: [], rng, outcome: null, plays: [], combosThisBattle: [], observed: [], lootLuck: 0, buffs, switches: 0,
      elementPlays: {}, companion: null,
    };
    const active = game.companions.active;
    if (active && CHARACTERS[active]?.combat && game.companions.recruited.includes(active)) {
      state.companion = { id: active, cooldown: 0, uses: 0, level: companionLevel(game, active), combos: 0 };
    }
    state.player.statuses = {};
    state.enemy.adapted = [];
    game.combat = state;
    game.stats.battles++;
    knowledge(game, def.id).encounters++;
    const eng = new CombatEngine(game, bus);
    for (const b of buffs) {
      const buff = COMBAT_BUFFS[b];
      if (!buff) continue;
      if (buff.enemyStatus) eng.addStatus(buff.enemyStatus.status, buff.enemyStatus.stacks);
      if (buff.playerBlock) state.player.block += buff.playerBlock;
      eng.log(`${buff.name}: ${buff.text}`, 'good');
    }
    eng.drawCards(HAND_SIZE);
    eng.checkObservations();
    eng.log(`${def.name} — ${def.title}. Reality: ${eng.realityName()}.`, 'info');
    return eng;
  }

  // ------------------------------------------------------------------ helpers
  realityName(r: Reality = this.s.reality) { return r === 'kasumi' ? 'Awake' : 'the Dream'; }
  intentDef(id: string = this.s.enemy.intent): IntentDef { return this.def.intents[id]; }
  traits() { return this.def.realities[this.s.reality]; }

  log(text: string, tone: CombatLog['tone'] = 'info') {
    this.s.log.push({ text, tone });
    if (this.s.log.length > 60) this.s.log.shift();
    this.bus?.emit({ type: 'log', text, tone });
  }

  private addStatus(st: StatusId, n: number) {
    const e = this.s.enemy;
    e.statuses[st] = (e.statuses[st] ?? 0) + n;
    this.checkObservations();
  }

  drawCards(n: number) {
    const s = this.s;
    for (let i = 0; i < n; i++) {
      if (s.draw.length === 0) {
        if (s.discard.length === 0) return;
        s.draw = shuffle(s.rng, s.discard);
        s.discard = [];
      }
      s.hand.push(s.draw.pop()!);
    }
  }

  cardOf(uid: string) { return CARDS[this.s.cardIds[uid]]; }

  canPlay(uid: string): boolean {
    const s = this.s;
    return !s.outcome && s.hand.includes(uid) && this.cardOf(uid).cost <= s.player.resonance;
  }

  /**
   * What the player already knows about how this card will land: used by the hand to show
   * "Great match", "Weak" or "Heals it". Pure: reads knowledge, never advances it.
   */
  hitHint(uid: string): 'strong' | 'weak' | 'absorb' | null {
    const s = this.s;
    const card = this.cardOf(uid);
    const el = card.element;
    if (!card.faces[s.reality].effects.some((e) => e.kind === 'damage')) return null;
    const k = knowledge(this.game, this.def.id);
    const traits = this.traits();
    const r = s.enemy.resistRemoved.includes(el) ? undefined : traits.resist[el];
    if (r !== undefined && r < 0 && k.surface !== 'unknown') return 'absorb';
    let mult = 1;
    for (const w of this.def.weaknesses) {
      if (w.element !== el || (w.reality && w.reality !== s.reality)) continue;
      if (w.layer === 'surface' && k.surface === 'confirmed') mult *= w.mult;
      if (w.layer === 'primary' && k.primary === 'confirmed') mult *= w.mult;
    }
    if (r !== undefined && k.surface === 'confirmed') mult *= r;
    if (s.enemy.adapted?.includes(el) && this.def.adaptive) mult *= this.def.adaptive.mult;
    return mult >= 1.2 ? 'strong' : mult <= 0.85 ? 'weak' : null;
  }

  // ------------------------------------------------------------------ play a card
  playCard(uid: string): boolean {
    if (!this.canPlay(uid)) return false;
    const s = this.s;
    const card = this.cardOf(uid);
    s.player.resonance -= card.cost;
    s.hand.splice(s.hand.indexOf(uid), 1);
    s.discard.push(uid);
    s.plays.push({ uid, reality: s.reality });
    this.game.player.identity[ELEMENTS[card.element].identity] += 1;
    if (s.reality === 'veil') this.game.player.identity.arcana += 1;
    s.mochi.gauge = Math.min(MOCHI_GAUGE_MAX, s.mochi.gauge + 1);
    s.elementPlays ??= {};
    s.elementPlays[card.element] = (s.elementPlays[card.element] ?? 0) + 1;
    const face = card.faces[s.reality];
    this.log(`${card.name}: ${face.text}`, 'info');
    this.bus?.emit({ type: 'cardPlayed', cardId: card.id, element: card.element, reality: s.reality });

    // Behaviour layer is checked against the intent *before* effects resolve.
    const wasCancelled = s.enemy.intentCancelled;
    const reacts = behaviourReaction(this.def, card.element, s.reality, wasCancelled ? undefined : this.intentDef());

    this.applyEffects(face.effects, card.element);

    if (reacts && !s.outcome && !wasCancelled) {
      s.enemy.intentCancelled = true;
      s.enemy.statuses.staggered = 1;
      this.log(`Perfect timing! ${this.def.name} is Dizzy and loses ${this.intentDef().name}.`, 'good');
      const note = confirmBehaviour(this.game, this.def, this.bus);
      if (note) this.log(note, 'discovery');
    }

    // Synergy: a different element following the previous one in this turn.
    const combos = findCombos(s.chain, card.element, s.reality);
    for (const combo of combos) {
      if (s.outcome) break;
      const first = !this.game.codex.combos.includes(combo.id);
      if (first) this.game.codex.combos.push(combo.id);
      this.game.stats.combos++;
      s.combosThisBattle.push(combo.id);
      this.log(`COMBO: ${combo.name}! ${combo.text}${first ? ' (New! Added to your Combo Book)' : ''}`, 'combo');
      this.bus?.emit({ type: 'combo', comboId: combo.id, name: combo.name, firstTime: first });
      this.applyEffects(combo.effects, undefined);
    }
    s.chain = combos.length ? null : card.element; // a combo consumes the chain
    this.checkAdaptation(card.element);
    this.checkObservations();
    return true;
  }

  /** Adaptive AI: an enemy that sees you lean on one element learns to blunt it. */
  private checkAdaptation(el: ElementId) {
    const s = this.s;
    const a = this.def.adaptive;
    if (!a || s.outcome) return;
    s.enemy.adapted ??= [];
    if (s.enemy.adapted.includes(el) || (s.elementPlays?.[el] ?? 0) < a.threshold) return;
    s.enemy.adapted.push(el);
    this.log(`${this.def.name} got used to ${ELEMENTS[el].name}: ${a.text} Try something different!`, 'bad');
    if (a.counterIntent && !s.enemy.queued && this.def.intents[a.counterIntent]) s.enemy.queued = a.counterIntent;
    this.bus?.emit({ type: 'adapted', enemyId: this.def.id, element: el });
  }

  applyEffects(effects: Effect[], element: ElementId | undefined) {
    const s = this.s;
    for (const fx of effects) {
      if (s.outcome) return;
      switch (fx.kind) {
        case 'damage': {
          const el = fx.element ?? element;
          let base = fx.amount + (fx.element ? (s.power[fx.element] ?? 0) : 0);
          if (fx.vsTag && this.traits().tags.includes(fx.vsTag.tag)) base *= fx.vsTag.mult;
          const dealt = this.damageEnemy(base, fx.element ? el : undefined);
          if (fx.drain && dealt > 0) {
            const heal = Math.round(dealt * fx.drain);
            s.player.hp = Math.min(s.player.maxHp, s.player.hp + heal);
            this.log(`Drained ${heal} HP.`, 'good');
          }
          break;
        }
        case 'block': s.player.block += fx.amount; break;
        case 'heal': s.player.hp = Math.min(s.player.maxHp, s.player.hp + fx.amount); break;
        case 'status':
          if (fx.target === 'enemy') this.addStatus(fx.status, fx.stacks);
          else { s.player.statuses ??= {}; s.player.statuses[fx.status] = (s.player.statuses[fx.status] ?? 0) + fx.stacks; }
          break;
        case 'selfDamage': {
          const loss = Math.min(fx.amount, s.player.hp - 1); // a sacrifice never kills you
          if (loss > 0) { s.player.hp -= loss; this.log(`You pay ${loss} HP.`, 'bad'); this.bus?.emit({ type: 'damage', target: 'player', amount: loss }); }
          break;
        }
        case 'reveal':
          s.revealed = Math.max(s.revealed, fx.turns);
          this.log(`You can see its next ${fx.turns} moves.`, 'good');
          break;
        case 'delay': {
          const intent = this.intentDef();
          if (s.enemy.cannotDelay) { this.log(`${intent.name} won't wait a second time.`, 'info'); break; }
          if (!s.enemy.intentCancelled) {
            s.enemy.intentCancelled = true;
            s.enemy.delayQueued = true;
            // The postponed intent replaces the next one; a charge already queued is pushed back too.
            s.enemy.queued = s.enemy.intent;
            this.log(`Not yet! ${intent.name} is pushed to next turn.`, 'good');
          }
          break;
        }
        case 'stripBlock':
          if (s.enemy.block > 0) { this.log(`Broke through ${s.enemy.block} block.`, 'good'); s.enemy.block = 0; }
          break;
        case 'interrupt': {
          const intent = this.intentDef();
          if (!s.enemy.intentCancelled && intent.tags.some((t) => fx.tags.includes(t))) {
            s.enemy.intentCancelled = true;
            this.log(`Stopped! ${intent.name} is cancelled.`, 'good');
          }
          break;
        }
        case 'resonance': s.player.resonance += fx.amount; break;
        case 'draw': this.drawCards(fx.amount); break;
        case 'preserve':
          if (this.def.phases.some((p) => p.regenPerTurn)) {
            s.enemy.statuses.preserved = Math.max(s.enemy.statuses.preserved ?? 0, 2);
            this.log('Paused: it can\'t heal for 2 turns.', 'good');
          }
          break;
      }
    }
  }

  /** Full damage pipeline: weakness matrix -> resistances -> statuses -> block. */
  damageEnemy(amount: number, element: ElementId | undefined): number {
    const s = this.s;
    const e = s.enemy;
    let mult = 1;
    const ev = evaluateHit(this.game, this.def, element, s.reality, this.bus);
    mult *= ev.mult;
    for (const n of ev.notes) this.log(n, 'discovery');
    const traits = this.traits();
    if (element && !e.resistRemoved.includes(element) && traits.resist[element] !== undefined) {
      const r = traits.resist[element]!;
      if (r < 0) {
        const heal = Math.round(amount * mult * -r);
        e.hp = Math.min(e.maxHp, e.hp + heal);
        this.log(`${this.def.name} soaks up the ${ELEMENTS[element].name} and heals ${heal}!`, 'bad');
        return 0;
      }
      mult *= r;
    }
    mult *= traits.damageTakenMult ?? 1;
    if (element && e.adapted?.includes(element) && this.def.adaptive) mult *= this.def.adaptive.mult;
    const wasExposed = (e.statuses.exposed ?? 0) > 0;
    if (wasExposed) mult *= 1.25;
    if ((e.statuses.staggered ?? 0) > 0) mult *= 1.25;
    let dmg = Math.max(0, Math.round(amount * mult));
    const absorbed = Math.min(e.block, dmg);
    e.block -= absorbed;
    dmg -= absorbed;
    if (wasExposed && dmg > 0) e.statuses.exposed!--; // Exposed is only spent by a hit that lands
    if (ev.exposes) e.statuses.exposed = Math.max(e.statuses.exposed ?? 0, 1);
    e.hp = Math.max(0, e.hp - dmg);
    this.bus?.emit({ type: 'damage', target: 'enemy', amount: dmg, element, mult });
    this.log(`Hit for ${dmg}${absorbed ? ` (${absorbed} blocked)` : ''}${mult >= 1.3 ? ' — great match!' : mult < 0.95 ? ' — not very effective' : ''}.`, dmg > 0 ? 'good' : 'info');
    if (e.hp <= 0) this.finish('victory');
    return dmg;
  }

  // ------------------------------------------------------------------ Reality Weaving
  canSwitch(free = false): boolean {
    const s = this.s;
    return !s.outcome && (free || s.player.resonance >= SWITCH_COST);
  }

  switchReality(free = false): boolean {
    if (!this.canSwitch(free)) return false;
    const s = this.s;
    if (!free) s.player.resonance -= SWITCH_COST;
    s.reality = s.reality === 'kasumi' ? 'veil' : 'kasumi';
    s.switches++;
    this.game.stats.realitySwitches++;
    this.log(s.reality === 'veil' ? `You daydream: now you see what it really is. ${this.traits().description}` : `You wake up. ${this.traits().description}`, 'info');
    this.bus?.emit({ type: 'realitySwitched', reality: s.reality });
    this.checkObservations();
    return true;
  }

  // ------------------------------------------------------------------ Mochi
  mochiAvailable(id: MochiAbilityId): { ok: boolean; reason: string } {
    const s = this.s;
    const a = MOCHI_ABILITIES[id];
    if (s.outcome) return { ok: false, reason: 'Battle over' };
    if (a.passive) return { ok: false, reason: 'Passive' };
    if (id === 'ultimate_cuteness') {
      if (!this.game.flags.mochi_ultimate && this.game.player.level < a.unlockLevel) return { ok: false, reason: 'Locked: Mochi is still remembering who he is' };
    } else if (this.game.player.level < a.unlockLevel) return { ok: false, reason: `Unlocks at level ${a.unlockLevel}` };
    if (a.oncePerBattle && s.mochi.used.includes(id)) return { ok: false, reason: 'Used this battle' };
    if (s.mochi.gauge < a.cost) return { ok: false, reason: `Needs ${a.cost} Mochi gauge` };
    return { ok: true, reason: '' };
  }

  useMochi(id: MochiAbilityId): boolean {
    if (!this.mochiAvailable(id).ok) return false;
    const s = this.s;
    const a = MOCHI_ABILITIES[id];
    s.mochi.gauge -= a.cost;
    s.mochi.used.push(id);
    this.game.mochi.assists++;
    this.game.player.identity.bond += 1;
    this.log(`Mochi — ${a.name}: "${a.line}"`, 'mochi');
    this.bus?.emit({ type: 'mochi', ability: id, text: a.line });
    switch (id) {
      case 'lucky_sniff': {
        s.revealed = 2;
        s.lootLuck += 1;
        const clue = this.def.mochiClue;
        if (clue && !this.game.archive.evidence[clue.evidence]) {
          this.log(clue.text, 'mochi');
          recordEvidence(this.game, clue.evidence, this.bus);
        } else {
          this.log('Mochi sniffs out the next two moves.', 'mochi');
        }
        break;
      }
      case 'puppy_eyes': s.player.hp = Math.min(s.player.maxHp, s.player.hp + 8); break;
      case 'cheeky_distraction': {
        const intent = this.intentDef();
        if (intent.tags.includes('charging')) { s.enemy.intentCancelled = true; this.log(`${this.def.name} loses its charge chasing Mochi!`, 'good'); }
        else s.enemy.distracted = true;
        break;
      }
      case 'magical_bark': {
        const e = s.enemy;
        const saved = e.block;
        e.block = 0;
        this.damageEnemy(9, undefined);
        e.block = s.outcome ? 0 : saved;
        if (!s.outcome) e.statuses.staggered = 1;
        break;
      }
      case 'reality_paws': this.switchReality(true); this.drawCards(1); break;
      case 'ultimate_cuteness': {
        // The guardian imprint flares: nothing in either world can bring itself to strike.
        if (!s.enemy.intentCancelled) { s.enemy.intentCancelled = true; this.log(`${this.def.name} cannot bring itself to attack.`, 'good'); }
        s.enemy.statuses.staggered = 1;
        s.player.hp = Math.min(s.player.maxHp, s.player.hp + 10);
        s.player.resonance += 1;
        break;
      }
      default: break;
    }
    return true;
  }

  // ------------------------------------------------------------------ Companion
  companionDef() { const c = this.s.companion; return c ? CHARACTERS[c.id] : null; }

  companionAvailable(): { ok: boolean; reason: string } {
    const s = this.s;
    const c = s.companion;
    if (!c) return { ok: false, reason: 'No companion with you' };
    if (s.outcome) return { ok: false, reason: 'Battle over' };
    if (c.cooldown > 0) return { ok: false, reason: `Ready in ${c.cooldown} turn${c.cooldown > 1 ? 's' : ''}` };
    return { ok: true, reason: '' };
  }

  /** True if the companion's relationship-based upgrade is unlocked. */
  companionBond(): boolean {
    const def = this.companionDef();
    if (!def?.combat) return false;
    return STAGES.indexOf(relationship(this.game, def.id).stage) >= STAGES.indexOf(def.combat.bond.stage);
  }

  useCompanion(): boolean {
    if (!this.companionAvailable().ok) return false;
    const s = this.s;
    const c = s.companion!;
    const def = this.companionDef()!;
    const cb = def.combat!;
    c.cooldown = cb.ability.cooldown;
    c.uses++;
    this.log(`${def.name} — ${cb.ability.name}: "${cb.ability.line}"`, 'combo');
    this.bus?.emit({ type: 'companion', id: def.id, ability: cb.ability.name, combo: false });
    this.applyEffects(scaleEffects(cb.ability.effects, c.level), undefined);
    if (!s.outcome && this.companionBond()) this.applyEffects(cb.bond.effects, undefined);
    // Signature combination: answer your own card of the companion's element.
    if (!s.outcome && s.chain === cb.combo.element) {
      c.combos++;
      this.game.stats.combos++;
      this.log(`TEAM COMBO: ${cb.combo.name}! ${cb.combo.text}`, 'combo');
      this.bus?.emit({ type: 'companion', id: def.id, ability: cb.combo.name, combo: true });
      this.applyEffects(scaleEffects(cb.combo.effects, c.level), undefined);
      s.chain = null;
    }
    return true;
  }

  // ------------------------------------------------------------------ Origin Fracture
  originActions(): OriginActions {
    const s = this.s;
    const o = this.def.origin;
    const res: OriginActions = { fracture: null, resolve: null };
    if (!o || s.outcome) return res;
    const hasAll = o.requiresEvidence.every((e) => this.game.archive.evidence[e]);
    if (!s.enemy.fractured) {
      if (!hasAll) return res; // the action does not exist until the truth is known
      const frac = s.enemy.hp / s.enemy.maxHp;
      const hasCard = s.hand.some((u) => this.cardOf(u).element === o.element);
      let reason = '';
      if (s.reality !== o.reality) reason = o.reality === 'veil' ? 'Only in the Dream' : 'Only while awake';
      else if (frac > o.hpBelow) reason = `Weaken it below ${Math.round(o.hpBelow * 100)}% first`;
      else if (!hasCard) reason = `Needs a ${ELEMENTS[o.element].name} card in hand`;
      else if (s.player.resonance < o.actionCost) reason = `Needs ${o.actionCost} energy`;
      res.fracture = { name: o.actionName, cost: o.actionCost, ready: reason === '', reason };
    } else if (o.enablesResolution) {
      const r = o.enablesResolution;
      const frac = s.enemy.hp / s.enemy.maxHp;
      const reason = frac > r.hpBelow ? `Weaken it below ${Math.round(r.hpBelow * 100)}% first` : '';
      res.resolve = { name: r.actionName, ready: reason === '', reason };
    }
    return res;
  }

  fracture(): boolean {
    const a = this.originActions().fracture;
    if (!a?.ready) return false;
    const s = this.s;
    const o = this.def.origin!;
    const uid = s.hand.find((u) => this.cardOf(u).element === o.element)!;
    s.hand.splice(s.hand.indexOf(uid), 1);
    s.discard.push(uid);
    s.player.resonance -= o.actionCost;
    const e = s.enemy;
    e.fractured = true;
    e.resistRemoved.push(...(o.removesResist ?? []));
    if (o.stopsRegen) e.regenStopped = true;
    if (o.enemyDamageMult) e.damageMult *= o.enemyDamageMult;
    this.game.player.identity.will += 2;
    setLayer(this.game, this.def.id, 'origin', 'confirmed', this.bus);
    this.log(`BREAKTHROUGH: ${o.actionName}. ${o.resultText}`, 'discovery');
    this.bus?.emit({ type: 'phase', enemyId: this.def.id, phase: 'fractured', text: o.resultText });
    return true;
  }

  resolve(): boolean {
    const a = this.originActions().resolve;
    if (!a?.ready) return false;
    this.log(this.def.origin!.enablesResolution!.text, 'discovery');
    this.finish('resolved');
    return true;
  }

  // ------------------------------------------------------------------ enemy turn
  endTurn(): void {
    const s = this.s;
    if (s.outcome) return;
    const e = s.enemy;
    const def = this.def;
    s.discard.push(...s.hand);
    s.hand = [];
    s.chain = null;

    // Start of enemy turn: its old block fades, burn ticks.
    e.block = 0;
    if ((e.statuses.burn ?? 0) > 0) {
      const burn = e.statuses.burn!;
      const r = this.traits().resist.ember;
      if (r !== undefined && r < 0 && !e.resistRemoved.includes('ember')) {
        e.hp = Math.min(e.maxHp, e.hp + burn);
        this.log(`The heat feeds ${def.name}: +${burn} HP.`, 'bad');
      } else {
        e.hp = Math.max(0, e.hp - burn);
        this.log(`Heated: ${burn} damage.`, 'good');
      }
      e.statuses.burn = burn - 1;
      if (e.hp <= 0) return this.finish('victory');
    }
    const phase = def.phases.find((p) => p.id === e.phase)!;
    if (phase.regenPerTurn) {
      if ((e.statuses.disrupted ?? 0) > 0) { this.log(`Distracted: ${def.name} forgets to heal.`, 'good'); e.statuses.disrupted!--; }
      else if (e.regenStopped || (e.statuses.preserved ?? 0) > 0) this.log('Paused: no healing this turn.', 'good');
      else { e.hp = Math.min(e.maxHp, e.hp + phase.regenPerTurn); this.log(`${def.name} heals ${phase.regenPerTurn}.`, 'bad'); }
    }
    if ((e.statuses.preserved ?? 0) > 0) e.statuses.preserved!--;

    // Execute intent.
    const intent = this.intentDef();
    if (e.intentCancelled) {
      this.log(`${def.name} can't do ${intent.name}!`, 'good');
    } else {
      if (intent.damage) {
        let dmg = intent.damage * (this.traits().damageDealtMult ?? 1) * e.damageMult;
        if ((e.statuses.chill ?? 0) > 0) { dmg *= 0.75; e.statuses.chill!--; }
        if (e.distracted) dmg *= 0.5;
        this.damagePlayer(Math.round(dmg), intent.name);
        if (s.outcome) return;
      }
      if ((intent.block || intent.heal) && (e.statuses.disrupted ?? 0) > 0) {
        e.statuses.disrupted!--;
        this.log(`Distracted: ${intent.name} fails.`, 'good');
      } else {
        if (intent.block) e.block += intent.block;
        if (intent.heal) e.hp = Math.min(e.maxHp, e.hp + intent.heal);
      }
      if (intent.followUp) e.queued = intent.followUp;
      if (!intent.damage) this.log(`${def.name}: ${intent.name}.`, 'info');
    }
    e.distracted = false;
    e.intentCancelled = false;
    delete e.statuses.staggered;

    // Phase transitions (hp thresholds), then choose the next intent.
    const frac = e.hp / e.maxHp;
    const target = [...def.phases].reverse().find((p) => frac <= p.hpBelow)!;
    const curIdx = def.phases.findIndex((p) => p.id === e.phase);
    if (def.phases.indexOf(target) > curIdx) { // phases only ever advance
      e.phase = target.id;
      e.patternIdx = 0;
      this.log(`${target.name}! ${target.enterText ?? ''}`, 'bad');
      this.bus?.emit({ type: 'phase', enemyId: def.id, phase: target.id, text: target.enterText });
    }
    e.cannotDelay = false;
    if (e.queued) { e.intent = e.queued; e.queued = null; e.cannotDelay = !!e.delayQueued; e.delayQueued = false; }
    else {
      const p = def.phases.find((x) => x.id === e.phase)!;
      e.intent = p.pattern[e.patternIdx % p.pattern.length];
      e.patternIdx++;
    }
    if (s.revealed > 0) s.revealed--;

    // New player turn.
    s.turn++;
    s.player.block = s.player.carryBlock ?? 0; // e.g. Loyal Guardian's shield survives into your turn
    s.player.carryBlock = 0;
    s.player.resonance = s.player.maxResonance;
    const regrowth = s.player.statuses?.regrowth ?? 0;
    if (regrowth > 0) {
      s.player.hp = Math.min(s.player.maxHp, s.player.hp + regrowth);
      s.player.statuses!.regrowth = regrowth - 1;
      this.log(`Recovering: +${regrowth} HP.`, 'good');
    }
    if (s.companion && s.companion.cooldown > 0) s.companion.cooldown--;
    this.drawCards(HAND_SIZE);
    this.checkObservations();
  }

  damagePlayer(amount: number, source: string) {
    const p = this.s.player;
    const absorbed = Math.min(p.block, amount);
    p.block -= absorbed;
    const dmg = amount - absorbed;
    p.hp -= dmg;
    this.bus?.emit({ type: 'damage', target: 'player', amount: dmg });
    this.log(`${source}: you take ${dmg}${absorbed ? ` (${absorbed} blocked)` : ''}.`, 'bad');
    if (p.hp <= 0) {
      if (!this.s.mochi.guardianUsed) {
        this.s.mochi.guardianUsed = true;
        p.hp = 1;
        p.block += 12;
        p.carryBlock = (p.carryBlock ?? 0) + 12;
        this.game.mochi.assists++;
        this.log(`Mochi — Loyal Guardian: "${MOCHI_ABILITIES.loyal_guardian.line}"`, 'mochi');
        this.bus?.emit({ type: 'mochi', ability: 'loyal_guardian', text: MOCHI_ABILITIES.loyal_guardian.line });
      } else {
        p.hp = 0;
        this.finish('defeat');
      }
    }
  }

  /** Preview of upcoming intents (used by Lucky Sniff). Does not mutate state. */
  previewIntents(n: number): IntentDef[] {
    const e = this.s.enemy;
    const out: IntentDef[] = [];
    // If the enemy is already below its next phase threshold, the next intent comes from that
    // phase's pattern (phases advance at the start of the enemy's next turn, from pattern 0).
    let p = this.def.phases.find((x) => x.id === e.phase)!;
    let idx = e.patternIdx;
    const target = [...this.def.phases].reverse().find((x) => e.hp / e.maxHp <= x.hpBelow);
    if (target && this.def.phases.indexOf(target) > this.def.phases.indexOf(p)) { p = target; idx = 0; }
    // A delayed intent or a charging follow-up comes first.
    // (Mirrors the enemy turn: an intent that resolves with a follow-up overwrites the queue.)
    const fu = !e.intentCancelled ? this.intentDef().followUp : undefined;
    let queued: string | null = fu ?? e.queued ?? null;
    for (let i = 0; i < n; i++) {
      if (queued) { out.push(this.def.intents[queued]); queued = null; continue; }
      const id = p.pattern[idx % p.pattern.length];
      idx++;
      out.push(this.def.intents[id]);
      if (this.def.intents[id].followUp) queued = this.def.intents[id].followUp!;
    }
    return out;
  }

  // ------------------------------------------------------------------ observations
  checkObservations() {
    const s = this.s;
    if (s.outcome) return;
    for (const ob of this.def.combatObservations) {
      if (s.observed.includes(ob.id)) continue;
      const w = ob.when;
      let hit = false;
      if (w.type === 'inReality') hit = s.reality === w.reality;
      else if (w.type === 'statusInReality') hit = s.reality === w.reality && (s.enemy.statuses[w.status] ?? 0) > 0;
      else if (w.type === 'intentSeen') hit = s.enemy.intent === w.intent;
      else if (w.type === 'phaseEntered') hit = s.enemy.phase === w.phase;
      if (hit) {
        s.observed.push(ob.id);
        this.log(`You notice: ${ob.text}`, 'discovery');
        recordEvidence(this.game, ob.evidence, this.bus);
      }
    }
  }

  finish(outcome: 'victory' | 'defeat' | 'resolved') {
    const s = this.s;
    if (s.outcome) return;
    s.outcome = outcome;
    this.bus?.emit({ type: 'combatEnd', outcome });
  }
}
