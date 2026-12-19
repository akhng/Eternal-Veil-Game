import { PACKS } from './packs';

// Data for the mini-game families that need authored content. Keyed by the encounter id
// or point-of-interest id that offers the mini-game. All mini-games are optional, short
// (10–25 s) and never block progress.

/** PUT IT TOGETHER (echoDeduction) — connect two clues that together reveal a hidden truth. */
export interface DeductionDef {
  title: string;
  question: string;
  clues: string[];
  answer: [number, number];   // indices of the two clues that belong together
  insight: string;            // what the player realises
}

/** TALK IT OUT (socialGambit) — a tactical conversation. Read the tells, pick the approach. */
export interface GambitDef {
  npc: string;                // speaker id
  goal: string;
  patience: number;           // wrong approaches allowed
  rounds: { line: string; tell: string; options: { text: string; approach: 'empathy' | 'pressure' | 'wit'; good: boolean }[] }[];
  success: string;
  failure: string;
}

export const DEDUCTIONS: Record<string, DeductionDef> = {};
export const GAMBITS: Record<string, GambitDef> = {};

for (const p of PACKS) {
  Object.assign(DEDUCTIONS, p.deductions ?? {});
  Object.assign(GAMBITS, p.gambits ?? {});
}
