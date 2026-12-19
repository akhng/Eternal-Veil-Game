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
    id: 'mochi', name: 'Mochi', world: 'both', role: 'Your puppy. Permanent family.', color: '#ffd9a8',
    silhouette: 'Round, fluffy, ears too big, tail always moving', romanceOpen: false,
    weights: { trust: 1, attachment: 1, understanding: 1, compatibility: 1 }, stageThresholds: [0, 0, 0, 0, 0],
    boundaries: 'Family only — never romantic. Never leaves. Never dies.', inSlice: true,
  },
  gentleman: {
    id: 'gentleman', name: 'The Gentleman', world: 'kasumi', role: 'Was the Hollow King. Now runs a café on Lantern Street.', color: '#d8a24a',
    silhouette: 'Tall, long grey coat, gold scarf, a faint scar like a crown across his brow', romanceOpen: true,
    weights: { trust: 1.2, attachment: 0.8, understanding: 1.4, compatibility: 0.6 }, stageThresholds: [1, 10, 22, 36, 52],
    boundaries: 'Won\'t be rushed. Would rather be understood than admired. Happy to stay a close friend.', inSlice: true,
    bio: 'Once Auren, Keeper of the Fire. Now he keeps a café warm on Lantern Street, and saves the window seat without knowing why.',
    combat: {
      title: 'Fire Keeper', element: 'ember', model: 'gentleman',
      passive: { text: 'A fire that warms, not burns: +1 Warmth power and +4 max HP.', stats: { power: { ember: 1 }, maxHp: 4 } },
      ability: { name: 'A Fresh Pour', text: 'Gain 8 Block and give Heated 2.', cooldown: 3, line: 'Something warm. You look like you need it.',
        effects: [{ kind: 'block', amount: 8 }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
      combo: { element: 'ember', name: 'Crown of the Fire', text: 'After a Warmth card: +10 Warmth damage, even where ash soaks up fire.',
        effects: [{ kind: 'damage', amount: 10 }] },
      bond: { stage: 'trust', text: 'Trust: the Pour also heals you for 5.', effects: [{ kind: 'heal', amount: 5 }] },
      cards: ['hearth_and_home'],
    },
  },
  seraphine: {
    id: 'seraphine', name: 'Seraphine', world: 'veil', role: 'A knight who broke her promise', color: '#e9e4ff',
    silhouette: 'A broken sword on her back, one white-gold glove', romanceOpen: true,
    weights: { trust: 1.5, attachment: 0.8, understanding: 1, compatibility: 0.7 }, stageThresholds: [1, 12, 25, 40, 58],
    boundaries: 'Promises first. Won\'t trust anyone who lies to her, even once.', inSlice: false,
  },
  elara: {
    id: 'elara', name: 'Elara', world: 'veil', role: 'The last one who talks to the woods', color: '#6fe39a',
    silhouette: 'A crown of living branches, bare feet, pockets full of seeds', romanceOpen: true,
    weights: { trust: 0.9, attachment: 1.3, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
    boundaries: 'Loves the town of Kasumi; hates being treated like a curiosity.', inSlice: false,
  },
  kael: {
    id: 'kael', name: 'Kael', world: 'veil', role: 'A wanderer with no name', color: '#9aa7b8',
    silhouette: 'Patchwork cloak, a blindfold he never explains', romanceOpen: false,
    weights: { trust: 1, attachment: 0.6, understanding: 1.6, compatibility: 0.8 }, stageThresholds: [1, 10, 24, 40, 60],
    boundaries: 'Friends only: loyal like family, never romance.', inSlice: false,
  },
};

for (const p of PACKS) Object.assign(CHARACTERS, p.characters ?? {});
