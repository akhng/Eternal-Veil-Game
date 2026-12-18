// Deterministic, serialisable PRNG (mulberry32). The state is a single uint32 so it
// can live inside saved game state and make combat/loot reproducible in tests.
export interface RngState { s: number }

export function createRng(seed: number): RngState {
  return { s: (seed >>> 0) || 0x9e3779b9 };
}

export function next(r: RngState): number {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function int(r: RngState, min: number, maxInclusive: number): number {
  return min + Math.floor(next(r) * (maxInclusive - min + 1));
}

export function chance(r: RngState, p: number): boolean {
  return next(r) < p;
}

export function pick<T>(r: RngState, arr: readonly T[]): T {
  return arr[Math.floor(next(r) * arr.length)];
}

export function shuffle<T>(r: RngState, arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(next(r) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function weighted<T>(r: RngState, entries: readonly [T, number][]): T {
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let roll = next(r) * total;
  for (const [v, w] of entries) {
    roll -= w;
    if (roll < 0) return v;
  }
  return entries[entries.length - 1][0];
}

let uidCounter = 0;
export function uid(prefix: string, r?: RngState): string {
  uidCounter++;
  const rand = r ? Math.floor(next(r) * 1e9).toString(36) : Math.floor(Math.random() * 1e9).toString(36);
  return `${prefix}_${Date.now().toString(36)}${uidCounter.toString(36)}${rand}`;
}
