import type { ContentPack } from './types';

// =====================================================================================
// SERAPHINE — Fallen Oathkeeper. A Veil sidekick from the Kingdom of Ash.
// She swore an oath to protect the Hollow King's people, then watched him forget them one by
// one, and stayed kneeling at his door because an oath is an oath. Her arc is about learning
// that an oath to people outlives an oath to a crown. Her Lantern moments include the
// campfire memory and, much later, the realisation that the Gentleman was her king.
// =====================================================================================
export const SERAPHINE_PACK: ContentPack = {
  id: 'seraphine',
  poiAdds: {
    kingdom_of_ash: [
      { id: 'seraphine', label: 'A Kneeling Knight', kind: 'npc', pos: [5.5, -3.2], npc: 'npc:seraphine', scene: 'seraphine_meet', sceneAfter: [
        { when: { flag: 'met_seraphine' }, scene: 'seraphine_again' },
        { when: { all: [{ flag: 'met_seraphine' }, { flag: 'hollow_king_defeated' }, { notFlag: 'seraphine_joined' }] }, scene: 'seraphine_joins_cold' },
        { when: { all: [{ flag: 'met_seraphine' }, { flag: 'hollow_king_remembered' }, { notFlag: 'seraphine_joined' }] }, scene: 'seraphine_joins' },
      ], hiddenWhen: { flag: 'seraphine_joined' }, repeatable: true },
      { id: 'oath_stone', label: 'The Oath Stone', kind: 'evidence', pos: [-8.5, 3.2], requires: { all: [{ recruited: 'seraphine' }, { flag: 'seraphine_campfire' }] }, scene: 'seraphine_new_oath', sceneAfter: { when: { flag: 'seraphine_oath_renewed' }, scene: 'oath_stone_after' }, repeatable: true },
    ],
  },
  scenes: {
    seraphine_meet: {
      id: 'seraphine_meet', cinematic: true, title: 'The Kneeling Knight',
      lines: [
        { speaker: 'narrator', text: 'A knight in white-gold kneels in the ash, a broken halo-blade across her knees. Ash has settled on her shoulders like snow. She has not moved in a long time.' },
        { speaker: 'seraphine', text: 'If you have come for the King, I will not stop you. I swore to guard his people. He forgot them. There is no one left to guard.' },
        { speaker: 'seraphine', text: 'And yet I am still here. An oath is an oath. Even a broken one.' },
        { speaker: 'mochi', text: 'She smells like a candle someone forgot to blow out. Still burning. Just... small.', mood: 'sad' },
      ],
      effects: [{ type: 'flag', key: 'met_seraphine', value: true }, { type: 'relationship', character: 'seraphine', deltas: { understanding: 1 }, memory: 'She was still kneeling, long after her oath had nothing left to guard.' }, { type: 'quest', id: 'q_seraphine', step: 'met' }],
    },
    seraphine_again: {
      id: 'seraphine_again',
      lines: [{ speaker: 'seraphine', text: 'Go, if you are going. Whatever is on that throne, it is not the man I swore to.' }],
    },
    seraphine_joins: {
      id: 'seraphine_joins', cinematic: true, title: 'An Oath to People',
      lines: [
        { speaker: 'seraphine', text: 'I saw the light go up from the throne. You did not destroy him. You let him remember.' },
        { speaker: 'seraphine', text: 'I swore to protect his people. His people are gone — but yours are not. That city, those forgotten faces. The dog.' },
        { speaker: 'mochi', text: 'I accept your protection. I\'m very important.', mood: 'smug' },
        { speaker: 'seraphine', text: 'I will walk with you, Rememberer. Not because you command it. Because you did the thing I could not.' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_joined', value: true }, { type: 'recruit', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 4, understanding: 2 }, memory: 'You set her king free, and she swore herself to your people.' }, { type: 'quest', id: 'q_seraphine', step: 'joined' }],
    },
    seraphine_joins_cold: {
      id: 'seraphine_joins_cold', cinematic: true, title: 'A Knight Without a King',
      lines: [
        { speaker: 'seraphine', text: 'It is over, then. You ended him.' },
        { speaker: 'seraphine', text: 'Perhaps that was a mercy. Perhaps it was not. I cannot tell any more, and I am tired of kneeling in ash to find out.' },
        { speaker: 'seraphine', text: 'I will come with you. Not as your friend — not yet. As a witness. I want to see what you do with the next one.' },
        { speaker: 'mochi', text: 'She\'ll come round. Everyone does. It\'s the ears.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_joined', value: true }, { type: 'recruit', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 1, understanding: 1 }, memory: 'She came with you as a witness, not a friend. Not yet.' }, { type: 'quest', id: 'q_seraphine', step: 'joined' }],
    },
    seraphine_new_oath: {
      id: 'seraphine_new_oath', cinematic: true, title: 'The Oath Stone',
      lines: [
        { speaker: 'narrator', text: 'The stone where the Oathkeepers of Ash were sworn in. Every name on it has been scratched out by the King\'s forgetting — except one.' },
        { speaker: 'seraphine', text: 'Seraphine of the Last Watch. I swore here to guard a crown.' },
        { speaker: 'seraphine', text: 'I swear again. Not to a crown. To the people who keep forgetting — and to the ones who keep remembering them. To you. To the dog.' },
        { speaker: 'narrator', text: 'Her broken halo-blade flares. It is still broken. It burns brighter than it ever did whole.' },
      ],
      effects: [
        { type: 'flag', key: 'seraphine_oath_renewed', value: true },
        { type: 'quest', id: 'q_seraphine', step: 'oath' },
        { type: 'card', cardId: 'broken_halo' },
        { type: 'relationship', character: 'seraphine', deltas: { trust: 3, attachment: 1 }, memory: 'She renewed her oath at the Oath Stone — to people, not a crown.' },
      ],
    },
    oath_stone_after: {
      id: 'oath_stone_after',
      lines: [{ speaker: 'narrator', text: 'One name on the Oath Stone is fresh and bright: Seraphine of the Lantern.' }],
    },
  },
  speakers: {
    seraphine: { name: 'Seraphine', color: '#e9e4ff', portrait: '⚔' },
  },
  characters: {
    seraphine: {
      id: 'seraphine', name: 'Seraphine', world: 'veil', role: 'Fallen Oathkeeper', color: '#e9e4ff',
      silhouette: 'Broken halo-blade on her back, one gauntlet of white gold', romanceOpen: true,
      weights: { trust: 1.5, attachment: 0.8, understanding: 1, compatibility: 0.7 }, stageThresholds: [1, 8, 18, 30, 46],
      boundaries: 'Oaths first. Will not trust someone who lies to her once. Slow to warm; can remain a sworn friend forever.', inSlice: true,
      bio: 'The last Oathkeeper of the Kingdom of Ash. She knelt at the Hollow King\'s door for a century after he forgot the people she swore to protect. Stern with the reckless, tender with the small.',
      combat: {
        title: 'Oathkeeper', element: 'radiance', model: 'npc:seraphine',
        passive: { text: 'Sworn shield: +6 max HP and +1 Radiance power.', stats: { maxHp: 6, power: { radiance: 1 } } },
        ability: { name: 'Halo Ward', text: 'Gain 12 Block.', cooldown: 3, line: 'Behind me. That is not a request.', effects: [{ kind: 'block', amount: 12 }] },
        combo: { element: 'radiance', name: 'Verdict of the Broken Halo', text: 'After a Radiance card: 14 damage and Exposed (1).', effects: [{ kind: 'damage', amount: 14 }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'Trust: Halo Ward also strips the enemy\'s Block.', effects: [{ kind: 'stripBlock' }] },
        cards: ['oathkeepers_guard'],
      },
    },
  },
  cards: {
    oathkeepers_guard: {
      id: 'oathkeepers_guard', name: 'Oathkeeper\'s Guard', element: 'radiance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'seraphine',
      origin: 'Seraphine\'s first watch', memory: 'A knight at a door, through a hundred winters.', personality: 'Unyielding. Quietly kind.',
      faces: {
        kasumi: { text: 'Gain 9 Block.', effects: [{ kind: 'block', amount: 9 }] },
        veil: { text: 'Gain 6 Block. Deal 6 Radiance damage.', effects: [{ kind: 'block', amount: 6 }, { kind: 'damage', amount: 6, element: 'radiance' }] },
      },
    },
    broken_halo: {
      id: 'broken_halo', name: 'Broken Halo', element: 'radiance', discipline: 'spirit', cost: 2, rarity: 'epic', companion: 'seraphine',
      origin: 'An oath renewed at the Oath Stone', memory: 'Still broken. Brighter than it was whole.', personality: 'Fierce devotion.',
      faces: {
        kasumi: { text: 'Gain 10 Block. Deal 8 Radiance damage.', effects: [{ kind: 'block', amount: 10 }, { kind: 'damage', amount: 8, element: 'radiance' }] },
        veil: { text: 'Deal 14 Radiance damage. Exposed (1).', effects: [{ kind: 'damage', amount: 14, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
  },
  quests: [
    { id: 'q_seraphine', title: 'The Broken Oath', kind: 'personal', character: 'seraphine', available: { flag: 'met_seraphine' },
      steps: [
        { id: 'king', text: 'Face the Hollow King (Seraphine will not stop you)', done: { any: [{ flag: 'hollow_king_defeated' }, { flag: 'hollow_king_remembered' }] } },
        { id: 'joined', text: 'Return to the kneeling knight', done: { flag: 'seraphine_joined' } },
        { id: 'campfire', text: 'Spend a quiet night on the Lantern rooftop with Seraphine (when she trusts you)', done: { flag: 'seraphine_campfire' } },
        { id: 'oath', text: 'Go with Seraphine to the Oath Stone in the Kingdom of Ash', done: { flag: 'seraphine_oath_renewed' } },
      ] },
  ],
  lantern: [
    {
      id: 'lt_seraphine_campfire', room: 'rooftop', requires: { all: [{ recruited: 'seraphine' }, { stage: { character: 'seraphine', atLeast: 'trust' } }] },
      lines: [
        { speaker: 'narrator', text: 'Seraphine sits by the oil-drum fire on the rooftop, polishing a blade that will never be whole again.' },
        { speaker: 'seraphine', text: 'The last thing my King said to me, before he forgot my name, was "Stay here, Sera. Keep them warm until I come back."' },
        { speaker: 'seraphine', text: 'He never came back. I stayed. I kept the door warm for a hundred years and forgot that the door was never the point.' },
        { speaker: 'mochi', text: '(lies down against her boot, very deliberately, to keep it warm)', mood: 'sad' },
        { speaker: 'seraphine', text: '...Thank you. Both of you. I have not said that aloud in a very long time.' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_campfire', value: true }, { type: 'quest', id: 'q_seraphine', step: 'campfire' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 2, attachment: 2 }, memory: 'She told you her King\'s last words, by the rooftop fire.' }],
    },
    {
      id: 'lt_knight_and_king', room: 'training', requires: { all: [{ recruited: 'seraphine' }, { recruited: 'gentleman' }, { flag: 'hollow_king_remembered' }] },
      lines: [
        { speaker: 'narrator', text: 'Seraphine and the Gentleman are sparring — her broken blade against his cane. He parries a strike he should not know how to parry.' },
        { speaker: 'seraphine', text: 'Where did you learn that guard?' },
        { speaker: 'gentleman', text: 'I... don\'t know. My hands know it. They say: "Sera, you always overreach on the third cut."' },
        { speaker: 'narrator', text: 'Seraphine lowers her blade. For a long moment, no one breathes.' },
        { speaker: 'seraphine', text: 'You came back. You don\'t remember me — and you came back.' },
        { speaker: 'gentleman', text: 'Then I owe you a hundred years of coffee. I\'ll start now.' },
      ],
      effects: [
        { type: 'flag', key: 'knight_found_king', value: true },
        { type: 'relationship', character: 'seraphine', deltas: { trust: 2, understanding: 2 }, memory: 'She found her King again, in a man who makes coffee.' },
        { type: 'relationship', character: 'gentleman', deltas: { understanding: 2 }, memory: 'His hands remembered his knight before he did.' },
      ],
    },
    {
      id: 'lt_seraphine_vigil', room: 'rooftop', requires: { all: [{ recruited: 'seraphine' }, { stage: { character: 'seraphine', atLeast: 'unspoken' } }] },
      lines: [
        { speaker: 'narrator', text: 'You come up to the roof at 3 a.m. and find Seraphine standing watch over the stairwell. Over your door.' },
        { speaker: 'seraphine', text: 'Habit. A knight watches a door. I have chosen a new one.' },
        { speaker: 'seraphine', text: 'Do not misunderstand. I am not kneeling. I will never kneel at a door again. I am simply... standing near this one. For as long as you will let me.' },
      ],
      choices: [
        { label: 'Stand the watch with her, shoulder to shoulder, until dawn.', effects: [{ type: 'romance', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { attachment: 2 }, memory: 'You stood her watch beside her until dawn.' }] },
        { label: 'Tell her she has earned a night off, and take the watch yourself.', effects: [{ type: 'relationship', character: 'seraphine', deltas: { trust: 2, understanding: 1 }, memory: 'You took her watch so she could rest.' }] },
      ],
    },
  ],
};
