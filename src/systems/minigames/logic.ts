import type { DeductionDef, GambitDef } from '../../data/minigames';
import { RngState, createRng, int } from '../../core/rng';

// Pure rules for every mini-game family, separated from the DOM so they are unit-tested.

// ---------------------------------------------------------------- Echo Deduction
export function checkDeduction(d: DeductionDef, a: number, b: number): boolean {
  const [x, y] = d.answer;
  return a !== b && ((a === x && b === y) || (a === y && b === x));
}

// ---------------------------------------------------------------- Resonance Align
/** Ring angle (degrees, 0 = aligned at the top) at time t seconds. */
export function ringAngle(t: number, speed: number, phase: number): number {
  return (((t * speed + phase) % 360) + 360) % 360;
}
/** Angular distance from alignment. */
export function alignError(angle: number): number {
  return Math.min(angle, 360 - angle);
}
export const ALIGN_TOLERANCE = 22;
export function alignHit(angle: number, tol = ALIGN_TOLERANCE): boolean {
  return alignError(angle) <= tol;
}
export function alignRings(seed: number, count = 3): { speed: number; phase: number }[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, (_, i) => ({ speed: (110 + int(rng, 0, 70)) * (i % 2 ? -1 : 1), phase: int(rng, 60, 300) }));
}

// ---------------------------------------------------------------- Shadow Pursuit
// A grid hunt: the quarry flickers into view every other move; reach a cell next to it
// before the moves run out, without stepping into a watcher's light.
export interface PursuitState {
  w: number; h: number;
  player: [number, number];
  target: [number, number];
  lit: [number, number][];
  movesLeft: number;
  visible: boolean;
  outcome: null | 'caught' | 'lost' | 'spotted';
  rng: RngState;
}
export type Dir = 'up' | 'down' | 'left' | 'right';
const D: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function newPursuit(seed: number): PursuitState {
  const rng = createRng(seed);
  const w = 6, h = 6;
  const lit: [number, number][] = [];
  while (lit.length < 5) {
    const c: [number, number] = [int(rng, 1, w - 2), int(rng, 1, h - 2)];
    if (!lit.some((l) => l[0] === c[0] && l[1] === c[1])) lit.push(c);
  }
  return { w, h, player: [0, h - 1], target: [w - 1, 0], lit, movesLeft: 12, visible: true, outcome: null, rng };
}

const isLit = (s: PursuitState, c: [number, number]) => s.lit.some((l) => l[0] === c[0] && l[1] === c[1]);
export const adjacent = (a: [number, number], b: [number, number]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) <= 1;

export function pursuitMove(s: PursuitState, dir: Dir): PursuitState {
  if (s.outcome) return s;
  const [dx, dy] = D[dir];
  const next: [number, number] = [Math.max(0, Math.min(s.w - 1, s.player[0] + dx)), Math.max(0, Math.min(s.h - 1, s.player[1] + dy))];
  s.player = next;
  s.movesLeft--;
  if (isLit(s, next)) { s.outcome = 'spotted'; return s; }
  if (adjacent(s.player, s.target)) { s.outcome = 'caught'; return s; }
  // The quarry drifts every other move, away from you, never into light.
  if (s.movesLeft % 2 === 0) {
    const opts = (Object.values(D) as [number, number][])
      .map(([x, y]) => [s.target[0] + x, s.target[1] + y] as [number, number])
      .filter((c) => c[0] >= 0 && c[1] >= 0 && c[0] < s.w && c[1] < s.h && !isLit(s, c) && !(c[0] === s.player[0] && c[1] === s.player[1]));
    const moves = int(s.rng, 0, 2) !== 0; // sometimes it pauses to listen
    if (opts.length && moves) {
      opts.sort((a, b) => (Math.abs(b[0] - s.player[0]) + Math.abs(b[1] - s.player[1])) - (Math.abs(a[0] - s.player[0]) + Math.abs(a[1] - s.player[1])));
      s.target = opts[int(s.rng, 0, Math.min(1, opts.length - 1))];
    }
  }
  s.visible = s.movesLeft % 2 === 0;
  if (adjacent(s.player, s.target)) s.outcome = 'caught';
  else if (s.movesLeft <= 0) s.outcome = 'lost';
  return s;
}

// ---------------------------------------------------------------- Social Gambit
export interface GambitState { round: number; patience: number; openness: number; outcome: null | 'won' | 'lost' }
export function newGambit(g: GambitDef): GambitState {
  return { round: 0, patience: g.patience, openness: 0, outcome: null };
}
/** Openness needed: a majority of rounds. */
export function gambitTarget(g: GambitDef): number { return Math.ceil(g.rounds.length / 2); }
export function gambitChoose(g: GambitDef, st: GambitState, option: number): GambitState {
  if (st.outcome) return st;
  const opt = g.rounds[st.round].options[option];
  if (opt.good) st.openness++;
  else st.patience--;
  st.round++;
  if (st.openness >= gambitTarget(g)) st.outcome = 'won';
  else if (st.patience < 0 || st.round >= g.rounds.length) st.outcome = 'lost';
  return st;
}
