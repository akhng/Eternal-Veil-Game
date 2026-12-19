import type { ContentPack } from './types';

// =====================================================================================
// THE WHISPERING WOODS (id: living_forest) — second realm of the Dream. Trees that remember.
// Element awakened: Growth. Boss: the Mother of Roots → wakes up as Ivy Sato, who runs a plant shop.
// Dream friend: Elara, the Last Wildspeaker.
// =====================================================================================
export const LIVING_FOREST: ContentPack = {
  id: 'living_forest',
  zones: {
    living_forest: {
      id: 'living_forest', world: 'veil', theme: 'living_forest', mirror: 'lantern_row',
      name: 'The Whispering Woods', subtitle: 'The Dream · Second of Seven Places',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'forest_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'elara', label: 'Elara', kind: 'npc', pos: [-6, 3], npc: 'npc:elara', scene: 'elara_meet', sceneAfter: [
          { when: { flag: 'met_elara' }, scene: 'elara_again' },
          { when: { all: [{ any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] }, { notFlag: 'elara_joined' }] }, scene: 'elara_joins' },
        ], repeatable: true },
        { id: 'memory_tree', label: 'The Memory Tree', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'memory_tree', scene: 'memory_tree_again', repeatable: true },
        { id: 'whispering_stump', label: 'Whispering Stump', kind: 'discovery', pos: [2.5, 3.2], minigame: 'echoDeduction', minigameReward: { evidence: 'root_network', scene: 'stump_solved', repeatScene: 'stump_quiet' }, repeatable: true },
        { id: 'thornling', label: 'Bramble Pup', kind: 'encounter', pos: [5, -0.5], encounter: 'thornling_grove', repeatable: true },
        { id: 'heartwood', label: 'The Heart Tree', kind: 'boss', pos: [9.5, 0], encounter: 'mother_of_roots', hiddenWhen: { flag: 'mother_of_roots_remembered' } },
        { id: 'heartwood_rest', label: 'A Quiet Sapling', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'mother_of_roots_remembered' }, scene: 'quiet_sapling', repeatable: true },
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
      minigame: { type: 'shadowPursuit', reward: { evidence: 'root_network', combatBuff: 'nest_found' }, pitch: 'Mochi has its scent. Follow it home before it jumps you? (~20 seconds, optional)' },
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
    nest_found: { name: 'Found Its Den', text: 'You know where it hides: it starts Off guard 2.', enemyStatus: { status: 'exposed', stacks: 2 } },
    winter_remembered: { name: 'A Winter Remembered', text: 'The Memory Tree showed you her long sleep: she starts Chilly 2.', enemyStatus: { status: 'chill', stacks: 2 } },
  },
  enemies: {
    thornling: {
      id: 'thornling', name: 'Bramble Pup', title: 'Wolf of Thorns', realm: 'The Dream — The Whispering Woods', tier: 'standard', maxHp: 58,
      model: 'creature:thornling', affinities: ['verdance'],
      realities: {
        veil: { tags: ['beast', 'rooted'], resist: { verdance: -0.5 }, description: 'A wolf of bark and thorns, tied to roots deep below. Growth heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, it\'s a stray dog tangled in weeds: harder to hurt (x0.8), softer bites (x0.8).' },
      },
      phases: [{ id: 'hunt', name: 'The Hunt', hpBelow: 1, pattern: ['bramble_lunge', 'take_root', 'bramble_lunge', 'thorn_howl'] }],
      intents: {
        bramble_lunge: { id: 'bramble_lunge', name: 'Bramble Lunge', tags: ['attack'], damage: 8, telegraph: 'It crouches low: 8 damage.' },
        take_root: { id: 'take_root', name: 'Take Root', tags: ['defend', 'growing'], block: 8, heal: 6, telegraph: 'Roots dig in: 8 Block, heals 6. (Growing)' },
        thorn_howl: { id: 'thorn_howl', name: 'Thorn Howl', tags: ['charging', 'growing'], telegraph: 'Its thorns get longer. Next turn: Thorn Burst (16). (Growing)', followUp: 'thornburst' },
        thornburst: { id: 'thornburst', name: 'Thorn Burst', tags: ['attack'], damage: 16, telegraph: 'Thorn Burst: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its bark is dry and peeling. It backs away from warm light.', description: 'Dry bark: Warmth does x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['growing'], description: 'Calm while it\'s Growing stops the growth, and it gets Dizzy.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['root_network'], anomalyText: 'The Quiet tugs at something far below the soil...', description: 'In the Dream, Quiet cuts its root to the Mother: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['root_network', 'forest_rings'],
        actionName: 'Sing It to Sleep', actionCost: 1, hpBelow: 1,
        description: 'It isn\'t really a wolf. It\'s one of the Mother\'s fears, with teeth. Calm reminds it of winter, and rest.',
        resultText: 'Frost settles on its thorns. Its eyes droop. It lies down in the moss.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Rest', hpBelow: 1, text: 'It curls up and sinks into the soil, a seed again. Somewhere, a flower opens.' },
      },
      visualClues: ['Dry, peeling bark', 'A root trailing from its back into the soil'],
      narrativeClues: ['Every Bramble Pup is tied to something deeper'],
      discoveryConditions: ['Obvious: hit it with Warmth', 'Timing: Calm while it grows', 'Secret: learn about the roots (Follow the Trail, the Whispering Stump, or Mochi)', 'Real Problem: the roots + the Memory Tree\'s rings'],
      combatObservations: [],
      mochiClue: { evidence: 'root_network', text: 'Mochi digs at the root behind it. "It goes DOWN. All the way to... something big."' },
      lootTable: 'thornling',
      adaptive: { threshold: 4, mult: 0.75, text: 'It grows thicker bark against your favourite move.' },
    },
    mother_of_roots: {
      id: 'mother_of_roots', name: 'The Mother of Roots', title: 'Heart of the Whispering Woods', realm: 'The Dream — The Whispering Woods', tier: 'boss', maxHp: 140,
      model: 'creature:mother_of_roots', affinities: ['verdance'],
      realities: {
        veil: { tags: ['arcane', 'rooted', 'ancient'], resist: { verdance: -0.5 }, description: 'A walking tree as old as memory, her branches full of lights. Growth heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, she\'s a faint shadow of a woman holding a sapling: harder to hurt (x0.7), softer blows (x0.7).' },
      },
      phases: [
        { id: 'canopy', name: 'The Woods Wake', hpBelow: 1, pattern: ['root_snare', 'bark_mantle', 'spore_bloom'] },
        { id: 'overgrowth', name: 'Overgrowth', hpBelow: 0.55, pattern: ['thorn_tide', 'spore_bloom', 'root_snare', 'last_bloom'], regenPerTurn: 6, enterText: 'She pulls the whole forest in close. Nothing may leave. Nothing may change.' },
      ],
      intents: {
        root_snare: { id: 'root_snare', name: 'Root Snare', tags: ['attack'], damage: 12, telegraph: 'Roots burst up: 12 damage.' },
        bark_mantle: { id: 'bark_mantle', name: 'Bark Shield', tags: ['defend', 'arcane'], block: 14, telegraph: 'Bark closes over her heart: 14 Block. (Magic)' },
        spore_bloom: { id: 'spore_bloom', name: 'Big Bloom', tags: ['charging', 'bloom'], telegraph: 'A huge flower opens. Next turn: Pollen Storm (24). (Blooming)', followUp: 'pollen_storm' },
        pollen_storm: { id: 'pollen_storm', name: 'Pollen Storm', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Pollen Storm: 24 damage.' },
        thorn_tide: { id: 'thorn_tide', name: 'Thorn Wave', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A wave of thorns: 10 damage. (Magic)' },
        last_bloom: { id: 'last_bloom', name: 'The Last Bloom', tags: ['defend'], block: 10, heal: 8, telegraph: 'She curls around one sapling: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Old lightning scars split her trunk. Her leaves flinch at thunder.', description: 'Lightning scars: Spark does x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['bloom'], description: 'Warmth while the flower opens wilts it: no Pollen Storm, and she gets Dizzy.' },
        { layer: 'primary', element: 'frost', reality: 'veil', mult: 1.6, requiresEvidence: ['forest_rings', 'elara_song'], anomalyText: 'The cold makes her slow, sleepy, almost peaceful...', description: 'She hasn\'t slept in ages. In the Dream, Calm makes her drowsy: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'blood', reality: 'veil', requiresEvidence: ['botanist_photo', 'forest_rings', 'mother_weeps'],
        actionName: 'Share a Happy Memory', actionCost: 2, hpBelow: 0.7,
        description: 'The Mother of Roots is Ivy Sato, a plant expert at the ECHO company who got lost in the Dream. She holds the woods still, scared that anything that grows gets forgotten.',
        resultText: 'You share a memory of your own, warm and still growing. "...Ivy. My name was Ivy. I let things grow."',
        removesResist: ['verdance'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Woods Grow', hpBelow: 0.35, text: 'She lets go. The woods breathe out at last, and she walks into them: a woman with soil on her hands.' },
      },
      visualClues: ['Old lightning scars down her trunk', 'A huge flower opens before her strongest attack', 'She never lets snow settle on her'],
      narrativeClues: ['A missing poster in Kasumi', 'The rings of the Memory Tree', 'Elara\'s song about the long winter'],
      discoveryConditions: ['Obvious: hit her with Spark', 'Timing: Warmth while the flower opens', 'Secret: the Memory Tree, or Elara\'s song', 'Real Problem: the poster + the tree rings + what she protects'],
      combatObservations: [
        { id: 'mother_weeps_obs', when: { type: 'intentSeen', intent: 'last_bloom' }, evidence: 'mother_weeps', text: 'She curls around one small sapling, shaking. She\'s protecting it from you, from time, from everything.' },
        { id: 'mother_weeps_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'mother_weeps', text: 'As the frost settles, she whispers: "Not the sapling. Please. Not the last one."' },
      ],
      mochiClue: { evidence: 'mother_weeps', text: 'Mochi sniffs and goes quiet. "She smells like someone crying. Not angry. Scared for something small."' },
      lootTable: 'mother_of_roots',
      reawakening: { characterId: 'botanist', humanIdentity: 'Ivy Sato' },
      adaptive: { threshold: 5, mult: 0.75, text: 'Her bark gets thicker where you keep hitting.' },
      aspect: 'aspect_growth',
    },
  },
  evidence: {
    root_network: {
      id: 'root_network', title: 'All Connected Underground', category: 'environment', world: 'veil', relatesTo: ['thornling', 'mother_of_roots'],
      text: 'The Bramble Pups are all shoots of one big root, and it leads to the Heart Tree. Cut it with Quiet and they wilt.',
      sources: ['Follow the Trail before fighting a Bramble Pup', 'The Whispering Stump (Put It Together)', 'Mochi\'s Lucky Sniff during a Bramble Pup fight'],
    },
    forest_rings: {
      id: 'forest_rings', title: 'The Rings of the Memory Tree', category: 'history', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'Each ring is a year. One is pale and wide: a winter when the Mother slept and the woods grew freely. She hasn\'t slept since.',
      sources: ['Solve the Memory Tree in the Whispering Woods'],
    },
    elara_song: {
      id: 'elara_song', title: 'The Song of the Long Winter', category: 'conversation', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'Elara\'s oldest song: "When the Mother sleeps, the woods dream. When the Mother wakes, the woods stay." Cold makes her sleepy.',
      sources: ['Talk to Elara in the Whispering Woods'],
    },
    botanist_photo: {
      id: 'botanist_photo', title: 'MISSING: Ivy Sato', category: 'history', world: 'kasumi', relatesTo: ['mother_of_roots'],
      text: 'A soggy poster on Lantern Street: Ivy Sato, ECHO company plant expert, missing two years. She holds the same sapling the Mother of Roots protects.',
      sources: ['A missing poster on Lantern Street'],
    },
    mother_weeps: {
      id: 'mother_weeps', title: 'What the Mother Protects', category: 'behaviour', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'She curls around one small sapling and won\'t let it grow. She isn\'t greedy. She\'s scared of losing the last thing she planted.',
      sources: ['Watch her shield her sapling, or make her Chilly in the Dream', 'Mochi\'s Lucky Sniff during her fight'],
    },
  },
  scenes: {
    forest_enter: {
      id: 'forest_enter', cinematic: true, title: 'The Whispering Woods',
      lines: [
        { speaker: 'narrator', text: 'A green door has appeared on Lantern Street. Beyond it, huge trees. Every leaf is a tiny memory.' },
        { speaker: 'mochi', text: 'Oh. OH. It smells like every park ever. At once. I need to sniff ALL of it.', mood: 'happy' },
        { speaker: 'narrator', text: 'You remember a flower growing through a crack at the bus stop. It turns into a card. New element: GROWTH 🌱.' },
      ],
      effects: [{ type: 'card', cardId: 'pavement_bloom', count: 2 }, { type: 'flag', key: 'awakened_verdance', value: true }],
    },
    missing_flyer: {
      id: 'missing_flyer', title: 'A Missing Poster',
      lines: [
        { speaker: 'narrator', text: 'MISSING: IVY SATO, ECHO COMPANY. TWO YEARS AGO. In the photo she\'s laughing, holding a sapling in a cracked pot.' },
        { speaker: 'mochi', text: 'Two years. Same as your parent. ...Does everyone near ECHO just vanish?', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'botanist_photo' }],
    },
    elara_meet: {
      id: 'elara_meet', title: 'Elara, Last Wildspeaker',
      lines: [
        { speaker: 'elara', text: 'Loud feet. Kind eyes. And is that a FOOD-SMELL on you? What is it?' },
        { speaker: 'you', text: 'Dumplings. From Lantern Street.' },
        { speaker: 'elara', text: '"Dumplings." I will learn this word, then the dumpling. I\'m the last Wildspeaker. The Mother won\'t let the woods grow.' },
        { speaker: 'elara', text: 'Grandma sang: "When the Mother sleeps, the woods dream." Cold used to make her sleepy. Now nothing does.' },
        { speaker: 'mochi', text: 'I like her. She looked at me first. Correct priorities.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_elara', value: true }, { type: 'evidence', id: 'elara_song' }, { type: 'relationship', character: 'elara', deltas: { trust: 1, understanding: 1 }, memory: 'She asked what a dumpling was before she asked your name.' }],
    },
    elara_again: {
      id: 'elara_again',
      lines: [
        { speaker: 'elara', text: 'The Bramble Pups all lead back to the Heart Tree. Everything here is her.' },
        { speaker: 'elara', text: 'Remember the song. Cold, not fire, helps her rest.' },
      ],
      effects: [{ type: 'evidence', id: 'elara_song' }],
    },
    elara_joins: {
      id: 'elara_joins', cinematic: true, title: 'The Woods Breathe',
      lines: [
        { speaker: 'elara', text: 'The roots are loose. I can hear seeds deciding what to become. I haven\'t heard that since I was small.' },
        { speaker: 'elara', text: 'The woods don\'t need me standing still anymore. So I\'ll come with you. And I will eat the dumpling.' },
        { speaker: 'mochi', text: 'She\'s coming! I\'ll share my dumplings. One. I\'ll share ONE.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'elara_joined', value: true }, { type: 'recruit', character: 'elara' }, { type: 'relationship', character: 'elara', deltas: { trust: 3, attachment: 2 }, memory: 'She left her forest to walk beside you.' }, { type: 'quest', id: 'q_elara', step: 'joined' }],
    },
    memory_tree_again: {
      id: 'memory_tree_again',
      lines: [{ speaker: 'narrator', text: 'The tree\'s rings glow softly. The pale winter ring is still there.' }],
    },
    memory_tree_solved: {
      id: 'memory_tree_solved', title: 'The Memory Tree',
      lines: [
        { speaker: 'narrator', text: 'The dials click. The bark slides open: glowing rings, one for every year.' },
        { speaker: 'narrator', text: 'One ring is pale and wide: a winter when the Mother slept. Every ring after it is thin and the same.' },
        { speaker: 'mochi', text: 'She stopped sleeping. That\'s the saddest thing ever. And I once dropped a whole dumpling.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'forest_rings' }],
    },
    stump_solved: {
      id: 'stump_solved',
      lines: [
        { speaker: 'narrator', text: 'It fits: every Bramble Pup trails the same root, and every root bends toward the Heart Tree.' },
        { speaker: 'mochi', text: 'So cut the root with QUIET and they go floppy. I love being smart.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'root_network' }],
    },
    stump_quiet: { id: 'stump_quiet', lines: [{ speaker: 'narrator', text: 'The stump whispers again: everything here is connected underground.' }] },
    thornling_intro: {
      id: 'thornling_intro',
      lines: [{ speaker: 'mochi', text: 'That\'s a dog made of thorns. I\'m a dog made of fluff. Fluff wins.', mood: 'alert' }],
    },
    thornling_down: {
      id: 'thornling_down',
      lines: [{ speaker: 'narrator', text: 'It wilts into roots, which crawl back toward the Heart Tree. More will grow.' }],
    },
    thornling_rests: {
      id: 'thornling_rests',
      lines: [{ speaker: 'mochi', text: 'It just needed a nap. Honestly? Same.', mood: 'wise' }],
    },
    mother_intro: {
      id: 'mother_intro', cinematic: true, title: 'THE MOTHER OF ROOTS',
      lines: [
        { speaker: 'mother', text: 'Stay. Stay as you are. Everything that grows gets forgotten.' },
        { speaker: 'mother', text: 'I will keep you all exactly as you are. Forever.' },
        { speaker: 'mochi', text: 'That\'s not keeping. That\'s a jar. Nobody likes a jar.', mood: 'alert' },
      ],
    },
    mother_fallen: {
      id: 'mother_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Mother of Roots sinks into the soil. The woods stay still, holding their breath.' },
        { speaker: 'mochi', text: 'She was guarding a little tree. We never asked why.', mood: 'sad' },
      ],
    },
    mother_remembered: {
      id: 'mother_remembered', cinematic: true, title: 'WAKING UP',
      lines: [
        { speaker: 'mother', text: 'Ivy. I\'m Ivy Sato. I grew this sapling on my windowsill. I came here to see why memories were dying.' },
        { speaker: 'mother', text: 'I was so scared of forgetting, I stopped everything changing. A garden that never changes is just a photo.' },
        { speaker: 'narrator', text: 'The woods breathe out. Back in Kasumi, a woman wakes up with soil under her fingernails.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_growth' }],
    },
    quiet_sapling: {
      id: 'quiet_sapling',
      lines: [{ speaker: 'narrator', text: 'Where the Heart Tree stood, a sapling grows. It\'s a little taller than last time.' }],
    },
    botanist_meeting: {
      id: 'botanist_meeting', cinematic: true, title: 'The Plant Shop',
      lines: [
        { speaker: 'narrator', text: 'A tiny plant shop that wasn\'t here yesterday. A woman in a muddy apron is chatting to a sapling.' },
        { speaker: 'botanist', text: 'Oh! Hi. I\'m Ivy. I think? I\'ve got a two-year-old ECHO badge and no idea how I got here.' },
        { speaker: 'botanist', text: 'I keep dreaming about tree rings. Like I should know what they mean. Do you?' },
        { speaker: 'mochi', text: 'She smells like the woods. The GOOD part of the woods.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_botanist', value: true }, { type: 'relationship', character: 'botanist', deltas: { understanding: 2, trust: 1 }, memory: 'She talks to her sapling. It seems to listen.' }, { type: 'quest', id: 'q_botanist', step: 'met' }],
    },
    botanist_again: {
      id: 'botanist_again',
      lines: [{ speaker: 'botanist', text: 'Still dreaming about those rings. If you find out what they mean, come tell me. Please.' }],
    },
    botanist_joins: {
      id: 'botanist_joins', cinematic: true, title: 'One Pale Ring',
      lines: [
        { speaker: 'you', text: 'The pale ring was a winter. You slept, and the woods grew.' },
        { speaker: 'botanist', text: '...I let it grow. I remember being so scared. Then I remember the woods breathing.' },
        { speaker: 'botanist', text: 'ECHO did this to me. It\'s doing it to everyone. I helped build it. Let me help stop it.' },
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
      id: 'botanist', name: 'Ivy Sato', world: 'kasumi', role: 'Runs a small plant shop. Was the Mother of Roots.', color: '#7ddc8a',
      silhouette: 'Muddy apron, wild dark hair, a sapling in a cracked pot', romanceOpen: true,
      weights: { trust: 1, attachment: 0.9, understanding: 1.4, compatibility: 0.8 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Wants the truth about ECHO. Hates being treated like a puzzle. Happy to stay a close friend.', inSlice: true,
      bio: 'Ivy helped build ECHO, got lost in the Dream and became the Mother of Roots. Now she runs a little plant shop and lets things change.',
      combat: {
        title: 'Gardener', element: 'frost', model: 'npc:botanist',
        passive: { text: 'Seed packets: +1 🧊 and +1 🌱 power.', stats: { power: { frost: 1, verdance: 1 } } },
        ability: { name: 'Frosty Seeds', text: 'Gain 10 Block. Chilly 1.', cooldown: 3, line: 'Hold still. Cold keeps things safe till they\'re ready.', effects: [{ kind: 'block', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
        combo: { element: 'verdance', name: 'Winter Greenhouse', text: 'After a 🌱 card: Recovering 3. Heal 6.', effects: [{ kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }, { kind: 'heal', amount: 6 }] },
        bond: { stage: 'trust', text: 'Trust: Frosty Seeds also adds Pause.', effects: [{ kind: 'preserve' }] },
        cards: ['greenhouse_frost'],
      },
    },
    elara: {
      id: 'elara', name: 'Elara', world: 'veil', role: 'Last Wildspeaker', color: '#6fe39a',
      silhouette: 'A crown of living branches, bare feet, pockets full of seeds', romanceOpen: true,
      weights: { trust: 0.9, attachment: 1.3, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Loves learning about Kasumi; hates being treated like a curiosity.', inSlice: true,
      bio: 'The last Wildspeaker, who talked with the woods when they still talked back. Now she wants to learn everything about Kasumi, starting with dumplings.',
      combat: {
        title: 'Wildspeaker', element: 'verdance', model: 'npc:elara',
        passive: { text: 'The woods listen: +2 🌱 power.', stats: { power: { verdance: 2 } } },
        ability: { name: 'Call of the Wild', text: 'Deal 7 🌱. Recovering 2.', cooldown: 2, line: 'Come, little roots! Show them!', effects: [{ kind: 'damage', amount: 7, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
        combo: { element: 'volt', name: 'Storm Root', text: 'After a ⚡ card: deal 12 damage.', effects: [{ kind: 'damage', amount: 12 }] },
        bond: { stage: 'trust', text: 'Trust: Call of the Wild also draws 1.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['wildspeaker_call'],
      },
    },
  },
  cards: {
    greenhouse_frost: {
      id: 'greenhouse_frost', name: 'Frosty Window', element: 'frost', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'botanist',
      origin: 'Ivy\'s plant shop at dawn', memory: 'Frost on the glass, green underneath.', personality: 'Careful. Hopeful.',
      faces: {
        kasumi: { text: 'Gain 8 Block. Recovering 2.', effects: [{ kind: 'block', amount: 8 }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
        veil: { text: 'Deal 6 🧊. Chilly 1. Pause.', effects: [{ kind: 'damage', amount: 6, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
      },
    },
    wildspeaker_call: {
      id: 'wildspeaker_call', name: 'Grandma\'s Song', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'elara',
      origin: 'Elara\'s grandma\'s song', memory: 'A song that made the woods dream.', personality: 'Wild and warm.',
      faces: {
        kasumi: { text: 'Deal 6 🌱. Heal 3.', effects: [{ kind: 'damage', amount: 6, element: 'verdance' }, { kind: 'heal', amount: 3 }] },
        veil: { text: 'Deal 8 🌱. Recovering 2.', effects: [{ kind: 'damage', amount: 8, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
      },
    },
    roots_remember: {
      id: 'roots_remember', name: 'The Roots Remember', element: 'verdance', discipline: 'spirit', cost: 2, rarity: 'legendary',
      origin: 'The Mother of Roots\' last bloom, freely given', memory: 'A sapling in a cracked pot, finally allowed to grow.', personality: 'Old. Gentle. Unstoppable.', companion: 'botanist',
      faces: {
        kasumi: { text: 'Heal 8. Gain 8 Block. Recovering 3.', effects: [{ kind: 'heal', amount: 8 }, { kind: 'block', amount: 8 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
        veil: { text: 'Deal 12 🌱. Recovering 3.', effects: [{ kind: 'damage', amount: 12, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
      },
    },
  },
  items: {
    bark_bracer: { id: 'bark_bracer', name: 'Bark Wristband', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 1 }, description: 'Living bark that hugs tighter when you\'re scared.' },
    seed_ring: { id: 'seed_ring', name: 'Seed Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'rare', base: { power: { verdance: 2 } }, description: 'A ring with a seed for a gem. It has sprouted twice.' },
    thorn_whip: { id: 'thorn_whip', name: 'Thorn Whip', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { verdance: 2, ember: 1 } }, description: 'It grows back if you break it. You have tried.' },
    rootheart: { id: 'rootheart', name: 'Wooden Heart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { verdance: 3 }, maxHp: 10 }, description: 'The Mother of Roots\' keepsake: a wooden heart that still beats, slowly.', living: { tracks: 'element', element: 'verdance', label: 'Grows each time you play a 🌱 card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    heartwood_sap: { name: 'Tree Sap', description: 'Sticky amber that remembers being a tree.', rarity: 'uncommon' },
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
    { id: 'r_memory_of_dawn', result: 'memory_of_dawn', cost: { heartwood_sap: 6, memory_dust: 3, ash_silk: 3 }, requiresFlag: 'mother_of_roots_remembered', description: 'Ash from the castle, sap from the woods, and a little remembered light.' },
  ],
  puzzles: {
    memory_tree: {
      id: 'memory_tree', title: 'The Memory Tree',
      kasumiView: 'Awake, it\'s a dead tree in a concrete pot. Three dials on the bark. A faded note: 🌱 ❄ 🌸, "spring, winter, bloom".',
      veilView: 'In the Dream, the tree is huge and its rings glow. From the middle out: a bloom ring, a wide pale winter ring, then a green shoot.',
      dials: [['🌱', '❄', '🌸', '🍂'], ['🌱', '❄', '🌸', '🍂'], ['🌱', '❄', '🌸', '🍂']],
      solution: [2, 1, 0],
      solvedScene: 'memory_tree_solved',
    },
  },
  deductions: {
    whispering_stump: {
      title: 'The Whispering Stump', question: 'Which two whispers explain why the Bramble Pups keep coming back?',
      clues: ['Every Bramble Pup trails a long root', 'The glowing mushrooms only grow near water', 'Cut roots always crawl back to the Heart Tree', 'Elara\'s people faded with the woods'],
      answer: [0, 2], insight: 'They\'re all one plant, growing from the Mother\'s roots. Cut the root and they wilt.',
    },
  },
  quests: [
    { id: 'q_elara', title: 'The Last Wildspeaker', kind: 'personal', character: 'elara', available: { flag: 'met_elara' },
      steps: [
        { id: 'free', text: 'Free the Whispering Woods from the Mother of Roots (beat her or help her wake up)', done: { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] } },
        { id: 'joined', text: 'Talk to Elara in the woods', done: { flag: 'elara_joined' } },
        { id: 'dumpling', text: 'Take Elara to Old Hama\'s noodle stand', done: { flag: 'elara_dumpling' } },
      ] },
    { id: 'q_botanist', title: 'One Pale Ring', kind: 'personal', character: 'botanist', available: { flag: 'met_botanist' },
      steps: [
        { id: 'rings', text: 'Find out what the tree rings mean (the Memory Tree in the Whispering Woods)', done: { evidence: 'forest_rings' } },
        { id: 'joined', text: 'Tell Ivy what the pale ring means', done: { flag: 'botanist_joined' } },
      ] },
  ],
};
