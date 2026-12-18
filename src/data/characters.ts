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
    id: 'gentleman', name: 'The Gentleman', world: 'kasumi', role: 'Reawakened Hollow King. Café owner on Lantern Row.', color: '#d8a24a',
    silhouette: 'Tall, long charcoal coat, ember-gold cravat, a scar like a crown line across the brow', romanceOpen: true,
    weights: { trust: 1.2, attachment: 0.8, understanding: 1.4, compatibility: 0.6 }, stageThresholds: [1, 10, 22, 36, 52],
    boundaries: 'Will not be rushed. Values being understood over being admired. Can remain a devoted friend.', inSlice: true,
    bio: 'Once Auren, Warden of Hearths. Now he keeps a café warm on Lantern Row and does not know why the window seat matters.',
    combat: {
      title: 'Hearthwarden', element: 'ember', model: 'gentleman',
      passive: { text: 'A fire that does not consume: +1 Ember power and +4 max HP.', stats: { power: { ember: 1 }, maxHp: 4 } },
      ability: { name: 'Hearthkeeper\'s Pour', text: 'Gain 8 Block and apply 2 Burn.', cooldown: 3, line: 'Something warm. You look like you need it.',
        effects: [{ kind: 'block', amount: 8 }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
      combo: { element: 'ember', name: 'Crown of Hearths', text: 'After an Ember card: +10 Ember damage that ignores the Veil\'s ash-absorption.',
        effects: [{ kind: 'damage', amount: 10 }] },
      bond: { stage: 'trust', text: 'Trust: the Pour also heals you for 5.', effects: [{ kind: 'heal', amount: 5 }] },
      cards: ['hearth_and_home'],
    },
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

for (const p of PACKS) Object.assign(CHARACTERS, p.characters ?? {});
