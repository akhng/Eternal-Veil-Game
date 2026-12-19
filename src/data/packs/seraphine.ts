import type { ContentPack } from './types';

// =====================================================================================
// SERAPHINE — Fallen Oathkeeper. A Dream friend from the Kingdom of Ash.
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
        { speaker: 'narrator', text: 'A knight kneels in the ash, a broken sword on her knees. Ash sits on her shoulders like snow.' },
        { speaker: 'seraphine', text: 'Going to the King? I won\'t stop you. I swore to guard his people. He forgot them all.' },
        { speaker: 'seraphine', text: 'And yet I\'m still here. A promise is a promise. Even a broken one.' },
        { speaker: 'mochi', text: 'She smells like a candle nobody blew out. Still burning. Just... small.', mood: 'sad' },
      ],
      effects: [{ type: 'flag', key: 'met_seraphine', value: true }, { type: 'relationship', character: 'seraphine', deltas: { understanding: 1 }, memory: 'She was still kneeling, long after her oath had nothing left to guard.' }, { type: 'quest', id: 'q_seraphine', step: 'met' }],
    },
    seraphine_again: {
      id: 'seraphine_again',
      lines: [{ speaker: 'seraphine', text: 'Go, if you\'re going. Whatever sits on that throne, it isn\'t the man I swore to.' }],
    },
    seraphine_joins: {
      id: 'seraphine_joins', cinematic: true, title: 'An Oath to People',
      lines: [
        { speaker: 'seraphine', text: 'I saw the light rise from the throne. You didn\'t hurt him. You helped him remember.' },
        { speaker: 'seraphine', text: 'His people are gone. Yours aren\'t. Your town, its forgotten faces. The dog.' },
        { speaker: 'mochi', text: 'I accept your protection. I\'m very important.', mood: 'smug' },
        { speaker: 'seraphine', text: 'I\'ll walk with you. Not because you order it. Because you did what I couldn\'t.' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_joined', value: true }, { type: 'recruit', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 4, understanding: 2 }, memory: 'You set her king free, and she swore herself to your people.' }, { type: 'quest', id: 'q_seraphine', step: 'joined' }],
    },
    seraphine_joins_cold: {
      id: 'seraphine_joins_cold', cinematic: true, title: 'A Knight Without a King',
      lines: [
        { speaker: 'seraphine', text: 'So it\'s over. You beat him.' },
        { speaker: 'seraphine', text: 'Maybe that was kind. Maybe not. I\'m too tired of kneeling in ash to know.' },
        { speaker: 'seraphine', text: 'I\'ll come. Not as your friend. Not yet. I want to see what you do next.' },
        { speaker: 'mochi', text: 'She\'ll come round. Everyone does. It\'s the ears.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_joined', value: true }, { type: 'recruit', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 1, understanding: 1 }, memory: 'She came with you as a witness, not a friend. Not yet.' }, { type: 'quest', id: 'q_seraphine', step: 'joined' }],
    },
    seraphine_new_oath: {
      id: 'seraphine_new_oath', cinematic: true, title: 'The Oath Stone',
      lines: [
        { speaker: 'narrator', text: 'The stone where the knights made their promises. The King\'s forgetting scratched out every name but one.' },
        { speaker: 'seraphine', text: 'Seraphine of the Last Watch. Here I swore to guard a crown.' },
        { speaker: 'seraphine', text: 'I swear again. Not to a crown. To people who forget, and those who remember them. To you. The dog.' },
        { speaker: 'narrator', text: 'Her broken sword glows. Still broken. Brighter than it ever was whole.' },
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
      id: 'seraphine', name: 'Seraphine', world: 'veil', role: 'Knight Without a King', color: '#e9e4ff',
      silhouette: 'A broken sword on her back, one white-gold glove', romanceOpen: true,
      weights: { trust: 1.5, attachment: 0.8, understanding: 1, compatibility: 0.7 }, stageThresholds: [1, 8, 18, 30, 46],
      boundaries: 'Promises first. Lie to her once and she stops trusting you. Slow to warm; happy to stay a loyal friend.', inSlice: true,
      bio: 'The last knight of the Kingdom of Ash. She knelt at the Hollow King\'s door for a hundred years after he forgot his people. Stern with show-offs, gentle with little ones.',
      combat: {
        title: 'Knight', element: 'radiance', model: 'npc:seraphine',
        passive: { text: 'Loyal shield: +6 max HP, +1 ☀️ power.', stats: { maxHp: 6, power: { radiance: 1 } } },
        ability: { name: 'Stand Behind Me', text: 'Gain 12 Block.', cooldown: 3, line: 'Behind me. That isn\'t a request.', effects: [{ kind: 'block', amount: 12 }] },
        combo: { element: 'radiance', name: 'Broken Sword Strike', text: 'After a ☀️ card: 14 damage. Off guard 1.', effects: [{ kind: 'damage', amount: 14 }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'Trust: Stand Behind Me also removes enemy Block.', effects: [{ kind: 'stripBlock' }] },
        cards: ['oathkeepers_guard'],
      },
    },
  },
  cards: {
    oathkeepers_guard: {
      id: 'oathkeepers_guard', name: 'Keep Watch', element: 'radiance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'seraphine',
      origin: 'Seraphine\'s first night on guard', memory: 'A knight at a door, through a hundred winters.', personality: 'Stubborn. Quietly kind.',
      faces: {
        kasumi: { text: 'Gain 9 Block.', effects: [{ kind: 'block', amount: 9 }] },
        veil: { text: 'Gain 6 Block. Deal 6 ☀️.', effects: [{ kind: 'block', amount: 6 }, { kind: 'damage', amount: 6, element: 'radiance' }] },
      },
    },
    broken_halo: {
      id: 'broken_halo', name: 'Broken Sword', element: 'radiance', discipline: 'spirit', cost: 2, rarity: 'epic', companion: 'seraphine',
      origin: 'A promise made again at the Oath Stone', memory: 'Still broken. Brighter than it was whole.', personality: 'Fiercely loyal.',
      faces: {
        kasumi: { text: 'Gain 10 Block. Deal 8 ☀️.', effects: [{ kind: 'block', amount: 10 }, { kind: 'damage', amount: 8, element: 'radiance' }] },
        veil: { text: 'Deal 14 ☀️. Off guard 1.', effects: [{ kind: 'damage', amount: 14, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
  },
  quests: [
    { id: 'q_seraphine', title: 'The Broken Promise', kind: 'personal', character: 'seraphine', available: { flag: 'met_seraphine' },
      steps: [
        { id: 'king', text: 'Face the Hollow King (Seraphine won\'t stop you)', done: { any: [{ flag: 'hollow_king_defeated' }, { flag: 'hollow_king_remembered' }] } },
        { id: 'joined', text: 'Return to the kneeling knight', done: { flag: 'seraphine_joined' } },
        { id: 'campfire', text: 'Spend a quiet night on the Lantern\'s roof with Seraphine (once she trusts you)', done: { flag: 'seraphine_campfire' } },
        { id: 'oath', text: 'Go with Seraphine to the Oath Stone in the Kingdom of Ash', done: { flag: 'seraphine_oath_renewed' } },
      ] },
  ],
  lantern: [
    {
      id: 'lt_seraphine_campfire', room: 'rooftop', requires: { all: [{ recruited: 'seraphine' }, { stage: { character: 'seraphine', atLeast: 'trust' } }] },
      lines: [
        { speaker: 'narrator', text: 'Seraphine sits by the little rooftop fire, polishing a sword that will never be whole.' },
        { speaker: 'seraphine', text: 'My King\'s last words to me: "Stay here, Sera. Keep them warm until I come back."' },
        { speaker: 'seraphine', text: 'He never came. I kept the door warm for a hundred years. I forgot the door was never the point.' },
        { speaker: 'mochi', text: '(lies down against her boot, very on purpose, to keep it warm)', mood: 'sad' },
        { speaker: 'seraphine', text: '...Thank you. Both of you. I haven\'t said that in a long time.' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_campfire', value: true }, { type: 'quest', id: 'q_seraphine', step: 'campfire' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 2, attachment: 2 }, memory: 'She told you her King\'s last words, by the rooftop fire.' }],
    },
    {
      id: 'lt_knight_and_king', room: 'training', requires: { all: [{ recruited: 'seraphine' }, { recruited: 'gentleman' }, { flag: 'hollow_king_remembered' }] },
      lines: [
        { speaker: 'narrator', text: 'Seraphine and the Gentleman are practising, sword against walking stick. He blocks a move he shouldn\'t know.' },
        { speaker: 'seraphine', text: 'Where did you learn that?' },
        { speaker: 'gentleman', text: 'I don\'t know. My hands know. They say: "Sera, you always reach too far on the third swing."' },
        { speaker: 'narrator', text: 'Seraphine lowers her sword. Nobody breathes.' },
        { speaker: 'seraphine', text: 'You came back. You don\'t remember me, and you came back.' },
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
        { speaker: 'narrator', text: 'At 3 a.m. you find Seraphine on the roof, keeping watch over the stairs. Over your door.' },
        { speaker: 'seraphine', text: 'Habit. A knight watches a door. I\'ve picked a new one.' },
        { speaker: 'seraphine', text: 'I\'m not kneeling. Never again. I\'m just... standing near this one. For as long as you\'ll let me.' },
      ],
      choices: [
        { label: 'Keep watch with her, side by side, until dawn.', effects: [{ type: 'romance', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { attachment: 2 }, memory: 'You stood her watch beside her until dawn.' }] },
        { label: 'Tell her she\'s earned a night off. Take the watch yourself.', effects: [{ type: 'relationship', character: 'seraphine', deltas: { trust: 2, understanding: 1 }, memory: 'You took her watch so she could rest.' }] },
      ],
    },
  ],
};
