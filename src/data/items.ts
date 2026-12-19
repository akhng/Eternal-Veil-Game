import type { ItemTemplate, Rarity, StatBlock, EquipSlot } from '../core/types';
import { PACKS } from './packs';

export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  // ---- starter kit
  street_knuckles: { id: 'street_knuckles', name: 'Wooden Spoon', slot: 'weapon', category: 'equipment', baseRarity: 'common', base: { power: { ember: 1 } }, description: 'It has stirred a thousand pots. Still going.' },
  thrift_jacket: { id: 'thrift_jacket', name: 'Hand-Me-Down Jacket', slot: 'armour', category: 'equipment', baseRarity: 'common', base: { maxHp: 4 }, description: 'Two sizes too big. Warm.' },

  // ---- Finds in town
  arc_baton: { id: 'arc_baton', name: 'Referee\'s Whistle', slot: 'weapon', category: 'equipment', baseRarity: 'uncommon', base: { power: { volt: 2 } }, description: 'From the lost-and-found box. Someone scratched their name off.' },
  heatsink_vest: { id: 'heatsink_vest', name: 'Puffy Raincoat', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 8, startBlock: 2 }, description: 'Patched at the elbows. Keeps out rain and worry.' },
  firmware_core: { id: 'firmware_core', name: 'Old Music Player', slot: 'neuralCore', category: 'equipment', baseRarity: 'rare', base: { power: { volt: 2, frost: 1 }, resonance: 0 }, description: 'Scratched and warm. It only plays three songs.' },
  neon_ring: { id: 'neon_ring', name: 'Night-Market Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'common', base: { power: { ember: 1 } }, description: 'A plastic ring from a sweet stall. Mochi keeps sniffing it.' },

  // ---- Finds in the Dream
  ashglass_blade: { id: 'ashglass_blade', name: 'Chipped Mug', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { ember: 2, frost: 1 } }, description: 'Hot cocoa or cold water, it doesn\'t mind. The chip is lucky.' },
  cinder_mantle: { id: 'cinder_mantle', name: 'Lucky Scarf', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 12 }, description: 'Knitted by someone kind. It still smells of their kitchen.' },
  hearth_ring: { id: 'hearth_ring', name: 'Grandma\'s Thimble', slot: 'resonanceRing', category: 'equipment', baseRarity: 'epic', base: { power: { frost: 2 }, mochiGauge: 1 }, description: 'Small, safe and always a little warm. Mochi likes sleeping on it.' },

  // ---- Unique keepsakes from bosses and friends (always kept safe)
  crown_unburnt: { id: 'crown_unburnt', name: 'Paper Crown', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { ember: 2, frost: 2 }, maxHp: 6 }, description: 'The Hollow King\'s crown. He isn\'t hollow any more.' },
  mochis_promise: { id: 'mochis_promise', name: 'Mochi\'s Promise', slot: 'companionBond', category: 'companionTreasure', baseRarity: 'epic', unique: true, base: { mochiGauge: 1, maxHp: 5 }, description: 'A chewed collar tag. It says, in tooth marks: "I\'m not going anywhere."', living: { tracks: 'mochi', label: 'Grows each time Mochi helps you in battle', perLevel: 4, maxLevel: 5, narrative: { flag: 'mochi_origin_known', text: 'The tag remembers what Mochi is. It glows faintly gold.', bonus: { mochiGauge: 1, maxHp: 6 } } } },
  chrono_prism: { id: 'chrono_prism', name: 'Kitchen Egg Timer', slot: 'neuralCore', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { aether: 2, radiance: 1 }, resonance: 0 }, description: 'Turn it and wait. Good things take time.', living: { tracks: 'element', element: 'aether', label: 'Grows each time you play a Patience card', perLevel: 6, maxLevel: 5 } },
  memory_of_dawn: { id: 'memory_of_dawn', name: 'Sunrise Photo', slot: 'memoryRelic', category: 'relic', baseRarity: 'mythic', unique: true, base: { power: { radiance: 2, verdance: 2 }, maxHp: 8 }, description: 'A faded photo of a sunrise. It still feels warm.', living: { tracks: 'reality', label: 'Grows each time you daydream or wake up', perLevel: 5, maxLevel: 5, narrative: { flag: 'parent_truth', text: 'Now you can see your parent in it, watching the sunrise.', bonus: { maxHp: 8, startBlock: 2 } } } },
  hearth_cup: { id: 'hearth_cup', name: 'The Second Cup', slot: 'companionBond', category: 'companionTreasure', baseRarity: 'epic', unique: true, base: { power: { ember: 1 }, maxHp: 4 }, description: 'The Gentleman\'s spare cup. He insists you keep it.', living: { tracks: 'companion', label: 'Grows each time a friend fights beside you', perLevel: 3, maxLevel: 5 } },
  voidbreaker: { id: 'voidbreaker', name: 'Fix-Everything Hammer', slot: 'weapon', category: 'equipment', baseRarity: 'mythic', unique: true, base: { power: { ember: 3, volt: 3 } }, description: 'Made from a cage you opened with kindness. It fixes what you can\'t see.' },
};

export const MATERIALS: Record<string, { name: string; description: string; rarity: Rarity }> = {
  neon_scrap: { name: 'Odds and Ends', description: 'Buttons, string and bottle caps.', rarity: 'common' },
  ash_silk: { name: 'Ash Yarn', description: 'Soft yarn from the Kingdom of Ash.', rarity: 'uncommon' },
  memory_dust: { name: 'Memory Dust', description: 'What is left when you gently let a memory go.', rarity: 'rare' },
  lattice_shard: { name: 'Cage Piece', description: 'A piece of the cage ECHO kept memories in.', rarity: 'epic' },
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
  { id: 'r_mochis_promise', result: 'mochis_promise', cost: { neon_scrap: 4, memory_dust: 1 }, description: 'A promise, made from odds and ends and a little memory.' },
  { id: 'r_voidbreaker', result: 'voidbreaker', cost: { lattice_shard: 1, memory_dust: 2, neon_scrap: 6 }, requiresFlag: 'wisp_freed', description: 'Needs a piece of a cage you opened with kindness.' },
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
  weapon: 'Tool', armour: 'Coat', neuralCore: 'Pocket Gadget', memoryRelic: 'Keepsake', resonanceRing: 'Ring', companionBond: 'Friendship Token',
};

for (const p of PACKS) {
  Object.assign(ITEM_TEMPLATES, p.items ?? {});
  Object.assign(MATERIALS, p.materials ?? {});
  Object.assign(LOOT_TABLES, p.lootTables ?? {});
  FORGE_RECIPES.push(...(p.recipes ?? []));
}
