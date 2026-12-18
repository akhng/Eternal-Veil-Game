import type { GameState } from '../core/state';
import type { CombatState } from './combat/CombatEngine';
import type { ItemInstance, StatBlock } from '../core/types';
import { ITEM_TEMPLATES } from '../data/items';
import { isEquipped, itemName } from './equipment';

// Living Treasures: equipped items with a `living` definition grow from player behaviour
// (Mochi's help, an element, reality weaving, companions) and from story choices.

export interface LivingEvent { itemUid: string; name: string; level: number; text?: string }

function merge(into: StatBlock, add: StatBlock) {
  if (add.maxHp) into.maxHp = (into.maxHp ?? 0) + add.maxHp;
  if (add.startBlock) into.startBlock = (into.startBlock ?? 0) + add.startBlock;
  if (add.mochiGauge) into.mochiGauge = (into.mochiGauge ?? 0) + add.mochiGauge;
  if (add.resonance) into.resonance = (into.resonance ?? 0) + add.resonance;
  for (const [k, v] of Object.entries(add.power ?? {})) {
    into.power ??= {};
    (into.power as Record<string, number>)[k] = ((into.power as Record<string, number>)[k] ?? 0) + (v ?? 0);
  }
}

/** Living XP this battle earned for an item. */
export function livingGain(item: ItemInstance, c: CombatState): number {
  const l = ITEM_TEMPLATES[item.templateId].living!;
  switch (l.tracks) {
    case 'mochi': return c.mochi.used.length + (c.mochi.guardianUsed ? 1 : 0);
    case 'element': return l.element ? c.elementPlays?.[l.element] ?? 0 : 0;
    case 'reality': return c.switches;
    case 'companion': return c.companion ? 1 + c.companion.uses : 0;
  }
}

/** Applies growth after a battle. Narrative awakenings are also checked here and on story events. */
export function updateLivingTreasures(game: GameState, c: CombatState | null): LivingEvent[] {
  const out: LivingEvent[] = [];
  for (const item of game.inventory.items) {
    const l = ITEM_TEMPLATES[item.templateId]?.living;
    if (!l) continue;
    if (c && isEquipped(game, item)) {
      item.livingXp = (item.livingXp ?? 0) + livingGain(item, c);
      while (item.level < l.maxLevel && item.livingXp >= l.perLevel) {
        item.livingXp -= l.perLevel;
        item.level++;
        out.push({ itemUid: item.uid, name: itemName(item), level: item.level, text: `${ITEM_TEMPLATES[item.templateId].name} grew (${l.label.toLowerCase()}).` });
      }
    }
    out.push(...awaken(game, item));
  }
  return out;
}

/** Narrative growth: a story flag permanently awakens a Living Treasure. */
export function awaken(game: GameState, item: ItemInstance): LivingEvent[] {
  const n = ITEM_TEMPLATES[item.templateId]?.living?.narrative;
  if (!n || item.awakened || !game.flags[n.flag]) return [];
  item.awakened = true;
  merge(item.stats, n.bonus);
  return [{ itemUid: item.uid, name: itemName(item), level: item.level, text: n.text }];
}
