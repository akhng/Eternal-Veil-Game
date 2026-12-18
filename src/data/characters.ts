import type { RelDims } from '../core/types';

// Character registry: Kasumi-9 companions, Reawakened identities and Veil sidekicks.
// Relationship dimensions are hidden narrative variables; each character weights
// them differently and has their own boundaries.
export interface CharacterDef {
  id: string;
  name: string;
  world: 'kasumi' | 'veil' | 'both';
  role: string;
  color: string;
  silhouette: string;
  romanceOpen: boolean;          // whether this character can ever develop romantic feelings
  weights: RelDims;              // how much each dimension matters to them
  stageThresholds: [number, number, number, number, number]; // weighted score for recognition..devotion
  boundaries: string;
  inSlice: boolean;
}

export const CHARACTERS: Record<string, CharacterDef> = {
  mochi: {
    id: 'mochi', name: 'Mochi', world: 'both', role: 'Your puppy. Permanent family.', color: '#ffd9a8',
    silhouette: 'Round, fluffy, ears too big, tail always moving', romanceOpen: false,
    weights: { trust: 1, attachment: 1, understanding: 1, compatibility: 1 }, stageThresholds: [0, 0, 0, 0, 0],
    boundaries: 'Family only — never romantic. Never leaves. Never dies.', inSlice: true,
  },
  gentleman: {
    id: 'gentleman', name: 'The Gentleman', world: 'kasumi', role: 'Reawakened Hollow King. Café owner on Lantern Row.', color: '#d8a24a',
    silhouette: 'Tall, long charcoal coat, ember-gold cravat, a scar like a crown line across the brow', romanceOpen: true,
    weights: { trust: 1.2, attachment: 0.8, understanding: 1.4, compatibility: 0.6 }, stageThresholds: [1, 10, 22, 36, 52],
    boundaries: 'Will not be rushed. Values being understood over being admired. Can remain a devoted friend.', inSlice: true,
  },
  seraphine: {
    id: 'seraphine', name: 'Seraphine', world: 'veil', role: 'Fallen Oathkeeper', color: '#e9e4ff',
    silhouette: 'Broken halo-blade on her back, one gauntlet of white gold', romanceOpen: true,
    weights: { trust: 1.5, attachment: 0.8, understanding: 1, compatibility: 0.7 }, stageThresholds: [1, 12, 25, 40, 58],
    boundaries: 'Oaths first. Will not trust someone who lies to her once.', inSlice: false,
  },
  elara: {
    id: 'elara', name: 'Elara', world: 'veil', role: 'Last Wildspeaker', color: '#6fe39a',
    silhouette: 'Antler-crown of living branches, barefoot, pockets full of seeds', romanceOpen: true,
    weights: { trust: 0.9, attachment: 1.3, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
    boundaries: 'Fascinated by Kasumi-9; dislikes being treated as exotic.', inSlice: false,
  },
  kael: {
    id: 'kael', name: 'Kael', world: 'veil', role: 'Nameless Wanderer', color: '#9aa7b8',
    silhouette: 'Patchwork cloak, blindfold he never explains', romanceOpen: false,
    weights: { trust: 1, attachment: 0.6, understanding: 1.6, compatibility: 0.8 }, stageThresholds: [1, 10, 24, 40, 60],
    boundaries: 'A friendship-only arc: brotherly loyalty, never romance.', inSlice: false,
  },
};
