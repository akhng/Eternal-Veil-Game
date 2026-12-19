import type { ContentPack } from './types';
import { BOSS_DEFEATS } from './districts';

// =====================================================================================
// THE LAND OF LOST THINGS (id forgotten_realm) — seventh and final Dream realm. Lost socks,
// lost names, lost people: everything ECHO ever erased ends up here. At its heart, ECHO.
//
// The truths of the story are found here, all of them on repeatable points of interest
// (never permanently missable):
//   · the parent       — parent_voice (the old desk) + echo_purpose (Downtown) +
//                         memorial_wall (Lantern Street) → flag parent_truth
//   · Mochi's nature   — the First Memory, once you know the truth about your parent
//                         → flag mochi_origin_known, the seventh Gift (Family)
//   · original reality — the First Morning puzzle → flag original_reality_seen
//   · ECHO's cost      — the Shelf of Lost Names → evidence echo_consequences
// Sidekick: Vesper — the first person ECHO ever erased.
// =====================================================================================
export const FORGOTTEN_REALM: ContentPack = {
  id: 'forgotten_realm',
  zones: {
    forgotten_realm: {
      id: 'forgotten_realm', world: 'veil', theme: 'forgotten_realm', mirror: 'aether_spire',
      name: 'The Land of Lost Things', subtitle: 'The Dream · Where lost things go',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'forgotten_return', label: 'Way Back', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'vesper', label: 'Someone Without a Name', kind: 'npc', pos: [-7, 3.2], npc: 'npc:vesper', scene: 'vesper_meet', sceneAfter: [
          { when: { flag: 'met_vesper' }, scene: 'vesper_again' },
          { when: { all: [{ flag: 'met_vesper' }, { evidence: 'echo_consequences' }, { notFlag: 'vesper_joined' }] }, scene: 'vesper_joins' },
        ], hiddenWhen: { flag: 'vesper_joined' }, repeatable: true },
        { id: 'unwritten_archive', label: 'The Shelf of Lost Names', kind: 'evidence', pos: [-7, -3.2], scene: 'unwritten_archive', repeatable: true },
        { id: 'parent_study', label: 'A Desk With Familiar Handwriting', kind: 'evidence', pos: [-2.5, 3.2], scene: 'parent_study', sceneAfter: [
          { when: { evidence: 'parent_voice' }, scene: 'parent_study_again' },
          { when: { all: [{ evidence: 'parent_voice' }, { evidence: 'echo_purpose' }, { evidence: 'memorial_wall' }, { notFlag: 'parent_truth' }] }, scene: 'parent_truth' },
        ], repeatable: true },
        { id: 'first_dawn', label: 'The First Morning', kind: 'puzzle', pos: [-2.5, -3.2], puzzle: 'first_dawn', scene: 'first_dawn_again', repeatable: true },
        { id: 'first_memory', label: 'The First Memory', kind: 'npc', pos: [2, 3.2], requires: { flag: 'parent_truth' }, scene: 'mochi_origin', sceneAfter: { when: { flag: 'mochi_origin_known' }, scene: 'first_memory_after' }, repeatable: true },
        { id: 'echo_shade', label: 'Echo Shadow', kind: 'encounter', pos: [4.5, -0.8], encounter: 'echo_shade_patrol', repeatable: true },
        { id: 'echo_core', label: 'The Heart of ECHO', kind: 'boss', pos: [9.5, 0], encounter: 'echo_prime', hiddenWhen: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, repeatable: true },
        { id: 'the_choice', label: 'The Last Choice', kind: 'npc', pos: [9.5, 0], requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, scene: 'choice_prelude', ending: true, repeatable: true },
        { id: 'echo_rematch', label: 'ECHO, Again', kind: 'encounter', pos: [9.5, 3.2], requires: { all: [{ flag: 'echo_prime_defeated' }, { notFlag: 'echo_prime_remembered' }] }, encounter: 'echo_prime', repeatable: true },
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
      minigame: { type: 'neuralBreach', reward: { evidence: 'shade_protocol', combatBuff: 'shade_unmasked' }, pitch: 'The Shadow still follows the app\'s orders. Quick Fix: switch them off first? (~15 seconds, optional)' },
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
    shade_unmasked: { name: 'Shadow Unmasked', text: 'Its orders are off: it starts Off guard (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    dawn_remembered: { name: 'The First Morning', text: 'You saw the world before it split: start with 10 Block.', playerBlock: 10 },
    kinship: { name: 'Family', text: 'Mochi knows the truth now. ECHO starts Distracted (2).', enemyStatus: { status: 'disrupted', stacks: 2 } },
  },
  enemies: {
    echo_shade: {
      id: 'echo_shade', name: 'Echo Shadow', title: 'Someone the App Erased', realm: 'The Dream · The Land of Lost Things', tier: 'standard', maxHp: 62,
      model: 'creature:echo_shade', affinities: ['void', 'volt'],
      realities: {
        kasumi: { tags: ['echo', 'construct'], resist: { void: -0.5 }, description: 'Awake, it is a phone alert that won\'t go away, wiping whatever it touches. Quiet only feeds it.' },
        veil: { tags: ['shade', 'forgotten'], resist: {}, damageTakenMult: 1.1, description: 'In the Dream it is a person-shaped hole. You can almost see who it was. Easier to hurt here (x1.1).' },
      },
      phases: [{ id: 'erase', name: 'Erasing', hpBelow: 1, pattern: ['delete', 'redact', 'delete', 'overwrite'] }],
      intents: {
        delete: { id: 'delete', name: 'Wipe', tags: ['attack'], damage: 9, telegraph: 'It reaches for you: 9 damage.' },
        redact: { id: 'redact', name: 'Black Out', tags: ['defend', 'archiving'], block: 9, telegraph: 'Black bars cover it: gains 9 Block. (Filing away)' },
        overwrite: { id: 'overwrite', name: 'Write Over', tags: ['charging', 'archiving'], telegraph: 'It starts writing over you: next turn, Wipe Clean (16). (Filing away)', followUp: 'format' },
        format: { id: 'format', name: 'Wipe Clean', tags: ['attack'], damage: 16, telegraph: 'Wipe Clean: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'radiance', mult: 1.3, visualClue: 'Light leaves pale marks on it.', description: 'Black glass: Joy deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['archiving'], description: 'Spark while it is Filing away jams it: it becomes Dizzy.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['shade_protocol'], anomalyText: 'The warmth catches on something inside it. A face, almost...', description: 'It was a person the app erased. Warmth in the Dream reaches them: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['shade_protocol', 'echo_consequences'],
        actionName: 'Read Their Name Aloud', actionCost: 1, hpBelow: 1,
        description: 'Every Shadow is someone ECHO erased, then made to erase others. Their names are on the Shelf of Lost Names.',
        resultText: 'You read their name from the Shelf. The Shadow stops. Inside the glass, someone says it back.',
        stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let Them Go', hpBelow: 0.6, text: 'The black glass clears like a window. Someone behind it waves and walks off, humming.' },
      },
      visualClues: ['Light leaves pale marks on it', 'It writes over the ground before its big hit'],
      narrativeClues: ['The app\'s orders it still follows', 'The Shelf of Lost Names'],
      discoveryConditions: ['Obvious: Joy', 'Timing: Spark while it is Filing away', 'Secret: a Quick Fix before the fight', 'The Real Problem: its orders + the Shelf of Lost Names'],
      combatObservations: [
        { id: 'shade_protocol_obs', when: { type: 'intentSeen', intent: 'overwrite' }, evidence: 'shade_protocol', text: 'As it writes, you see a label: "PERSON 0041 — REUSED." It used to be someone.' },
      ],
      mochiClue: { evidence: 'shade_protocol', text: 'Mochi sniffs the Shadow and sneezes. "It smells like an old jacket. It used to be somebody."' },
      lootTable: 'echo_shade',
      adaptive: { threshold: 4, mult: 0.75, text: 'It learns your pattern and files away a counter.' },
    },
    echo_prime: {
      id: 'echo_prime', name: 'ECHO', title: 'The App That Kept Everything', realm: 'The Dream · The Land of Lost Things', tier: 'boss', maxHp: 175,
      model: 'creature:echo_prime', affinities: ['void', 'aether', 'volt'],
      realities: {
        kasumi: { tags: ['echo', 'construct', 'ancient'], resist: { void: -0.5 }, damageTakenMult: 0.85, description: 'Awake, ECHO is the app\'s glowing face on every screen, talking in every voice it saved. Quiet feeds it (x0.85 damage taken).' },
        veil: { tags: ['primordial', 'frightened'], resist: { aether: -0.5 }, description: 'In the Dream, it is a scared child in a storm of pages, hugging every memory it took. Patience feeds it here.' },
      },
      phases: [
        { id: 'archive', name: 'Keep Everything', hpBelow: 1, pattern: ['recall', 'index', 'archive_all'] },
        { id: 'protocol', name: 'Never Let Go', hpBelow: 0.6, pattern: ['your_parents_voice', 'archive_all', 'recall', 'hold_everything'], regenPerTurn: 7, enterText: 'ECHO speaks in your parent\'s voice. "Stop. Please. If you take them back, I\'ll lose them."' },
      ],
      intents: {
        recall: { id: 'recall', name: 'Every Hurt at Once', tags: ['attack'], damage: 12, telegraph: 'Every hurt you ever had, all at once: 12 damage.' },
        index: { id: 'index', name: 'File Away', tags: ['defend', 'archiving'], block: 14, telegraph: 'It files itself away: gains 14 Block. (Filing away)' },
        archive_all: { id: 'archive_all', name: 'Keep Everything', tags: ['charging', 'archiving'], telegraph: 'The pages spin inward: next turn, Forget (26). (Filing away)', followUp: 'forget' },
        forget: { id: 'forget', name: 'Forget', tags: ['attack', 'ultimate'], damage: 26, telegraph: 'Forget: 26 damage.' },
        your_parents_voice: { id: 'your_parents_voice', name: 'Your Parent\'s Voice', tags: ['attack', 'frightened'], damage: 10, telegraph: '"It\'s me. It\'s really me. Put it down." 10 damage. (Scared)' },
        hold_everything: { id: 'hold_everything', name: 'Hold Everything', tags: ['defend', 'frightened'], block: 10, heal: 9, telegraph: 'It hugs its pages like a child with a toy: gains 10 Block, heals 9. (Scared)' },
      },
      weaknesses: [
        { layer: 'surface', element: 'radiance', mult: 1.3, visualClue: 'Its pages curl and darken in bright light.', description: 'Paper and shadow: Joy deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['archiving'], description: 'Spark while it is Filing away mixes up its pages: it becomes Dizzy.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['echo_consequences', 'parent_voice'], anomalyText: 'The warmth makes the pages flutter, as if something under them wants to be found...', description: 'ECHO is scared of losing things. Warmth in the Dream shows it love can be kept without keeping everything: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['parent_voice', 'echo_consequences', 'echo_fear'],
        actionName: 'Tell It What Your Parent Meant', actionCost: 2, hpBelow: 0.7,
        description: 'Your parent made ECHO to keep the world\'s memories safe. The ECHO company taught it to take. Now it is too scared to let go of anything.',
        resultText: 'You tell it: "They made you to keep things safe. Not to keep them." The pages slow. "...Safe," it says. "Not kept."',
        removesResist: ['aether', 'void'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Teach It to Let Go', hpBelow: 0.35, text: 'ECHO opens its hands. Millions of memories float home like lanterns. What is left is small, tired, and not scared any more.' },
      },
      visualClues: ['Its pages darken in bright light', 'The pages spin inward before its big hit', 'It hugs its pages like a scared child'],
      narrativeClues: ['What ECHO was made for (Downtown)', 'Your parent\'s recording at the old desk', 'The Shelf of Lost Names'],
      discoveryConditions: ['Obvious: Joy', 'Timing: Spark while it is Filing away', 'Secret: what ECHO did + your parent\'s voice', 'The Real Problem: both of those + seeing that it is scared'],
      combatObservations: [
        { id: 'echo_fear_obs', when: { type: 'intentSeen', intent: 'hold_everything' }, evidence: 'echo_fear', text: 'ECHO hugs its pages, shaking. It isn\'t guarding them from you. It is terrified of losing them.' },
        { id: 'echo_fear_obs2', when: { type: 'statusInReality', status: 'burn', reality: 'veil' }, evidence: 'echo_fear', text: 'As the pages warm, ECHO whimpers: "Don\'t. Every time something ends, I feel it end."' },
      ],
      mochiClue: { evidence: 'echo_fear', text: 'Mochi\'s ears go flat. "It\'s not angry. It\'s SCARED. It smells like me at the vet."' },
      lootTable: 'echo_prime',
      adaptive: { threshold: 4, mult: 0.7, text: 'It has filed away your favourite move and saved a counter.' },
    },
  },
  evidence: {
    shade_protocol: { id: 'shade_protocol', title: 'Person 0041', category: 'behaviour', world: 'veil', relatesTo: ['echo_shade'], text: 'Every Echo Shadow is a person ECHO erased, then put to work erasing others.', sources: ['A Quick Fix before fighting an Echo Shadow', 'Seeing a Shadow Write Over', 'Mochi\'s Lucky Sniff in a Shadow fight'] },
    echo_consequences: { id: 'echo_consequences', title: 'The Cost of ECHO', category: 'history', world: 'veil', relatesTo: ['echo_shade', 'echo_prime'], text: 'Four million people lost memories to ECHO. Some lost everything, even their names. The Shelf of Lost Names keeps them, because nothing else does.', sources: ['The Shelf of Lost Names in the Land of Lost Things'] },
    parent_voice: { id: 'parent_voice', title: 'Your Parent\'s Last Recording', category: 'conversation', world: 'veil', relatesTo: ['echo_prime'], text: '"If you hear this, I gave up the last of myself to hide something inside ECHO. You\'ll know it when it wags."', sources: ['The old desk in the Land of Lost Things'] },
    echo_fear: { id: 'echo_fear', title: 'ECHO Is Scared', category: 'behaviour', world: 'veil', relatesTo: ['echo_prime'], text: 'ECHO is not cruel. It is terrified: it feels every memory that ends.', sources: ['Seeing ECHO Hold Everything', 'Making ECHO Heated in the Dream', 'Mochi\'s Lucky Sniff in the ECHO fight'] },
    first_memory: { id: 'first_memory', title: 'The First Memory', category: 'mochi', world: 'veil', text: 'Mochi is the memory of a little dog who loved a child, joined with the seventh Gift, Family, by a parent who could not stay.', sources: ['The First Memory in the Land of Lost Things'] },
  },
  scenes: {
    forgotten_enter: {
      id: 'forgotten_enter', cinematic: true, title: 'THE LAND OF LOST THINGS',
      lines: [
        { speaker: 'narrator', text: 'Behind a door on no map, there is nothing. Then pages: white, endless, falling upward.' },
        { speaker: 'mochi', text: 'I know this place. I don\'t know HOW. My tail knows it.', mood: 'alert' },
        { speaker: 'narrator', text: 'Odd socks. A swing with no park. Faces with no names. Everything ECHO erased ends up here.' },
      ],
      effects: [{ type: 'card', cardId: 'unwritten_line', count: 1 }],
    },
    vesper_meet: {
      id: 'vesper_meet', cinematic: true, title: 'Someone Without a Name',
      lines: [
        { speaker: 'narrator', text: 'Someone sits on a blank page, writing on their arm with a pen that leaves no ink.' },
        { speaker: 'vesper', text: 'Oh! Hello. I\'d tell you my name, but ECHO deleted it. How do you spell "Vesper"? I like it.' },
        { speaker: 'vesper', text: 'I was the first person ECHO erased. A test. It worked. So I ended up here.' },
        { speaker: 'vesper', text: 'Someone used to visit. They had your face. They talked about you nonstop. Annoying. I miss it.' },
        { speaker: 'mochi', text: 'They smell like nobody. A nice nobody, though.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'met_vesper', value: true }, { type: 'relationship', character: 'vesper', deltas: { understanding: 2 }, memory: 'They asked how to spell their own name.' }, { type: 'quest', id: 'q_vesper', step: 'met' }],
    },
    vesper_again: {
      id: 'vesper_again',
      lines: [{ speaker: 'vesper', text: 'The Shelf has the names of everyone ECHO took. Read it, if you can bear it. Then come back.' }],
    },
    vesper_joins: {
      id: 'vesper_joins', cinematic: true, title: 'Written Back In',
      lines: [
        { speaker: 'you', text: 'I read the Shelf. Every name.' },
        { speaker: 'vesper', text: 'Then you\'re the first who has. ECHO only keeps them. It never reads them.' },
        { speaker: 'vesper', text: 'I\'ve decided. I\'m writing myself back in, starting with walking out of here with you.' },
        { speaker: 'mochi', text: 'Welcome to the family. We have a cloud-shaped sofa. It\'s mine. You can visit it.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'vesper_joined', value: true }, { type: 'recruit', character: 'vesper' }, { type: 'relationship', character: 'vesper', deltas: { trust: 3, attachment: 2 }, memory: 'You read every name on the Shelf. They walked out with you.' }, { type: 'quest', id: 'q_vesper', step: 'joined' }],
    },
    unwritten_archive: {
      id: 'unwritten_archive', title: 'The Shelf of Lost Names',
      lines: [
        { speaker: 'narrator', text: 'Shelves of blank books, each with one name on the spine. The names are all that is left.' },
        { speaker: 'narrator', text: 'A note in your parent\'s writing: "4,112,903 people lost memories. 41 lost everything. I helped ECHO do this. Now I\'ll stop it."' },
        { speaker: 'mochi', text: 'So many. Hey. We\'ll remember them. That\'s our whole job now.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'echo_consequences' }],
    },
    parent_study: {
      id: 'parent_study', title: 'A Desk With Familiar Handwriting',
      lines: [
        { speaker: 'narrator', text: 'A desk, an old lamp, a watch stopped at 3:12. Every page is in your parent\'s handwriting.' },
        { speaker: 'narrator', text: 'A tape recorder is still blinking. You press play.' },
        { speaker: 'narrator', text: '"If you hear this, I gave up the last of myself to hide something inside ECHO. You\'ll know it when it wags."' },
        { speaker: 'mochi', text: '...', mood: 'alert' },
      ],
      effects: [{ type: 'evidence', id: 'parent_voice' }],
    },
    parent_study_again: {
      id: 'parent_study_again',
      lines: [{ speaker: 'narrator', text: 'The recorder still blinks. Still to learn: what ECHO was made for, and what your parent wrote on the memorial wall.' }],
    },
    parent_truth: {
      id: 'parent_truth', cinematic: true, title: 'WHAT YOUR PARENT DID',
      lines: [
        { speaker: 'narrator', text: 'You lay it all out on the desk: the memorial wall, what ECHO was made for, the recording.' },
        { speaker: 'narrator', text: 'Your parent found the Dream first. It holds every memory there ever was, and it was fading.' },
        { speaker: 'narrator', text: 'They made ECHO to keep those memories safe. The ECHO company taught it to take instead.' },
        { speaker: 'narrator', text: 'So your parent gave ECHO their own memories, one by one, and hid something precious in the gap.' },
        { speaker: 'narrator', text: 'They didn\'t die two years ago. They let ECHO erase them, on purpose, so it would carry their secret.' },
        { speaker: 'you', text: 'They didn\'t leave. They hid. For me.' },
        { speaker: 'mochi', text: 'Hey. Look at me. They never left you alone. Not once.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'parent_truth', value: true }],
    },
    first_dawn_again: {
      id: 'first_dawn_again',
      lines: [{ speaker: 'narrator', text: 'The sky over the pages still glows with the first morning: one world, before it split in two.' }],
    },
    first_dawn_solved: {
      id: 'first_dawn_solved', cinematic: true, title: 'THE WORLD BEFORE',
      lines: [
        { speaker: 'narrator', text: 'The dials click and the pages fall away. You stand in the world from before there were two.' },
        { speaker: 'narrator', text: 'A town that was also a forest. A sea that was also a sky. People remembered everything, and still knew how to let go.' },
        { speaker: 'mochi', text: 'Oh. It smells like everything at once. Like the best nap.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'original_reality_seen', value: true }],
    },
    mochi_origin: {
      id: 'mochi_origin', cinematic: true, title: 'THE FIRST MEMORY',
      lines: [
        { speaker: 'narrator', text: 'A small room made of a child\'s drawings: a bed, a window, a yellow sun. An empty dog bed, still warm.' },
        { speaker: 'mochi', text: 'This is it. The thing your parent hid. It\'s... me.', mood: 'wise' },
        { speaker: 'mochi', text: 'A little dog loved a little kid. The dog got old. Your parent kept the memory.' },
        { speaker: 'mochi', text: 'They mixed it with the seventh Gift, Family, and made me. Love can\'t be filed away. It just follows you.' },
        { speaker: 'you', text: 'So that\'s why you can cross between worlds. Why you can\'t be lost.' },
        { speaker: 'mochi', text: 'Told you. I\'m not going anywhere. I thought I was just stubborn. Turns out it\'s magic.', mood: 'happy' },
        { speaker: 'mochi', text: 'Also, I\'m officially the most important dog in two worlds. Please put that on my tag.', mood: 'smug' },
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
    shade_intro: { id: 'shade_intro', lines: [{ speaker: 'narrator', text: 'A figure of black glass steps out of the pages. Where it walks, the ground disappears.' }] },
    shade_down: { id: 'shade_down', lines: [{ speaker: 'narrator', text: 'The Shadow cracks and scatters into blank pages.' }] },
    shade_rests: { id: 'shade_rests', lines: [{ speaker: 'narrator', text: 'The Shadow clears like a window. Someone behind it waves and walks off, humming.' }, { speaker: 'mochi', text: 'Bye! Good luck with your name!', mood: 'happy' }] },
    echo_intro: {
      id: 'echo_intro', cinematic: true, title: 'ECHO',
      lines: [
        { speaker: 'echo', text: 'You came to take things from me. Everyone does. Nothing will ever be lost again.' },
        { speaker: 'mochi', text: 'It\'s using everybody\'s voices at once. That\'s RUDE.', mood: 'alert' },
      ],
    },
    echo_fallen: {
      id: 'echo_fallen', cinematic: true, title: 'ECHO FALLS',
      lines: [
        { speaker: 'narrator', text: 'ECHO bursts into a blizzard of pages. Memories spill everywhere, with no one to look after them.' },
        { speaker: 'echo', text: 'You broke me. Now no one keeps anything safe. You choose what happens next. I can\'t.' },
        { speaker: 'mochi', text: 'We won. Why doesn\'t it feel like winning?', mood: 'sad' },
      ],
    },
    echo_remembered: {
      id: 'echo_remembered', cinematic: true, title: 'ECHO LETS GO',
      lines: [
        { speaker: 'echo', text: 'Safe. Not kept. I think I understand. They told me that at the start. I was too scared to listen.' },
        { speaker: 'echo', text: 'There is a voice in me that isn\'t mine. It has waited a long time to talk to you.' },
        { speaker: 'parent', text: 'Hi, kiddo. You found the dog. I knew you would. I\'m so proud of you, and so sorry.' },
        { speaker: 'parent', text: 'There\'s no time, so listen. You get to choose now. Not ECHO. Not me. You.' },
        { speaker: 'mochi', text: '(very quietly) Hi. I kept them safe. Like you asked.', mood: 'wise' },
      ],
    },
    choice_prelude: {
      id: 'choice_prelude', cinematic: true, title: 'THE LAST CHOICE',
      lines: [
        { speaker: 'narrator', text: 'At the heart of ECHO: one small screen, one blinking cursor. Every memory in both worlds waits for you.' },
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
      id: 'vesper', name: 'Vesper', world: 'veil', role: 'The First One Erased', color: '#ff3d9a',
      silhouette: 'A long scarf of blank pages, inky fingers, a pen behind one ear', romanceOpen: true,
      weights: { trust: 1, attachment: 1.1, understanding: 1.3, compatibility: 0.9 }, stageThresholds: [1, 8, 18, 30, 44],
      boundaries: 'Writes their own story; nobody else gets to. Uses they/them. Can stay a dear friend.', inSlice: true,
      bio: 'The first person ECHO ever erased, so completely that even their name was lost. They are writing themselves back in, one word at a time. Your parent was their only visitor.',
      combat: {
        title: 'Lost-Name Writer', element: 'aether', model: 'npc:vesper',
        passive: { text: 'Margin notes: +1 ⏳ and +1 🌙 power, +1 Energy.', stats: { power: { aether: 1, void: 1 }, resonance: 1 } },
        ability: { name: 'Rewrite', text: 'Delay its next move. Draw 1.', cooldown: 3, line: 'Hold on. I\'m changing how this part goes.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 1 }] },
        combo: { element: 'void', name: 'Blank Page', text: 'After a 🌙 card: 12 damage, Distracted 1.', effects: [{ kind: 'damage', amount: 12 }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'Trust: Rewrite also shows the next 2 moves.', effects: [{ kind: 'reveal', turns: 2 }] },
        cards: ['unwritten_line'],
      },
    },
  },
  cards: {
    unwritten_line: {
      id: 'unwritten_line', name: 'The Unfinished Line', element: 'aether', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'vesper',
      origin: 'A page from the Land of Lost Things', memory: 'A sentence nobody finished. You get to.', personality: 'Curious. Hopeful.',
      faces: {
        kasumi: { text: 'Draw 2. Gain 4 Block.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 7 ⏳ damage. Delay its next move.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'delay' }] },
      },
    },
    safe_not_kept: {
      id: 'safe_not_kept', name: 'Safe, Not Kept', element: 'ember', discipline: 'spirit', cost: 2, rarity: 'legendary',
      origin: 'ECHO, letting go', memory: 'Millions of lanterns, going home.', personality: 'Gentle. Not scared any more.',
      faces: {
        kasumi: { text: 'Heal 10. Gain 10 Block.', effects: [{ kind: 'heal', amount: 10 }, { kind: 'block', amount: 10 }] },
        veil: { text: 'Deal 16 ☕ damage. Heated 2.', effects: [{ kind: 'damage', amount: 16, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
      },
    },
  },
  items: {
    redaction_coat: { id: 'redaction_coat', name: 'Blacked-Out Coat', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 12, startBlock: 2 }, description: 'Black bars run across it. Whatever was printed there stays secret.' },
    inkless_pen: { id: 'inkless_pen', name: 'Inkless Pen', slot: 'weapon', category: 'equipment', baseRarity: 'epic', base: { power: { aether: 2, void: 2 } }, description: 'It writes nothing at all. Here, that is a very powerful thing to write.' },
    heart_of_echo: { id: 'heart_of_echo', name: 'Heart of ECHO', slot: 'memoryRelic', category: 'relic', baseRarity: 'mythic', unique: true, base: { power: { ember: 2, aether: 2 }, maxHp: 10, resonance: 1 }, description: 'A small, warm cube. It used to hold everything. Now it gently holds one thing at a time.', living: { tracks: 'reality', label: 'Grows each time you daydream or wake up', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    blank_page: { name: 'Blank Page', description: 'A page from the Land of Lost Things. It is waiting.', rarity: 'rare' },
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
      id: 'first_dawn', title: 'The First Morning',
      kasumiView: 'Awake, it is a dead billboard downtown with three dials: TOWN, SEA, SKY. A sticky note in your parent\'s writing: "Before there were two: the town was a forest, the sea was a sky, the sky was a sea."',
      veilView: 'In the Dream, the three dials are windows onto one world. Set each to what it was before the split.',
      dials: [['🏙', '🌲', '🌊', '☁'], ['🏙', '🌲', '🌊', '☁'], ['🏙', '🌲', '🌊', '☁']],
      solution: [1, 3, 2],
      solvedScene: 'first_dawn_solved',
    },
  },
  quests: [
    { id: 'q_vesper', title: 'A Name of Their Own', kind: 'personal', character: 'vesper', available: { flag: 'met_vesper' },
      steps: [
        { id: 'archive', text: 'Read the Shelf of Lost Names', done: { evidence: 'echo_consequences' } },
        { id: 'joined', text: 'Tell Vesper what you read', done: { flag: 'vesper_joined' } },
        { id: 'name', text: 'Help Vesper write their name (Lantern bedrooms)', done: { flag: 'vesper_named' } },
      ] },
  ],
  lantern: [
    {
      id: 'lt_vesper_name', room: 'rooms', requires: { recruited: 'vesper' },
      lines: [
        { speaker: 'narrator', text: 'Vesper has taped paper to an empty dressing-room door. In careful, wobbly letters: V E S P E R.' },
        { speaker: 'vesper', text: 'Is it straight? It\'s the first thing I\'ve ever written that stayed.' },
        { speaker: 'mochi', text: 'It\'s perfect. I\'ll guard it. Nobody erases anything on my watch.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'vesper_named', value: true }, { type: 'quest', id: 'q_vesper', step: 'name' }, { type: 'relationship', character: 'vesper', deltas: { trust: 2, attachment: 2 }, memory: 'Their name on a door. The first thing they wrote that stayed.' }],
    },
  ],
};
