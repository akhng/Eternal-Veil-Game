import type { ItemTemplate, Rarity, StatBlock, EquipSlot } from '../core/types';
import { PACKS } from './packs';

export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  // ---- starter kit
  street_knuckles: { id: 'street_knuckles', name: 'Iron Ladle', slot: 'weapon', category: 'equipment', baseRarity: 'common', base: { power: { ember: 1 } }, description: '+1 Flame power: your Flame cards deal 1 more damage. It has stirred a thousand pots and cracked a few skulls.' },
  thrift_jacket: { id: 'thrift_jacket', name: 'Oilskin Coat', slot: 'armour', category: 'equipment', baseRarity: 'common', base: { maxHp: 4 }, description: '+4 max HP. Two sizes too big, and it has outlasted its first owner.' },

  // ---- Finds in town
  arc_baton: { id: 'arc_baton', name: 'Signal Whistle', slot: 'weapon', category: 'equipment', baseRarity: 'uncommon', base: { power: { volt: 2 } }, description: '+2 Storm power: your Storm cards deal 2 more damage. Someone filed their name off the brass.' },
  heatsink_vest: { id: 'heatsink_vest', name: 'Tarred Greatcoat', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 8, startBlock: 2 }, description: '+8 max HP, and you start each battle with 2 Block. Patched at the elbows; rain runs straight off it.' },
  firmware_core: { id: 'firmware_core', name: 'Brass Music Box', slot: 'neuralCore', category: 'equipment', baseRarity: 'rare', base: { power: { volt: 2, frost: 1 }, resonance: 0 }, description: '+2 Storm power and +1 Frost power: those cards deal that much more damage. It plays three songs, all of them sad.' },
  neon_ring: { id: 'neon_ring', name: 'Lantern Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'common', base: { power: { ember: 1 } }, description: '+1 Flame power: your Flame cards deal 1 more damage. Cheap night-market tin; Mochi keeps sniffing it.' },

  // ---- Finds in the Dream
  ashglass_blade: { id: 'ashglass_blade', name: 'Ashglass Knife', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { ember: 2, frost: 1 } }, description: '+2 Flame power and +1 Frost power: those cards deal that much more damage. Forged in the Kingdom of Ash, cold at the edge.' },
  cinder_mantle: { id: 'cinder_mantle', name: 'Cinder Mantle', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 12 }, description: '+12 max HP. Woven from ash that never cooled.' },
  hearth_ring: { id: 'hearth_ring', name: 'Mourning Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'epic', base: { power: { frost: 2 }, mochiGauge: 1 }, description: '+2 Frost power (Frost cards deal 2 more damage), and Mochi starts each battle with 1 extra gauge. Worn by a widow who never took it off.' },

  // ---- Unique relics from bosses and companions (always kept safe); `living` ones are Awakening relics
  crown_unburnt: { id: 'crown_unburnt', name: 'Crown of Embers', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { ember: 2, frost: 2 }, maxHp: 6 }, description: '+2 Flame power, +2 Frost power and +6 max HP. The Hollow King\'s crown; he is not hollow any more.' },
  mochis_promise: { id: 'mochis_promise', name: 'Mochi\'s Oath', slot: 'companionBond', category: 'companionTreasure', baseRarity: 'epic', unique: true, base: { mochiGauge: 1, maxHp: 5 }, description: '+5 max HP, and Mochi starts each battle with 1 extra gauge. Awakening relic: grows as Mochi fights for you. A chewed collar tag; the tooth marks say "I\'m not going anywhere."', living: { tracks: 'mochi', label: 'Gains a level (+20% to all its stats) for every 4 Mochi abilities used in battle, up to level 5', perLevel: 4, maxLevel: 5, narrative: { flag: 'mochi_origin_known', text: 'The tag remembers what Mochi truly is, and burns faintly gold: +6 max HP and 1 more starting Mochi gauge.', bonus: { mochiGauge: 1, maxHp: 6 } } } },
  chrono_prism: { id: 'chrono_prism', name: 'Hourglass of Echoes', slot: 'neuralCore', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { aether: 2, radiance: 1 }, resonance: 0 }, description: '+2 Time power and +1 Light power: those cards deal that much more damage. Awakening relic: grows as you play Time cards.', living: { tracks: 'element', element: 'aether', label: 'Gains a level (+20% to all its stats) for every 6 Time cards you play, up to level 5', perLevel: 6, maxLevel: 5 } },
  memory_of_dawn: { id: 'memory_of_dawn', name: 'Dawnplate', slot: 'memoryRelic', category: 'relic', baseRarity: 'mythic', unique: true, base: { power: { radiance: 2, verdance: 2 }, maxHp: 8 }, description: '+2 Light power, +2 Wild power and +8 max HP. Awakening relic: grows as you cross between waking and the Dream. A faded photograph of a sunrise.', living: { tracks: 'reality', label: 'Gains a level (+20% to all its stats) for every 5 times you Dreamwalk or Return in battle, up to level 5', perLevel: 5, maxLevel: 5, narrative: { flag: 'parent_truth', text: 'Your parent\'s figure surfaces in the image, watching the dawn: +8 max HP and +2 starting Block.', bonus: { maxHp: 8, startBlock: 2 } } } },
  hearth_cup: { id: 'hearth_cup', name: 'The Second Cup', slot: 'companionBond', category: 'companionTreasure', baseRarity: 'epic', unique: true, base: { power: { ember: 1 }, maxHp: 4 }, description: '+1 Flame power and +4 max HP. Awakening relic: grows as companions fight beside you. The Gentleman\'s spare cup; he will not take it back.', living: { tracks: 'companion', label: 'Gains a level (+20% to all its stats) for every 3 points of companion help (1 per battle they join, plus 1 per ability they use), up to level 5', perLevel: 3, maxLevel: 5 } },
  voidbreaker: { id: 'voidbreaker', name: 'Cagebreaker', slot: 'weapon', category: 'equipment', baseRarity: 'mythic', unique: true, base: { power: { ember: 3, volt: 3 } }, description: '+3 Flame power and +3 Storm power: those cards deal that much more damage. Forged from the bars of a cage you opened by mercy.' },
};

