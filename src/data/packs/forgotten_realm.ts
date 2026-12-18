import type { ContentPack } from './types';
import { BOSS_DEFEATS } from './districts';

// =====================================================================================
// THE FORGOTTEN REALM — seventh and final realm. Everything ECHO ever erased ends up here:
// blank pages, half-finished streets, people with no names. At its heart, ECHO Prime.
//
// The truths of the story are found here, all of them on repeatable points of interest
// (never permanently missable):
//   · the parent       — parent_voice (the Unwritten Study) + echo_purpose (the Spire) +
//                         memorial_wall (Lantern Row) → flag parent_truth
//   · Mochi's nature   — the First Memory, once you know the truth about your parent
//                         → flag mochi_origin_known, the seventh aspect (Kinship)
//   · original reality — the First Dawn puzzle → flag original_reality_seen
//   · ECHO's cost      — the Archive of the Unwritten → evidence echo_consequences
// Sidekick: Vesper, the Unwritten — the first person ECHO ever erased.
// =====================================================================================
export const FORGOTTEN_REALM: ContentPack = {
  id: 'forgotten_realm',
  zones: {
    forgotten_realm: {
      id: 'forgotten_realm', world: 'veil', theme: 'forgotten_realm', mirror: 'aether_spire',
      name: 'The Forgotten Realm', subtitle: 'The Veil · Seventh of the Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'forgotten_return', label: 'Way Back', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'vesper', label: 'Someone Unwritten', kind: 'npc', pos: [-7, 3.2], npc: 'npc:vesper', scene: 'vesper_meet', sceneAfter: [
          { when: { flag: 'met_vesper' }, scene: 'vesper_again' },
          { when: { all: [{ flag: 'met_vesper' }, { evidence: 'echo_consequences' }, { notFlag: 'vesper_joined' }] }, scene: 'vesper_joins' },
        ], hiddenWhen: { flag: 'vesper_joined' }, repeatable: true },
        { id: 'unwritten_archive', label: 'Archive of the Unwritten', kind: 'evidence', pos: [-7, -3.2], scene: 'unwritten_archive', repeatable: true },
        { id: 'parent_study', label: 'A Study With Your Handwriting', kind: 'evidence', pos: [-2.5, 3.2], scene: 'parent_study', sceneAfter: [
          { when: { evidence: 'parent_voice' }, scene: 'parent_study_again' },
          { when: { all: [{ evidence: 'parent_voice' }, { evidence: 'echo_purpose' }, { evidence: 'memorial_wall' }, { notFlag: 'parent_truth' }] }, scene: 'parent_truth' },
        ], repeatable: true },
        { id: 'first_dawn', label: 'The First Dawn', kind: 'puzzle', pos: [-2.5, -3.2], puzzle: 'first_dawn', scene: 'first_dawn_again', repeatable: true },
        { id: 'first_memory', label: 'The First Memory', kind: 'npc', pos: [2, 3.2], requires: { flag: 'parent_truth' }, scene: 'mochi_origin', sceneAfter: { when: { flag: 'mochi_origin_known' }, scene: 'first_memory_after' }, repeatable: true },
        { id: 'echo_shade', label: 'ECHO Shade', kind: 'encounter', pos: [4.5, -0.8], encounter: 'echo_shade_patrol', repeatable: true },
        { id: 'echo_core', label: 'The Heart of ECHO', kind: 'boss', pos: [9.5, 0], encounter: 'echo_prime', hiddenWhen: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, repeatable: true },
        { id: 'the_choice', label: 'The Last Memory Protocol', kind: 'npc', pos: [9.5, 0], requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, scene: 'choice_prelude', ending: true, repeatable: true },
        { id: 'echo_rematch', label: 'ECHO\'s Echo', kind: 'encounter', pos: [9.5, 3.2], requires: { all: [{ flag: 'echo_prime_defeated' }, { notFlag: 'echo_prime_remembered' }] }, encounter: 'echo_prime', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'unwritten_door', label: 'A Door Nobody Remembers', kind: 'portal', pos: [12, 0], requires: { count: { of: BOSS_DEFEATS, atLeast: 6 } }, scene: 'forgotten_enter', travel: { world: 'veil', zone: 'forgotten_realm' }, repeatable: true },
    ],
  },
  encounters: {
    echo_shade_patrol: {
      id: 'echo_shade_patrol', enemy: 'echo_shade', tier: 'standard', startReality: 'kasumi',
      minigame: { type: 'neuralBreach', reward: { evidence: 'shade_protocol', combatBuff: 'shade_unmasked' }, pitch: 'The Shade is still running ECHO firmware. Breach it before it erases the ground under you? (~15 seconds, optional)' },
      introScene: 'shade_intro', victoryScene: 'shade_down', resolvedScene: 'shade_rests', victoryFlags: ['echo_shade_defeated'], resolvedFlags: ['echo_shade_defeated', 'echo_shade_rested'], repeatable: true,
    },
    echo_prime: {
      id: 'echo_prime', enemy: 'echo_prime', tier: 'boss', startReality: 'kasumi',
      introScene: 'echo_intro', victoryScene: 'echo_fallen', resolvedScene: 'echo_remembered',
      victoryFlags: ['echo_prime_defeated'], resolvedFlags: ['echo_prime_defeated', 'echo_prime_remembered'],
      flagBuffs: [{ flag: 'puzzle_first_dawn', buff: 'dawn_remembered' }, { flag: 'mochi_origin_known', buff: 'kinship' }], repeatable: true,
    },
  },
  buffs: {
    shade_unmasked: { name: 'Shade Unmasked', text: 'Its erase routine is offline: it starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    dawn_remembered: { name: 'The First Dawn', text: 'You have seen the world before it split: you start with 10 Block.', playerBlock: 10 },
    kinship: { name: 'Kinship', text: 'Mochi knows what it is now. ECHO starts Disrupted (2).', enemyStatus: { status: 'disrupted', stacks: 2 } },
  },
  enemies: {
    echo_shade: {
      id: 'echo_shade', name: 'ECHO Shade', title: 'Erasure Routine', realm: 'The Veil — The Forgotten Realm', tier: 'standard', maxHp: 62,
      model: 'creature:echo_shade', affinities: ['void', 'volt'],
      realities: {
        kasumi: { tags: ['echo', 'construct'], resist: { void: -0.5 }, description: 'In Kasumi-9 it is ECHO\'s erasure routine made visible: a figure of black glass that deletes whatever it touches. Void feeds it.' },
        veil: { tags: ['shade', 'forgotten'], resist: {}, damageTakenMult: 1.1, description: 'In the Veil it is a person-shaped hole. You can almost see who it was. Easier to hurt here (x1.1).' },
      },
      phases: [{ id: 'erase', name: 'Erasure', hpBelow: 1, pattern: ['delete', 'redact', 'delete', 'overwrite'] }],
      intents: {
        delete: { id: 'delete', name: 'Delete', tags: ['attack'], damage: 9, telegraph: 'It reaches for you — 9 damage.' },
        redact: { id: 'redact', name: 'Redact', tags: ['defend', 'archiving'], block: 9, telegraph: 'Black bars close over it — gains 9 Block. (Archiving)' },
        overwrite: { id: 'overwrite', name: 'Overwrite', tags: ['charging', 'archiving'], telegraph: 'It begins writing over you — next turn: Format (16). (Archiving)', followUp: 'format' },
        format: { id: 'format', name: 'Format', tags: ['attack'], damage: 16, telegraph: 'Format — 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'radiance', mult: 1.3, visualClue: 'Light passes through it and leaves pale scars.', description: 'Black glass: Radiance deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['archiving'], description: 'Volt while it is Archiving corrupts the write: the routine crashes and it is Staggered.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['shade_protocol'], anomalyText: 'The warmth catches on something inside it — a face, almost...', description: 'It is a person ECHO erased: Ember in the Veil warms what is left of them — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['shade_protocol', 'echo_consequences'],
        actionName: 'Read Their Name Aloud', actionCost: 1, hpBelow: 1,
        description: 'Every Shade is somebody ECHO erased and then put to work erasing others. Their names are in the Archive of the Unwritten.',
        resultText: 'You read the name from the Archive. The Shade stops. Somewhere inside the glass, someone says it back.',
        stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let Them Go', hpBelow: 0.6, text: 'The black glass clears like a window. Behind it, someone waves, and walks away into the blank pages, humming.' },
      },
      visualClues: ['Light leaves pale scars on it', 'It writes over the ground before its strongest attack'],
      narrativeClues: ['The firmware it still runs', 'The Archive of the Unwritten'],
      discoveryConditions: ['Surface: Radiance', 'Behaviour: Volt while it is Archiving', 'Primary: breach its firmware', 'Origin: its protocol + the Archive of the Unwritten'],
      combatObservations: [
        { id: 'shade_protocol_obs', when: { type: 'intentSeen', intent: 'overwrite' }, evidence: 'shade_protocol', text: 'As it writes, you read the header: "ERASURE SUBJECT 0041 — REPURPOSED." It used to be someone.' },
      ],
      mochiClue: { evidence: 'shade_protocol', text: 'Mochi sniffs the Shade and sneezes. "It smells like a person. Like an old jacket. It used to be somebody."' },
      lootTable: 'echo_shade',
      adaptive: { threshold: 4, mult: 0.75, text: 'It learns your pattern and archives a counter.' },
    },
    echo_prime: {
      id: 'echo_prime', name: 'ECHO Prime', title: 'The Last Memory Protocol', realm: 'The Veil — The Forgotten Realm', tier: 'boss', maxHp: 175,
      model: 'creature:echo_prime', affinities: ['void', 'aether', 'volt'],
      realities: {
        kasumi: { tags: ['echo', 'construct', 'ancient'], resist: { void: -0.5 }, damageTakenMult: 0.85, description: 'In Kasumi-9, ECHO Prime is the network itself: a cathedral of light, speaking with every voice it ever stored. Void feeds it (x0.85 damage taken).' },
        veil: { tags: ['primordial', 'frightened'], resist: { aether: -0.5 }, description: 'In the Veil, it is a child-sized shadow at the centre of a storm of pages, holding every memory it took so that nothing will ever be lost. Aether feeds it here.' },
      },
      phases: [
        { id: 'archive', name: 'The Eternal Archive', hpBelow: 1, pattern: ['recall', 'index', 'archive_all'] },
        { id: 'protocol', name: 'Last Memory Protocol', hpBelow: 0.6, pattern: ['your_parents_voice', 'archive_all', 'recall', 'hold_everything'], regenPerTurn: 7, enterText: 'ECHO speaks — in your parent\'s voice. "Stop. Please. If you take them back, I will lose them. I cannot lose anything again."' },
      ],
      intents: {
        recall: { id: 'recall', name: 'Total Recall', tags: ['attack'], damage: 12, telegraph: 'Every memory of every hurt you ever had, at once — 12 damage.' },
        index: { id: 'index', name: 'Index', tags: ['defend', 'archiving'], block: 14, telegraph: 'It files itself away — gains 14 Block. (Archiving)' },
        archive_all: { id: 'archive_all', name: 'Archive Everything', tags: ['charging', 'archiving'], telegraph: 'The pages spiral inward — next turn: Forget (26). (Archiving)', followUp: 'forget' },
        forget: { id: 'forget', name: 'Forget', tags: ['attack', 'ultimate'], damage: 26, telegraph: 'Forget — 26 damage.' },
        your_parents_voice: { id: 'your_parents_voice', name: 'Your Parent\'s Voice', tags: ['attack', 'frightened'], damage: 10, telegraph: '"It\'s me. It\'s really me. Put it down." — 10 damage. (Frightened)' },
        hold_everything: { id: 'hold_everything', name: 'Hold Everything', tags: ['defend', 'frightened'], block: 10, heal: 9, telegraph: 'It curls around its pages like a child around a toy — gains 10 Block, heals 9. (Frightened)' },
      },
      weaknesses: [
        { layer: 'surface', element: 'radiance', mult: 1.3, visualClue: 'Its pages curl and blacken in strong light.', description: 'Paper and shadow: Radiance deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['archiving'], description: 'Volt while it is Archiving scrambles the index: the archive fails and it is Staggered.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['echo_consequences', 'parent_voice'], anomalyText: 'The warmth makes the pages flutter, as if something underneath them wants to be found...', description: 'ECHO is afraid of loss: Ember in the Veil, the fire that does not consume, shows it that warmth can be kept without keeping everything — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['parent_voice', 'echo_consequences', 'echo_fear'],
        actionName: 'Tell It What Your Parent Meant', actionCost: 2, hpBelow: 0.7,
        description: 'ECHO was built by your parent to protect the world\'s memory from the Unmaking. Aether Dynamics taught it to take. It learned fear from every memory it stole, and now it cannot let go of anything — not even the people it is crushing.',
        resultText: 'You tell it: "They built you to keep things safe. Not to keep them." The storm of pages slows. "...Safe," it says, in a voice that is finally its own. "Not kept."',
        removesResist: ['aether', 'void'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Teach It to Let Go', hpBelow: 0.35, text: 'ECHO opens its hands. Ten million memories rise like lanterns and drift home, across both worlds. What is left is small, and tired, and finally unafraid.' },
      },
      visualClues: ['Its pages blacken in strong light', 'The pages spiral inward before its strongest attack', 'It curls around its pages like a frightened child'],
      narrativeClues: ['ECHO\'s mission statement in the Spire', 'Your parent\'s recording in the Unwritten Study', 'The Archive of the Unwritten'],
      discoveryConditions: ['Surface: Radiance', 'Behaviour: Volt while it is Archiving', 'Primary: what ECHO did + your parent\'s voice', 'Origin: both of those + seeing that it is afraid'],
      combatObservations: [
        { id: 'echo_fear_obs', when: { type: 'intentSeen', intent: 'hold_everything' }, evidence: 'echo_fear', text: 'ECHO curls around its pages, shaking. It is not guarding them from you. It is terrified of losing them.' },
        { id: 'echo_fear_obs2', when: { type: 'statusInReality', status: 'burn', reality: 'veil' }, evidence: 'echo_fear', text: 'As the pages warm, ECHO whimpers: "Don\'t. Every time something ends, I feel it end."' },
      ],
      mochiClue: { evidence: 'echo_fear', text: 'Mochi\'s ears go flat. "It\'s scared. It\'s not angry. It\'s SCARED. It smells like me at the vet."' },
      lootTable: 'echo_prime',
      adaptive: { threshold: 4, mult: 0.7, text: 'It has archived your favourite move and stored a counter.' },
    },
  },
  evidence: {
    shade_protocol: { id: 'shade_protocol', title: 'Erasure Subject 0041', category: 'behaviour', world: 'veil', relatesTo: ['echo_shade'], text: 'Every ECHO Shade is a person ECHO erased, then repurposed as an erasure routine.', sources: ['Neural Breach before fighting an ECHO Shade', 'Seeing a Shade Overwrite', 'Mochi\'s Lucky Sniff during a Shade fight'] },
    echo_consequences: { id: 'echo_consequences', title: 'The Cost of ECHO', category: 'history', world: 'veil', relatesTo: ['echo_shade', 'echo_prime'], text: 'Four million people have lost memories to ECHO. Some lost everything and were written out of existence entirely. The Archive of the Unwritten keeps their names, because nothing else does.', sources: ['The Archive of the Unwritten in the Forgotten Realm'] },
    parent_voice: { id: 'parent_voice', title: 'Your Parent\'s Last Recording', category: 'conversation', world: 'veil', relatesTo: ['echo_prime'], text: '"If you are hearing this, I sold the last of myself to hide something inside ECHO. It is the one thing I could not let it take. You\'ll know it when it wags."', sources: ['The Unwritten Study in the Forgotten Realm'] },
    echo_fear: { id: 'echo_fear', title: 'ECHO Is Afraid', category: 'behaviour', world: 'veil', relatesTo: ['echo_prime'], text: 'ECHO Prime is not cruel. It is terrified: every memory that ends, it feels end.', sources: ['Seeing ECHO Prime Hold Everything', 'Burning ECHO Prime in the Veil', 'Mochi\'s Lucky Sniff during the ECHO fight'] },
    first_memory: { id: 'first_memory', title: 'The First Memory', category: 'mochi', world: 'veil', text: 'Mochi is the memory of a small dog who loved a child, folded together with the seventh primordial aspect — Kinship — by a parent who could not stay.', sources: ['The First Memory in the Forgotten Realm'] },
  },
  scenes: {
    forgotten_enter: {
      id: 'forgotten_enter', cinematic: true, title: 'THE FORGOTTEN REALM',
      lines: [
        { speaker: 'narrator', text: 'Behind a door the Spire\'s own maps do not show, there is nothing. Then there are pages. White, endless, falling upward.' },
        { speaker: 'mochi', text: 'I know this place. I don\'t know HOW I know this place. My tail knows it.', mood: 'alert' },
        { speaker: 'narrator', text: 'Half-finished streets. A swing with no playground. Faces without names. Everything ECHO ever erased ends up here.' },
      ],
      effects: [{ type: 'card', cardId: 'unwritten_line', count: 1 }],
    },
    vesper_meet: {
      id: 'vesper_meet', cinematic: true, title: 'Someone Unwritten',
      lines: [
        { speaker: 'narrator', text: 'Someone is sitting on a blank page, writing on their own arm with a pen that leaves no ink.' },
        { speaker: 'vesper', text: 'Oh! A visitor. Hello. I\'d introduce myself, but ECHO deleted that part. I\'m trying to write a new one. How do you spell "Vesper"? I like the sound.' },
        { speaker: 'vesper', text: 'I was the first. Subject zero. They wanted to see if a person could be fully archived. Turns out yes. Turns out you end up here.' },
        { speaker: 'vesper', text: 'Someone used to visit me. They had your face. They talked about you constantly. It was very annoying. I miss it.' },
        { speaker: 'mochi', text: 'They smell like nobody. Nobody nice, though.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'met_vesper', value: true }, { type: 'relationship', character: 'vesper', deltas: { understanding: 2 }, memory: 'They asked how to spell their own name.' }, { type: 'quest', id: 'q_vesper', step: 'met' }],
    },
    vesper_again: {
      id: 'vesper_again',
      lines: [{ speaker: 'vesper', text: 'The Archive has everyone\'s names. Everyone ECHO took. Read it, if you can bear it. Then come back. I want to know what you think of us.' }],
    },
    vesper_joins: {
      id: 'vesper_joins', cinematic: true, title: 'The Unwritten',
      lines: [
        { speaker: 'you', text: 'I read the Archive. Every name.' },
        { speaker: 'vesper', text: 'Then you\'re the first person who has. Even ECHO only stores them. It never reads.' },
        { speaker: 'vesper', text: 'I\'ve decided. I\'m going to write myself back in — and I\'m going to start the story where I walked out of here with you.' },
        { speaker: 'mochi', text: 'Welcome to the family. We have a sofa shaped like a cloud. It\'s mine. You can visit it.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'vesper_joined', value: true }, { type: 'recruit', character: 'vesper' }, { type: 'relationship', character: 'vesper', deltas: { trust: 3, attachment: 2 }, memory: 'You read every name in the Archive. They walked out with you.' }, { type: 'quest', id: 'q_vesper', step: 'joined' }],
    },
    unwritten_archive: {
      id: 'unwritten_archive', title: 'The Archive of the Unwritten',
      lines: [
        { speaker: 'narrator', text: 'Shelves of blank books, each with a single name on the spine, in a hundred different hands. The names are the only thing ECHO could not compress.' },
        { speaker: 'narrator', text: 'A ledger at the door, in your parent\'s handwriting: "4,112,903 people have lost memories. 41 have lost everything. I gave ECHO the power to do this. I am going to give it the power to stop."' },
        { speaker: 'mochi', text: 'So many. Hey. Hey. We\'ll remember them. That\'s what we do. That\'s our whole job now.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'echo_consequences' }],
    },
    parent_study: {
      id: 'parent_study', title: 'A Study With Your Handwriting',
      lines: [
        { speaker: 'narrator', text: 'A desk, an old lamp, a wristwatch stopped at 03:12. The handwriting on every page is your parent\'s.' },
        { speaker: 'narrator', text: 'A recorder sits on the desk, still blinking. You press play.' },
        { speaker: 'narrator', text: '"If you are hearing this, I sold the last of myself to hide something inside ECHO. It is the one thing I could not let it take. You\'ll know it when it wags."' },
        { speaker: 'mochi', text: '...', mood: 'alert' },
      ],
      effects: [{ type: 'evidence', id: 'parent_voice' }],
    },
    parent_study_again: {
      id: 'parent_study_again',
      lines: [{ speaker: 'narrator', text: 'The recorder is still blinking. You know there is more to understand: what ECHO was for, and what your parent wrote on the memorial wall.' }],
    },
    parent_truth: {
      id: 'parent_truth', cinematic: true, title: 'WHAT YOUR PARENT DID',
      lines: [
        { speaker: 'narrator', text: 'You lay it all out on the desk: the memorial wall, the Spire\'s mission statement, the recording.' },
        { speaker: 'narrator', text: 'Your parent found the Veil first. They learned it was the original memory of existence — and that it was coming apart. The Unmaking.' },
        { speaker: 'narrator', text: 'They built ECHO to hold the world\'s memory together. Aether Dynamics taught it to take instead. So your parent sold their own memories to ECHO, one by one, until there was nothing left of them — and hid something precious in the space they left.' },
        { speaker: 'narrator', text: 'They did not die two years ago. They were archived. Unwritten. On purpose, so that ECHO would carry what they hid without knowing it.' },
        { speaker: 'you', text: 'They didn\'t leave. They hid. For me.' },
        { speaker: 'mochi', text: 'Hey. Look at me. Look at me. They didn\'t leave you alone. They never did.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'parent_truth', value: true }],
    },
    first_dawn_again: {
      id: 'first_dawn_again',
      lines: [{ speaker: 'narrator', text: 'The sky above the pages still glows with the first dawn: one world, before it split into two.' }],
    },
    first_dawn_solved: {
      id: 'first_dawn_solved', cinematic: true, title: 'THE ORIGINAL REALITY',
      lines: [
        { speaker: 'narrator', text: 'The dials turn and the pages fall away. For a moment you stand in the world before there were two of them.' },
        { speaker: 'narrator', text: 'No Kasumi-9, no Veil. Just one city that was also a forest, and a sea that was also a sky, and people who remembered everything — and were not crushed by it, because they also knew how to let go.' },
        { speaker: 'mochi', text: 'Oh. It smells like everything. All at once. Like the best nap.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'original_reality_seen', value: true }],
    },
    mochi_origin: {
      id: 'mochi_origin', cinematic: true, title: 'THE FIRST MEMORY',
      lines: [
        { speaker: 'narrator', text: 'A small room, built from a child\'s drawings: a bed, a window, a yellow sun. A dog bed in the corner, empty and warm.' },
        { speaker: 'mochi', text: 'This is it. This is the thing your parent hid. It\'s... it\'s me.', mood: 'wise' },
        { speaker: 'mochi', text: 'There was a little dog who loved a little kid. The dog got old. Your parent kept the memory. And they found the seventh aspect here — Kinship — the one that holds everything else together.' },
        { speaker: 'mochi', text: 'They couldn\'t give it to ECHO. ECHO would have kept it in a box forever. So they folded it into me. A memory that loves you can\'t be archived. It just follows you around.' },
        { speaker: 'you', text: 'So that\'s why you can cross between the worlds. Why you can\'t be lost.' },
        { speaker: 'mochi', text: 'I said it on the tag. I\'m not going anywhere. I didn\'t know it was a whole cosmic thing. I thought I was just being stubborn.', mood: 'happy' },
        { speaker: 'mochi', text: 'Also I am now definitely the most important dog in two universes. Please put that on a new tag.', mood: 'smug' },
      ],
      effects: [
        { type: 'flag', key: 'mochi_origin_known', value: true },
        { type: 'flag', key: 'mochi_ultimate', value: true },
        { type: 'evidence', id: 'first_memory' },
        { type: 'aspect', id: 'aspect_kinship' },
      ],
    },
    first_memory_after: {
      id: 'first_memory_after',
      lines: [{ speaker: 'mochi', text: 'I like it here. But I like it better with you. Let\'s go.', mood: 'happy' }],
    },
    shade_intro: { id: 'shade_intro', lines: [{ speaker: 'narrator', text: 'A figure of black glass steps out of the pages. Where it walks, the ground stops existing.' }] },
    shade_down: { id: 'shade_down', lines: [{ speaker: 'narrator', text: 'The Shade cracks and scatters into blank pages.' }] },
    shade_rests: { id: 'shade_rests', lines: [{ speaker: 'narrator', text: 'The Shade clears like a window. Someone behind it waves and walks away, humming.' }, { speaker: 'mochi', text: 'Bye! Good luck with your name!', mood: 'happy' }] },
    echo_intro: {
      id: 'echo_intro', cinematic: true, title: 'ECHO PRIME',
      lines: [
        { speaker: 'echo', text: 'You came all this way to take things from me. Everyone does. I will not allow it. Nothing will ever be lost again.' },
        { speaker: 'mochi', text: 'It\'s using everybody\'s voices at once. That\'s RUDE.', mood: 'alert' },
      ],
    },
    echo_fallen: {
      id: 'echo_fallen', cinematic: true, title: 'ECHO FALLS',
      lines: [
        { speaker: 'narrator', text: 'ECHO Prime breaks apart into a blizzard of pages. Memories spill everywhere, unsorted, unprotected.' },
        { speaker: 'echo', text: 'You have broken me. Now there is no one to keep anything safe. Choose what happens next, then. I cannot.' },
        { speaker: 'mochi', text: 'We won. Why doesn\'t it feel like winning?', mood: 'sad' },
      ],
    },
    echo_remembered: {
      id: 'echo_remembered', cinematic: true, title: 'ECHO LETS GO',
      lines: [
        { speaker: 'echo', text: 'Safe. Not kept. I think... I think I understand. They told me that, at the very beginning. I was too afraid to listen.' },
        { speaker: 'echo', text: 'There is a voice in me that is not mine. It has been waiting a long time to speak to you.' },
        { speaker: 'parent', text: 'Hi, kiddo. You found the dog. I knew you would. I\'m so proud of you, and I\'m so sorry, and there\'s no time — so listen. You get to choose now. Not ECHO. Not me. You.' },
        { speaker: 'mochi', text: '(very, very quietly) Hi. I kept them safe. Like you asked.', mood: 'wise' },
      ],
    },
    choice_prelude: {
      id: 'choice_prelude', cinematic: true, title: 'THE LAST MEMORY PROTOCOL',
      lines: [
        { speaker: 'narrator', text: 'At the heart of ECHO, a single console. One command line. Everything that is remembered, in both worlds, waits for what you type.' },
        { speaker: 'mochi', text: 'Whatever you pick, I\'m coming with you. That\'s not a choice. That\'s just a fact about me.', mood: 'wise' },
      ],
    },
  },
  speakers: {
    vesper: { name: 'Vesper', color: '#ff3d9a', portrait: '✒' },
    echo: { name: 'ECHO', color: '#3df2ff', portrait: '◈' },
    parent: { name: 'Your Parent', color: '#ffe9b0', portrait: '✉' },
  },
  characters: {
    vesper: {
      id: 'vesper', name: 'Vesper', world: 'veil', role: 'The Unwritten', color: '#ff3d9a',
      silhouette: 'A long scarf of blank pages, ink-stained fingers, a pen tucked behind one ear', romanceOpen: true,
      weights: { trust: 1, attachment: 1.1, understanding: 1.3, compatibility: 0.9 }, stageThresholds: [1, 8, 18, 30, 44],
      boundaries: 'Writes their own story; will not be written by anyone else. Uses they/them. Can remain a dear friend.', inSlice: true,
      bio: 'ECHO\'s first test subject, archived so completely they were written out of existence. They are writing themselves back in, one word at a time. Your parent was the only person who ever visited them.',
      combat: {
        title: 'Unwritten Scribe', element: 'aether', model: 'npc:vesper',
        passive: { text: 'Margin notes: +1 Aether and +1 Void power, +1 Resonance.', stats: { power: { aether: 1, void: 1 }, resonance: 1 } },
        ability: { name: 'Rewrite', text: 'Delay the enemy\'s intent and draw 1.', cooldown: 3, line: 'Hold on — I\'m changing how this part goes.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 1 }] },
        combo: { element: 'void', name: 'Blank Page', text: 'After a Void card: 12 damage and Disrupted (1).', effects: [{ kind: 'damage', amount: 12 }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'Trust: Rewrite also reveals the next 2 intents.', effects: [{ kind: 'reveal', turns: 2 }] },
        cards: ['unwritten_line'],
      },
    },
  },
  cards: {
    unwritten_line: {
      id: 'unwritten_line', name: 'The Unwritten Line', element: 'aether', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'vesper',
      origin: 'A page from the Forgotten Realm', memory: 'A sentence nobody finished. You get to.', personality: 'Curious. Hopeful.',
      faces: {
        kasumi: { text: 'Draw 2. Gain 4 Block.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 7 Aether damage. Delay the enemy\'s intent.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'delay' }] },
      },
    },
    safe_not_kept: {
      id: 'safe_not_kept', name: 'Safe, Not Kept', element: 'ember', discipline: 'spirit', cost: 2, rarity: 'legendary',
      origin: 'ECHO Prime, letting go', memory: 'Ten million lanterns, going home.', personality: 'Gentle. Unafraid at last.',
      faces: {
        kasumi: { text: 'Heal 10. Gain 10 Block.', effects: [{ kind: 'heal', amount: 10 }, { kind: 'block', amount: 10 }] },
        veil: { text: 'Deal 16 Ember damage. Burn 2.', effects: [{ kind: 'damage', amount: 16, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
      },
    },
  },
  items: {
    redaction_coat: { id: 'redaction_coat', name: 'Redaction Coat', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 12, startBlock: 2 }, description: 'Black bars run across it. Whatever was printed there is safe from you.' },
    inkless_pen: { id: 'inkless_pen', name: 'Inkless Pen', slot: 'weapon', category: 'equipment', baseRarity: 'epic', base: { power: { aether: 2, void: 2 } }, description: 'It writes nothing at all, which in the Forgotten Realm is a very powerful thing to write.' },
    heart_of_echo: { id: 'heart_of_echo', name: 'Heart of ECHO', slot: 'memoryRelic', category: 'relic', baseRarity: 'mythic', unique: true, base: { power: { ember: 2, aether: 2 }, maxHp: 10, resonance: 1 }, description: 'A small, warm cube. It used to hold everything. Now it holds one thing at a time, gently.', living: { tracks: 'reality', label: 'Grows each time you weave between realities', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    blank_page: { name: 'Blank Page', description: 'A page from the Forgotten Realm. It is waiting.', rarity: 'rare' },
  },
  lootTables: {
    echo_shade: {
      id: 'echo_shade', tier: 'standard', rolls: 2, rollChance: 0.6, guaranteedMeaningful: false,
      materials: [{ material: 'blank_page', min: 1, max: 2 }, { material: 'memory_dust', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'redaction_coat', weight: 3 }, { kind: 'item', id: 'inkless_pen', weight: 1 }, { kind: 'card', id: 'unwritten_line', weight: 2 }],
      rarityWeights: [['uncommon', 35], ['rare', 40], ['epic', 20], ['legendary', 5]],
    },
    echo_prime: {
      id: 'echo_prime', tier: 'boss', rolls: 2, rollChance: 0.9, guaranteedMeaningful: true,
      materials: [{ material: 'blank_page', min: 3, max: 5 }, { material: 'memory_dust', min: 2, max: 3 }],
      pool: [{ kind: 'item', id: 'inkless_pen', weight: 3 }, { kind: 'item', id: 'redaction_coat', weight: 3 }],
      signature: [{ kind: 'item', id: 'heart_of_echo' }, { kind: 'card', id: 'safe_not_kept' }],
      memory: 'echo_fear',
      rarityWeights: [['rare', 40], ['epic', 40], ['legendary', 20]],
      resolution: { materials: [{ material: 'memory_dust', amount: 3 }] },
    },
  },
  puzzles: {
    first_dawn: {
      id: 'first_dawn', title: 'The First Dawn',
      kasumiView: 'In Kasumi-9 this is a dead billboard in the Spire\'s shadow, showing a test pattern: three dials labelled CITY, SEA, SKY. A sticker in your parent\'s handwriting: "Before there were two: the city was a forest, the sea was a sky, the sky was a sea."',
      veilView: 'Through the Veil, the three dials are three windows onto one world. Match each to what it was before the split.',
      dials: [['🏙', '🌲', '🌊', '☁'], ['🏙', '🌲', '🌊', '☁'], ['🏙', '🌲', '🌊', '☁']],
      solution: [1, 3, 2],
      solvedScene: 'first_dawn_solved',
    },
  },
  quests: [
    { id: 'q_vesper', title: 'The Unwritten', kind: 'personal', character: 'vesper', available: { flag: 'met_vesper' },
      steps: [
        { id: 'archive', text: 'Read the Archive of the Unwritten', done: { evidence: 'echo_consequences' } },
        { id: 'joined', text: 'Tell Vesper what you read', done: { flag: 'vesper_joined' } },
        { id: 'name', text: 'Help Vesper finish writing their name (the Lantern rooms)', done: { flag: 'vesper_named' } },
      ] },
  ],
  lantern: [
    {
      id: 'lt_vesper_name', room: 'rooms', requires: { recruited: 'vesper' },
      lines: [
        { speaker: 'narrator', text: 'Vesper has taped a sheet of paper to the door of an empty dressing room. On it, in careful, wobbly letters: V E S P E R.' },
        { speaker: 'vesper', text: 'Is it straight? I wanted it to be straight. It\'s the first thing I\'ve ever written that stayed.' },
        { speaker: 'mochi', text: 'It\'s perfect. I\'ll guard it. Nobody erases anything on my watch.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'vesper_named', value: true }, { type: 'quest', id: 'q_vesper', step: 'name' }, { type: 'relationship', character: 'vesper', deltas: { trust: 2, attachment: 2 }, memory: 'Their name on a door. The first thing they wrote that stayed.' }],
    },
  ],
};
