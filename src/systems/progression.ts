import type { GameState, CardInstance } from '../core/state';
import type { ElementId, IdentityDim, StatBlock } from '../core/types';
import { ARCHETYPES, UNFORMED_ARCHETYPE, ArchetypeDef } from '../data/identity';
import { CARDS } from '../data/cards';
import { MOCHI_GAUGE_MAX } from '../data/mochi';
import { CHARACTERS } from '../data/characters';

// ------------------------------------------------------------ Levels
export function xpForLevel(level: number): number {
  return 40 + (level - 1) * 35;
}

export function grantXp(state: GameState, amount: number): number {
  state.player.xp += amount;
  let ups = 0;
  while (state.player.xp >= xpForLevel(state.player.level)) {
    state.player.xp -= xpForLevel(state.player.level);
    state.player.level++;
    state.player.maxHpBase += 6;
    ups++;
  }
  return ups;
}

// ------------------------------------------------------------ Identity Matrix
export function archetype(state: GameState): ArchetypeDef {
  const dims = Object.entries(state.player.identity) as [IdentityDim, number][];
  const sorted = dims.sort((a, b) => b[1] - a[1]);
  if (sorted[0][1] < 3) return UNFORMED_ARCHETYPE;
  const top = new Set([sorted[0][0], sorted[1][0]]);
  const exact = ARCHETYPES.find((a) => top.has(a.dims[0]) && top.has(a.dims[1]));
  if (exact) return exact;
  // Otherwise the archetype that best matches the strongest dimension.
  const byTop = ARCHETYPES.find((a) => a.dims.includes(sorted[0][0]));
  return byTop ?? UNFORMED_ARCHETYPE;
}

// ------------------------------------------------------------ Stats
export interface PlayerStats {
  maxHp: number;
  power: Partial<Record<ElementId, number>>;
  startBlock: number;
  resonance: number;      // max resonance per turn
  mochiGaugeStart: number;
}

function addStats(into: PlayerStats, s: StatBlock | undefined, mult = 1) {
  if (!s) return;
  if (s.maxHp) into.maxHp += Math.round(s.maxHp * mult);
  if (s.startBlock) into.startBlock += Math.round(s.startBlock * mult);
  if (s.resonance) into.resonance += s.resonance;
  if (s.mochiGauge) into.mochiGaugeStart += s.mochiGauge;
  for (const [k, v] of Object.entries(s.power ?? {})) {
    const e = k as ElementId;
    into.power[e] = (into.power[e] ?? 0) + Math.round((v ?? 0) * mult);
  }
}

/** Effective stats from an item's level. Each forge level adds ~20%. */
export function levelMult(level: number): number {
  return 1 + (level - 1) * 0.2;
}

export function computeStats(state: GameState, equipmentOverride?: Record<string, string | null>): PlayerStats {
  const st: PlayerStats = { maxHp: state.player.maxHpBase, power: {}, startBlock: 0, resonance: 3, mochiGaugeStart: 0 };
  const eq = equipmentOverride ?? state.equipment;
  for (const uid of Object.values(eq)) {
    if (!uid) continue;
    const item = state.inventory.items.find((i) => i.uid === uid);
    if (item) addStats(st, item.stats, levelMult(item.level));
  }
  addStats(st, archetype(state).bonus);
  const comp = state.companions.active ? CHARACTERS[state.companions.active]?.combat : undefined;
  if (comp) addStats(st, comp.passive.stats);
  st.mochiGaugeStart = Math.min(MOCHI_GAUGE_MAX, st.mochiGaugeStart);
  return st;
}

// ------------------------------------------------------------ Card evolution
export function evolutionProgress(ci: CardInstance): { target: string; have: number; need: number; label: string } | null {
  const def = CARDS[ci.cardId];
  const ev = def?.evolvesTo;
  if (!ev) return null;
  const have = ev.condition.reality ? ci.uses[ev.condition.reality] : ci.uses.kasumi + ci.uses.veil;
  return { target: ev.cardId, have, need: ev.condition.uses, label: ev.condition.label };
}

/** Evolves every card that met its condition. Returns the evolutions performed. */
export function applyEvolutions(state: GameState): { from: string; to: string }[] {
  const done: { from: string; to: string }[] = [];
  for (const ci of state.deck) {
    const p = evolutionProgress(ci);
    if (p && p.have >= p.need) {
      done.push({ from: ci.cardId, to: p.target });
      ci.history.push(ci.cardId);
      ci.cardId = p.target;
      ci.uses = { kasumi: 0, veil: 0 };
      if (!state.codex.cardsSeen.includes(p.target)) state.codex.cardsSeen.push(p.target);
    }
  }
  return done;
}
