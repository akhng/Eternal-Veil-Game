import { newGame, GameState } from '../src/core/state';
import { CombatEngine } from '../src/systems/combat/CombatEngine';
import { recordEvidence } from '../src/systems/archive';

export function game(seed = 42): GameState { return newGame(seed); }

/** Starts a battle and replaces the hand with specific card ids (test control). */
export function battle(g: GameState, encounter: string, hand: string[] = [], seed = 1): CombatEngine {
  const eng = CombatEngine.start(g, encounter, [], seed);
  if (hand.length) {
    const s = eng.s;
    s.hand = hand.map((cardId, i) => {
      const uid = `t${i}`;
      s.cardIds[uid] = cardId;
      return uid;
    });
    s.player.resonance = 10;
  }
  return eng;
}

export function giveEvidence(g: GameState, ...ids: string[]) { ids.forEach((id) => recordEvidence(g, id)); }
