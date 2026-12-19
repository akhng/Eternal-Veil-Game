import type { IdentityDim, StatBlock } from '../core/types';

export const IDENTITY_DIMS: { id: IdentityDim; name: string; trainedBy: string }[] = [
  { id: 'technology', name: 'Know-how', trainedBy: 'Spark cards, Quick Fix' },
  { id: 'arcana', name: 'Imagination', trainedBy: 'Any card played in the Dream' },
  { id: 'instinct', name: 'Gut Feeling', trainedBy: 'Warmth cards' },
  { id: 'memory', name: 'Memory', trainedBy: 'Writing clues in your Notebook' },
  { id: 'bond', name: 'Friendship', trainedBy: 'Fighting beside Mochi and friends' },
  { id: 'will', name: 'Willpower', trainedBy: 'Calm cards, Breakthroughs' },
];

export interface ArchetypeDef { id: string; name: string; dims: [IdentityDim, IdentityDim]; text: string; bonus: StatBlock }

// Personality types emerge from the two strongest dimensions. No class lock-in:
// the personality type re-evaluates as the player's behaviour changes.
export const ARCHETYPES: ArchetypeDef[] = [
  { id: 'neon_spellblade', name: 'The Tinkerer', dims: ['technology', 'arcana'], text: 'You fix real things with dreamy ideas.', bonus: { power: { volt: 1 } } },
  { id: 'chrono_hacker', name: 'The Puzzle Solver', dims: ['technology', 'memory'], text: 'You remember how everything fits together.', bonus: { resonance: 0, power: { volt: 1 } } },
  { id: 'void_engineer', name: 'The Builder', dims: ['technology', 'will'], text: 'You keep going until it works.', bonus: { startBlock: 3 } },
  { id: 'spirit_runner', name: 'The Free Spirit', dims: ['instinct', 'arcana'], text: 'Quick on your feet, awake or dreaming.', bonus: { power: { ember: 1 } } },
  { id: 'memory_architect', name: 'The Keeper', dims: ['memory', 'will'], text: 'You hold on to what others forget.', bonus: { power: { frost: 1 } } },
  { id: 'guardian_two_worlds', name: 'The Protector', dims: ['bond', 'will'], text: 'You look after the people you love, awake and in the Dream.', bonus: { maxHp: 6 } },
  { id: 'ember_duelist', name: 'The Go-Getter', dims: ['instinct', 'technology'], text: 'Bold, quick and never scared to try.', bonus: { power: { ember: 1 } } },
  { id: 'veil_cartographer', name: 'The Daydreamer', dims: ['arcana', 'memory'], text: 'You find places that only exist when someone remembers them.', bonus: { mochiGauge: 1 } },
];

export const UNFORMED_ARCHETYPE: ArchetypeDef = { id: 'unformed', name: 'Still Growing', dims: ['bond', 'memory'], text: 'Your personality is still finding its shape.', bonus: {} };
