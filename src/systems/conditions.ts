import type { Condition } from '../core/types';
import type { GameState } from '../core/state';

export function check(state: GameState, c: Condition | undefined): boolean {
  if (!c) return true;
  if ('all' in c) return c.all.every((x) => check(state, x));
  if ('any' in c) return c.any.some((x) => check(state, x));
  if ('evidence' in c) return !!state.archive.evidence[c.evidence];
  if ('notFlag' in c) return !state.flags[c.notFlag];
  if ('flag' in c) {
    const v = state.flags[c.flag];
    return c.equals === undefined ? !!v : v === c.equals;
  }
  return false;
}
