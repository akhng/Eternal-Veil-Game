import type { ContentPack } from './types';

// =====================================================================================
// THE LIVING FOREST — second realm of the Veil. Memory as growth: trees that remember.
// Element awakened: Verdance. Unique boss: the Mother of Roots → Reawakening: The Botanist.
// Veil sidekick: Elara, the Last Wildspeaker.
// =====================================================================================
export const LIVING_FOREST: ContentPack = {
  id: 'living_forest',
  zones: {
    living_forest: {
      id: 'living_forest', world: 'veil', theme: 'living_forest', mirror: 'lantern_row',
      name: 'The Living Forest', subtitle: 'The Veil · Second of the Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'forest_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'lantern_row' }, repeatable: true },
        { id: 'elara', label: 'Elara', kind: 'npc', pos: [-6, 3], npc: 'npc:elara', scene: 'elara_meet', sceneAfter: [
          { when: { flag: 'met_elara' }, scene: 'elara_again' },
          { when: { all: [{ any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] }, { notFlag: 'elara_joined' }] }, scene: 'elara_joins' },
        ], repeatable: true },
        { id: 'memory_tree', label: 'The Memory Tree', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'memory_tree', scene: 'memory_tree_again', repeatable: true },
        { id: 'whispering_stump', label: 'Whispering Stump', kind: 'discovery', pos: [2.5, 3.2], minigame: 'echoDeduction', minigameReward: { evidence: 'root_network', scene: 'stump_solved', repeatScene: 'stump_quiet' }, repeatable: true },
        { id: 'thornling', label: 'Thornling', kind: 'encounter', pos: [5, -0.5], encounter: 'thornling_grove', repeatable: true },
        { id: 'heartwood', label: 'The Heartwood', kind: 'boss', pos: [9.5, 0], encounter: 'mother_of_roots', hiddenWhen: { flag: 'mother_of_roots_remembered' } },
        { id: 'heartwood_rest', label: 'A Quiet Sapling', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'mother_of_roots_remembered' }, scene: 'quiet_sapling', repeatable: true },
      ],
    },
  },
  poiAdds: {
    lantern_row: [
      { id: 'green_tear', label: 'A Green Tear', kind: 'portal', pos: [11, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'forest_enter', travel: { world: 'veil', zone: 'living_forest' }, repeatable: true },
      { id: 'missing_flyer', label: 'Missing-Person Flyer', kind: 'evidence', pos: [-9.5, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'missing_flyer', repeatable: true },
      { id: 'greenhouse', label: 'Rooftop Greenhouse', kind: 'npc', pos: [3.5, 3.2], npc: 'npc:botanist', requires: { flag: 'mother_of_roots_remembered' }, scene: 'botanist_meeting', sceneAfter: [
        { when: { flag: 'met_botanist' }, scene: 'botanist_again' },
        { when: { all: [{ flag: 'met_botanist' }, { evidence: 'forest_rings' }, { notFlag: 'botanist_joined' }] }, scene: 'botanist_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    thornling_grove: {
      id: 'thornling_grove', enemy: 'thornling', tier: 'standard', startReality: 'veil',
      minigame: { type: 'shadowPursuit', reward: { evidence: 'root_network', combatBuff: 'nest_found' }, pitch: 'Mochi has its scent. Track the thornling back to its nest before it ambushes you? (~20 seconds, optional)' },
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
    nest_found: { name: 'Nest Found', text: 'You know where it hides: it starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    winter_remembered: { name: 'A Winter Remembered', text: 'The Memory Tree showed you her long sleep: she starts Chilled (2).', enemyStatus: { status: 'chill', stacks: 2 } },
  },
  enemies: {
    thornling: {
      id: 'thornling', name: 'Thornling', title: 'Root-Bound Hunter', realm: 'The Veil — The Living Forest', tier: 'standard', maxHp: 58,
      model: 'creature:thornling', affinities: ['verdance'],
      realities: {
        veil: { tags: ['beast', 'rooted'], resist: { verdance: -0.5 }, description: 'A wolf of bark and thorns, rooted to something deep below. Growth feeds it: Verdance heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'In Kasumi-9 it is a glitching ECHO projection of a stray dog made of vines.' },
      },
      phases: [{ id: 'hunt', name: 'The Hunt', hpBelow: 1, pattern: ['bramble_lunge', 'take_root', 'bramble_lunge', 'thorn_howl'] }],
      intents: {
        bramble_lunge: { id: 'bramble_lunge', name: 'Bramble Lunge', tags: ['attack'], damage: 8, telegraph: 'It crouches low — 8 damage.' },
        take_root: { id: 'take_root', name: 'Take Root', tags: ['defend', 'growing'], block: 8, heal: 6, telegraph: 'Roots sink into the soil — gains 8 Block and heals 6. (Growing)' },
        thorn_howl: { id: 'thorn_howl', name: 'Thorn Howl', tags: ['charging', 'growing'], telegraph: 'Its thorns lengthen — next turn: Thornburst (16). (Growing)', followUp: 'thornburst' },
        thornburst: { id: 'thornburst', name: 'Thornburst', tags: ['attack'], damage: 16, telegraph: 'Thornburst — 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its bark is dry and peeling; it shies from the glowing fungus.', description: 'Dry bark: Ember deals x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['growing'], description: 'Frost while it is Growing freezes the sap: the growth fails and it is Staggered.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['root_network'], anomalyText: 'The Void tugs at something beneath it, far below the soil...', description: 'It is fed by the Mother\'s root network: Void in the Veil severs the link — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['root_network', 'forest_rings'],
        actionName: 'Sing It to Sleep', actionCost: 1, hpBelow: 1,
        description: 'A thornling is not a beast. It is one of the Mother\'s waking fears, given teeth. Cold lets it remember winter — and rest.',
        resultText: 'Frost settles along its thorns. Its eyes grow heavy. It stops snarling and lies down in the moss.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Rest', hpBelow: 1, text: 'The thornling curls up and sinks into the soil, a seed again. Somewhere, a flower decides to open.' },
      },
      visualClues: ['Dry, peeling bark', 'A root trailing from its back into the soil'],
      narrativeClues: ['Every thornling is connected to something deeper'],
      discoveryConditions: ['Surface: hit it with Ember', 'Behaviour: Frost while it grows', 'Primary: learn about the root network (Shadow Pursuit, the Whispering Stump, or Mochi)', 'Origin: the root network + the Memory Tree\'s rings'],
      combatObservations: [],
      mochiClue: { evidence: 'root_network', text: 'Mochi digs at the root trailing behind it. "It goes DOWN. Really down. All the way to... something big."' },
      lootTable: 'thornling',
      adaptive: { threshold: 4, mult: 0.75, text: 'It grows bark against what keeps hurting it.' },
    },
    mother_of_roots: {
      id: 'mother_of_roots', name: 'The Mother of Roots', title: 'Heart of the Living Forest', realm: 'The Veil — The Living Forest', tier: 'boss', maxHp: 140,
      model: 'creature:mother_of_roots', affinities: ['verdance'],
      realities: {
        veil: { tags: ['arcane', 'rooted', 'ancient'], resist: { verdance: -0.5 }, description: 'A walking tree as old as memory, her canopy full of lights. Growth heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'In Kasumi-9 she is a corrupted ECHO hologram of a woman holding a sapling: harder to hurt (x0.7), weaker blows (x0.7).' },
      },
      phases: [
        { id: 'canopy', name: 'The Canopy Wakes', hpBelow: 1, pattern: ['root_snare', 'bark_mantle', 'spore_bloom'] },
        { id: 'overgrowth', name: 'Overgrowth', hpBelow: 0.55, pattern: ['thorn_tide', 'spore_bloom', 'root_snare', 'last_bloom'], regenPerTurn: 6, enterText: 'She pulls the whole forest into herself. Nothing may leave. Nothing may change.' },
      ],
      intents: {
        root_snare: { id: 'root_snare', name: 'Root Snare', tags: ['attack'], damage: 12, telegraph: 'Roots burst from the ground — 12 damage.' },
        bark_mantle: { id: 'bark_mantle', name: 'Bark Mantle', tags: ['defend', 'arcane'], block: 14, telegraph: 'Bark closes over her heart — gains 14 Block. (Arcane)' },
        spore_bloom: { id: 'spore_bloom', name: 'Spore Bloom', tags: ['charging', 'bloom'], telegraph: 'A great flower opens — next turn: Pollen Storm (24). (Bloom)', followUp: 'pollen_storm' },
        pollen_storm: { id: 'pollen_storm', name: 'Pollen Storm', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Pollen Storm — 24 damage.' },
        thorn_tide: { id: 'thorn_tide', name: 'Thorn Tide', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A tide of thorns — 10 damage. (Arcane)' },
        last_bloom: { id: 'last_bloom', name: 'The Last Bloom', tags: ['defend'], block: 10, heal: 8, telegraph: 'She curls around a single sapling, shielding it — gains 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Old lightning scars split her trunk. Her leaves flinch when the sky rumbles.', description: 'Lightning-scarred: Volt deals x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['bloom'], description: 'Ember while the great flower opens burns the bloom: the Pollen Storm never comes and she is Staggered.' },
        { layer: 'primary', element: 'frost', reality: 'veil', mult: 1.6, requiresEvidence: ['forest_rings', 'elara_song'], anomalyText: 'The cold makes her slow, drowsy, almost peaceful...', description: 'She has not slept in a thousand winters: Frost in the Veil brings dormancy — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'blood', reality: 'veil', requiresEvidence: ['botanist_photo', 'forest_rings', 'mother_weeps'],
        actionName: 'Offer Her a Living Memory', actionCost: 2, hpBelow: 0.7,
        description: 'The Mother of Roots is Dr. Ivy Sato, an ECHO botanist whose mind was lost in the Veil. She holds the forest still because she is afraid that anything that grows will be forgotten.',
        resultText: 'You give her a memory of your own — warm, alive, still growing. "...Ivy. My name was Ivy. I grew things. I let them grow."',
        removesResist: ['verdance'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Forest Grow', hpBelow: 0.35, text: 'She opens her roots. The forest breathes out for the first time in a thousand years, and she walks into it, smaller, lighter — a woman with soil on her hands.' },
      },
      visualClues: ['Old lightning scars down her trunk', 'A great flower opens before her strongest attack', 'She never lets the snow settle on her'],
      narrativeClues: ['A missing-person flyer in Kasumi-9', 'The rings of the Memory Tree', 'Elara\'s song of the long winter'],
      discoveryConditions: ['Surface: hit her with Volt', 'Behaviour: Ember while the flower opens', 'Primary: the Memory Tree, or Elara\'s song', 'Origin: the flyer + the tree rings + what she protects'],
      combatObservations: [
        { id: 'mother_weeps_obs', when: { type: 'intentSeen', intent: 'last_bloom' }, evidence: 'mother_weeps', text: 'She curls around one small sapling, shaking. She is protecting it — from you, from time, from everything.' },
        { id: 'mother_weeps_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'mother_weeps', text: 'As the frost settles, she whispers: "Not the sapling. Please. Not the last one."' },
      ],
      mochiClue: { evidence: 'mother_weeps', text: 'Mochi sniffs the air and goes very quiet. "She smells like someone crying. Not angry. Scared for something small."' },
      lootTable: 'mother_of_roots',
      reawakening: { characterId: 'botanist', humanIdentity: 'The Botanist' },
      adaptive: { threshold: 5, mult: 0.75, text: 'Bark thickens where you keep striking.' },
      aspect: 'aspect_growth',
    },
  },
  evidence: {
    root_network: {
      id: 'root_network', title: 'Everything Is Connected Below', category: 'environment', world: 'veil', relatesTo: ['thornling', 'mother_of_roots'],
      text: 'The thornlings are not separate animals: each one is a shoot of the same root network, and it all leads to the Heartwood. Cut the link with Void and they wither.',
      sources: ['Shadow Pursuit before fighting a Thornling', 'The Whispering Stump (Echo Deduction)', 'Mochi\'s Lucky Sniff during a Thornling fight'],
    },
    forest_rings: {
      id: 'forest_rings', title: 'The Rings of the Memory Tree', category: 'history', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'Seen through the other world, the tree\'s rings are years. One ring is pale: a winter when the Mother slept and the forest grew freely. She has not slept since.',
      sources: ['Solve the Memory Tree in the Living Forest'],
    },
    elara_song: {
      id: 'elara_song', title: 'The Song of the Long Winter', category: 'conversation', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'Elara sings the Wildspeakers\' oldest song: "When the Mother sleeps, the forest dreams; when the Mother wakes, the forest stays." Cold lulls her.',
      sources: ['Talk to Elara in the Living Forest'],
    },
    botanist_photo: {
      id: 'botanist_photo', title: 'MISSING: Dr. Ivy Sato', category: 'history', world: 'kasumi', relatesTo: ['mother_of_roots'],
      text: 'A rain-soaked flyer on Lantern Row: Dr. Ivy Sato, ECHO botanical division, missing for two years. In the photo she holds a sapling — the same sapling the Mother of Roots shields.',
      sources: ['A missing-person flyer on Lantern Row'],
    },
    mother_weeps: {
      id: 'mother_weeps', title: 'What the Mother Protects', category: 'behaviour', world: 'veil', relatesTo: ['mother_of_roots'],
      text: 'The Mother of Roots curls around one small sapling and will not let it grow. She is not hoarding the forest. She is afraid of losing the last thing she planted.',
      sources: ['Watch the Mother of Roots shield her sapling, or Chill her in the Veil', 'Mochi\'s Lucky Sniff during her fight'],
    },
  },
  scenes: {
    forest_enter: {
      id: 'forest_enter', cinematic: true, title: 'The Living Forest',
      lines: [
        { speaker: 'narrator', text: 'A second tear has opened on Lantern Row, edged in green. Beyond it, trees as tall as Kasumi-9\'s towers — and every leaf is a tiny remembered moment.' },
        { speaker: 'mochi', text: 'Oh. OH. It smells like every park I\'ve ever been in. All at once. I need to sniff ALL of it.', mood: 'happy' },
        { speaker: 'narrator', text: 'Something in your chest answers the forest. A memory you forgot you had — a flower on a maglev platform — unfolds into a card. Element awakened: VERDANCE.' },
      ],
      effects: [{ type: 'card', cardId: 'pavement_bloom', count: 2 }, { type: 'flag', key: 'awakened_verdance', value: true }],
    },
    missing_flyer: {
      id: 'missing_flyer', title: 'A Missing-Person Flyer',
      lines: [
        { speaker: 'narrator', text: 'MISSING — DR. IVY SATO, ECHO BOTANICAL DIVISION. LAST SEEN TWO YEARS AGO. In the photo she is laughing, holding a sapling in a cracked pot.' },
        { speaker: 'mochi', text: 'Two years. Same as your parent. ...Is everyone ECHO touched just — gone?', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'botanist_photo' }],
    },
    elara_meet: {
      id: 'elara_meet', title: 'Elara, Last Wildspeaker',
      lines: [
        { speaker: 'elara', text: 'You walk like someone from the cold place. Loud feet. Kind eyes. And — is that a FOOD-SMELL on you? What is that?' },
        { speaker: 'you', text: 'Dumplings. From Lantern Row.' },
        { speaker: 'elara', text: '"Dumplings." I will learn this word and then I will learn the dumpling. ...I am the last Wildspeaker. The Mother will not let the forest grow, and my people faded with it.' },
        { speaker: 'elara', text: 'Listen. My grandmother sang: "When the Mother sleeps, the forest dreams; when the Mother wakes, the forest stays." The cold used to lull her. Now nothing does.' },
        { speaker: 'mochi', text: 'I like her. She looked at me first, before you. Correct priorities.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_elara', value: true }, { type: 'evidence', id: 'elara_song' }, { type: 'relationship', character: 'elara', deltas: { trust: 1, understanding: 1 }, memory: 'She asked what a dumpling was before she asked your name.' }],
    },
    elara_again: {
      id: 'elara_again',
      lines: [
        { speaker: 'elara', text: 'The thornlings all lead back to the Heartwood. Everything here does. Everything is her.' },
        { speaker: 'elara', text: 'Remember the song. Cold, not fire, made her rest.' },
      ],
      effects: [{ type: 'evidence', id: 'elara_song' }],
    },
    elara_joins: {
      id: 'elara_joins', cinematic: true, title: 'The Forest Breathes',
      lines: [
        { speaker: 'elara', text: 'The roots are loose. I can hear seeds deciding what to become. I have not heard that sound since I was small.' },
        { speaker: 'elara', text: 'The forest does not need a Wildspeaker standing still in it anymore. So — I will walk with you. And I will eat the dumpling.' },
        { speaker: 'mochi', text: 'She\'s coming! I\'ll share my dumplings. One. I\'ll share ONE dumpling.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'elara_joined', value: true }, { type: 'recruit', character: 'elara' }, { type: 'relationship', character: 'elara', deltas: { trust: 3, attachment: 2 }, memory: 'She left her forest to walk beside you.' }, { type: 'quest', id: 'q_elara', step: 'joined' }],
    },
    memory_tree_again: {
      id: 'memory_tree_again',
      lines: [{ speaker: 'narrator', text: 'The Memory Tree\'s rings glow softly. The pale ring — the winter she slept — is still there.' }],
    },
    memory_tree_solved: {
      id: 'memory_tree_solved', title: 'The Memory Tree',
      lines: [
        { speaker: 'narrator', text: 'The dials click. The bark slides open: the tree\'s rings, glowing, one for every year of the forest.' },
        { speaker: 'narrator', text: 'One ring is pale and wide — a winter when the Mother slept, and the forest grew wild and free. Every ring after it is thin and identical.' },
        { speaker: 'mochi', text: 'She stopped sleeping. That\'s the saddest thing I\'ve ever heard and I once dropped a whole dumpling.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'forest_rings' }],
    },
    stump_solved: {
      id: 'stump_solved',
      lines: [
        { speaker: 'narrator', text: 'The clues connect: every thornling trails the same root, and every root bends toward the Heartwood.' },
        { speaker: 'mochi', text: 'So if you cut the root with nothing... with VOID... they go floppy. I love being smart. We are smart.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'root_network' }],
    },
    stump_quiet: { id: 'stump_quiet', lines: [{ speaker: 'narrator', text: 'The stump whispers the same thing it did before: everything here is connected below.' }] },
    thornling_intro: {
      id: 'thornling_intro',
      lines: [{ speaker: 'mochi', text: 'Okay that is a dog made of thorns. I am a dog made of fluff. This is a battle of philosophies.', mood: 'alert' }],
    },
    thornling_down: {
      id: 'thornling_down',
      lines: [{ speaker: 'narrator', text: 'The thornling withers into a tangle of roots — and the roots slowly pull back toward the Heartwood. More will grow.' }],
    },
    thornling_rests: {
      id: 'thornling_rests',
      lines: [{ speaker: 'mochi', text: 'It just needed a nap. Honestly? Relatable.', mood: 'wise' }],
    },
    mother_intro: {
      id: 'mother_intro', cinematic: true, title: 'THE MOTHER OF ROOTS',
      lines: [
        { speaker: 'mother', text: 'Stay. Stay as you are. Everything that grows is forgotten — the seed forgets the flower, the flower forgets the seed.' },
        { speaker: 'mother', text: 'I will keep you. I will keep you all exactly as you are, forever.' },
        { speaker: 'mochi', text: 'That\'s not keeping. That\'s a jar. Nobody likes a jar.', mood: 'alert' },
      ],
    },
    mother_fallen: {
      id: 'mother_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Mother of Roots sinks into the soil. The forest is still. Still holding its breath.' },
        { speaker: 'mochi', text: 'She was guarding something. A little tree. We never asked why.', mood: 'sad' },
      ],
    },
    mother_remembered: {
      id: 'mother_remembered', cinematic: true, title: 'REAWAKENING',
      lines: [
        { speaker: 'mother', text: 'Ivy. I was Ivy Sato. I planted this sapling in a cracked pot on my windowsill. I came into the Veil to find out why ECHO\'s memories were dying.' },
        { speaker: 'mother', text: 'I was so afraid of forgetting that I stopped everything from changing. A garden that does not change is just a photograph.' },
        { speaker: 'narrator', text: 'The forest exhales. Somewhere in Kasumi-9, on a rooftop, a woman wakes up with soil under her fingernails.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_growth' }],
    },
    quiet_sapling: {
      id: 'quiet_sapling',
      lines: [{ speaker: 'narrator', text: 'Where the Heartwood stood, a sapling grows. It has already grown a little since last time.' }],
    },
    botanist_meeting: {
      id: 'botanist_meeting', cinematic: true, title: 'The Rooftop Greenhouse',
      lines: [
        { speaker: 'narrator', text: 'A greenhouse that was not on this roof yesterday. Inside, a woman in a muddy lab coat is talking to a sapling in a cracked pot.' },
        { speaker: 'botanist', text: 'Oh! Hello. Sorry. I\'m Ivy — Dr. Sato — I think? I have a lab badge from ECHO that expired two years ago and absolutely no idea how I got here.' },
        { speaker: 'botanist', text: 'I keep dreaming about rings. Tree rings. Like I should know what they mean. Do you... know what they mean?' },
        { speaker: 'mochi', text: 'She smells like the forest. Like the GOOD part of the forest.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_botanist', value: true }, { type: 'relationship', character: 'botanist', deltas: { understanding: 2, trust: 1 }, memory: 'She talks to her sapling. It seems to listen.' }, { type: 'quest', id: 'q_botanist', step: 'met' }],
    },
    botanist_again: {
      id: 'botanist_again',
      lines: [{ speaker: 'botanist', text: 'Still dreaming about those rings. If you ever find out what they mean — come tell me. Please.' }],
    },
    botanist_joins: {
      id: 'botanist_joins', cinematic: true, title: 'One Pale Ring',
      lines: [
        { speaker: 'you', text: 'The pale ring was a winter. You slept, and the forest grew.' },
        { speaker: 'botanist', text: '...I let it grow. I remember. I remember being so afraid — and then I remember the forest breathing.' },
        { speaker: 'botanist', text: 'ECHO did this to me. It is doing it to everyone. I know how its memory lattice works — I helped grow it. Let me help you cut it back.' },
      ],
      effects: [{ type: 'flag', key: 'botanist_joined', value: true }, { type: 'recruit', character: 'botanist' }, { type: 'relationship', character: 'botanist', deltas: { trust: 3, understanding: 3 }, memory: 'You told her what the pale ring meant.' }, { type: 'quest', id: 'q_botanist', step: 'joined' }],
    },
  },
  speakers: {
    elara: { name: 'Elara', color: '#6fe39a', portrait: '🌿' },
    mother: { name: 'The Mother of Roots', color: '#b8ff6a', portrait: '🌳' },
    botanist: { name: 'Dr. Ivy Sato', color: '#7ddc8a', portrait: '🪴' },
  },
  characters: {
    botanist: {
      id: 'botanist', name: 'The Botanist', world: 'kasumi', role: 'Reawakened Mother of Roots. Former ECHO botanist.', color: '#7ddc8a',
      silhouette: 'Muddy lab coat, goggles pushed up into wild dark hair, a sapling in a cracked pot', romanceOpen: true,
      weights: { trust: 1, attachment: 0.9, understanding: 1.4, compatibility: 0.8 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Needs honesty about what ECHO did. Will not be treated as a mystery to be solved. Can remain a close friend.', inSlice: true,
      bio: 'Dr. Ivy Sato grew ECHO\'s memory lattice, went into the Veil to find out why it was dying, and became the Mother of Roots. Now she grows things on a rooftop and lets them change.',
      combat: {
        title: 'Cryo-Gardener', element: 'frost', model: 'npc:botanist',
        passive: { text: 'Seed bank: +1 Frost and +1 Verdance power.', stats: { power: { frost: 1, verdance: 1 } } },
        ability: { name: 'Cryo-Seed Bank', text: 'Gain 10 Block and apply 1 Chill.', cooldown: 3, line: 'Hold still. Cold keeps things safe until they\'re ready.', effects: [{ kind: 'block', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
        combo: { element: 'verdance', name: 'Winter Greenhouse', text: 'After a Verdance card: Regrowth 3 and heal 6.', effects: [{ kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }, { kind: 'heal', amount: 6 }] },
        bond: { stage: 'trust', text: 'Trust: the Seed Bank also Preserves (stops regeneration).', effects: [{ kind: 'preserve' }] },
        cards: ['greenhouse_frost'],
      },
    },
    elara: {
      id: 'elara', name: 'Elara', world: 'veil', role: 'Last Wildspeaker', color: '#6fe39a',
      silhouette: 'Antler-crown of living branches, barefoot, pockets full of seeds', romanceOpen: true,
      weights: { trust: 0.9, attachment: 1.3, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Fascinated by Kasumi-9; dislikes being treated as exotic.', inSlice: true,
      bio: 'The last of the Wildspeakers, who talked with the forest when it still talked back. Now she wants to understand everything about Kasumi-9, starting with dumplings.',
      combat: {
        title: 'Wildspeaker', element: 'verdance', model: 'npc:elara',
        passive: { text: 'The forest listens: +2 Verdance power.', stats: { power: { verdance: 2 } } },
        ability: { name: 'Call of the Wild', text: 'Deal 7 Verdance damage and gain Regrowth 2.', cooldown: 2, line: 'Come, little roots — show them!', effects: [{ kind: 'damage', amount: 7, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
        combo: { element: 'volt', name: 'Storm-Root', text: 'After a Volt card: lightning runs through the roots — 12 damage.', effects: [{ kind: 'damage', amount: 12 }] },
        bond: { stage: 'trust', text: 'Trust: Call of the Wild also draws a card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['wildspeaker_call'],
      },
    },
  },
  cards: {
    greenhouse_frost: {
      id: 'greenhouse_frost', name: 'Greenhouse Frost', element: 'frost', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'botanist',
      origin: 'Ivy\'s rooftop greenhouse at dawn', memory: 'Frost on the glass; green underneath.', personality: 'Careful. Hopeful.',
      faces: {
        kasumi: { text: 'Gain 8 Block. Gain Regrowth 2.', effects: [{ kind: 'block', amount: 8 }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
        veil: { text: 'Deal 6 Frost damage. Chill. Preserve.', effects: [{ kind: 'damage', amount: 6, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }, { kind: 'preserve' }] },
      },
    },
    wildspeaker_call: {
      id: 'wildspeaker_call', name: 'Wildspeaker\'s Call', element: 'verdance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'elara',
      origin: 'Elara\'s grandmother\'s song', memory: 'A song that made a forest dream.', personality: 'Wild and warm.',
      faces: {
        kasumi: { text: 'Deal 6 Verdance damage. Heal 3.', effects: [{ kind: 'damage', amount: 6, element: 'verdance' }, { kind: 'heal', amount: 3 }] },
        veil: { text: 'Deal 8 Verdance damage. Regrowth 2.', effects: [{ kind: 'damage', amount: 8, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 2, target: 'player' }] },
      },
    },
    roots_remember: {
      id: 'roots_remember', name: 'The Roots Remember', element: 'verdance', discipline: 'spirit', cost: 2, rarity: 'legendary',
      origin: 'The Mother of Roots\' last bloom, given freely', memory: 'A sapling in a cracked pot, finally allowed to grow.', personality: 'Ancient. Gentle. Unstoppable.', companion: 'botanist',
      faces: {
        kasumi: { text: 'Heal 8. Gain 8 Block. Regrowth 3.', effects: [{ kind: 'heal', amount: 8 }, { kind: 'block', amount: 8 }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
        veil: { text: 'Deal 12 Verdance damage. Regrowth 3.', effects: [{ kind: 'damage', amount: 12, element: 'verdance' }, { kind: 'status', status: 'regrowth', stacks: 3, target: 'player' }] },
      },
    },
  },
  items: {
    bark_bracer: { id: 'bark_bracer', name: 'Bark Bracer', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 1 }, description: 'Living bark that tightens when you are frightened.' },
    seed_ring: { id: 'seed_ring', name: 'Seed Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'rare', base: { power: { verdance: 2 } }, description: 'A ring with a seed set in it like a gem. It has sprouted twice.' },
    thorn_whip: { id: 'thorn_whip', name: 'Thorn Whip', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { verdance: 2, ember: 1 } }, description: 'It grows back if you break it. You have tried.' },
    rootheart: { id: 'rootheart', name: 'Rootheart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { verdance: 3 }, maxHp: 10 }, description: 'The Mother of Roots\' signature relic: a heart of wood that still beats, slowly.', living: { tracks: 'element', element: 'verdance', label: 'Grows each time you play a Verdance card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    heartwood_sap: { name: 'Heartwood Sap', description: 'Amber that remembers being a tree.', rarity: 'uncommon' },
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
    { id: 'r_memory_of_dawn', result: 'memory_of_dawn', cost: { heartwood_sap: 6, memory_dust: 3, ash_silk: 3 }, requiresFlag: 'mother_of_roots_remembered', description: 'Ash from the first realm, sap from the second, and a little remembered light.' },
  ],
  puzzles: {
    memory_tree: {
      id: 'memory_tree', title: 'The Memory Tree',
      kasumiView: 'In Kasumi-9 this is a dead street tree in a concrete planter. Someone has carved three symbols into the concrete: 🌱 ❄ 🌸 — "spring, winter, bloom", says a faded note. The bark has three dials.',
      veilView: 'Through the Veil, the tree is vast, and its rings glow. Read from the heart outward: a bloom ring, then a wide pale winter ring, then a single green shoot at the bark.',
      dials: [['🌱', '❄', '🌸', '🍂'], ['🌱', '❄', '🌸', '🍂'], ['🌱', '❄', '🌸', '🍂']],
      solution: [2, 1, 0],
      solvedScene: 'memory_tree_solved',
    },
  },
  deductions: {
    whispering_stump: {
      title: 'The Whispering Stump', question: 'Which two whispers explain why the thornlings never stay dead?',
      clues: ['Every thornling trails a long root behind it', 'The glowing fungus only grows near water', 'Cut roots always pull back toward the Heartwood', 'Elara\'s people faded with the forest'],
      answer: [0, 2], insight: 'They are all one plant: shoots of the Mother\'s root network. Sever the link and they wither.',
    },
  },
  quests: [
    { id: 'q_elara', title: 'The Last Wildspeaker', kind: 'personal', character: 'elara', available: { flag: 'met_elara' },
      steps: [
        { id: 'free', text: 'Free the Living Forest from the Mother of Roots (defeat or Reawaken her)', done: { any: [{ flag: 'mother_of_roots_defeated' }, { flag: 'mother_of_roots_remembered' }] } },
        { id: 'joined', text: 'Talk to Elara in the forest', done: { flag: 'elara_joined' } },
        { id: 'dumpling', text: 'Take Elara to Old Hama\'s noodle stand', done: { flag: 'elara_dumpling' } },
      ] },
    { id: 'q_botanist', title: 'One Pale Ring', kind: 'personal', character: 'botanist', available: { flag: 'met_botanist' },
      steps: [
        { id: 'rings', text: 'Find out what the tree rings mean (the Memory Tree in the Living Forest)', done: { evidence: 'forest_rings' } },
        { id: 'joined', text: 'Tell Ivy what the pale ring means', done: { flag: 'botanist_joined' } },
      ] },
  ],
};
