import type { GameState } from '../core/state';
import { knowledge } from '../core/state';
import type { EventBus } from '../core/events';
import { EVIDENCE } from '../data/evidence';
import { ENEMIES } from '../data/enemies';
import type { WeaknessLayer, DiscoveryState } from '../core/types';

// Echo Archive: the persistent record of everything the player has learned.

/** Records evidence. Returns true if it was new. Evidence is never removed. */
export function recordEvidence(state: GameState, id: string, bus?: EventBus): boolean {
  if (!EVIDENCE[id]) throw new Error(`Unknown evidence: ${id}`);
  if (state.archive.evidence[id]) return false;
  state.archive.evidence[id] = { at: Date.now() };
  state.player.identity.memory += 1;
  bus?.emit({ type: 'evidence', id, title: EVIDENCE[id].title });
  bus?.emit({ type: 'log', text: `New clue in your Notebook: "${EVIDENCE[id].title}".`, tone: 'discovery' });
  // New evidence may move a hidden weakness from unknown to suspected.
  for (const enemyId of EVIDENCE[id].relatesTo ?? []) refreshSuspicions(state, enemyId);
  return true;
}

/** Re-evaluates which hidden layers the player now has grounds to suspect. */
export function refreshSuspicions(state: GameState, enemyId: string): void {
  const def = ENEMIES[enemyId];
  if (!def) return;
  const k = knowledge(state, enemyId);
  const primary = def.weaknesses.find((w) => w.layer === 'primary');
  if (primary && k.primary === 'unknown' && (primary.requiresEvidence ?? []).some((e) => state.archive.evidence[e])) k.primary = 'suspected';
  if (def.origin && k.origin === 'unknown') {
    const have = def.origin.requiresEvidence.filter((e) => state.archive.evidence[e]).length;
    if (have > 0) k.origin = 'suspected';
  }
}

export function setLayer(state: GameState, enemyId: string, layer: WeaknessLayer, to: DiscoveryState, bus?: EventBus): boolean {
  const k = knowledge(state, enemyId);
  const order: DiscoveryState[] = ['unknown', 'suspected', 'confirmed'];
  if (order.indexOf(to) <= order.indexOf(k[layer])) return false;
  k[layer] = to;
  if (to === 'confirmed') bus?.emit({ type: 'weakness', enemyId, layer, firstTime: true });
  return true;
}

/** Evidence the player still needs for a layer (used to give non-spoiler hints). */
export function missingEvidence(state: GameState, ids: string[]): string[] {
  return ids.filter((e) => !state.archive.evidence[e]);
}

export function toggleHypothesis(state: GameState, enemyId: string, element: string): void {
  const k = knowledge(state, enemyId);
  const i = k.hypotheses.indexOf(element);
  if (i >= 0) k.hypotheses.splice(i, 1);
  else k.hypotheses.push(element);
}
