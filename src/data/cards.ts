import type { CardDef, ComboDef } from '../core/types';
import { PACKS } from './packs';

// ------------------------------------------------------------------------------------
// Card registry. Every card has an Awake side and a Dream side: the same memory behaves
// differently awake in Kasumi and in the Dream.
// ------------------------------------------------------------------------------------
export const CARDS: Record<string, CardDef> = {
  neon_cinder: {
    id: 'neon_cinder', name: 'Ember Strike', element: 'ember', discipline: 'instinct', cost: 1, rarity: 'common',
    origin: 'The iron stove of the noodle stall on Lantern Street',
    memory: 'Your parent lit it by hand every time the power failed.',
    personality: 'Impatient. Hot-blooded. Strikes first.',
    faces: {
      kasumi: { text: 'Deal 6 Flame damage.', effects: [{ kind: 'damage', amount: 6, element: 'ember' }] },
      veil: { text: 'Deal 4 Flame damage and apply 2 Burning (it takes 2 damage at the start of its turn, then 1).', effects: [{ kind: 'damage', amount: 4, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'veilkindled_cinder', condition: { uses: 3, reality: 'veil', label: 'Play this card 3 times in the Dream' } },
  },
  stillwater_ward: {
    id: 'stillwater_ward', name: 'Still Water', element: 'frost', discipline: 'memory', cost: 1, rarity: 'common',
    origin: 'The koi pond behind your old school',
    memory: 'The one afternoon the world held still long enough to think.',
    personality: 'Patient. Watchful. Forgets nothing.',
    faces: {
      kasumi: { text: 'Gain 7 Block and apply 1 Chilled (its next attack deals 25% less damage).', effects: [{ kind: 'block', amount: 7 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 5 Frost damage and apply 1 Chilled (its next attack deals 25% less damage). Apply Sealed (it cannot regenerate for 2 turns).', effects: [{ kind: 'damage', amount: 5, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
    },
    evolvesTo: { cardId: 'glacial_memory', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  synapse_spike: {
    id: 'synapse_spike', name: 'Thunderclap', element: 'volt', discipline: 'tech', cost: 1, rarity: 'common',
    origin: 'The brass alarm bell on your bedside table',
    memory: 'It dragged you awake for every hard morning you survived.',
    personality: 'Fast. Nervous. Brilliant.',
    faces: {
      kasumi: { text: 'Deal 5 Storm damage, doubled against machines. Cancel its move if it is a machine move.', effects: [{ kind: 'damage', amount: 5, element: 'volt', vsTag: { tag: 'cybernetic', mult: 2 } }, { kind: 'interrupt', tags: ['tech'] }] },
      veil: { text: 'Deal 3 Storm damage and remove all its Block. Cancel its move if it is a spell.', effects: [{ kind: 'damage', amount: 3, element: 'volt' }, { kind: 'stripBlock' }, { kind: 'interrupt', tags: ['arcane'] }] },
    },
    evolvesTo: { cardId: 'neural_lance', condition: { uses: 4, label: 'Play this card 4 times' } },
  },

  // -------- Evolutions (earned through behaviour, not bought)
  veilkindled_cinder: {
    id: 'veilkindled_cinder', name: 'Searing Brand', element: 'ember', discipline: 'spirit', cost: 1, rarity: 'rare',
    origin: 'Ember Strike, tempered in the Dream',
    memory: 'The same fire, but now you remember the song that played beside it.',
    personality: 'Still impatient. Now deliberate about it.',
    faces: {
      kasumi: { text: 'Deal 8 Flame damage.', effects: [{ kind: 'damage', amount: 8, element: 'ember' }] },
      veil: { text: 'Deal 5 Flame damage and apply 3 Burning (it takes 3 damage at the start of its turn, then 2, then 1).', effects: [{ kind: 'damage', amount: 5, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }] },
    },
  },
  glacial_memory: {
    id: 'glacial_memory', name: 'Glacial Ward', element: 'frost', discipline: 'memory', cost: 1, rarity: 'rare',
    origin: 'Still Water, held until it froze',
    memory: 'You learned every koi in that pond by the shape of its shadow.',
    personality: 'Unshakeable.',
    faces: {
      kasumi: { text: 'Gain 10 Block and apply 1 Chilled (its next attack deals 25% less damage).', effects: [{ kind: 'block', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 7 Frost damage and apply 1 Chilled (its next attack deals 25% less damage). Apply Sealed (it cannot regenerate for 2 turns).', effects: [{ kind: 'damage', amount: 7, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
    },
  },
  neural_lance: {
    id: 'neural_lance', name: 'Storm Lance', element: 'volt', discipline: 'tech', cost: 1, rarity: 'rare',
    origin: 'Thunderclap, honed to a point',
    memory: 'You woke before the bell, already armed.',
    personality: 'Precise. A little arrogant.',
    faces: {
      kasumi: { text: 'Deal 7 Storm damage, doubled against machines. Cancel its move if it is a machine move.', effects: [{ kind: 'damage', amount: 7, element: 'volt', vsTag: { tag: 'cybernetic', mult: 2 } }, { kind: 'interrupt', tags: ['tech'] }] },
      veil: { text: 'Deal 5 Storm damage, remove all its Block and draw 1 card. Cancel its move if it is a spell.', effects: [{ kind: 'damage', amount: 5, element: 'volt' }, { kind: 'stripBlock' }, { kind: 'interrupt', tags: ['arcane'] }, { kind: 'draw', amount: 1 }] },
    },
  },


  // -------- Elements found in the Dream
  pavement_bloom: {
    id: 'pavement_bloom', name: 'Greenmend', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'uncommon',
    origin: 'A weed forcing its way through the stones at the bus stop', memory: 'Your parent once held the last bus so you could see it bloom.',
    personality: 'Stubborn. Quietly unbreakable.',
    faces: {
      kasumi: { text: 'Heal 4 HP and gain 2 Regenerating (you heal 2 at the start of your turn, then 1).', effects: [{ kind: 'heal', amount: 4 }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
      veil: { text: 'Gain 6 Block and 3 Regenerating (you heal 3 at the start of your turn, then 2, then 1).', effects: [{ kind: 'block', amount: 6 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
    },
    evolvesTo: { cardId: 'world_tree_seed', condition: { uses: 4, reality: 'veil', label: 'Play this card 4 times in the Dream' } },
  },
  world_tree_seed: {
    id: 'world_tree_seed', name: 'World Root', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'epic',
    origin: 'Greenmend, grown into a grove in the Dream', memory: 'One stubborn shoot, and now a forest that remembers.',
    personality: 'Patient beyond measure.',
    faces: {
      kasumi: { text: 'Deal 4 Wild damage, heal 6 HP and gain 3 Regenerating (you heal 3 at the start of your turn, then 2, then 1).', effects: [{ kind: 'heal', amount: 6 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }, { kind: 'damage', amount: 4, element: 'verdance' }] },
      veil: { text: 'Gain 9 Block and 4 Regenerating (you heal 4 at the start of your turn, then 1 less each turn).', effects: [{ kind: 'block', amount: 9 }, { kind: 'status', status: 'regrowth', stacks: 4, target: 'player' }] },
    },
  },
  null_pocket: {
    id: 'null_pocket', name: 'Hush', element: 'void', discipline: 'tech', cost: 1, rarity: 'uncommon',
    origin: 'A park bench where no phone ever finds a signal', memory: 'The one place in town where nobody could reach you.',
    personality: 'Silent. Prefers it that way.',
    faces: {
      kasumi: { text: 'Remove all its Block, then deal 5 Shadow damage and apply 1 Disrupted (its next block, heal or regeneration fails).', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 5, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
      veil: { text: 'Deal 8 Shadow damage and apply 1 Disrupted (its next block, heal or regeneration fails).', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'event_horizon', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  event_horizon: {
    id: 'event_horizon', name: 'Nightfall', element: 'void', discipline: 'tech', cost: 1, rarity: 'epic',
    origin: 'Hush, deepened into true dark', memory: 'You stopped hiding in the silence and started drawing strength from it.',
    personality: 'Still. Absolute. Undisturbed.',
    faces: {
      kasumi: { text: 'Remove all its Block, then deal 8 Shadow damage and apply 2 Disrupted (its next 2 blocks, heals or regenerations fail).', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 2, target: 'enemy' }] },
      veil: { text: 'Deal 11 Shadow damage and apply 1 Disrupted (its next block, heal or regeneration fails).', effects: [{ kind: 'damage', amount: 11, element: 'void' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
    },
  },
  heartprice: {
    id: 'heartprice', name: 'Bloodprice', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'uncommon',
    origin: 'The pawnshop in Market Square', memory: 'You nearly sold your parent\'s last voicemail. You walked out with it instead.',
    personality: 'Reckless. Generous. All in.',
    faces: {
      kasumi: { text: 'Lose 3 HP, then deal 11 Blood damage.', effects: [{ kind: 'selfDamage', amount: 3 }, { kind: 'damage', amount: 11, element: 'blood' }] },
      veil: { text: 'Deal 7 Blood damage and heal HP equal to half the damage dealt.', effects: [{ kind: 'damage', amount: 7, element: 'blood', drain: 0.5 }] },
    },
    evolvesTo: { cardId: 'crimson_vow', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  crimson_vow: {
    id: 'crimson_vow', name: 'Crimson Vow', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'epic',
    origin: 'Bloodprice, paid in full', memory: 'You kept the voicemail, and everything it cost you.',
    personality: 'Fierce and loyal in the same breath.',
    faces: {
      kasumi: { text: 'Lose 3 HP, then deal 15 Blood damage.', effects: [{ kind: 'selfDamage', amount: 3 }, { kind: 'damage', amount: 15, element: 'blood' }] },
      veil: { text: 'Deal 10 Blood damage and heal HP equal to half the damage dealt.', effects: [{ kind: 'damage', amount: 10, element: 'blood', drain: 0.5 }] },
    },
  },
  truthlight: {
    id: 'truthlight', name: 'Piercing Light', element: 'radiance', discipline: 'divine', cost: 1, rarity: 'uncommon',
    origin: 'The great clock in Market Square', memory: 'The one thing in town that never lied to you.',
    personality: 'Honest to a fault. Sometimes blinding.',
    faces: {
      kasumi: { text: 'Deal 4 Light damage and see its next 2 moves.', effects: [{ kind: 'damage', amount: 4, element: 'radiance' }, { kind: 'reveal', turns: 2 }] },
      veil: { text: 'Deal 6 Light damage and apply 1 Exposed (the next hit that lands on it deals 25% more damage).', effects: [{ kind: 'damage', amount: 6, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
    },
    evolvesTo: { cardId: 'dawn_verdict', condition: { uses: 4, reality: 'veil', label: 'Play this card 4 times in the Dream' } },
  },
  dawn_verdict: {
    id: 'dawn_verdict', name: 'Dawn Verdict', element: 'radiance', discipline: 'divine', cost: 1, rarity: 'epic',
    origin: 'Piercing Light, spoken aloud in the Dream', memory: 'The clock was always right. Now, so are you.',
    personality: 'Calm. Radiant. Certain.',
    faces: {
      kasumi: { text: 'Deal 7 Light damage and see its next 3 moves.', effects: [{ kind: 'damage', amount: 7, element: 'radiance' }, { kind: 'reveal', turns: 3 }] },
      veil: { text: 'Deal 9 Light damage and apply 2 Exposed (the next 2 hits that land on it deal 25% more damage).', effects: [{ kind: 'damage', amount: 9, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
    },
  },
  stopped_clock: {
    id: 'stopped_clock', name: 'Stopped Hour', element: 'aether', discipline: 'memory', cost: 1, rarity: 'uncommon',
    origin: 'Your parent\'s wristwatch, frozen at 03:12', memory: 'It stopped the night they vanished. It is still right twice a day.',
    personality: 'Melancholy. Precise. Unhurried.',
    faces: {
      kasumi: { text: 'Draw 2 cards and gain 1 Energy.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
      veil: { text: 'Push its current move to next turn and draw 1 card.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 1 }] },
    },
    evolvesTo: { cardId: 'chrono_fold', condition: { uses: 4, label: 'Play this card 4 times' } },
  },
  chrono_fold: {
    id: 'chrono_fold', name: 'Hour Fold', element: 'aether', discipline: 'memory', cost: 1, rarity: 'epic',
    origin: 'Stopped Hour, ticking once more', memory: 'You never mended the watch. You simply outlasted its silence.',
    personality: 'The still centre of every storm.',
    faces: {
      kasumi: { text: 'Draw 2 cards and gain 2 Energy.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 2 }] },
      veil: { text: 'Deal 5 Time damage, push its current move to next turn and draw 2 cards.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 2 }, { kind: 'damage', amount: 5, element: 'aether' }] },
    },
  },

  // -------- Companion signature cards
  hearth_and_home: {
    id: 'hearth_and_home', name: 'Hearthguard', element: 'ember', discipline: 'divine', cost: 1, rarity: 'rare',
    origin: 'Café Ember & Thread, in the hour before opening', memory: 'He always poured two cups. One was always yours.',
    personality: 'Courteous. Quietly fierce.', companion: 'gentleman',
    faces: {
      kasumi: { text: 'Gain 6 Block and deal 5 Flame damage.', effects: [{ kind: 'block', amount: 6 }, { kind: 'damage', amount: 5, element: 'ember' }] },
      veil: { text: 'Gain 6 Block, apply 2 Burning (it takes 2 damage at the start of its turn, then 1) and heal 3 HP.', effects: [{ kind: 'block', amount: 6 }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }, { kind: 'heal', amount: 3 }] },
    },
  },

  // -------- Unique boss card
  unburnt_name: {
    id: 'unburnt_name', name: 'Unburnt Name', element: 'ember', discipline: 'divine', cost: 2, rarity: 'legendary',
    origin: 'The Hollow King\'s last memory, surrendered freely',
    memory: 'He once kept a whole kingdom warm, not only himself.',
    personality: 'Proud. Grieving. Generous.',
    companion: 'gentleman',
    faces: {
      kasumi: { text: 'Deal 12 Flame damage and gain 6 Block.', effects: [{ kind: 'damage', amount: 12, element: 'ember' }, { kind: 'block', amount: 6 }] },
      veil: { text: 'Deal 9 Flame damage, apply 3 Burning (it takes 3 damage at the start of its turn, then 2, then 1) and gain 1 Energy.', effects: [{ kind: 'damage', amount: 9, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }, { kind: 'resonance', amount: 1 }] },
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
  { id: 'shattering_nova', name: 'Shatterpoint', elements: ['ember', 'frost'], text: 'Flame and Frost: +8 damage and remove all its Block.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 8 }] },
  { id: 'overclock_flare', name: 'Wildfire Surge', elements: ['ember', 'volt'], text: 'Flame and Storm: +5 damage and gain 1 Energy.', effects: [{ kind: 'damage', amount: 5 }, { kind: 'resonance', amount: 1 }] },
  { id: 'cryo_lattice', name: 'Hoarfrost Bulwark', elements: ['frost', 'volt'], text: 'Frost and Storm: gain 8 Block and cancel its move if it is charging.', effects: [{ kind: 'block', amount: 8 }, { kind: 'interrupt', tags: ['charging'] }] },
  { id: 'ghostfire_lattice', name: 'Ghostfire', elements: ['ember', 'volt'], reality: 'veil', text: 'Flame and Storm, in the Dream only: also apply 2 Burning (it takes 2 damage at the start of its turn, then 1).', effects: [{ kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
  // Combos with the elements found in the Dream:
  { id: 'living_sacrifice', name: 'Blood Offering', elements: ['blood', 'verdance'], text: 'Blood and Wild: heal 10 HP.', effects: [{ kind: 'heal', amount: 10 }] },
  { id: 'reality_collapse', name: 'Unmaking', elements: ['aether', 'void'], text: 'Time and Shadow: +14 damage.', effects: [{ kind: 'damage', amount: 14 }] },
  { id: 'temporal_overload', name: 'Quickening', elements: ['volt', 'aether'], text: 'Storm and Time: draw 2 cards and gain 1 Energy.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 1 }] },
  { id: 'sacrificial_revelation', name: 'Martyr\'s Truth', elements: ['radiance', 'blood'], text: 'Light and Blood: apply 2 Exposed (the next 2 hits that land on it deal 25% more damage).', effects: [{ kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
  { id: 'temporal_rift', name: 'Frozen Moment', elements: ['frost', 'aether'], text: 'Frost and Time: cancel its move if it is an attack or a charging move.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging'] }] },
  { id: 'wildfire_bloom', name: 'Ashen Bloom', elements: ['ember', 'verdance'], text: 'Flame and Wild: apply 3 Burning (it takes 3 damage at the start of its turn, then 2, then 1) and gain 2 Regenerating (you heal 2 at the start of your turn, then 1).', effects: [{ kind: 'status', status: 'burn', stacks: 3, target: 'enemy' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
  { id: 'absolute_zero', name: 'Absolute Zero', elements: ['frost', 'void'], text: 'Frost and Shadow: +9 damage and apply 2 Chilled (its next 2 attacks deal 25% less damage).', effects: [{ kind: 'damage', amount: 9 }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }] },
  { id: 'prism_arc', name: 'Prism Arc', elements: ['volt', 'radiance'], text: 'Storm and Light: +7 damage and apply 1 Exposed (the next hit that lands on it deals 25% more damage).', effects: [{ kind: 'damage', amount: 7 }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
  { id: 'eclipse', name: 'Eclipse', elements: ['void', 'radiance'], text: 'Shadow and Light: cancel its move if it is an attack, a charging move or an ultimate.', effects: [{ kind: 'interrupt', tags: ['attack', 'charging', 'ultimate'] }] },
  { id: 'fever_pitch', name: 'Fever Blood', elements: ['ember', 'blood'], text: 'Flame and Blood: +8 damage and heal 4 HP.', effects: [{ kind: 'damage', amount: 8 }, { kind: 'heal', amount: 4 }] },
  { id: 'winter_garden', name: 'Winter Thorn', elements: ['frost', 'verdance'], text: 'Frost and Wild: gain 10 Block.', effects: [{ kind: 'block', amount: 10 }] },
  { id: 'hollow_heart', name: 'Hollow Heart', elements: ['blood', 'void'], text: 'Blood and Shadow: +12 damage.', effects: [{ kind: 'damage', amount: 12 }] },
  { id: 'photosynthesis', name: 'Sunwell', elements: ['radiance', 'verdance'], text: 'Light and Wild: heal 8 HP.', effects: [{ kind: 'heal', amount: 8 }] },
  { id: 'ember_of_ages', name: 'Undying Ember', elements: ['ember', 'aether'], text: 'Flame and Time: apply 4 Burning (it takes 4 damage at the start of its turn, then 1 less each turn).', effects: [{ kind: 'status', status: 'burn', stacks: 4, target: 'enemy' }] },
  { id: 'storm_of_thorns', name: 'Storm of Thorns', elements: ['volt', 'verdance'], reality: 'veil', text: 'Storm and Wild, in the Dream only: +6 damage and draw 1 card.', effects: [{ kind: 'damage', amount: 6 }, { kind: 'draw', amount: 1 }] },
];

for (const p of PACKS) {
  Object.assign(CARDS, p.cards ?? {});
  COMBOS.push(...(p.combos ?? []));
}