export const MATERIALS: Record<string, { name: string; description: string; rarity: Rarity }> = {
  neon_scrap: { name: 'Scrap Iron', description: 'Nails, wire and bent hinges. The Forge uses it for everything.', rarity: 'common' },
  ash_silk: { name: 'Ashsilk', description: 'Grey thread spun in the Kingdom of Ash. Used to upgrade finer gear.', rarity: 'uncommon' },
  memory_dust: { name: 'Memory Dust', description: 'What remains when a memory is released. Used in rare recipes.', rarity: 'rare' },
  lattice_shard: { name: 'Cage Shard', description: 'A bar from the cage where ECHO kept stolen memories. Needed to forge the Cagebreaker.', rarity: 'epic' },
};

// Rarity scaling for generated stats.
export const RARITY_MULT: Record<Rarity, number> = {
  common: 1, uncommon: 1.25, rare: 1.6, epic: 2, legendary: 2.5, mythic: 3, eternal: 3.6,
};

export function scaleStats(base: StatBlock, mult: number): StatBlock {
  const out: StatBlock = {};
  if (base.power) {
    out.power = {};
    for (const [k, v] of Object.entries(base.power)) out.power[k as keyof typeof base.power] = Math.max(1, Math.round((v ?? 0) * mult));
  }
  if (base.maxHp) out.maxHp = Math.round(base.maxHp * mult);
  if (base.startBlock) out.startBlock = Math.round(base.startBlock * mult);
  if (base.resonance) out.resonance = base.resonance;
  if (base.mochiGauge) out.mochiGauge = base.mochiGauge;
  return out;
}

// ---------------------------------------------------------------- Loot tables
export interface LootTable {
  id: string;
  tier: 'standard' | 'elite' | 'boss' | 'secret';
  materials: { material: string; min: number; max: number }[];  // guaranteed
  rolls: number;                                                  // chance rolls
  rollChance: number;
  guaranteedMeaningful: boolean;
  pool: { kind: 'item' | 'card'; id: string; weight: number }[];
  signature?: { kind: 'item' | 'card'; id: string }[];            // always dropped (bosses)
  memory?: string;                                                 // boss memory evidence
  rarityWeights: [Rarity, number][];
  resolution?: { materials: { material: string; amount: number }[] }; // extra reward for an Origin resolution
}

