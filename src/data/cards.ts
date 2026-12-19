import type { CardDef, ComboDef } from '../core/types';
import { PACKS } from './packs';

// ------------------------------------------------------------------------------------
// Card registry. Every card has an Awake side and a Dream side: the same memory behaves
// differently in the town of Kasumi and in the Dream.
// ------------------------------------------------------------------------------------
export const CARDS: Record<string, CardDef> = {
  neon_cinder: {
    id: 'neon_cinder', name: 'Hot Cocoa', element: 'ember', discipline: 'instinct', cost: 1, rarity: 'common',
    origin: 'The noodle stand on Lantern Street',
    memory: 'Your parent made this every time the power went out.',
    personality: 'Impatient. Warm. Hits first and apologises later.',
    faces: {
      kasumi: { text: 'Deal 6 ☕.', effects: [{ kind: 'damage', amount: 6, element: 'ember' }] },
      veil: { text: 'Deal 4 ☕. Heated 2.', effects: [{ kind: 'damage', amount: 4, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'veilkindled_cinder', condition: { uses: 3, reality: 'veil', label: 'Play this card 3 times in the Dream' } },
  },
  stillwater_ward: {
    id: 'stillwater_ward', name: 'Deep Breath', element: 'frost', discipline: 'memory', cost: 1, rarity: 'common',
    origin: 'The koi pond behind your old school',
    memory: 'One quiet afternoon, you finally had time to think.',
    personality: 'Patient. Protective. Remembers everything.',
    faces: {
      kasumi: { text: 'Block 7. Chilly 1.', effects: [{ kind: 'block', amount: 7 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 5 🧊. Chilly 1. Pause.', effects: [{ kind: 'damage', amount: 5, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
    },
    evolvesTo: { cardId: 'glacial_memory', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  synapse_spike: {
    id: 'synapse_spike', name: 'Alarm Clock', element: 'volt', discipline: 'tech', cost: 1, rarity: 'common',
    origin: 'The loud old clock on your bedside table',
    memory: 'It got you up for every first day of school.',
    personality: 'Fast, nervous, brilliant.',
    faces: {
      kasumi: { text: 'Deal 5 ⚡ (x2 vs tech). Stop tech move.', effects: [{ kind: 'damage', amount: 5, element: 'volt', vsTag: { tag: 'cybernetic', mult: 2 } }, { kind: 'interrupt', tags: ['tech'] }] },
      veil: { text: 'Deal 3 ⚡. Break Block. Stop magic move.', effects: [{ kind: 'damage', amount: 3, element: 'volt' }, { kind: 'stripBlock' }, { kind: 'interrupt', tags: ['arcane'] }] },
    },
    evolvesTo: { cardId: 'neural_lance', condition: { uses: 4, label: 'Play this card 4 times' } },
  },

  // -------- Evolutions (earned through behaviour, not bought)
  veilkindled_cinder: {
    id: 'veilkindled_cinder', name: 'Cocoa with Marshmallows', element: 'ember', discipline: 'spirit', cost: 1, rarity: 'rare',
    origin: 'Hot Cocoa, made with extra love in the Dream',
    memory: 'Same cocoa, but now you remember the song on the radio.',
    personality: 'Still impatient. Now kind about it.',
    faces: {
      kasumi: { text: 'Deal 8 ☕.', effects: [{ kind: 'damage', amount: 8, element: 'ember' }] },
      veil: { text: 'Deal 5 ☕. Heated 3.', effects: [{ kind: 'damage', amount: 5, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }] },
    },
  },
  glacial_memory: {
    id: 'glacial_memory', name: 'Cool Head', element: 'frost', discipline: 'memory', cost: 1, rarity: 'rare',
    origin: 'Deep Breath, practised every day',
    memory: 'Now you know every koi in the pond by name.',
    personality: 'Unshakeable.',
    faces: {
      kasumi: { text: 'Block 10. Chilly 1.', effects: [{ kind: 'block', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 7 🧊. Chilly 1. Pause.', effects: [{ kind: 'damage', amount: 7, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
    },
  },
  neural_lance: {
    id: 'neural_lance', name: 'Double Espresso', element: 'volt', discipline: 'tech', cost: 1, rarity: 'rare',
    origin: 'Alarm Clock, plus a very strong coffee',
    memory: 'You were up before the alarm, and ready.',
    personality: 'Precise. A little arrogant.',
    faces: {
      kasumi: { text: 'Deal 7 ⚡ (x2 vs tech). Stop tech move.', effects: [{ kind: 'damage', amount: 7, element: 'volt', vsTag: { tag: 'cybernetic', mult: 2 } }, { kind: 'interrupt', tags: ['tech'] }] },
      veil: { text: 'Deal 5 ⚡. Break Block. Stop magic. Draw 1.', effects: [{ kind: 'damage', amount: 5, element: 'volt' }, { kind: 'stripBlock' }, { kind: 'interrupt', tags: ['arcane'] }, { kind: 'draw', amount: 1 }] },
    },
  },


  // -------- Elements found in the Dream
  pavement_bloom: {
    id: 'pavement_bloom', name: 'Sidewalk Daisy', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'uncommon',
    origin: 'A daisy growing through a crack at the bus stop', memory: 'Your parent once made the whole bus wait to see one flower.',
    personality: 'Stubborn in the gentlest possible way.',
    faces: {
      kasumi: { text: 'Heal 4. Recovering 2.', effects: [{ kind: 'heal', amount: 4 }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
      veil: { text: 'Block 6. Recovering 3.', effects: [{ kind: 'block', amount: 6 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
    },
    evolvesTo: { cardId: 'world_tree_seed', condition: { uses: 4, reality: 'veil', label: 'Play this card 4 times in the Dream' } },
  },
  world_tree_seed: {
    id: 'world_tree_seed', name: 'Grandpa\'s Garden', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'epic',
    origin: 'Sidewalk Daisy, planted at home', memory: 'One little daisy, and now the whole garden.',
    personality: 'Patient. Very, very patient.',
    faces: {
      kasumi: { text: 'Deal 4 🌱. Heal 6. Recovering 3.', effects: [{ kind: 'heal', amount: 6 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }, { kind: 'damage', amount: 4, element: 'verdance' }] },
      veil: { text: 'Block 9. Recovering 4.', effects: [{ kind: 'block', amount: 9 }, { kind: 'status', status: 'regrowth', stacks: 4, target: 'player' }] },
    },
  },
  null_pocket: {
    id: 'null_pocket', name: 'Power Nap', element: 'void', discipline: 'tech', cost: 1, rarity: 'uncommon',
    origin: 'The hammock in the park where phones get no signal', memory: 'The one place in town where nobody could find you.',
    personality: 'Quiet. Too quiet. Likes it that way.',
    faces: {
      kasumi: { text: 'Break Block. Deal 5 🌙. Distracted.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 5, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 8 🌙. Distracted.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'event_horizon', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  event_horizon: {
    id: 'event_horizon', name: 'Lights Out', element: 'void', discipline: 'tech', cost: 1, rarity: 'epic',
    origin: 'Power Nap, turned into a good night\'s sleep', memory: 'You stopped hiding there and started resting there.',
    personality: 'Sound asleep. Do not disturb.',
    faces: {
      kasumi: { text: 'Break Block. Deal 8 🌙. Distracted 2.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 2, target: 'enemy' }] },
      veil: { text: 'Deal 11 🌙. Distracted.', effects: [{ kind: 'damage', amount: 11, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
    },
  },
  heartprice: {
    id: 'heartprice', name: 'Share Your Lunch', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'uncommon',
    origin: 'The pawnshop in Market Square', memory: 'You almost sold your parent\'s old voicemail. You didn\'t.',
    personality: 'Reckless, generous, all-in.',
    faces: {
      kasumi: { text: 'Lose 3 HP. Deal 11 ❤️.', effects: [{ kind: 'selfDamage', amount: 3 }, { kind: 'damage', amount: 11, element: 'blood' }] },
      veil: { text: 'Deal 7 ❤️. Heal half of it.', effects: [{ kind: 'damage', amount: 7, element: 'blood', drain: 0.5 }] },
    },
    evolvesTo: { cardId: 'crimson_vow', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  crimson_vow: {
    id: 'crimson_vow', name: 'Big Hug', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'epic',
    origin: 'Share Your Lunch, given with your whole heart', memory: 'You kept the voicemail, and everything else too.',
    personality: 'Fierce and kind in the same breath.',
    faces: {
      kasumi: { text: 'Lose 3 HP. Deal 15 ❤️.', effects: [{ kind: 'selfDamage', amount: 3 }, { kind: 'damage', amount: 15, element: 'blood' }] },
      veil: { text: 'Deal 10 ❤️. Heal half of it.', effects: [{ kind: 'damage', amount: 10, element: 'blood', drain: 0.5 }] },
    },
  },
  truthlight: {
    id: 'truthlight', name: 'Tell the Truth', element: 'radiance', discipline: 'divine', cost: 1, rarity: 'uncommon',
    origin: 'The big clock in Market Square', memory: 'The one thing in town that never lied to you.',
    personality: 'Honest to a fault. Occasionally blinding.',
    faces: {
      kasumi: { text: 'Deal 4 ☀️. See its next 2 moves.', effects: [{ kind: 'damage', amount: 4, element: 'radiance' }, { kind: 'reveal', turns: 2 }] },
      veil: { text: 'Deal 6 ☀️. Off guard.', effects: [{ kind: 'damage', amount: 6, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'dawn_verdict', condition: { uses: 4, reality: 'veil', label: 'Play this card 4 times in the Dream' } },
  },
  dawn_verdict: {
    id: 'dawn_verdict', name: 'Morning Sunshine', element: 'radiance', discipline: 'divine', cost: 1, rarity: 'epic',
    origin: 'Tell the Truth, said out loud at last', memory: 'The clock was always right. Now you are too.',
    personality: 'Calm. Bright. Sure.',
    faces: {
      kasumi: { text: 'Deal 7 ☀️. See its next 3 moves.', effects: [{ kind: 'damage', amount: 7, element: 'radiance' }, { kind: 'reveal', turns: 3 }] },
      veil: { text: 'Deal 9 ☀️. Off guard 2.', effects: [{ kind: 'damage', amount: 9, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
    },
  },
  stopped_clock: {
    id: 'stopped_clock', name: 'Old Wristwatch', element: 'aether', discipline: 'memory', cost: 1, rarity: 'uncommon',
    origin: 'Your parent\'s wristwatch, stuck at 03:12', memory: 'It stopped the night they left, but it\'s still right twice a day.',
    personality: 'Melancholy, precise, unhurried.',
    faces: {
      kasumi: { text: 'Draw 2. Gain 1 ●.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
      veil: { text: 'Delay its move. Draw 1.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 1 }] },
    },
    evolvesTo: { cardId: 'chrono_fold', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  chrono_fold: {
    id: 'chrono_fold', name: 'Count to Ten', element: 'aether', discipline: 'memory', cost: 1, rarity: 'epic',
    origin: 'Old Wristwatch, ticking again', memory: 'The watch ticks again. You didn\'t fix it; you just waited.',
    personality: 'Calm at the centre of every storm.',
    faces: {
      kasumi: { text: 'Draw 2. Gain 2 ●.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 2 }] },
      veil: { text: 'Deal 5 ⏳. Delay its move. Draw 2.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 2 }, { kind: 'damage', amount: 5, element: 'aether' }] },
    },
  },

  // -------- Companion signature cards
  hearth_and_home: {
    id: 'hearth_and_home', name: 'Two Cups of Tea', element: 'ember', discipline: 'divine', cost: 1, rarity: 'rare',
    origin: 'Café Ember & Thread, just before opening', memory: 'Two cups of tea, and one was always for you.',
    personality: 'Courteous. Quietly fierce.', companion: 'gentleman',
    faces: {
      kasumi: { text: 'Block 6. Deal 5 ☕.', effects: [{ kind: 'block', amount: 6 }, { kind: 'damage', amount: 5, element: 'ember' }] },
      veil: { text: 'Block 6. Heated 2. Heal 3.', effects: [{ kind: 'block', amount: 6 }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }, { kind: 'heal', amount: 3 }] },
    },
  },

  // -------- Unique boss card
  unburnt_name: {
    id: 'unburnt_name', name: 'Remember My Name', element: 'ember', discipline: 'divine', cost: 2, rarity: 'legendary',
    origin: 'The Hollow King\'s last memory, given as a gift',
    memory: 'He used to keep everyone warm, not just himself.',
    personality: 'Proud. Sad. Generous.',
    companion: 'gentleman',
    faces: {
      kasumi: { text: 'Deal 12 ☕. Block 6.', effects: [{ kind: 'damage', amount: 12, element: 'ember' }, { kind: 'block', amount: 6 }] },
      veil: { text: 'Deal 9 ☕. Heated 3. Gain 1 ●.', effects: [{ kind: 'damage', amount: 9, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }, { kind: 'resonance', amount: 1 }] },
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
  { id: 'shattering_nova', name: 'Hot and Cold', elements: ['ember', 'frost'], text: '+8 damage. Break Block.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 8 }] },
  { id: 'overclock_flare', name: 'Coffee Rush', elements: ['ember', 'volt'], text: '+5 damage. Gain 1 ●.', effects: [{ kind: 'damage', amount: 5 }, { kind: 'resonance', amount: 1 }] },
  { id: 'cryo_lattice', name: 'Cold Shower', elements: ['frost', 'volt'], text: 'Block 8. Stop a charge-up.', effects: [{ kind: 'block', amount: 8 }, { kind: 'interrupt', tags: ['charging'] }] },
  { id: 'ghostfire_lattice', name: 'Campfire Songs', elements: ['ember', 'volt'], reality: 'veil', text: 'Dream only: also Heated 2.', effects: [{ kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
  // Combos with the elements found in the Dream:
  { id: 'living_sacrifice', name: 'Soup for a Friend', elements: ['blood', 'verdance'], text: 'Heal 10.', effects: [{ kind: 'heal', amount: 10 }] },
  { id: 'reality_collapse', name: 'Sleep On It', elements: ['aether', 'void'], text: '+14 damage.', effects: [{ kind: 'damage', amount: 14 }] },
  { id: 'temporal_overload', name: 'Snooze Button', elements: ['volt', 'aether'], text: 'Draw 2. Gain 1 ●.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
  { id: 'sacrificial_revelation', name: 'Honest Friend', elements: ['radiance', 'blood'], text: 'Off guard 2.', effects: [{ kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
  { id: 'temporal_rift', name: 'Wait It Out', elements: ['frost', 'aether'], text: 'Stop an attack or charge-up.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging'] }] },
  { id: 'wildfire_bloom', name: 'Sunny Garden', elements: ['ember', 'verdance'], text: 'Heated 3. Recovering 2.', effects: [{ kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
  { id: 'absolute_zero', name: 'Snow Day', elements: ['frost', 'void'], text: '+9 damage. Chilly 2.', effects: [{ kind: 'damage', amount: 9 }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }] },
  { id: 'prism_arc', name: 'Bright Idea', elements: ['volt', 'radiance'], text: '+7 damage. Off guard.', effects: [{ kind: 'damage', amount: 7 }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
  { id: 'eclipse', name: 'Sunset', elements: ['void', 'radiance'], text: 'Stop any attack or charge-up.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging', 'ultimate'] }] },
  { id: 'fever_pitch', name: 'Warm Heart', elements: ['ember', 'blood'], text: '+8 damage. Heal 4.', effects: [{ kind: 'damage', amount: 8 }, { kind: 'heal', amount: 4 }] },
  { id: 'winter_garden', name: 'Winter Garden', elements: ['frost', 'verdance'], text: 'Block 10.', effects: [{ kind: 'block', amount: 10 }] },
  { id: 'hollow_heart', name: 'Let It Go', elements: ['blood', 'void'], text: '+12 damage.', effects: [{ kind: 'damage', amount: 12 }] },
  { id: 'photosynthesis', name: 'Sunflowers', elements: ['radiance', 'verdance'], text: 'Heal 8.', effects: [{ kind: 'heal', amount: 8 }] },
  { id: 'ember_of_ages', name: 'Slow Cooker', elements: ['ember', 'aether'], text: 'Heated 4.', effects: [{ kind: 'status', status: 'burn', stacks: 4, target: 'enemy' }] },
  { id: 'storm_of_thorns', name: 'Spring Thunder', elements: ['volt', 'verdance'], reality: 'veil', text: 'Dream only: +6 damage. Draw 1.', effects: [{ kind: 'damage', amount: 6 }, { kind: 'draw', amount: 1 }] },
];

for (const p of PACKS) {
  Object.assign(CARDS, p.cards ?? {});
  COMBOS.push(...(p.combos ?? []));
}
