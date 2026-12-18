import type { CardDef, ComboDef } from '../core/types';

// ------------------------------------------------------------------------------------
// Card registry. Every card has a face per reality: the same memory behaves differently
// in Kasumi-9 and in the Veil (Reality Weaving).
// ------------------------------------------------------------------------------------
export const CARDS: Record<string, CardDef> = {
  neon_cinder: {
    id: 'neon_cinder', name: 'Neon Cinder', element: 'ember', discipline: 'instinct', cost: 1, rarity: 'common',
    origin: 'A night-market grill on Lantern Row',
    memory: 'Your parent buying you skewers the night the power grid failed.',
    personality: 'Impatient. Warm. Hits first and apologises later.',
    faces: {
      kasumi: { text: 'Deal 6 Ember damage.', effects: [{ kind: 'damage', amount: 6, element: 'ember' }] },
      veil: { text: 'Deal 4 Ember damage. Apply 2 Burn.', effects: [{ kind: 'damage', amount: 4, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'veilkindled_cinder', condition: { uses: 3, reality: 'veil', label: 'Play this card 3 times in the Veil' } },
  },
  stillwater_ward: {
    id: 'stillwater_ward', name: 'Stillwater Ward', element: 'frost', discipline: 'memory', cost: 1, rarity: 'common',
    origin: 'The frozen koi pond behind your old school',
    memory: 'The afternoon everything was quiet enough to think.',
    personality: 'Patient. Protective. Remembers everything.',
    faces: {
      kasumi: { text: 'Gain 7 Block. Apply 1 Chill (enemy deals 25% less next attack).', effects: [{ kind: 'block', amount: 7 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 5 Frost damage. Apply 1 Chill. Preserve: halts memory-burning regeneration.', effects: [{ kind: 'damage', amount: 5, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
    },
    evolvesTo: { cardId: 'glacial_memory', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  synapse_spike: {
    id: 'synapse_spike', name: 'Synapse Spike', element: 'volt', discipline: 'tech', cost: 1, rarity: 'common',
    origin: 'A bootleg neural jack from the Undercity',
    memory: 'The first time you heard a machine think.',
    personality: 'Fast, nervous, brilliant.',
    faces: {
      kasumi: { text: 'Deal 5 Volt damage (x2 vs Cybernetic). Interrupt a Tech intent.', effects: [{ kind: 'damage', amount: 5, element: 'volt', vsTag: { tag: 'cybernetic', mult: 2 } }, { kind: 'interrupt', tags: ['tech'] }] },
      veil: { text: 'Deal 3 Volt damage. Strip all Block. Interrupt an Arcane intent.', effects: [{ kind: 'damage', amount: 3, element: 'volt' }, { kind: 'stripBlock' }, { kind: 'interrupt', tags: ['arcane'] }] },
    },
    evolvesTo: { cardId: 'neural_lance', condition: { uses: 4, label: 'Play this card 4 times' } },
  },

  // -------- Evolutions (earned through behaviour, not bought)
  veilkindled_cinder: {
    id: 'veilkindled_cinder', name: 'Veil-Kindled Cinder', element: 'ember', discipline: 'spirit', cost: 1, rarity: 'rare',
    origin: 'Neon Cinder, carried across the Veil until it learned a second language',
    memory: 'The same skewers. Now you remember the song that was playing.',
    personality: 'Still impatient. Now kind about it.',
    faces: {
      kasumi: { text: 'Deal 8 Ember damage.', effects: [{ kind: 'damage', amount: 8, element: 'ember' }] },
      veil: { text: 'Deal 5 Ember damage. Apply 3 Burn.', effects: [{ kind: 'damage', amount: 5, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }] },
    },
  },
  glacial_memory: {
    id: 'glacial_memory', name: 'Glacial Memory', element: 'frost', discipline: 'memory', cost: 1, rarity: 'rare',
    origin: 'Stillwater Ward, deepened by repetition',
    memory: 'You can now remember the koi by name.',
    personality: 'Unshakeable.',
    faces: {
      kasumi: { text: 'Gain 10 Block. Apply 1 Chill.', effects: [{ kind: 'block', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 7 Frost damage. Apply 1 Chill. Preserve.', effects: [{ kind: 'damage', amount: 7, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
    },
  },
  neural_lance: {
    id: 'neural_lance', name: 'Neural Lance', element: 'volt', discipline: 'tech', cost: 1, rarity: 'rare',
    origin: 'Synapse Spike, rewritten by your own hands',
    memory: 'The machine thought back. You answered.',
    personality: 'Precise. A little arrogant.',
    faces: {
      kasumi: { text: 'Deal 7 Volt damage (x2 vs Cybernetic). Interrupt a Tech intent.', effects: [{ kind: 'damage', amount: 7, element: 'volt', vsTag: { tag: 'cybernetic', mult: 2 } }, { kind: 'interrupt', tags: ['tech'] }] },
      veil: { text: 'Deal 5 Volt damage. Strip all Block. Interrupt an Arcane intent. Draw 1.', effects: [{ kind: 'damage', amount: 5, element: 'volt' }, { kind: 'stripBlock' }, { kind: 'interrupt', tags: ['arcane'] }, { kind: 'draw', amount: 1 }] },
    },
  },

  // -------- Unique boss card
  unburnt_name: {
    id: 'unburnt_name', name: 'The Unburnt Name', element: 'ember', discipline: 'divine', cost: 2, rarity: 'legendary',
    origin: 'The Hollow King\'s last memory, given freely',
    memory: 'A king who once warmed his people instead of himself.',
    personality: 'Regal. Grieving. Generous.',
    companion: 'gentleman',
    faces: {
      kasumi: { text: 'Deal 12 Ember damage. Gain 6 Block.', effects: [{ kind: 'damage', amount: 12, element: 'ember' }, { kind: 'block', amount: 6 }] },
      veil: { text: 'Deal 9 Ember damage. Apply 3 Burn. Gain 1 Resonance.', effects: [{ kind: 'damage', amount: 9, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }, { kind: 'resonance', amount: 1 }] },
    },
  },
};

/** The deck a new protagonist starts with. */
export const STARTER_DECK: string[] = [
  'neon_cinder', 'neon_cinder', 'neon_cinder', 'neon_cinder',
  'stillwater_ward', 'stillwater_ward', 'stillwater_ward',
  'synapse_spike', 'synapse_spike', 'synapse_spike',
];

// ------------------------------------------------------------------------------------
// Combination registry. Triggered when two different elements are played consecutively
// in the same turn. Order independent. Scales by adding entries; nothing is hard-coded.
// Entries whose elements are not yet playable are registered for future content.
// ------------------------------------------------------------------------------------
export const COMBOS: ComboDef[] = [
  { id: 'shattering_nova', name: 'Shattering Nova', elements: ['ember', 'frost'], text: 'Thermal shock: +8 damage and shatter all enemy Block.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 8 }] },
  { id: 'overclock_flare', name: 'Overclock Flare', elements: ['ember', 'volt'], text: 'Overclocked heat: +5 damage and gain 1 Resonance.', effects: [{ kind: 'damage', amount: 5 }, { kind: 'resonance', amount: 1 }] },
  { id: 'cryo_lattice', name: 'Cryo Lattice', elements: ['frost', 'volt'], text: 'A superconducting lattice: gain 8 Block and Stagger a charging enemy.', effects: [{ kind: 'block', amount: 8 }, { kind: 'interrupt', tags: ['charging'] }] },
  { id: 'ghostfire_lattice', name: 'Ghostfire Lattice', elements: ['ember', 'volt'], reality: 'veil', text: 'In the Veil, Volt-lit embers become ghostfire: additionally apply 2 Burn.', effects: [{ kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
  // Registered for later phases (elements not yet playable in the slice):
  { id: 'living_sacrifice', name: 'Living Sacrifice', elements: ['blood', 'verdance'], text: 'Spend vitality to regrow it twice over.', effects: [{ kind: 'heal', amount: 10 }] },
  { id: 'reality_collapse', name: 'Reality Collapse', elements: ['aether', 'void'], text: 'Fold the battlefield in on the enemy.', effects: [{ kind: 'damage', amount: 14 }] },
  { id: 'temporal_overload', name: 'Temporal Overload', elements: ['volt', 'aether'], text: 'Accelerate time on your side only.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
  { id: 'sacrificial_revelation', name: 'Sacrificial Revelation', elements: ['radiance', 'blood'], text: 'Truth, paid for: expose the enemy.', effects: [{ kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
  { id: 'temporal_rift', name: 'Temporal Rift', elements: ['frost', 'aether'], text: 'Freeze a moment and step around it.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging'] }] },
];
