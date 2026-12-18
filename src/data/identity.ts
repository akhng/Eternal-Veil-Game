import type { IdentityDim, StatBlock } from '../core/types';

export const IDENTITY_DIMS: { id: IdentityDim; name: string; trainedBy: string }[] = [
  { id: 'technology', name: 'Technology', trainedBy: 'Volt cards, Neural Breach' },
  { id: 'arcana', name: 'Arcana', trainedBy: 'Any card played in Veil reality' },
  { id: 'instinct', name: 'Instinct', trainedBy: 'Ember cards' },
  { id: 'memory', name: 'Memory', trainedBy: 'Recording evidence in the Echo Archive' },
  { id: 'bond', name: 'Bond', trainedBy: 'Fighting alongside Mochi and companions' },
  { id: 'will', name: 'Will', trainedBy: 'Frost cards, Origin Fractures' },
];

export interface ArchetypeDef { id: string; name: string; dims: [IdentityDim, IdentityDim]; text: string; bonus: StatBlock }

// Hybrid archetypes emerge from the two strongest dimensions. No class lock-in:
// the archetype re-evaluates as the player's behaviour changes.
export const ARCHETYPES: ArchetypeDef[] = [
  { id: 'neon_spellblade', name: 'Neon Spellblade', dims: ['technology', 'arcana'], text: 'Code and incantation are the same language.', bonus: { power: { volt: 1 } } },
  { id: 'chrono_hacker', name: 'Chrono Hacker', dims: ['technology', 'memory'], text: 'Every system remembers. You make it remember wrong.', bonus: { resonance: 0, power: { volt: 1 } } },
  { id: 'void_engineer', name: 'Void Engineer', dims: ['technology', 'will'], text: 'Build the thing. Then build the absence of the thing.', bonus: { startBlock: 3 } },
  { id: 'spirit_runner', name: 'Spirit Runner', dims: ['instinct', 'arcana'], text: 'Fast between worlds, faster within them.', bonus: { power: { ember: 1 } } },
  { id: 'memory_architect', name: 'Memory Architect', dims: ['memory', 'will'], text: 'You build with what others forget.', bonus: { power: { frost: 1 } } },
  { id: 'guardian_two_worlds', name: 'Guardian of Two Worlds', dims: ['bond', 'will'], text: 'You protect what you love on both sides of the Veil.', bonus: { maxHp: 6 } },
  { id: 'ember_duelist', name: 'Ember Duelist', dims: ['instinct', 'technology'], text: 'Street-taught, overclocked, unafraid.', bonus: { power: { ember: 1 } } },
  { id: 'veil_cartographer', name: 'Veil Cartographer', dims: ['arcana', 'memory'], text: 'You map places that only exist when remembered.', bonus: { mochiGauge: 1 } },
];

export const UNFORMED_ARCHETYPE: ArchetypeDef = { id: 'unformed', name: 'Unformed', dims: ['bond', 'memory'], text: 'Your identity has not yet chosen a shape.', bonus: {} };
