import type { GameState } from '../core/state';
import type { ItemInstance, LootDrop, Rarity } from '../core/types';
import { RARITY_ORDER } from '../core/types';
import { RngState, chance, int, weighted, uid } from '../core/rng';
import { ITEM_TEMPLATES, LOOT_TABLES, RARITY_MULT, scaleStats } from '../data/items';

// Eternal Treasure Engine: loot generation.

export function makeItem(templateId: string, rarity: Rarity | null, rng: RngState, source: string): ItemInstance {
  const t = ITEM_TEMPLATES[templateId];
  if (!t) throw new Error(`Unknown item ${templateId}`);
  // Unique items always use their designed rarity. Others never roll below their base.
  let r: Rarity = t.unique || !rarity ? t.baseRarity : rarity;
  if (RARITY_ORDER.indexOf(r) < RARITY_ORDER.indexOf(t.baseRarity)) r = t.baseRarity;
  const mult = RARITY_MULT[r] / RARITY_MULT[t.baseRarity];
  return {
    uid: uid('i', rng), templateId, rarity: r, level: 1, stats: scaleStats(t.base, mult),
    preserved: false, archived: false, unique: !!t.unique, acquiredFrom: source, livingXp: t.living ? 0 : undefined,
  };
}

function bumpRarity(r: Rarity, steps: number): Rarity {
  const i = Math.min(RARITY_ORDER.indexOf('legendary'), RARITY_ORDER.indexOf(r) + steps);
  return RARITY_ORDER[Math.max(i, RARITY_ORDER.indexOf(r))];
}

export function ownsUnique(game: GameState, templateId: string): boolean {
  return game.inventory.items.some((i) => i.templateId === templateId);
}

export function generateLoot(game: GameState, tableId: string, outcome: 'victory' | 'resolved', rng: RngState, luck = 0): LootDrop[] {
  const table = LOOT_TABLES[tableId];
  if (!table) throw new Error(`Unknown loot table ${tableId}`);
  const drops: LootDrop[] = [];
  const source = tableId;

  for (const m of table.materials) drops.push({ kind: 'material', material: m.material, amount: int(rng, m.min, m.max) });

  for (const sig of table.signature ?? []) {
    if (sig.kind === 'card') drops.push({ kind: 'card', cardId: sig.id });
    else if (ITEM_TEMPLATES[sig.id].unique && ownsUnique(game, sig.id)) drops.push({ kind: 'material', material: 'memory_dust', amount: 2 });
    else drops.push({ kind: 'item', item: makeItem(sig.id, null, rng, source) });
  }
  if (table.memory && !game.archive.evidence[table.memory]) drops.push({ kind: 'memory', evidence: table.memory });

  let meaningful = drops.some((d) => d.kind === 'item' || d.kind === 'card');
  const rollChance = Math.min(0.95, table.rollChance + 0.1 * luck);
  const rollOne = () => {
    const pick = weighted(rng, table.pool.map((p) => [p, p.weight] as [typeof p, number]));
    if (pick.kind === 'card') return { kind: 'card', cardId: pick.id } as LootDrop;
    let rarity = weighted(rng, table.rarityWeights);
    if (luck > 0 && chance(rng, 0.2 * luck)) rarity = bumpRarity(rarity, 1);
    return { kind: 'item', item: makeItem(pick.id, rarity, rng, source) } as LootDrop;
  };
  for (let i = 0; i < table.rolls; i++) {
    if (chance(rng, rollChance)) { drops.push(rollOne()); meaningful = true; }
  }
  if (table.guaranteedMeaningful && !meaningful) drops.push(rollOne());

  if (outcome === 'resolved' && table.resolution) {
    for (const m of table.resolution.materials) drops.push({ kind: 'material', material: m.material, amount: m.amount });
  }
  return drops;
}
