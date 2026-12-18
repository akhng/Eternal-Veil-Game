import type { CardDef, ComboDef } from '../core/types';
import { PACKS } from './packs';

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


  // -------- Awakened elements (granted by the realms of the Veil)
  pavement_bloom: {
    id: 'pavement_bloom', name: 'Pavement Bloom', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'uncommon',
    origin: 'A dandelion that grew through the maglev platform', memory: 'Your parent stopping a whole commute to point at one flower.',
    personality: 'Stubborn in the gentlest possible way.',
    faces: {
      kasumi: { text: 'Heal 4. Gain Regrowth 2 (heal at the start of your turn).', effects: [{ kind: 'heal', amount: 4 }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
      veil: { text: 'Gain 6 Block. Gain Regrowth 3.', effects: [{ kind: 'block', amount: 6 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
    },
    evolvesTo: { cardId: 'world_tree_seed', condition: { uses: 4, reality: 'veil', label: 'Play this card 4 times in the Veil' } },
  },
  world_tree_seed: {
    id: 'world_tree_seed', name: 'World-Tree Seed', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'epic',
    origin: 'Pavement Bloom, planted in memory-soil', memory: 'The flower again — and every flower it became.',
    personality: 'Patient on a geological scale.',
    faces: {
      kasumi: { text: 'Heal 6. Gain Regrowth 3. Deal 4 Verdance damage.', effects: [{ kind: 'heal', amount: 6 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }, { kind: 'damage', amount: 4, element: 'verdance' }] },
      veil: { text: 'Gain 9 Block. Gain Regrowth 4.', effects: [{ kind: 'block', amount: 9 }, { kind: 'status', status: 'regrowth', stacks: 4, target: 'player' }] },
    },
  },
  null_pocket: {
    id: 'null_pocket', name: 'Null Pocket', element: 'void', discipline: 'tech', cost: 1, rarity: 'uncommon',
    origin: 'A dead zone in Kasumi-9 where no signal reaches', memory: 'The one place in the city where no one could find you.',
    personality: 'Quiet. Too quiet. Likes it that way.',
    faces: {
      kasumi: { text: 'Shatter all Block. Deal 5 Void damage. Disrupt (its next Block, heal or regeneration fails).', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 5, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 8 Void damage. Disrupt.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'event_horizon', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  event_horizon: {
    id: 'event_horizon', name: 'Event Horizon', element: 'void', discipline: 'tech', cost: 1, rarity: 'epic',
    origin: 'Null Pocket, widened until light could not leave', memory: 'You stopped hiding there. You started keeping things safe there.',
    personality: 'Absolute.',
    faces: {
      kasumi: { text: 'Shatter all Block. Deal 8 Void damage. Disrupt 2.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 2, target: 'enemy' }] },
      veil: { text: 'Deal 11 Void damage. Disrupt.', effects: [{ kind: 'damage', amount: 11, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
    },
  },
  heartprice: {
    id: 'heartprice', name: 'Heartprice', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'uncommon',
    origin: 'The memory-pawn shops of the Synapse Exchange', memory: 'The day you almost sold the memory of your parent\'s voice. You didn\'t.',
    personality: 'Reckless, generous, all-in.',
    faces: {
      kasumi: { text: 'Lose 3 HP. Deal 11 Blood damage.', effects: [{ kind: 'selfDamage', amount: 3 }, { kind: 'damage', amount: 11, element: 'blood' }] },
      veil: { text: 'Deal 7 Blood damage. Heal half the damage dealt.', effects: [{ kind: 'damage', amount: 7, element: 'blood', drain: 0.5 }] },
    },
    evolvesTo: { cardId: 'crimson_vow', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  crimson_vow: {
    id: 'crimson_vow', name: 'Crimson Vow', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'epic',
    origin: 'Heartprice, paid in full', memory: 'You kept the voice. You kept everything.',
    personality: 'Fierce and kind in the same breath.',
    faces: {
      kasumi: { text: 'Lose 3 HP. Deal 15 Blood damage.', effects: [{ kind: 'selfDamage', amount: 3 }, { kind: 'damage', amount: 15, element: 'blood' }] },
      veil: { text: 'Deal 10 Blood damage. Heal half the damage dealt.', effects: [{ kind: 'damage', amount: 10, element: 'blood', drain: 0.5 }] },
    },
  },
  truthlight: {
    id: 'truthlight', name: 'Truthlight', element: 'radiance', discipline: 'divine', cost: 1, rarity: 'uncommon',
    origin: 'A broken billboard that only ever showed the time', memory: 'The one sign in Kasumi-9 that never lied to you.',
    personality: 'Honest to a fault. Occasionally blinding.',
    faces: {
      kasumi: { text: 'Deal 4 Radiance damage. Reveal its next 2 intents.', effects: [{ kind: 'damage', amount: 4, element: 'radiance' }, { kind: 'reveal', turns: 2 }] },
      veil: { text: 'Deal 6 Radiance damage. Expose (it takes +25% from the next hit).', effects: [{ kind: 'damage', amount: 6, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'dawn_verdict', condition: { uses: 4, reality: 'veil', label: 'Play this card 4 times in the Veil' } },
  },
  dawn_verdict: {
    id: 'dawn_verdict', name: 'Dawn Verdict', element: 'radiance', discipline: 'divine', cost: 1, rarity: 'epic',
    origin: 'Truthlight, spoken aloud at last', memory: 'The sign is still broken. You fixed the clock.',
    personality: 'Serene. Final.',
    faces: {
      kasumi: { text: 'Deal 7 Radiance damage. Reveal its next 3 intents.', effects: [{ kind: 'damage', amount: 7, element: 'radiance' }, { kind: 'reveal', turns: 3 }] },
      veil: { text: 'Deal 9 Radiance damage. Expose 2.', effects: [{ kind: 'damage', amount: 9, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
    },
  },
  stopped_clock: {
    id: 'stopped_clock', name: 'Stopped Clock', element: 'aether', discipline: 'memory', cost: 1, rarity: 'uncommon',
    origin: 'Your parent\'s wristwatch, frozen at 03:12', memory: 'It stopped the night they died. It has been right twice a day ever since.',
    personality: 'Melancholy, precise, unhurried.',
    faces: {
      kasumi: { text: 'Draw 2. Gain 1 Resonance.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
      veil: { text: 'Delay: its current intent is pushed into next turn. Draw 1.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 1 }] },
    },
    evolvesTo: { cardId: 'chrono_fold', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  chrono_fold: {
    id: 'chrono_fold', name: 'Chrono Fold', element: 'aether', discipline: 'memory', cost: 1, rarity: 'epic',
    origin: 'Stopped Clock, wound again', memory: 'The watch ticks now. You did not fix it. Something forgave it.',
    personality: 'Calm at the centre of every storm.',
    faces: {
      kasumi: { text: 'Draw 2. Gain 2 Resonance.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 2 }] },
      veil: { text: 'Delay its intent. Draw 2. Deal 5 Aether damage.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 2 }, { kind: 'damage', amount: 5, element: 'aether' }] },
    },
  },

  // -------- Companion signature cards
  hearth_and_home: {
    id: 'hearth_and_home', name: 'Hearth and Home', element: 'ember', discipline: 'divine', cost: 1, rarity: 'rare',
    origin: 'The Gentleman\'s café, the hour before opening', memory: 'Two cups. One of them was always for you.',
    personality: 'Courteous. Quietly fierce.', companion: 'gentleman',
    faces: {
      kasumi: { text: 'Gain 6 Block. Deal 5 Ember damage.', effects: [{ kind: 'block', amount: 6 }, { kind: 'damage', amount: 5, element: 'ember' }] },
      veil: { text: 'Gain 6 Block. Apply 2 Burn. Heal 3.', effects: [{ kind: 'block', amount: 6 }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }, { kind: 'heal', amount: 3 }] },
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
  // Awakened-element resonances:
  { id: 'living_sacrifice', name: 'Living Sacrifice', elements: ['blood', 'verdance'], text: 'Spend vitality to regrow it twice over.', effects: [{ kind: 'heal', amount: 10 }] },
  { id: 'reality_collapse', name: 'Reality Collapse', elements: ['aether', 'void'], text: 'Fold the battlefield in on the enemy.', effects: [{ kind: 'damage', amount: 14 }] },
  { id: 'temporal_overload', name: 'Temporal Overload', elements: ['volt', 'aether'], text: 'Accelerate time on your side only.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
  { id: 'sacrificial_revelation', name: 'Sacrificial Revelation', elements: ['radiance', 'blood'], text: 'Truth, paid for: expose the enemy.', effects: [{ kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
  { id: 'temporal_rift', name: 'Temporal Rift', elements: ['frost', 'aether'], text: 'Freeze a moment and step around it.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging'] }] },
  { id: 'wildfire_bloom', name: 'Wildfire Bloom', elements: ['ember', 'verdance'], text: 'Fire that feeds the forest: apply 3 Burn and gain Regrowth 2.', effects: [{ kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
  { id: 'absolute_zero', name: 'Absolute Zero', elements: ['frost', 'void'], text: 'Remove every trace of heat: +9 damage and Chill 2.', effects: [{ kind: 'damage', amount: 9 }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }] },
  { id: 'prism_arc', name: 'Prism Arc', elements: ['volt', 'radiance'], text: 'Light split into current: +7 damage and Expose.', effects: [{ kind: 'damage', amount: 7 }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
  { id: 'eclipse', name: 'Eclipse', elements: ['void', 'radiance'], text: 'Light and its absence, in agreement: interrupt any attack.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging', 'ultimate'] }] },
  { id: 'fever_pitch', name: 'Fever Pitch', elements: ['ember', 'blood'], text: 'Your heart runs hot: +8 damage, heal 4.', effects: [{ kind: 'damage', amount: 8 }, { kind: 'heal', amount: 4 }] },
  { id: 'winter_garden', name: 'Winter Garden', elements: ['frost', 'verdance'], text: 'Things that sleep under snow: gain 10 Block.', effects: [{ kind: 'block', amount: 10 }] },
  { id: 'hollow_heart', name: 'Hollow Heart', elements: ['blood', 'void'], text: 'Give up what you do not need: +12 damage.', effects: [{ kind: 'damage', amount: 12 }] },
  { id: 'photosynthesis', name: 'Photosynthesis', elements: ['radiance', 'verdance'], text: 'Truth makes things grow: heal 8.', effects: [{ kind: 'heal', amount: 8 }] },
  { id: 'ember_of_ages', name: 'Ember of Ages', elements: ['ember', 'aether'], text: 'A fire that remembers every fire: apply 4 Burn.', effects: [{ kind: 'status', status: 'burn', stacks: 4, target: 'enemy' }] },
  { id: 'storm_of_thorns', name: 'Storm of Thorns', elements: ['volt', 'verdance'], reality: 'veil', text: 'In the Veil, lightning finds roots: +6 damage and draw 1.', effects: [{ kind: 'damage', amount: 6 }, { kind: 'draw', amount: 1 }] },
];

for (const p of PACKS) {
  Object.assign(CARDS, p.cards ?? {});
  COMBOS.push(...(p.combos ?? []));
}
