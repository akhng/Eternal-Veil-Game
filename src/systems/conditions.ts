import type { Condition } from '../core/types';
import type { GameState } from '../core/state';
import { STAGES, relationship } from './relationships';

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
  if ('stage' in c) return STAGES.indexOf(relationship(state, c.stage.character).stage) >= STAGES.indexOf(c.stage.atLeast);
  if ('recruited' in c) return state.companions.recruited.includes(c.recruited);
  if ('romance' in c) return !!state.relationships[c.romance]?.romance;
  if ('aspects' in c) return (state.aspects?.length ?? 0) >= c.aspects;
  if ('count' in c) return c.count.of.filter((x) => check(state, x)).length >= c.count.atLeast;
  if ('level' in c) return state.player.level >= c.level;
  return false;
}
