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
        { speaker: 'narrator', text: 'A knight kneels in the ash, a broken sword across her knees.' },
        { speaker: 'seraphine', text: 'Going to the King? Go. I swore to guard his people. He forgot them.' },
        { speaker: 'seraphine', text: 'And still I kneel. An oath is an oath. Even a broken one.' },
        { speaker: 'mochi', text: 'She smells like a candle nobody blew out. Still burning. Just small.', mood: 'sad' },
      ],
      effects: [{ type: 'flag', key: 'met_seraphine', value: true }, { type: 'relationship', character: 'seraphine', deltas: { understanding: 1 }, memory: 'She was still kneeling, long after her oath had nothing left to guard.' }, { type: 'quest', id: 'q_seraphine', step: 'met' }],
    },
    seraphine_again: {
      id: 'seraphine_again',
      lines: [{ speaker: 'seraphine', text: 'Go, if you\'re going. Whatever sits that throne is not the man I swore to.' }],
    },
    seraphine_joins: {
      id: 'seraphine_joins', cinematic: true, title: 'An Oath to People',
      lines: [
        { speaker: 'seraphine', text: 'The light rose from the throne. You did not destroy him. You made him remember.' },
        { speaker: 'seraphine', text: 'His people are gone. Yours are not. Your town, its forgotten faces. The dog.' },
        { speaker: 'mochi', text: 'I accept your protection. I\'m very important.', mood: 'smug' },
        { speaker: 'seraphine', text: 'I will walk with you. Not on command. Because you did what I could not.' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_joined', value: true }, { type: 'recruit', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 4, understanding: 2 }, memory: 'You set her king free, and she swore herself to your people.' }, { type: 'quest', id: 'q_seraphine', step: 'joined' }],
    },
    seraphine_joins_cold: {
      id: 'seraphine_joins_cold', cinematic: true, title: 'A Knight Without a King',
      lines: [
        { speaker: 'seraphine', text: 'So it is over. You struck him down.' },
        { speaker: 'seraphine', text: 'Perhaps that was mercy. Perhaps not. I am too weary of ash to know.' },
        { speaker: 'seraphine', text: 'I will come. Not as your friend. Not yet. I would see what you do next.' },
        { speaker: 'mochi', text: 'She\'ll come round. Everyone does. It\'s the ears.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_joined', value: true }, { type: 'recruit', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 1, understanding: 1 }, memory: 'She came with you as a witness, not a friend. Not yet.' }, { type: 'quest', id: 'q_seraphine', step: 'joined' }],
    },
    seraphine_new_oath: {
      id: 'seraphine_new_oath', cinematic: true, title: 'The Oath Stone',
      lines: [
        { speaker: 'narrator', text: 'The stone where knights swore their oaths. The King\'s forgetting erased every name but one.' },
        { speaker: 'seraphine', text: 'Seraphine of the Last Watch. Here I swore to guard a crown.' },
        { speaker: 'seraphine', text: 'I swear anew. Not to a crown. To the forgotten, and those who remember them.' },
        { speaker: 'narrator', text: 'Her broken sword kindles. Still broken. Brighter than it ever was whole.' },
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
      lines: [{ speaker: 'narrator', text: 'One name on the Oath Stone is freshly cut: Seraphine of the Lantern.' }],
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
      boundaries: 'Oaths first. Lie to her once and her trust is gone. Slow to warm; content to remain a loyal friend.', inSlice: true,
      bio: 'The last knight of the Kingdom of Ash. She knelt at the Hollow King\'s door for a century after he forgot his people. Stern with the proud, gentle with the weak.',
      combat: {
        title: 'Knight', element: 'radiance', model: 'npc:seraphine',
        passive: { text: 'Oathbound: +6 max HP and +1 Light power.', stats: { maxHp: 6, power: { radiance: 1 } } },
        ability: { name: 'Shieldwall', text: 'Gain 12 Block.', cooldown: 3, line: 'Behind me. That is not a request.', effects: [{ kind: 'block', amount: 12 }] },
        combo: { element: 'radiance', name: 'Shattered Edge', text: 'After you play a Light card: deal 14 damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', effects: [{ kind: 'damage', amount: 14 }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'At Trust: Shieldwall also removes all of the enemy\'s Block.', effects: [{ kind: 'stripBlock' }] },
        cards: ['oathkeepers_guard'],
      },
    },
  },
  cards: {
    oathkeepers_guard: {
      id: 'oathkeepers_guard', name: 'Night Watch', element: 'radiance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'seraphine',
      origin: 'Seraphine\'s first night on guard', memory: 'A knight at a door, through a hundred winters.', personality: 'Stubborn. Quietly kind.',
      faces: {
        kasumi: { text: 'Gain 9 Block.', effects: [{ kind: 'block', amount: 9 }] },
        veil: { text: 'Gain 6 Block and deal 6 Light damage.', effects: [{ kind: 'block', amount: 6 }, { kind: 'damage', amount: 6, element: 'radiance' }] },
      },
    },
    broken_halo: {
      id: 'broken_halo', name: 'Broken Oath', element: 'radiance', discipline: 'spirit', cost: 2, rarity: 'epic', companion: 'seraphine',
      origin: 'An oath sworn anew at the Oath Stone', memory: 'Still broken. Brighter than it was whole.', personality: 'Fiercely loyal.',
      faces: {
        kasumi: { text: 'Gain 10 Block and deal 8 Light damage.', effects: [{ kind: 'block', amount: 10 }, { kind: 'damage', amount: 8, element: 'radiance' }] },
        veil: { text: 'Deal 14 Light damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', effects: [{ kind: 'damage', amount: 14, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
  },
  quests: [
    { id: 'q_seraphine', title: 'The Broken Oath', kind: 'personal', character: 'seraphine', available: { flag: 'met_seraphine' },
      steps: [
        { id: 'king', text: 'Face the Hollow King (Seraphine won\'t stop you)', done: { any: [{ flag: 'hollow_king_defeated' }, { flag: 'hollow_king_remembered' }] } },
        { id: 'joined', text: 'Return to the kneeling knight', done: { flag: 'seraphine_joined' } },
        { id: 'campfire', text: 'Spend a night on the Lantern\'s roof with Seraphine (once she trusts you)', done: { flag: 'seraphine_campfire' } },
        { id: 'oath', text: 'Go with Seraphine to the Oath Stone in the Kingdom of Ash', done: { flag: 'seraphine_oath_renewed' } },
      ] },
  ],
  lantern: [
    {
      id: 'lt_seraphine_campfire', room: 'rooftop', requires: { all: [{ recruited: 'seraphine' }, { stage: { character: 'seraphine', atLeast: 'trust' } }] },
      lines: [
        { speaker: 'narrator', text: 'Seraphine sits by the rooftop fire, polishing a sword that will never be whole.' },
        { speaker: 'seraphine', text: 'My King\'s last words: "Stay, Sera. Keep them warm until I return."' },
        { speaker: 'seraphine', text: 'He never came. I kept the door a century, forgetting the door was never the point.' },
        { speaker: 'mochi', text: '(lies down against her boot, very much on purpose, to keep it warm)', mood: 'sad' },
        { speaker: 'seraphine', text: 'Thank you. Both of you. I have not said that in a long time.' },
      ],
      effects: [{ type: 'flag', key: 'seraphine_campfire', value: true }, { type: 'quest', id: 'q_seraphine', step: 'campfire' }, { type: 'relationship', character: 'seraphine', deltas: { trust: 2, attachment: 2 }, memory: 'She told you her King\'s last words, by the rooftop fire.' }],
    },
    {
      id: 'lt_knight_and_king', room: 'training', requires: { all: [{ recruited: 'seraphine' }, { recruited: 'gentleman' }, { flag: 'hollow_king_remembered' }] },
      lines: [
        { speaker: 'narrator', text: 'Seraphine spars with the Gentleman, sword against cane. He parries a move he should not know.' },
        { speaker: 'seraphine', text: 'Where did you learn that?' },
        { speaker: 'gentleman', text: 'I don\'t know. My hands do. "Sera, you overreach on the third swing."' },
        { speaker: 'narrator', text: 'Seraphine lowers her sword. Nobody breathes.' },
        { speaker: 'seraphine', text: 'You came back. You do not remember me, and still you came back.' },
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
        { speaker: 'narrator', text: 'At 3 a.m. Seraphine is on the roof, keeping watch over the stairs. Over your door.' },
        { speaker: 'seraphine', text: 'Habit. A knight watches a door. I have chosen a new one.' },
        { speaker: 'seraphine', text: 'I will never kneel again. I only stand near this one, while you allow it.' },
      ],
      choices: [
        { label: 'Keep watch with her, side by side, until dawn.', effects: [{ type: 'romance', character: 'seraphine' }, { type: 'relationship', character: 'seraphine', deltas: { attachment: 2 }, memory: 'You stood her watch beside her until dawn.' }] },
        { label: 'Tell her she has earned a night\'s rest. Take the watch yourself.', effects: [{ type: 'relationship', character: 'seraphine', deltas: { trust: 2, understanding: 1 }, memory: 'You took her watch so she could rest.' }] },
      ],
    },
  ],
};
