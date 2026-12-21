import type { ContentPack } from './types';

// =====================================================================================
// THE WHISPERING WOOD (id: living_forest) — second realm of the Dream. Trees that remember.
// Element awakened: Wild. Boss: the Mother of Roots → wakes up as Ivy Sato, who runs a plant shop.
// Dream friend: Elara, the Last Wildspeaker.
// =====================================================================================
export const LIVING_FOREST: ContentPack = {
  id: 'living_forest',
  zones: {
    living_forest: {
      id: 'living_forest', world: 'veil', theme: 'living_forest', mirror: 'lantern_row',
      name: 'The Whispering Wood', subtitle: 'The Dream · Second of Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'forest_return', label: 'Return', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'elara', label: 'Elara', kind: 'npc', pos: [-6, 3], npc: 'npc:elara', scene: 'elara_meet', sceneAfter: [
          { when: { flag: 'met_elara' }, scene: 'elara_again' },
          { when: { all: [{ any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] }, { notFlag: 'elara_joined' }] }, scene: 'elara_joins' },
        ], repeatable: true },
        { id: 'memory_tree', label: 'The Memory Tree', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'memory_tree', scene: 'memory_tree_again', repeatable: true },
        { id: 'whispering_stump', label: 'The Whispering Stump', kind: 'discovery', pos: [2.5, 3.2], minigame: 'echoDeduction', minigameReward: { evidence: 'root_network', scene: 'stump_solved', repeatScene: 'stump_quiet' }, repeatable: true },
        { id: 'thornling', label: 'Thornhound', kind: 'encounter', pos: [5, -0.5], encounter: 'thornling_grove', repeatable: true },
        { id: 'heartwood', label: 'The Heart Tree', kind: 'boss', pos: [9.5, 0], encounter: 'mother_of_roots', hiddenWhen: { flag: 'mother_of_roots_remembered' } },
        { id: 'heartwood_rest', label: 'The Sapling', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'mother_of_roots_remembered' }, scene: 'quiet_sapling', repeatable: true },
      ],
    },
  },
  poiAdds: {
    lantern_row: [
      { id: 'green_tear', label: 'A Green Door', kind: 'portal', pos: [11, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'forest_enter', travel: { world: 'veil', zone: 'living_forest' }, repeatable: true },
      { id: 'missing_flyer', label: 'Missing Poster', kind: 'evidence', pos: [-9.5, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'missing_flyer', repeatable: true },
      { id: 'greenhouse', label: 'Ivy\'s Plant Shop', kind: 'npc', pos: [3.5, 3.2], npc: 'npc:botanist', requires: { flag: 'mother_of_roots_remembered' }, scene: 'botanist_meeting', sceneAfter: [
        { when: { flag: 'met_botanist' }, scene: 'botanist_again' },
        { when: { all: [{ flag: 'met_botanist' }, { evidence: 'forest_rings' }, { notFlag: 'botanist_joined' }] }, scene: 'botanist_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    thornling_grove: {
      id: 'thornling_grove', enemy: 'thornling', tier: 'standard', startReality: 'veil',
      minigame: { type: 'shadowPursuit', reward: { evidence: 'root_network', combatBuff: 'nest_found' }, pitch: 'Pursuit: Mochi has its scent. Track it to its den before it strikes. (~20 s, optional)' },
      introScene: 'thornling_intro', victoryScene: 'thornling_down', resolvedScene: 'thornling_rests', victoryFlags: ['thornling_defeated'], resolvedFlags: ['thornling_defeated', 'thornling_rested'], repeatable: true,
    },
    mother_of_roots: {
      id: 'mother_of_roots', enemy: 'mother_of_roots', tier: 'boss', startReality: 'veil',
      introScene: 'mother_intro', victoryScene: 'mother_fallen', resolvedScene: 'mother_remembered',
      victoryFlags: ['mother_of_roots_defeated'], resolvedFlags: ['mother_of_roots_defeated', 'mother_of_roots_remembered', 'reawakening_botanist'],
      flagBuffs: [{ flag: 'puzzle_memory_tree', buff: 'winter_remembered' }], repeatable: true,
    },
  },
  buffs: {
    nest_found: { name: 'Den Found', text: 'It starts with 2 Exposed (your next 2 hits on it deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
    winter_remembered: { name: 'The Long Winter', text: 'She starts with 2 Chilled (her next 2 attacks deal 25% less damage).', enemyStatus: { status: 'chill', stacks: 2 } },
  },
  enemies: {
    thornling: {
      id: 'thornling', name: 'Thornhound', title: 'Wolf of Thorns', realm: 'The Dream — The Whispering Wood', tier: 'standard', maxHp: 58,
      model: 'creature:thornling', affinities: ['verdance'],
      realities: {
        veil: { tags: ['beast', 'rooted'], resist: { verdance: -0.5 }, description: 'A wolf of bark and thorn, bound to roots far below. Wild damage heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, a stray snarled in brambles. Takes x0.8 damage and deals x0.8.' },
      },
      phases: [{ id: 'hunt', name: 'The Hunt', hpBelow: 1, pattern: ['bramble_lunge', 'take_root', 'bramble_lunge', 'thorn_howl'] }],
      intents: {
        bramble_lunge: { id: 'bramble_lunge', name: 'Bramble Lunge', tags: ['attack'], damage: 8, telegraph: 'It crouches to lunge: 8 damage.' },
        take_root: { id: 'take_root', name: 'Take Root', tags: ['defend', 'growing'], block: 8, heal: 6, telegraph: 'It roots itself: 8 Block and heals 6. (Growing)' },
        thorn_howl: { id: 'thorn_howl', name: 'Thorn Howl', tags: ['charging', 'growing'], telegraph: 'Its thorns lengthen; next turn Thorn Burst deals 16. (Growing)', followUp: 'thornburst' },
        thornburst: { id: 'thornburst', name: 'Thorn Burst', tags: ['attack'], damage: 16, telegraph: 'Thorn Burst: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Dry, peeling bark. It shies from firelight.', description: 'Weakness: Flame deals x1.3 damage, Awake or in the Dream.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['growing'], description: 'Opening: Frost while it is Growing (either side) halts the growth and Stuns it (it loses its move).' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['root_network'], anomalyText: 'The Shadow tugs at something far beneath the soil.', description: 'Hidden Weakness: in the Dream, Shadow severs its root: x1.6 damage and it becomes Exposed.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['root_network', 'forest_rings'],
        actionName: 'Winter Lullaby', actionCost: 1, hpBelow: 1,
        description: 'Root: it is no wolf, only one of the Mother\'s fears grown teeth. Frost reminds it of winter, and rest.',
        resultText: 'Frost settles on its thorns. It lies down in the moss.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Rest', hpBelow: 1, text: 'It sinks into the soil, a seed again. Somewhere, a flower opens.' },
      },
      visualClues: ['Dry, peeling bark', 'A root trailing from its spine into the earth'],
      narrativeClues: ['Every Thornhound is bound to something deeper'],
      discoveryConditions: ['Weakness: strike with Flame', 'Opening: Frost while it grows', 'Hidden Weakness: learn of the roots (Pursuit, the Whispering Stump, or Mochi)', 'Root: the roots + the Memory Tree\'s rings'],
      combatObservations: [],
      mochiClue: { evidence: 'root_network', text: 'Mochi digs at its root. "It goes DOWN. All the way to something BIG."' },
      lootTable: 'thornling',
      adaptive: { threshold: 4, mult: 0.75, text: 'Its bark thickens against your favourite move.' },
    },
    mother_of_roots: {
      id: 'mother_of_roots', name: 'The Mother of Roots', title: 'Heart of the Whispering Wood', realm: 'The Dream — The Whispering Wood', tier: 'boss', maxHp: 140,
      model: 'creature:mother_of_roots', affinities: ['verdance'],
      realities: {
        veil: { tags: ['arcane', 'rooted', 'ancient'], resist: { verdance: -0.5 }, description: 'A walking tree as old as memory, her branches hung with lights. Wild damage heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, the faint shade of a woman holding a sapling. Takes x0.7 damage and deals x0.7.' },
      },
      phases: [
        { id: 'canopy', name: 'The Wood Wakes', hpBelow: 1, pattern: ['root_snare', 'bark_mantle', 'spore_bloom'] },
        { id: 'overgrowth', name: 'Overgrowth', hpBelow: 0.55, pattern: ['thorn_tide', 'spore_bloom', 'root_snare', 'last_bloom'], regenPerTurn: 6, enterText: 'She draws the whole forest close. Nothing may leave. Nothing may change.' },
      ],
      intents: {
        root_snare: { id: 'root_snare', name: 'Root Snare', tags: ['attack'], damage: 12, telegraph: 'Roots burst from the earth: 12 damage.' },
        bark_mantle: { id: 'bark_mantle', name: 'Bark Mantle', tags: ['defend', 'arcane'], block: 14, telegraph: 'Bark closes over her heart: 14 Block. (Dream move)' },
        spore_bloom: { id: 'spore_bloom', name: 'Spore Bloom', tags: ['charging', 'bloom'], telegraph: 'A vast flower opens; next turn Pollen Storm deals 24. (Blooming)', followUp: 'pollen_storm' },
        pollen_storm: { id: 'pollen_storm', name: 'Pollen Storm', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Pollen Storm: 24 damage.' },
        thorn_tide: { id: 'thorn_tide', name: 'Thorn Tide', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A tide of thorns: 10 damage. (Dream move)' },
        last_bloom: { id: 'last_bloom', name: 'The Last Bloom', tags: ['defend'], block: 10, heal: 8, telegraph: 'She shields her sapling: 10 Block and heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Old lightning scars split her trunk. Her leaves flinch at thunder.', description: 'Weakness: Storm deals x1.3 damage, Awake or in the Dream.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['bloom'], description: 'Opening: Flame while the flower opens (either side) wilts it: no Pollen Storm, and she is Stunned.' },
        { layer: 'primary', element: 'frost', reality: 'veil', mult: 1.6, requiresEvidence: ['forest_rings', 'elara_song'], anomalyText: 'The cold makes her slow, drowsy, almost at peace.', description: 'Hidden Weakness: she has not slept in an age. In the Dream, Frost deals x1.6 and makes her Exposed.' },
      ],
      origin: {
        element: 'blood', reality: 'veil', requiresEvidence: ['botanist_photo', 'forest_rings', 'mother_weeps'],
        actionName: 'Offer a Memory', actionCost: 2, hpBelow: 0.7,
        description: 'Root: she is Ivy Sato, an ECHO botanist lost in the Dream. She holds the wood still, afraid that whatever grows is forgotten.',
        resultText: 'You offer a memory of your own, still growing. "Ivy. My name was Ivy. I let things grow."',
        removesResist: ['verdance'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Wood Grow', hpBelow: 0.35, text: 'She lets go. The wood breathes out, and she walks into it: a woman with soil on her hands.' },
      },
      visualClues: ['Old lightning scars down her trunk', 'A vast flower opens before her strongest attack', 'She never lets snow settle on her'],
      narrativeClues: ['A missing poster in Kasumi', 'The rings of the Memory Tree', 'Elara\'s hymn of the long winter'],
      discoveryConditions: ['Weakness: strike with Storm', 'Opening: Flame while the flower opens', 'Hidden Weakness: the Memory Tree, or Elara\'s hymn', 'Root: the poster + the tree rings + what she protects'],
      combatObservations: [
        { id: 'mother_weeps_obs', when: { type: 'intentSeen', intent: 'last_bloom' }, evidence: 'mother_weeps', text: 'She curls around one small sapling, trembling, shielding it from you, from time, from everything.' },
        { id: 'mother_weeps_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'mother_weeps', text: 'As the frost settles, she whispers: "Not the sapling. Please. Not the last one."' },
      ],
      mochiClue: { evidence: 'mother_weeps', text: 'Mochi goes quiet. "She smells like crying. Not angry. Scared for something small."' },
      lootTable: 'mother_of_roots',
      reawakening: { characterId: 'botanist', humanIdentity: 'Ivy Sato' },
      adaptive: { threshold: 5, mult: 0.75, text: 'Her bark thickens where you keep striking.' },
      aspect: 'aspect_growth',
    },
  },
  evidence: {
    root_network: {
      id: 'root_network', title: 'One Root Beneath', category: 'environment', world: 'veil', relatesTo: ['thornling', 'mother_of_roots'],
      text: 'Every Thornhound is a shoot of one root that runs to the Heart Tree. Sever it with Shadow and they wither.',
      sources: ['Pursuit before fighting a Thornhound', 'The Whispering Stump (Deduce)', 'Mochi, during a fight with a Thornhound'],
    },
    forest_rings: {
      id: 'forest_rings', title: 'The Rings of the Memory Tree', category: 'history', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'Each ring is a year. One is pale and wide: a winter the Mother slept and the wood grew free. She has not slept since.',
      sources: ['Solve the Memory Tree in the Whispering Wood'],
    },
    elara_song: {
      id: 'elara_song', title: 'Hymn of the Long Winter', category: 'conversation', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'Elara\'s oldest hymn: "When the Mother sleeps, the wood dreams. When she wakes, the wood stays." Cold brings her sleep.',
      sources: ['Speak with Elara in the Whispering Wood'],
    },
    botanist_photo: {
      id: 'botanist_photo', title: 'MISSING: Ivy Sato', category: 'history', world: 'kasumi', relatesTo: ['mother_of_roots'],
      text: 'A rain-soaked poster on Lantern Street: Ivy Sato, ECHO botanist, missing two years. She holds the sapling the Mother guards.',
      sources: ['A missing poster on Lantern Street'],
    },
    mother_weeps: {
      id: 'mother_weeps', title: 'What the Mother Protects', category: 'behaviour', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'She shields one sapling and will not let it grow. Not greed: terror of losing the last thing she planted.',
      sources: ['Watch her shield the sapling, or Chill her in the Dream', 'Mochi, during her fight'],
    },
  },
  scenes: {
    forest_enter: {
      id: 'forest_enter', cinematic: true, title: 'The Whispering Wood',
      lines: [
        { speaker: 'narrator', text: 'A green door on Lantern Street. Beyond it, vast trees. Every leaf is a memory.' },
        { speaker: 'mochi', text: 'It smells like every park ever. At once. I must sniff ALL of it.', mood: 'happy' },
        { speaker: 'narrator', text: 'A flower through cracked stone becomes a card. Element awakened: WILD 🌿.' },
      ],
      effects: [{ type: 'card', cardId: 'pavement_bloom', count: 2 }, { type: 'flag', key: 'awakened_verdance', value: true }],
    },
    missing_flyer: {
      id: 'missing_flyer', title: 'Missing',
      lines: [
        { speaker: 'narrator', text: 'MISSING: IVY SATO, ECHO. Two years. She laughs, holding a sapling in a cracked pot.' },
        { speaker: 'mochi', text: 'Two years. Same as your parent. Does everyone near ECHO just vanish?', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'botanist_photo' }],
    },
    elara_meet: {
      id: 'elara_meet', title: 'Elara, Last Wildspeaker',
      lines: [
        { speaker: 'elara', text: 'Heavy feet. Kind eyes. And a scent of food. Dumplings, you say?' },
        { speaker: 'elara', text: 'I am the last Wildspeaker. The Mother will not let the wood grow.' },
        { speaker: 'elara', text: 'An old hymn: "When the Mother sleeps, the wood dreams." Cold once brought her sleep.' },
        { speaker: 'mochi', text: 'I like her. She looked at me first. Correct priorities.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_elara', value: true }, { type: 'evidence', id: 'elara_song' }, { type: 'relationship', character: 'elara', deltas: { trust: 1, understanding: 1 }, memory: 'She asked about dumplings before she asked your name.' }],
    },
    elara_again: {
      id: 'elara_again',
      lines: [
        { speaker: 'elara', text: 'Every Thornhound leads back to the Heart Tree. Everything here is her.' },
        { speaker: 'elara', text: 'Remember the hymn. Cold, not fire, brings her rest.' },
      ],
      effects: [{ type: 'evidence', id: 'elara_song' }],
    },
    elara_joins: {
      id: 'elara_joins', cinematic: true, title: 'The Wood Breathes',
      lines: [
        { speaker: 'elara', text: 'The roots are loose. I hear seeds choosing what to become.' },
        { speaker: 'elara', text: 'The wood no longer needs me. I will walk with you. And try the dumpling.' },
        { speaker: 'mochi', text: 'She\'s coming! I\'ll share my dumplings. One. I\'ll share ONE.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'elara_joined', value: true }, { type: 'recruit', character: 'elara' }, { type: 'relationship', character: 'elara', deltas: { trust: 3, attachment: 2 }, memory: 'She left her forest to walk beside you.' }, { type: 'quest', id: 'q_elara', step: 'joined' }],
    },
    memory_tree_again: {
      id: 'memory_tree_again',
      lines: [{ speaker: 'narrator', text: 'The rings glow faintly. The pale winter ring remains.' }],
    },
    memory_tree_solved: {
      id: 'memory_tree_solved', title: 'The Memory Tree',
      lines: [
        { speaker: 'narrator', text: 'The dials click. The bark parts: glowing rings, one for every year.' },
        { speaker: 'narrator', text: 'One pale, wide ring: a winter she slept. Every ring since is thin and identical.' },
        { speaker: 'mochi', text: 'She stopped sleeping. Saddest thing ever. And I once dropped a whole dumpling.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'forest_rings' }],
    },
    stump_solved: {
      id: 'stump_solved',
      lines: [
        { speaker: 'narrator', text: 'Every Thornhound trails one root, and every root bends toward the Heart Tree.' },
        { speaker: 'mochi', text: 'So cut the root with Shadow and they go floppy. I love being smart.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'root_network' }],
    },
    stump_quiet: { id: 'stump_quiet', lines: [{ speaker: 'narrator', text: 'The stump whispers: everything here is joined beneath the soil.' }] },
    thornling_intro: {
      id: 'thornling_intro',
      lines: [{ speaker: 'mochi', text: 'That\'s a dog made of thorns. I\'m a dog made of fluff. Fluff wins.', mood: 'alert' }],
    },
    thornling_down: {
      id: 'thornling_down',
      lines: [{ speaker: 'narrator', text: 'It withers into roots that crawl back to the Heart Tree. More will grow.' }],
    },
    thornling_rests: {
      id: 'thornling_rests',
      lines: [{ speaker: 'mochi', text: 'It just needed a lie-down. Honestly? Same.', mood: 'wise' }],
    },
    mother_intro: {
      id: 'mother_intro', cinematic: true, title: 'THE MOTHER OF ROOTS',
      lines: [
        { speaker: 'mother', text: 'Stay. Stay as you are. Everything that grows is forgotten.' },
        { speaker: 'mother', text: 'I will keep you all exactly as you are. Forever.' },
        { speaker: 'mochi', text: 'That\'s not keeping. That\'s a jar. Nobody likes a jar.', mood: 'alert' },
      ],
    },
    mother_fallen: {
      id: 'mother_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Mother sinks into the soil. The wood stays still, holding its breath.' },
        { speaker: 'mochi', text: 'She was guarding a little tree. We never asked why.', mood: 'sad' },
      ],
    },
    mother_remembered: {
      id: 'mother_remembered', cinematic: true, title: 'RELEASED',
      lines: [
        { speaker: 'mother', text: 'Ivy. I am Ivy Sato. I came here to learn why memories were dying.' },
        { speaker: 'mother', text: 'I feared forgetting, so I stopped all change. A garden that never changes is a photograph.' },
        { speaker: 'narrator', text: 'The wood breathes out. In Kasumi, a woman wakes with soil beneath her nails.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_growth' }],
    },
    quiet_sapling: {
      id: 'quiet_sapling',
      lines: [{ speaker: 'narrator', text: 'Where the Heart Tree stood, a sapling grows. A little taller each visit.' }],
    },
    botanist_meeting: {
      id: 'botanist_meeting', cinematic: true, title: 'The Plant Shop',
      lines: [
        { speaker: 'narrator', text: 'A new plant shop. A woman in a muddy apron talks to a sapling.' },
        { speaker: 'botanist', text: 'I\'m Ivy. I think. I have a two-year-old ECHO badge and no memory of coming here.' },
        { speaker: 'botanist', text: 'I keep dreaming of tree rings, as if I should know what they mean.' },
        { speaker: 'mochi', text: 'She smells like the woods. The GOOD part of the woods.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_botanist', value: true }, { type: 'relationship', character: 'botanist', deltas: { understanding: 2, trust: 1 }, memory: 'She talks to her sapling. It seems to listen.' }, { type: 'quest', id: 'q_botanist', step: 'met' }],
    },
    botanist_again: {
      id: 'botanist_again',
      lines: [{ speaker: 'botanist', text: 'Still the rings. If you learn what they mean, tell me. Please.' }],
    },
    botanist_joins: {
      id: 'botanist_joins', cinematic: true, title: 'One Pale Ring',
      lines: [
        { speaker: 'you', text: 'The pale ring was a winter. You slept, and the wood grew.' },
        { speaker: 'botanist', text: 'I let it grow. I remember the fear. Then the wood, breathing.' },
        { speaker: 'botanist', text: 'ECHO did this to me, to everyone. I helped build it. Let me help end it.' },
      ],
      effects: [{ type: 'flag', key: 'botanist_joined', value: true }, { type: 'recruit', character: 'botanist' }, { type: 'relationship', character: 'botanist', deltas: { trust: 3, understanding: 3 }, memory: 'You told her what the pale ring meant.' }, { type: 'quest', id: 'q_botanist', step: 'joined' }],
    },
  },
  speakers: {
    elara: { name: 'Elara', color: '#6fe39a', portrait: '🌿' },
    mother: { name: 'The Mother of Roots', color: '#b8ff6a', portrait: '🌳' },
    botanist: { name: 'Ivy Sato', color: '#7ddc8a', portrait: '🪴' },
  },
  characters: {
    botanist: {
      id: 'botanist', name: 'Ivy Sato', world: 'kasumi', role: 'Keeps a small plant shop. Once the Mother of Roots.', color: '#7ddc8a',
      silhouette: 'Muddy apron, wild dark hair, a sapling in a cracked pot', romanceOpen: true,
      weights: { trust: 1, attachment: 0.9, understanding: 1.4, compatibility: 0.8 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Wants the truth about ECHO. Hates being treated as a puzzle. Content to remain a close friend.', inSlice: true,
      bio: 'Ivy helped build ECHO, was lost in the Dream and became the Mother of Roots. Now she keeps a plant shop and lets things change.',
      combat: {
        title: 'Gardener', element: 'frost', model: 'npc:botanist',
        passive: { text: 'Seed Pouch: +1 Frost power and +1 Wild power.', stats: { power: { frost: 1, verdance: 1 } } },
        ability: { name: 'Hoarfrost', text: 'Gain 10 Block and apply 1 Chilled (its next attack deals 25% less damage).', cooldown: 3, line: 'Hold still. Cold keeps things safe until they are ready.', effects: [{ kind: 'block', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
        combo: { element: 'verdance', name: 'Winter Glass', text: 'After you play a Wild card: gain 3 Regenerating (heal 3 at the start of your turn, then 2, then 1) and heal 6.', effects: [{ kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }, { kind: 'heal', amount: 6 }] },
        bond: { stage: 'trust', text: 'At Trust: Hoarfrost also Seals the enemy (it cannot regenerate for 2 turns).', effects: [{ kind: 'preserve' }] },
        cards: ['greenhouse_frost'],
      },
    },
    elara: {
      id: 'elara', name: 'Elara', world: 'veil', role: 'Last Wildspeaker', color: '#6fe39a',
      silhouette: 'A crown of living branches, bare feet, pockets heavy with seeds', romanceOpen: true,
      weights: { trust: 0.9, attachment: 1.3, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Hungry to learn of Kasumi; hates being treated as a curiosity.', inSlice: true,
      bio: 'The last Wildspeaker, who spoke with the wood when it still answered. Now she wants to learn all of Kasumi, beginning with dumplings.',
      combat: {
        title: 'Wildspeaker', element: 'verdance', model: 'npc:elara',
        passive: { text: 'The Wood Listens: +2 Wild power.', stats: { power: { verdance: 2 } } },
        ability: { name: 'Wildcall', text: 'Deal 7 Wild damage and gain 2 Regenerating (heal 2 at the start of your turn, then 1).', cooldown: 2, line: 'Rise, roots. Show them.', effects: [{ kind: 'damage', amount: 7, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
        combo: { element: 'volt', name: 'Storm Root', text: 'After you play a Storm card: deal 12 damage.', effects: [{ kind: 'damage', amount: 12 }] },
        bond: { stage: 'trust', text: 'At Trust: Wildcall also draws 1 card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['wildspeaker_call'],
      },
    },
  },
  cards: {
    greenhouse_frost: {
      id: 'greenhouse_frost', name: 'Rime Glass', element: 'frost', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'botanist',
      origin: 'Ivy\'s shop window at dawn', memory: 'Frost on the glass, green beneath it.', personality: 'Careful. Hopeful.',
      faces: {
        kasumi: { text: 'Gain 8 Block and 2 Regenerating (heal 2 at the start of your turn, then 1).', effects: [{ kind: 'block', amount: 8 }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
        veil: { text: 'Deal 6 Frost damage, apply 1 Chilled (its next attack deals 25% less damage) and Seal it (it cannot regenerate for 2 turns).', effects: [{ kind: 'damage', amount: 6, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
      },
    },
    wildspeaker_call: {
      id: 'wildspeaker_call', name: 'Winter Hymn', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'elara',
      origin: 'The oldest hymn of the Wildspeakers', memory: 'A song that once made the wood dream.', personality: 'Wild and warm.',
      faces: {
        kasumi: { text: 'Deal 6 Wild damage and heal 3.', effects: [{ kind: 'damage', amount: 6, element: 'verdance' }, { kind: 'heal', amount: 3 }] },
        veil: { text: 'Deal 8 Wild damage and gain 2 Regenerating (heal 2 at the start of your turn, then 1).', effects: [{ kind: 'damage', amount: 8, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
      },
    },
    roots_remember: {
      id: 'roots_remember', name: 'The Roots Remember', element: 'verdance', discipline: 'spirit', cost: 2, rarity: 'legendary',
      origin: 'The Mother of Roots\' last bloom, freely given', memory: 'A sapling in a cracked pot, allowed at last to grow.', personality: 'Old. Gentle. Unstoppable.', companion: 'botanist',
      faces: {
        kasumi: { text: 'Heal 8, gain 8 Block and gain 3 Regenerating (heal 3 at the start of your turn, then 2, then 1).', effects: [{ kind: 'heal', amount: 8 }, { kind: 'block', amount: 8 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
        veil: { text: 'Deal 12 Wild damage and gain 3 Regenerating (heal 3 at the start of your turn, then 2, then 1).', effects: [{ kind: 'damage', amount: 12, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
      },
    },
  },
  items: {
    bark_bracer: { id: 'bark_bracer', name: 'Bark Bracer', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 1 }, description: '+9 max HP; start each battle with 1 Block. Living bark that tightens when you are afraid.' },
    seed_ring: { id: 'seed_ring', name: 'Seed Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'rare', base: { power: { verdance: 2 } }, description: '+2 Wild power. A seed set as a gem; it has sprouted twice.' },
    thorn_whip: { id: 'thorn_whip', name: 'Thorn Whip', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { verdance: 2, ember: 1 } }, description: '+2 Wild power and +1 Flame power. It regrows when broken. You have tried.' },
    rootheart: { id: 'rootheart', name: 'Rootheart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { verdance: 3 }, maxHp: 10 }, description: '+3 Wild power and +10 max HP. Awakening relic: grows stronger as you play Wild cards. A wooden heart that still beats, slowly.', living: { tracks: 'element', element: 'verdance', label: 'Grows each time you play a Wild card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    heartwood_sap: { name: 'Heartwood Sap', description: 'Forge material. Amber that remembers being a tree.', rarity: 'uncommon' },
  },
  lootTables: {
    thornling: {
      id: 'thornling', tier: 'standard', rolls: 2, rollChance: 0.6, guaranteedMeaningful: false,
      materials: [{ material: 'heartwood_sap', min: 1, max: 3 }, { material: 'neon_scrap', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'bark_bracer', weight: 3 }, { kind: 'item', id: 'seed_ring', weight: 2 }, { kind: 'item', id: 'thorn_whip', weight: 2 }, { kind: 'card', id: 'pavement_bloom', weight: 2 }],
      rarityWeights: [['common', 35], ['uncommon', 35], ['rare', 22], ['epic', 7], ['legendary', 1]],
    },
    mother_of_roots: {
      id: 'mother_of_roots', tier: 'boss', rolls: 2, rollChance: 0.85, guaranteedMeaningful: true,
      materials: [{ material: 'heartwood_sap', min: 3, max: 5 }, { material: 'memory_dust', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'thorn_whip', weight: 3 }, { kind: 'item', id: 'seed_ring', weight: 3 }, { kind: 'item', id: 'bark_bracer', weight: 2 }],
      signature: [{ kind: 'item', id: 'rootheart' }, { kind: 'card', id: 'roots_remember' }],
      memory: 'forest_rings',
      rarityWeights: [['rare', 50], ['epic', 35], ['legendary', 15]],
      resolution: { materials: [{ material: 'memory_dust', amount: 2 }] },
    },
  },
  recipes: [
    { id: 'r_memory_of_dawn', result: 'memory_of_dawn', cost: { heartwood_sap: 6, memory_dust: 3, ash_silk: 3 }, requiresFlag: 'mother_of_roots_remembered', description: 'Ash from the citadel, sap from the wood, and a little remembered light.' },
  ],
  puzzles: {
    memory_tree: {
      id: 'memory_tree', title: 'The Memory Tree',
      kasumiView: 'Awake: a dead tree in a concrete planter. Three dials in the bark. A faded note: 🌱 ❄ 🌸.',
      veilView: 'In the Dream: a vast tree, rings aglow. From the heart out: bloom, a wide pale winter, then a green shoot.',
      dials: [['🌱', '❄', '🌸', '🍂'], ['🌱', '❄', '🌸', '🍂'], ['🌱', '❄', '🌸', '🍂']],
      solution: [2, 1, 0],
      solvedScene: 'memory_tree_solved',
    },
  },
  deductions: {
    whispering_stump: {
      title: 'The Whispering Stump', question: 'Which two whispers explain why the Thornhounds keep returning?',
      clues: ['Every Thornhound trails a long root', 'The glowing fungi grow only near water', 'Severed roots always crawl back to the Heart Tree', 'Elara\'s people faded with the wood'],
      answer: [0, 2], insight: 'They are one plant, grown from the Mother\'s roots. Sever the root and they wither.',
    },
  },
  quests: [
    { id: 'q_elara', title: 'The Last Wildspeaker', kind: 'personal', character: 'elara', available: { flag: 'met_elara' },
      steps: [
        { id: 'free', text: 'Free the Whispering Wood from the Mother of Roots (defeat or Release her)', done: { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] } },
        { id: 'joined', text: 'Speak with Elara in the wood', done: { flag: 'elara_joined' } },
        { id: 'dumpling', text: 'Take Elara to Old Hama\'s noodle stall', done: { flag: 'elara_dumpling' } },
      ] },
    { id: 'q_botanist', title: 'One Pale Ring', kind: 'personal', character: 'botanist', available: { flag: 'met_botanist' },
      steps: [
        { id: 'rings', text: 'Learn what the tree rings mean (the Memory Tree, Whispering Wood)', done: { evidence: 'forest_rings' } },
        { id: 'joined', text: 'Tell Ivy what the pale ring means', done: { flag: 'botanist_joined' } },
      ] },
  ],
};