export const LOOT_TABLES: Record<string, LootTable> = {
  kr7: {
    id: 'kr7', tier: 'standard', rolls: 2, rollChance: 0.65, guaranteedMeaningful: false,
    materials: [{ material: 'neon_scrap', min: 2, max: 4 }],
    pool: [
      { kind: 'item', id: 'arc_baton', weight: 3 }, { kind: 'item', id: 'heatsink_vest', weight: 3 },
      { kind: 'item', id: 'firmware_core', weight: 2 }, { kind: 'item', id: 'neon_ring', weight: 3 },
      { kind: 'card', id: 'synapse_spike', weight: 1 },
    ],
    rarityWeights: [['common', 40], ['uncommon', 35], ['rare', 18], ['epic', 6], ['legendary', 1]],
    resolution: { materials: [{ material: 'lattice_shard', amount: 1 }, { material: 'memory_dust', amount: 1 }] },
  },
  hollow_king: {
    id: 'hollow_king', tier: 'boss', rolls: 2, rollChance: 0.85, guaranteedMeaningful: true,
    materials: [{ material: 'ash_silk', min: 3, max: 5 }, { material: 'memory_dust', min: 1, max: 2 }],
    pool: [
      { kind: 'item', id: 'ashglass_blade', weight: 3 }, { kind: 'item', id: 'cinder_mantle', weight: 3 },
      { kind: 'item', id: 'hearth_ring', weight: 2 },
    ],
    signature: [{ kind: 'item', id: 'crown_unburnt' }, { kind: 'card', id: 'unburnt_name' }],
    memory: 'ash_inscription',
    rarityWeights: [['rare', 50], ['epic', 35], ['legendary', 15]],
    resolution: { materials: [{ material: 'memory_dust', amount: 2 }] },
  },
};

// ---------------------------------------------------------------- Forge recipes
export interface ForgeRecipe {
  id: string;
  result: string;          // item template
  cost: Record<string, number>;
  requiresFlag?: string;
  description: string;
}

export const FORGE_RECIPES: ForgeRecipe[] = [
  { id: 'r_mochis_promise', result: 'mochis_promise', cost: { neon_scrap: 4, memory_dust: 1 }, description: 'Forge Mochi\'s Oath from scrap iron and memory dust.' },
  { id: 'r_voidbreaker', result: 'voidbreaker', cost: { lattice_shard: 1, memory_dust: 2, neon_scrap: 6 }, requiresFlag: 'wisp_freed', description: 'Forge the Cagebreaker. Needs a shard of a cage you opened by mercy.' },
];

/** Material yield from salvaging an archived item in the forge. */
export const SALVAGE_YIELD: Record<Rarity, Record<string, number>> = {
  common: { neon_scrap: 2 }, uncommon: { neon_scrap: 3 }, rare: { neon_scrap: 2, ash_silk: 2 },
  epic: { ash_silk: 2, memory_dust: 1 }, legendary: { memory_dust: 2 }, mythic: {}, eternal: {},
};

/** Upgrade cost by current item level. */
export function upgradeCost(level: number): Record<string, number> {
  return level < 3 ? { neon_scrap: 3 * level } : { neon_scrap: 3 * level, ash_silk: level - 1 };
}

export const SLOT_LABEL: Record<EquipSlot, string> = {
  weapon: 'Weapon', armour: 'Armour', neuralCore: 'Trinket', memoryRelic: 'Relic', resonanceRing: 'Ring', companionBond: 'Bond Token',
};

for (const p of PACKS) {
  Object.assign(ITEM_TEMPLATES, p.items ?? {});
  Object.assign(MATERIALS, p.materials ?? {});
  Object.assign(LOOT_TABLES, p.lootTables ?? {});
  FORGE_RECIPES.push(...(p.recipes ?? []));
}
