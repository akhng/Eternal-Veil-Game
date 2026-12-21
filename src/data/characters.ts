import type { RelDims, Effect, ElementId, StatBlock, RelStage } from '../core/types';
import { PACKS } from './packs';

/**
 * A companion's combat identity. Companions fight beside you (one active at a time, plus
 * Mochi, who is always there). They are never targeted and cannot fall: their power is
 * an ability on a cooldown, a passive bonus, signature cards and a combination attack.
 */
export interface CompanionCombatDef {
  title: string;                       // individual combat identity
  element: ElementId;
  passive: { text: string; stats: StatBlock };
  ability: { name: string; text: string; cooldown: number; line: string; effects: Effect[] };
  /** Signature combination: use the ability right after playing a card of `element`. */
  combo: { element: ElementId; name: string; text: string; effects: Effect[] };
  /** Relationship-based upgrade: unlocked at this stage (a friendship stage, so it never requires romance). */
  bond: { stage: RelStage; text: string; effects: Effect[] };
  cards: string[];                     // signature cards added to your deck when they join
  model: string;                       // render model key for battle
}

// Character registry: Kasumi companions, woken-up bosses and Dream friends.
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
  /** Personal note shown in Bonds (who they are now). */
  bio?: string;
  combat?: CompanionCombatDef;
}

export const CHARACTERS: Record<string, CharacterDef> = {
  mochi: {
    id: 'mochi', name: 'Mochi', world: 'both', role: 'Your puppy. Family, for good.', color: '#ffd9a8',
    silhouette: 'Round, fluffy, ears too big, tail never still', romanceOpen: false,
    weights: { trust: 1, attachment: 1, understanding: 1, compatibility: 1 }, stageThresholds: [0, 0, 0, 0, 0],
    boundaries: 'Family only — never romantic. Never leaves. Never dies.', inSlice: true,
  },
  gentleman: {
    id: 'gentleman', name: 'The Gentleman', world: 'kasumi', role: 'Once the Hollow King. Now keeps a café on Lantern Street.', color: '#d8a24a',
    silhouette: 'Tall, long grey coat, gold scarf, a faint scar like a crown across his brow', romanceOpen: true,
    weights: { trust: 1.2, attachment: 0.8, understanding: 1.4, compatibility: 0.6 }, stageThresholds: [1, 10, 22, 36, 52],
    boundaries: 'Will not be rushed. Would rather be understood than admired. Content to remain a close friend.', inSlice: true,
    bio: 'Once Auren, Keeper of the Fire. Now he keeps a café warm on Lantern Street, and holds the window seat without knowing why.',
    combat: {
      title: 'Keeper of the Fire', element: 'ember', model: 'gentleman',
      passive: { text: 'Your Flame cards deal +1 damage, and you have +4 max HP.', stats: { power: { ember: 1 }, maxHp: 4 } },
      ability: { name: 'Banked Embers', text: 'Gain 8 Block and apply 2 Burning to the enemy (2 damage at the start of its turn, then 1). Ready again after 3 turns; Block grows 10% per companion level.', cooldown: 3, line: 'Something warm. You look like you need it.',
        effects: [{ kind: 'block', amount: 8 }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
      combo: { element: 'ember', name: 'Crown of the Fire', text: 'Use Banked Embers right after a Flame card to also deal 10 damage. It has no element, so enemies that feed on fire cannot absorb it.',
        effects: [{ kind: 'damage', amount: 10 }] },
      bond: { stage: 'trust', text: 'At Trust: Banked Embers also heals you for 5 HP.', effects: [{ kind: 'heal', amount: 5 }] },
      cards: ['hearth_and_home'],
    },
  },
  seraphine: {
    id: 'seraphine', name: 'Seraphine', world: 'veil', role: 'A knight who broke her oath', color: '#e9e4ff',
    silhouette: 'A broken sword on her back, one white-gold glove', romanceOpen: true,
    weights: { trust: 1.5, attachment: 0.8, understanding: 1, compatibility: 0.7 }, stageThresholds: [1, 12, 25, 40, 58],
    boundaries: 'Oaths first. Will not trust anyone who lies to her, even once.', inSlice: false,
  },
  elara: {
    id: 'elara', name: 'Elara', world: 'veil', role: 'The last who still speaks with the wood', color: '#6fe39a',
    silhouette: 'A crown of living branches, bare feet, pockets full of seeds', romanceOpen: true,
    weights: { trust: 0.9, attachment: 1.3, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
    boundaries: 'Loves Kasumi; despises being treated as a curiosity.', inSlice: false,
  },
  kael: {
    id: 'kael', name: 'Kael', world: 'veil', role: 'A wanderer with no name', color: '#9aa7b8',
    silhouette: 'A patchwork cloak, and a blindfold he never explains', romanceOpen: false,
    weights: { trust: 1, attachment: 0.6, understanding: 1.6, compatibility: 0.8 }, stageThresholds: [1, 10, 24, 40, 60],
    boundaries: 'Friendship only: loyal as kin, never romance.', inSlice: false,
  },
};

for (const p of PACKS) Object.assign(CHARACTERS, p.characters ?? {});
