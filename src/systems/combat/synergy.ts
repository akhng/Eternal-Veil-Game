import type { ComboDef, ElementId, Reality } from '../../core/types';
import { COMBOS } from '../../data/cards';

// Synergy engine: an index over the combination registry.
// All combos whose element pair matches (and whose optional reality matches) resolve.
const index = new Map<string, ComboDef[]>();
const key = (a: ElementId, b: ElementId) => [a, b].sort().join('+');

export function registerCombo(c: ComboDef): void {
  const k = key(c.elements[0], c.elements[1]);
  const list = index.get(k) ?? [];
  if (list.some((x) => x.id === c.id)) return;
  list.push(c);
  index.set(k, list);
}
COMBOS.forEach(registerCombo);

export function findCombos(prev: ElementId | null, cur: ElementId, reality: Reality): ComboDef[] {
  if (!prev || prev === cur) return [];
  return (index.get(key(prev, cur)) ?? []).filter((c) => !c.reality || c.reality === reality);
}

export function allCombos(): ComboDef[] {
  return [...index.values()].flat();
}
