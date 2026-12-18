import type { EnemyDef, ElementId, Reality, IntentDef } from '../../core/types';
import type { GameState } from '../../core/state';
import { knowledge } from '../../core/state';
import { setLayer } from '../archive';
import type { EventBus } from '../../core/events';

// Fourfold Weakness Matrix: evaluates how a hit interacts with an enemy's layered
// weaknesses, and advances the player's knowledge of those layers.
//
//   Layer I   Surface   — visible clues; confirmed by experimentation.
//   Layer II  Behaviour — reacting correctly to what the enemy is *doing*.
//   Layer III Primary   — a concealed weakness: full effect only once earned through evidence.
//   Layer IV  Origin    — a contradiction in its existence (see CombatEngine origin actions).

export interface HitEvaluation {
  mult: number;
  notes: string[];
  exposes: boolean;
}

export const ANOMALY_MULT = 1.15;

export function evaluateHit(
  game: GameState, def: EnemyDef, element: ElementId | undefined, reality: Reality, bus?: EventBus,
): HitEvaluation {
  const out: HitEvaluation = { mult: 1, notes: [], exposes: false };
  if (!element) return out;
  const k = knowledge(game, def.id);
  for (const w of def.weaknesses) {
    if (w.element !== element) continue;
    if (w.reality && w.reality !== reality) continue;
    if (w.layer === 'surface') {
      out.mult *= w.mult;
      if (setLayer(game, def.id, 'surface', 'confirmed', bus)) out.notes.push(`Surface weakness confirmed: ${w.description}`);
    } else if (w.layer === 'primary') {
      const earned = (w.requiresEvidence ?? []).some((e) => game.archive.evidence[e]);
      if (earned) {
        out.mult *= w.mult;
        out.exposes = true;
        if (setLayer(game, def.id, 'primary', 'confirmed', bus)) out.notes.push(`PRIMARY WEAKNESS: ${w.description}`);
      } else {
        // Exploited by accident: a modest effect and an anomaly worth investigating,
        // but the weakness itself stays concealed until the player earns the knowledge.
        out.mult *= ANOMALY_MULT;
        k.anomalies++;
        if (k.primary === 'unknown') k.primary = 'suspected';
        if (w.anomalyText) out.notes.push(`Anomaly: ${w.anomalyText}`);
      }
    }
  }
  return out;
}

/** Behaviour layer: does this element, played now, react with the enemy's current intent? */
export function behaviourReaction(def: EnemyDef, element: ElementId, reality: Reality, intent: IntentDef | undefined): boolean {
  if (!intent) return false;
  return def.weaknesses.some((w) =>
    w.layer === 'behaviour' && w.element === element && (!w.reality || w.reality === reality) &&
    (w.reactsToTags ?? []).some((t) => intent.tags.includes(t)));
}

export function confirmBehaviour(game: GameState, def: EnemyDef, bus?: EventBus): string | null {
  const w = def.weaknesses.find((x) => x.layer === 'behaviour');
  if (w && setLayer(game, def.id, 'behaviour', 'confirmed', bus)) return `Behaviour weakness confirmed: ${w.description}`;
  return null;
}

/** Player-facing view of an enemy's layers, hiding what has not been earned. */
export function intelView(game: GameState, def: EnemyDef) {
  const k = knowledge(game, def.id);
  const layer = (l: 'surface' | 'behaviour' | 'primary') => def.weaknesses.find((w) => w.layer === l);
  const s = layer('surface'), b = layer('behaviour'), p = layer('primary');
  const originMissing = def.origin ? def.origin.requiresEvidence.filter((e) => !game.archive.evidence[e]).length : 0;
  return {
    surface: { state: k.surface, clue: s?.visualClue ?? '', text: k.surface === 'confirmed' ? s?.description ?? '' : '', element: k.surface === 'confirmed' ? s?.element : undefined },
    behaviour: { state: k.behaviour, text: k.behaviour === 'confirmed' ? b?.description ?? '' : 'Watch what it does. Some actions can be answered.', element: k.behaviour === 'confirmed' ? b?.element : undefined },
    primary: {
      state: k.primary,
      text: k.primary === 'confirmed' ? p?.description ?? ''
        : k.primary === 'suspected' ? (k.anomalies > 0 ? 'Something reacted strangely. The Echo Archive may hold the reason.' : 'You have a lead in the Echo Archive. Test it.')
        : 'Concealed. Investigate its history.',
      element: k.primary === 'confirmed' ? p?.element : undefined,
    },
    origin: {
      state: k.origin,
      text: k.origin === 'confirmed' ? def.origin?.description ?? ''
        : def.origin ? (originMissing === 0 ? `You understand what it is. In the ${def.origin.reality === 'veil' ? 'Veil' : 'Kasumi-9'}, act on it.` : `${def.origin.requiresEvidence.length - originMissing}/${def.origin.requiresEvidence.length} pieces of its true story found.`)
        : 'No fracture detected.',
    },
  };
}
