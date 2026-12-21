import type { IdentityDim, StatBlock } from '../core/types';

export const IDENTITY_DIMS: { id: IdentityDim; name: string; trainedBy: string }[] = [
  { id: 'technology', name: 'Craft', trainedBy: 'Storm cards, Unlock' },
  { id: 'arcana', name: 'Arcana', trainedBy: 'Any card played in the Dream' },
  { id: 'instinct', name: 'Instinct', trainedBy: 'Flame cards' },
  { id: 'memory', name: 'Memory', trainedBy: 'Recording clues in your Journal' },
  { id: 'bond', name: 'Bond', trainedBy: 'Fighting beside Mochi and your companions' },
  { id: 'will', name: 'Will', trainedBy: 'Frost cards, Breakthroughs' },
];

export interface ArchetypeDef { id: string; name: string; dims: [IdentityDim, IdentityDim]; text: string; bonus: StatBlock }

// Paths emerge from the two strongest dimensions. No class lock-in:
// the Path re-evaluates as the player's behaviour changes.
export const ARCHETYPES: ArchetypeDef[] = [
  { id: 'neon_spellblade', name: 'The Artificer', dims: ['technology', 'arcana'], text: 'You mend the waking world with dream-logic. Your Storm cards deal +1 damage.', bonus: { power: { volt: 1 } } },
  { id: 'chrono_hacker', name: 'The Cipher', dims: ['technology', 'memory'], text: 'You see how every piece fits. Your Storm cards deal +1 damage.', bonus: { resonance: 0, power: { volt: 1 } } },
  { id: 'void_engineer', name: 'The Ironwright', dims: ['technology', 'will'], text: 'You build, and you endure. Start every battle with 3 Block.', bonus: { startBlock: 3 } },
  { id: 'spirit_runner', name: 'The Wanderer', dims: ['instinct', 'arcana'], text: 'You move by instinct, waking or dreaming. Your Flame cards deal +1 damage.', bonus: { power: { ember: 1 } } },
  { id: 'memory_architect', name: 'The Keeper', dims: ['memory', 'will'], text: 'You hold on to what others let go. Your Frost cards deal +1 damage.', bonus: { power: { frost: 1 } } },
  { id: 'guardian_two_worlds', name: 'The Warden', dims: ['bond', 'will'], text: 'You stand between your people and harm, on both sides. +6 max HP.', bonus: { maxHp: 6 } },
  { id: 'ember_duelist', name: 'The Duelist', dims: ['instinct', 'technology'], text: 'Bold, fast, first to strike. Your Flame cards deal +1 damage.', bonus: { power: { ember: 1 } } },
  { id: 'veil_cartographer', name: 'The Seer', dims: ['arcana', 'memory'], text: 'You find places that exist only while someone remembers them. Mochi starts every battle with 1 gauge.', bonus: { mochiGauge: 1 } },
];

export const UNFORMED_ARCHETYPE: ArchetypeDef = { id: 'unformed', name: 'Unwritten', dims: ['bond', 'memory'], text: 'No Path yet. Your two strongest dispositions will choose one. No bonus.', bonus: {} };
