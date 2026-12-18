import type { GameState, RelationshipState } from '../core/state';
import type { RelDims, RelStage } from '../core/types';
import { CHARACTERS } from '../data/characters';

// Resonance Bond / Relationship engine. The four dimensions are hidden narrative
// variables — the UI only ever shows the narrative stage, never numbers.
export const STAGES: RelStage[] = ['stranger', 'recognition', 'trust', 'attachment', 'unspoken', 'devotion'];
export const STAGE_LABEL: Record<RelStage, string> = {
  stranger: 'Stranger', recognition: 'Recognition', trust: 'Trust', attachment: 'Attachment', unspoken: 'Unspoken Feelings', devotion: 'Devotion',
};

const EMPTY: RelationshipState = { trust: 0, attachment: 0, understanding: 0, compatibility: 0, stage: 'stranger', memories: [], romance: false };

/** Read-only view (does not create an entry, so merely checking never "meets" anyone). */
export function relationship(game: GameState, id: string): RelationshipState {
  return game.relationships[id] ?? EMPTY;
}

function ensure(game: GameState, id: string): RelationshipState {
  return (game.relationships[id] ??= { ...EMPTY, memories: [] });
}

export function score(id: string, r: RelDims): number {
  const w = CHARACTERS[id].weights;
  return r.trust * w.trust + r.attachment * w.attachment + r.understanding * w.understanding + r.compatibility * w.compatibility;
}

export function stageFor(id: string, r: RelDims): RelStage {
  const sc = score(id, r);
  const th = CHARACTERS[id].stageThresholds;
  let stage: RelStage = 'stranger';
  th.forEach((t, i) => { if (sc >= t) stage = STAGES[i + 1]; });
  return stage;
}

export function applyRelationship(game: GameState, id: string, deltas: Partial<RelDims>, memory?: string): RelStage {
  if (!CHARACTERS[id]) throw new Error(`Unknown character ${id}`);
  if (id === 'mochi') return 'devotion'; // Mochi is family: not driven by this engine.
  const r = ensure(game, id);
  for (const k of ['trust', 'attachment', 'understanding', 'compatibility'] as const) r[k] += deltas[k] ?? 0;
  if (memory && !r.memories.includes(memory)) r.memories.push(memory);
  // Stages never regress silently; the stage reflects the furthest point reached.
  const next = stageFor(id, r);
  if (STAGES.indexOf(next) > STAGES.indexOf(r.stage)) r.stage = next;
  return r.stage;
}

/** Romance is only possible for characters open to it, and only via optional story beats. */
export function canBecomeRomantic(game: GameState, id: string): boolean {
  const c = CHARACTERS[id];
  if (!c || !c.romanceOpen || id === 'mochi') return false;
  return STAGES.indexOf(relationship(game, id).stage) >= STAGES.indexOf('unspoken');
}
