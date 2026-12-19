import { PACKS } from './packs';

/**
 * Environmental puzzles: a lock in the world whose answer is visible only when you look
 * at it through the other reality (Daydream / Wake up outside combat). Never timed, can be
 * retried freely, and every reward also has another source.
 */
export interface PuzzleDef {
  id: string;
  title: string;
  kasumiView: string;          // what you see while Awake
  veilView: string;            // what you see in the Dream
  dials: string[][];           // symbols available on each dial
  solution: number[];          // index per dial
  solvedScene: string;
}

export const PUZZLES: Record<string, PuzzleDef> = {};
for (const p of PACKS) Object.assign(PUZZLES, p.puzzles ?? {});

export function checkPuzzle(def: PuzzleDef, setting: number[]): boolean {
  return def.solution.length === setting.length && def.solution.every((v, i) => v === setting[i]);
}
