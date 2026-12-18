import type { GameState } from '../core/state';
import type { ElementId, EquipSlot, ItemInstance } from '../core/types';
import { ITEM_TEMPLATES, SLOT_LABEL } from '../data/items';
import { ELEMENTS } from '../data/elements';
import { computeStats } from './progression';

export function itemName(item: ItemInstance): string {
  return ITEM_TEMPLATES[item.templateId].name + (item.level > 1 ? ` +${item.level - 1}` : '');
}

export function slotOf(item: ItemInstance): EquipSlot {
  return ITEM_TEMPLATES[item.templateId].slot;
}

export function equippedIn(game: GameState, slot: EquipSlot): ItemInstance | null {
  const id = game.equipment[slot];
  return id ? game.inventory.items.find((i) => i.uid === id) ?? null : null;
}

export function isEquipped(game: GameState, item: ItemInstance): boolean {
  return Object.values(game.equipment).includes(item.uid);
}

export function equip(game: GameState, uidToEquip: string): void {
  const item = game.inventory.items.find((i) => i.uid === uidToEquip);
  if (!item) throw new Error('Item not in inventory');
  item.archived = false;
  game.equipment[slotOf(item)] = item.uid;
}

export interface Comparison {
  slot: EquipSlot;
  current: ItemInstance | null;
  lines: string[];         // human readable deltas
  score: number;           // >0 means an overall upgrade for the current build
  summary: string;
}

/** Compares an item against what is currently equipped, in plain language. */
export function compare(game: GameState, item: ItemInstance): Comparison {
  const slot = slotOf(item);
  const current = equippedIn(game, slot);
  const before = computeStats(game);
  // Temporarily include the candidate to measure the real effect on the build.
  const had = game.inventory.items.includes(item);
  if (!had) game.inventory.items.push(item);
  const after = computeStats(game, { ...game.equipment, [slot]: item.uid });
  if (!had) game.inventory.items.pop();

  const lines: string[] = [];
  let score = 0;
  const dHp = after.maxHp - before.maxHp;
  if (dHp) { lines.push(`${dHp > 0 ? '+' : ''}${dHp} max HP`); score += dHp * 0.5; }
  const dBlock = after.startBlock - before.startBlock;
  if (dBlock) { lines.push(`${dBlock > 0 ? '+' : ''}${dBlock} starting Block`); score += dBlock; }
  const dG = after.mochiGaugeStart - before.mochiGaugeStart;
  if (dG) { lines.push(`Mochi starts battles with ${dG > 0 ? '+' : ''}${dG} gauge`); score += dG * 2; }
  const els = new Set([...Object.keys(after.power), ...Object.keys(before.power)]) as Set<ElementId>;
  for (const el of els) {
    const d = (after.power[el] ?? 0) - (before.power[el] ?? 0);
    if (d) { lines.push(`${d > 0 ? '+' : ''}${d} ${ELEMENTS[el].name} damage per card`); score += d * 2; }
  }
  if (!lines.length) lines.push('No change to your current stats');
  const name = ITEM_TEMPLATES[item.templateId].name;
  const summary = !current
    ? `Fills your empty ${SLOT_LABEL[slot]} slot.`
    : score > 0 ? `Upgrade over ${itemName(current)}.`
    : score < 0 ? `Weaker than ${itemName(current)} for your current build.`
    : `A sidegrade to ${itemName(current)}.`;
  return { slot, current, lines, score, summary: `${name}: ${summary}` };
}
