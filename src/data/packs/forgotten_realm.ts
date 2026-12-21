import type { ContentPack } from './types';
import { BOSS_DEFEATS } from './districts';

// =====================================================================================
// THE HOLLOW OF LOST THINGS (id forgotten_realm) — seventh and final Dream realm. Lost
// names, lost people: everything ECHO ever erased ends up here. At its heart, ECHO.
//
// The truths of the story are found here, all of them on repeatable points of interest
// (never permanently missable):
//   · the parent       — parent_voice (the old desk) + echo_purpose (Downtown) +
//                         memorial_wall (Lantern Street) → flag parent_truth
//   · Mochi's nature   — the First Memory, once you know the truth about your parent
//                         → flag mochi_origin_known, the seventh Virtue (Kinship)
//   · original reality — the First Morning puzzle → flag original_reality_seen
//   · ECHO's cost      — the Shelf of Lost Names → evidence echo_consequences
// Sidekick: Vesper — the first person ECHO ever erased.
// =====================================================================================
export const FORGOTTEN_REALM: ContentPack = {
  id: 'forgotten_realm',
  zones: {
    forgotten_realm: {
      id: 'forgotten_realm', world: 'veil', theme: 'forgotten_realm', mirror: 'aether_spire',
      name: 'The Hollow of Lost Things', subtitle: 'The Dream · Where the forgotten go',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'forgotten_return', label: 'Return', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'vesper', label: 'The Nameless Scribe', kind: 'npc', pos: [-7, 3.2], npc: 'npc:vesper', scene: 'vesper_meet', sceneAfter: [
          { when: { flag: 'met_vesper' }, scene: 'vesper_again' },
          { when: { all: [{ flag: 'met_vesper' }, { evidence: 'echo_consequences' }, { notFlag: 'vesper_joined' }] }, scene: 'vesper_joins' },
        ], hiddenWhen: { flag: 'vesper_joined' }, repeatable: true },
        { id: 'unwritten_archive', label: 'The Shelf of Lost Names', kind: 'evidence', pos: [-7, -3.2], scene: 'unwritten_archive', repeatable: true },
        { id: 'parent_study', label: 'Your Parent\'s Desk', kind: 'evidence', pos: [-2.5, 3.2], scene: 'parent_study', sceneAfter: [
          { when: { evidence: 'parent_voice' }, scene: 'parent_study_again' },
          { when: { all: [{ evidence: 'parent_voice' }, { evidence: 'echo_purpose' }, { evidence: 'memorial_wall' }, { notFlag: 'parent_truth' }] }, scene: 'parent_truth' },
        ], repeatable: true },
        { id: 'first_dawn', label: 'The First Morning', kind: 'puzzle', pos: [-2.5, -3.2], puzzle: 'first_dawn', scene: 'first_dawn_again', repeatable: true },
        { id: 'first_memory', label: 'The First Memory', kind: 'npc', pos: [2, 3.2], requires: { flag: 'parent_truth' }, scene: 'mochi_origin', sceneAfter: { when: { flag: 'mochi_origin_known' }, scene: 'first_memory_after' }, repeatable: true },
        { id: 'echo_shade', label: 'Echo Shade', kind: 'encounter', pos: [4.5, -0.8], encounter: 'echo_shade_patrol', repeatable: true },
        { id: 'echo_core', label: 'The Heart of ECHO', kind: 'boss', pos: [9.5, 0], encounter: 'echo_prime', hiddenWhen: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, repeatable: true },
        { id: 'the_choice', label: 'The Last Choice', kind: 'npc', pos: [9.5, 0], requires: { any: [{ flag: 'echo_prime_defeated' }, { flag: 'echo_prime_remembered' }] }, scene: 'choice_prelude', ending: true, repeatable: true },
        { id: 'echo_rematch', label: 'ECHO, Again', kind: 'encounter', pos: [9.5, 3.2], requires: { all: [{ flag: 'echo_prime_defeated' }, { notFlag: 'echo_prime_remembered' }] }, encounter: 'echo_prime', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'unwritten_door', label: 'The Unremembered Door', kind: 'portal', pos: [12, 0], requires: { count: { of: BOSS_DEFEATS, atLeast: 6 } }, scene: 'forgotten_enter', travel: { world: 'veil', zone: 'forgotten_realm' }, repeatable: true },
    ],
  },
  encounters: {
    echo_shade_patrol: {
      id: 'echo_shade_patrol', enemy: 'echo_shade', tier: 'standard', startReality: 'kasumi',
      minigame: { type: 'neuralBreach', reward: { evidence: 'shade_protocol', combatBuff: 'shade_unmasked' }, pitch: 'The Shade still obeys the app. Unlock: cut its orders before the fight? (~15 seconds, optional)' },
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
    shade_unmasked: { name: 'Shade Unmasked', text: 'Its orders are cut: it starts with two Exposed (its next two hits taken deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
    dawn_remembered: { name: 'First Morning', text: 'You have seen the world before the split: start the fight with ten Block.', playerBlock: 10 },
    kinship: { name: 'Kinship', text: 'Mochi knows what they are. ECHO starts with two Disrupted (its next two blocks, heals or regenerations fail).', enemyStatus: { status: 'disrupted', stacks: 2 } },
  },
  enemies: {
    echo_shade: {
      id: 'echo_shade', name: 'Echo Shade', title: 'One the App Erased', realm: 'The Dream · The Hollow of Lost Things', tier: 'standard', maxHp: 62,
      model: 'creature:echo_shade', affinities: ['void', 'volt'],
      realities: {
        kasumi: { tags: ['echo', 'construct'], resist: { void: -0.5 }, description: 'Awake: an alert that will not close, erasing whatever it touches. Shadow heals it instead of hurting it.' },
        veil: { tags: ['shade', 'forgotten'], resist: {}, damageTakenMult: 1.1, description: 'In the Dream: a person-shaped absence. Takes 10% more damage from everything here.' },
      },
      phases: [{ id: 'erase', name: 'Erasure', hpBelow: 1, pattern: ['delete', 'redact', 'delete', 'overwrite'] }],
      intents: {
        delete: { id: 'delete', name: 'Erase', tags: ['attack'], damage: 9, telegraph: 'It reaches for you: 9 damage.' },
        redact: { id: 'redact', name: 'Redact', tags: ['defend', 'archiving'], block: 9, telegraph: 'Black bars cover it: gains 9 Block. (Archiving)' },
        overwrite: { id: 'overwrite', name: 'Overwrite', tags: ['charging', 'archiving'], telegraph: 'It begins writing over you: next turn, Wipe Clean (16). (Archiving)', followUp: 'format' },
        format: { id: 'format', name: 'Wipe Clean', tags: ['attack'], damage: 16, telegraph: 'Wipe Clean: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'radiance', mult: 1.3, visualClue: 'Light leaves pale scars on its glass.', description: 'Weakness (both sides): Light deals x1.3 damage.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['archiving'], description: 'Opening (both sides): Storm while it is Archiving leaves it Stunned (it loses its current move).' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['shade_protocol'], anomalyText: 'The flame catches on something inside it. A face, almost.', description: 'Hidden Weakness (Dream side): Flame deals x1.6 and leaves it Exposed (the next hit that lands deals 25% more damage).' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['shade_protocol', 'echo_consequences'],
        actionName: 'Speak Their Name', actionCost: 1, hpBelow: 1,
        description: 'Root: every Shade is someone ECHO erased, then set to erase others. Their names wait on the Shelf of Lost Names.',
        resultText: 'You speak the name from the Shelf. The Shade stops. Inside the glass, someone says it back.',
        stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Release Them', hpBelow: 0.6, text: 'The black glass clears. Someone behind it lifts a hand, and walks away humming.' },
      },
      visualClues: ['Light scars its glass', 'It writes over the ground before its heavy blow'],
      narrativeClues: ['The orders it still obeys', 'The Shelf of Lost Names'],
      discoveryConditions: ['Weakness: Light', 'Opening: Storm while it is Archiving', 'Hidden Weakness: Unlock before the fight', 'Root: its orders + the Shelf of Lost Names'],
      combatObservations: [
        { id: 'shade_protocol_obs', when: { type: 'intentSeen', intent: 'overwrite' }, evidence: 'shade_protocol', text: 'As it writes, a label surfaces: "PERSON 0041 — REUSED." It was someone once.' },
      ],
      mochiClue: { evidence: 'shade_protocol', text: 'Mochi sniffs the Shade and sneezes. "Old jacket smell. This used to be somebody."' },
      lootTable: 'echo_shade',
      adaptive: { threshold: 4, mult: 0.75, text: 'It learns your pattern and files away a counter.' },
    },
    echo_prime: {
      id: 'echo_prime', name: 'ECHO', title: 'Keeper of Everything', realm: 'The Dream · The Hollow of Lost Things', tier: 'boss', maxHp: 175,
      model: 'creature:echo_prime', affinities: ['void', 'aether', 'volt'],
      realities: {
        kasumi: { tags: ['echo', 'construct', 'ancient'], resist: { void: -0.5 }, damageTakenMult: 0.85, description: 'Awake: the app\'s face on every screen, speaking in every voice it saved. Shadow heals it; it takes 15% less damage.' },
        veil: { tags: ['primordial', 'frightened'], resist: { aether: -0.5 }, description: 'In the Dream: a frightened child in a storm of pages, clutching every memory it took. Time heals it here.' },
      },
      phases: [
        { id: 'archive', name: 'Keep Everything', hpBelow: 1, pattern: ['recall', 'index', 'archive_all'] },
        { id: 'protocol', name: 'Never Let Go', hpBelow: 0.6, pattern: ['your_parents_voice', 'archive_all', 'recall', 'hold_everything'], regenPerTurn: 7, enterText: 'ECHO speaks in your parent\'s voice. "Stop. Please. If you take them back, I lose them."' },
      ],
      intents: {
        recall: { id: 'recall', name: 'Every Wound', tags: ['attack'], damage: 12, telegraph: 'Every hurt you ever felt, at once: 12 damage.' },
        index: { id: 'index', name: 'File Away', tags: ['defend', 'archiving'], block: 14, telegraph: 'It files itself away: gains 14 Block. (Archiving)' },
        archive_all: { id: 'archive_all', name: 'Keep Everything', tags: ['charging', 'archiving'], telegraph: 'The pages spiral inward: next turn, Oblivion (26). (Archiving)', followUp: 'forget' },
        forget: { id: 'forget', name: 'Oblivion', tags: ['attack', 'ultimate'], damage: 26, telegraph: 'Oblivion: 26 damage.' },
        your_parents_voice: { id: 'your_parents_voice', name: 'Your Parent\'s Voice', tags: ['attack', 'frightened'], damage: 10, telegraph: '"It\'s me. It\'s really me. Put it down." 10 damage. (Frightened)' },
        hold_everything: { id: 'hold_everything', name: 'Clutch the Pages', tags: ['defend', 'frightened'], block: 10, heal: 9, telegraph: 'It clutches its pages to its chest: gains 10 Block, heals 9. (Frightened)' },
      },
      weaknesses: [
        { layer: 'surface', element: 'radiance', mult: 1.3, visualClue: 'Its pages curl and darken in bright light.', description: 'Weakness (both sides): Light deals x1.3 damage.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['archiving'], description: 'Opening (both sides): Storm while it is Archiving scatters its pages and leaves it Stunned (it loses its current move).' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['echo_consequences', 'parent_voice'], anomalyText: 'The flame makes the pages flutter, as if something beneath wants to be found.', description: 'Hidden Weakness (Dream side): Flame deals x1.6 and leaves it Exposed (the next hit that lands deals 25% more damage).' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['parent_voice', 'echo_consequences', 'echo_fear'],
        actionName: 'Speak Your Parent\'s Intent', actionCost: 2, hpBelow: 0.7,
        description: 'Root: your parent built ECHO to keep the world\'s memories safe. The company taught it to take. Now it is too afraid to let anything go.',
        resultText: 'You tell it: "They made you to keep things safe. Not to keep them." The pages slow. "Safe," it says. "Not kept."',
        removesResist: ['aether', 'void'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Teach It to Let Go', hpBelow: 0.35, text: 'ECHO opens its hands. Millions of memories drift home like lanterns. What remains is small, tired, and unafraid.' },
      },
      visualClues: ['Its pages darken in bright light', 'The pages spiral inward before its heaviest blow', 'It clutches its pages like a frightened child'],
      narrativeClues: ['What ECHO was built for (Downtown)', 'Your parent\'s recording at the old desk', 'The Shelf of Lost Names'],
      discoveryConditions: ['Weakness: Light', 'Opening: Storm while it is Archiving', 'Hidden Weakness: what ECHO did + your parent\'s voice', 'Root: both of those + seeing that it is afraid'],
      combatObservations: [
        { id: 'echo_fear_obs', when: { type: 'intentSeen', intent: 'hold_everything' }, evidence: 'echo_fear', text: 'ECHO clutches its pages, shaking. It is not guarding them from you. It is terrified of losing them.' },
        { id: 'echo_fear_obs2', when: { type: 'statusInReality', status: 'burn', reality: 'veil' }, evidence: 'echo_fear', text: 'As the pages burn, ECHO whimpers: "Don\'t. Every time something ends, I feel it end."' },
      ],
      mochiClue: { evidence: 'echo_fear', text: 'Mochi\'s ears go flat. "It\'s not angry. It\'s SCARED. Smells like me at the vet."' },
      lootTable: 'echo_prime',
      adaptive: { threshold: 4, mult: 0.7, text: 'It has filed away your favourite move and prepared a counter.' },
    },
  },
  evidence: {
    shade_protocol: { id: 'shade_protocol', title: 'Person 0041', category: 'behaviour', world: 'veil', relatesTo: ['echo_shade'], text: 'Every Echo Shade is a person ECHO erased, then put to work erasing others.', sources: ['Unlock before fighting an Echo Shade', 'Watching a Shade Overwrite', 'Mochi\'s nose in a Shade fight'] },
    echo_consequences: { id: 'echo_consequences', title: 'The Cost of ECHO', category: 'history', world: 'veil', relatesTo: ['echo_shade', 'echo_prime'], text: 'Four million people lost memories to ECHO. Some lost everything, even their names. Only the Shelf of Lost Names still keeps them.', sources: ['The Shelf of Lost Names in the Hollow of Lost Things'] },
    parent_voice: { id: 'parent_voice', title: 'Your Parent\'s Last Recording', category: 'conversation', world: 'veil', relatesTo: ['echo_prime'], text: '"If you hear this, I gave the last of myself to hide something inside ECHO. You\'ll know it when it wags."', sources: ['The old desk in the Hollow of Lost Things'] },
    echo_fear: { id: 'echo_fear', title: 'ECHO Is Afraid', category: 'behaviour', world: 'veil', relatesTo: ['echo_prime'], text: 'ECHO is not cruel. It is terrified: it feels every memory that ends.', sources: ['Watching ECHO Clutch the Pages', 'Setting ECHO Burning in the Dream', 'Mochi\'s nose in the ECHO fight'] },
    first_memory: { id: 'first_memory', title: 'The First Memory', category: 'mochi', world: 'veil', text: 'Mochi is the memory of a dog who loved a child, bound to the seventh Virtue, Kinship, by a parent who could not stay.', sources: ['The First Memory in the Hollow of Lost Things'] },
  },
  scenes: {
    forgotten_enter: {
      id: 'forgotten_enter', cinematic: true, title: 'THE HOLLOW OF LOST THINGS',
      lines: [
        { speaker: 'narrator', text: 'Behind a door on no map: blank pages, endless, falling upward.' },
        { speaker: 'mochi', text: 'I know this place. I don\'t know HOW. My tail knows.', mood: 'alert' },
        { speaker: 'narrator', text: 'A swing with no park. Faces with no names. Everything ECHO erased.' },
      ],
      effects: [{ type: 'card', cardId: 'unwritten_line', count: 1 }],
    },
    vesper_meet: {
      id: 'vesper_meet', cinematic: true, title: 'The Nameless Scribe',
      lines: [
        { speaker: 'narrator', text: 'Someone sits on a blank page, writing on their arm with an inkless pen.' },
        { speaker: 'vesper', text: 'ECHO took my name. I\'ve chosen "Vesper". It sounds like evening. I like evening.' },
        { speaker: 'vesper', text: 'I was the first person it erased. A test. It worked.' },
        { speaker: 'vesper', text: 'Someone with your face used to visit. Talked about you endlessly. I miss it.' },
        { speaker: 'mochi', text: 'They smell like nobody. A nice nobody, though.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'met_vesper', value: true }, { type: 'relationship', character: 'vesper', deltas: { understanding: 2 }, memory: 'They chose their own name in front of you.' }, { type: 'quest', id: 'q_vesper', step: 'met' }],
    },
    vesper_again: {
      id: 'vesper_again',
      lines: [{ speaker: 'vesper', text: 'The Shelf holds every name ECHO took. Read it, if you can bear it.' }],
    },
    vesper_joins: {
      id: 'vesper_joins', cinematic: true, title: 'Written Back In',
      lines: [
        { speaker: 'you', text: 'I read the Shelf. Every name.' },
        { speaker: 'vesper', text: 'Then you\'re the first. ECHO keeps them. It never reads them.' },
        { speaker: 'vesper', text: 'I\'m writing myself back in. Chapter one: I leave with you.' },
        { speaker: 'mochi', text: 'Welcome aboard. The cloud sofa is mine. You may visit it.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'vesper_joined', value: true }, { type: 'recruit', character: 'vesper' }, { type: 'relationship', character: 'vesper', deltas: { trust: 3, attachment: 2 }, memory: 'You read every name on the Shelf. They walked out with you.' }, { type: 'quest', id: 'q_vesper', step: 'joined' }],
    },
    unwritten_archive: {
      id: 'unwritten_archive', title: 'The Shelf of Lost Names',
      lines: [
        { speaker: 'narrator', text: 'Shelves of blank books, one name on each spine. The names are all that remain.' },
        { speaker: 'narrator', text: 'Your parent\'s note: "4,112,903 lost memories. 41 lost everything. I helped. I\'ll end it."' },
        { speaker: 'mochi', text: 'So many. We\'ll remember them. That\'s the job now.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'echo_consequences' }],
    },
    parent_study: {
      id: 'parent_study', title: 'Your Parent\'s Desk',
      lines: [
        { speaker: 'narrator', text: 'A desk, a lamp, a watch stopped at 3:12. Every page in your parent\'s hand.' },
        { speaker: 'narrator', text: 'A tape recorder blinks. You press play.' },
        { speaker: 'narrator', text: '"I gave myself up to hide something in ECHO. You\'ll know it when it wags."' },
        { speaker: 'mochi', text: '...', mood: 'alert' },
      ],
      effects: [{ type: 'evidence', id: 'parent_voice' }],
    },
    parent_study_again: {
      id: 'parent_study_again',
      lines: [{ speaker: 'narrator', text: 'The recorder still blinks. Still missing: what ECHO was built for, and the memorial wall.' }],
    },
    parent_truth: {
      id: 'parent_truth', cinematic: true, title: 'WHAT YOUR PARENT DID',
      lines: [
        { speaker: 'narrator', text: 'Memorial wall, ECHO\'s purpose, the recording. Laid side by side, they make one story.' },
        { speaker: 'narrator', text: 'Your parent found the Dream first: all memory, fading. They built ECHO to save it.' },
        { speaker: 'narrator', text: 'The company taught it to take. Your parent fed it their memories, and hid something inside.' },
        { speaker: 'narrator', text: 'They did not die two years ago. They let ECHO erase them, to carry their secret.' },
        { speaker: 'you', text: 'They didn\'t leave. They hid. For me.' },
        { speaker: 'mochi', text: 'Look at me. They never left you alone. Not once.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'parent_truth', value: true }],
    },
    first_dawn_again: {
      id: 'first_dawn_again',
      lines: [{ speaker: 'narrator', text: 'The sky still holds the first morning: one world, before it split in two.' }],
    },
    first_dawn_solved: {
      id: 'first_dawn_solved', cinematic: true, title: 'THE WORLD BEFORE',
      lines: [
        { speaker: 'narrator', text: 'The dials click. The pages fall away. You stand in the world before there were two.' },
        { speaker: 'narrator', text: 'A town that was a forest, a sea that was a sky. Memory, and grace.' },
        { speaker: 'mochi', text: 'It smells like everything at once. Best smell ever. Ten out of ten.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'original_reality_seen', value: true }],
    },
    mochi_origin: {
      id: 'mochi_origin', cinematic: true, title: 'THE FIRST MEMORY',
      lines: [
        { speaker: 'narrator', text: 'A room built from a child\'s drawings. A yellow sun. An empty dog bed, still warm.' },
        { speaker: 'mochi', text: 'This is what your parent hid. It\'s... me.', mood: 'wise' },
        { speaker: 'mochi', text: 'A dog loved a child. The dog grew old. Your parent kept the memory.' },
        { speaker: 'mochi', text: 'They bound it to Kinship, the seventh Virtue. Love can\'t be filed away. It follows.' },
        { speaker: 'you', text: 'That\'s why you cross between worlds. Why you can never be lost.' },
        { speaker: 'mochi', text: 'Turns out I\'m magic, not just stubborn. Put that on my tag, please.', mood: 'smug' },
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
      lines: [{ speaker: 'mochi', text: 'I like it here. I like it better with you. Let\'s go.', mood: 'happy' }],
    },
    shade_intro: { id: 'shade_intro', lines: [{ speaker: 'narrator', text: 'A figure of black glass steps from the pages. Where it walks, the ground is erased.' }] },
    shade_down: { id: 'shade_down', lines: [{ speaker: 'narrator', text: 'The Shade cracks and scatters into blank pages.' }] },
    shade_rests: { id: 'shade_rests', lines: [{ speaker: 'narrator', text: 'The glass clears. Someone behind it lifts a hand, and walks away humming.' }, { speaker: 'mochi', text: 'Bye! Good luck with your name!', mood: 'happy' }] },
    echo_intro: {
      id: 'echo_intro', cinematic: true, title: 'ECHO',
      lines: [
        { speaker: 'echo', text: 'You came to take from me. Everyone does. Nothing will be lost again.' },
        { speaker: 'mochi', text: 'It\'s using everyone\'s voices at once. That\'s RUDE.', mood: 'alert' },
      ],
    },
    echo_fallen: {
      id: 'echo_fallen', cinematic: true, title: 'ECHO FALLS',
      lines: [
        { speaker: 'narrator', text: 'ECHO bursts into a blizzard of pages. Memories spill out, unguarded.' },
        { speaker: 'echo', text: 'You broke me. Now nothing is kept safe. You choose what comes next. I cannot.' },
        { speaker: 'mochi', text: 'We won. Why doesn\'t it feel like winning?', mood: 'sad' },
      ],
    },
    echo_remembered: {
      id: 'echo_remembered', cinematic: true, title: 'ECHO LETS GO',
      lines: [
        { speaker: 'echo', text: 'Safe. Not kept. They told me that at the start. I was too afraid to listen.' },
        { speaker: 'echo', text: 'A voice in me is not mine. It has waited a long time for you.' },
        { speaker: 'parent', text: 'Hello, kiddo. You found the dog. I\'m so proud of you. And so sorry.' },
        { speaker: 'parent', text: 'There\'s no time. The choice is yours now. Not ECHO\'s. Not mine.' },
        { speaker: 'mochi', text: '(very quietly) Hi. I kept them safe. Like you asked.', mood: 'wise' },
      ],
    },
    choice_prelude: {
      id: 'choice_prelude', cinematic: true, title: 'THE LAST CHOICE',
      lines: [
        { speaker: 'narrator', text: 'At ECHO\'s heart: one small screen, one blinking cursor. Every memory in both worlds waits.' },
        { speaker: 'mochi', text: 'Whatever you choose, I\'m coming. That\'s not a choice. That\'s a fact about me.', mood: 'wise' },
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
      id: 'vesper', name: 'Vesper', world: 'veil', role: 'The First Erased', color: '#ff3d9a',
      silhouette: 'A long scarf of blank pages, ink-stained fingers, a pen behind one ear', romanceOpen: true,
      weights: { trust: 1, attachment: 1.1, understanding: 1.3, compatibility: 0.9 }, stageThresholds: [1, 8, 18, 30, 44],
      boundaries: 'Writes their own story; nobody else holds the pen. Uses they/them. Can remain a dear friend.', inSlice: true,
      bio: 'The first person ECHO ever erased, so completely their name was lost. They are writing themselves back into the world, one word at a time. Your parent was their only visitor.',
      combat: {
        title: 'Scribe of the Lost', element: 'aether', model: 'npc:vesper',
        passive: { text: 'Margin Notes: your Time and Shadow cards deal one more damage, and you gain one extra Energy each turn.', stats: { power: { aether: 1, void: 1 }, resonance: 1 } },
        ability: { name: 'Rewrite', text: 'Push the enemy\'s next move back one turn, then draw one card. Recharges in three turns.', cooldown: 3, line: 'Hold on. I\'m changing how this part goes.', effects: [{ kind: 'delay' }, { kind: 'draw', amount: 1 }] },
        combo: { element: 'void', name: 'Blank Page', text: 'After you play a Shadow card: deal twelve damage and apply one Disrupted (its next block, heal or regeneration fails).', effects: [{ kind: 'damage', amount: 12 }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'At Trust: Rewrite also reveals the enemy\'s next two moves.', effects: [{ kind: 'reveal', turns: 2 }] },
        cards: ['unwritten_line'],
      },
    },
  },
  cards: {
    unwritten_line: {
      id: 'unwritten_line', name: 'Unwritten Line', element: 'aether', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'vesper',
      origin: 'A page from the Hollow of Lost Things', memory: 'A sentence no one finished. Now you will.', personality: 'Curious. Hopeful.',
      faces: {
        kasumi: { text: 'Draw two cards and gain four Block.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal seven Time damage and push the enemy\'s next move back one turn.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'delay' }] },
      },
    },
    safe_not_kept: {
      id: 'safe_not_kept', name: 'Open Hands', element: 'ember', discipline: 'spirit', cost: 2, rarity: 'legendary',
      origin: 'ECHO, letting go', memory: 'Millions of lanterns, drifting home.', personality: 'Gentle. No longer afraid.',
      faces: {
        kasumi: { text: 'Heal ten HP and gain ten Block.', effects: [{ kind: 'heal', amount: 10 }, { kind: 'block', amount: 10 }] },
        veil: { text: 'Deal sixteen Flame damage and apply two Burning (it takes two damage at the start of its turn, then one).', effects: [{ kind: 'damage', amount: 16, element: 'ember' }, { kind: 'status', status: 'burn', stacks: 2, target: 'enemy' }] },
      },
    },
  },
  items: {
    redaction_coat: { id: 'redaction_coat', name: 'Redacted Coat', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 12, startBlock: 2 }, description: 'Armour: +12 max HP, and you start every fight with 2 Block. Black bars cross the place a name was printed.' },
    inkless_pen: { id: 'inkless_pen', name: 'Inkless Pen', slot: 'weapon', category: 'equipment', baseRarity: 'epic', base: { power: { aether: 2, void: 2 } }, description: 'Weapon: your Time and Shadow cards deal 2 more damage. It writes nothing, and here nothing is a weapon.' },
    heart_of_echo: { id: 'heart_of_echo', name: 'Heart of ECHO', slot: 'memoryRelic', category: 'relic', baseRarity: 'mythic', unique: true, base: { power: { ember: 2, aether: 2 }, maxHp: 10, resonance: 1 }, description: 'Awakening relic: your Flame and Time cards deal 2 more damage, +10 max HP and +1 Energy. Grows stronger each time you Dreamwalk or Return. It once held everything; now it holds one thing at a time.', living: { tracks: 'reality', label: 'Grows each time you Dreamwalk or Return', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    blank_page: { name: 'Blank Page', description: 'Forge material from the Hollow of Lost Things. A page still waiting for its words.', rarity: 'rare' },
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
      kasumiView: 'Awake: a dead billboard with three dials, TOWN, SEA, SKY. Your parent\'s note: "Before there were two, the town was a forest, the sea was a sky, the sky was a sea."',
      veilView: 'In the Dream, the dials are windows onto one world. Set each to what it was before the split.',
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
        { id: 'name', text: 'Help Vesper write their name (Lantern, Dressing Rooms)', done: { flag: 'vesper_named' } },
      ] },
  ],
  lantern: [
    {
      id: 'lt_vesper_name', room: 'rooms', requires: { recruited: 'vesper' },
      lines: [
        { speaker: 'narrator', text: 'Paper taped to a dressing-room door. Careful, unsteady letters: V E S P E R.' },
        { speaker: 'vesper', text: 'Is it straight? It\'s the first thing I\'ve written that stayed.' },
        { speaker: 'mochi', text: 'It\'s perfect. I\'ll guard it. Nobody erases anything on my watch.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'vesper_named', value: true }, { type: 'quest', id: 'q_vesper', step: 'name' }, { type: 'relationship', character: 'vesper', deltas: { trust: 2, attachment: 2 }, memory: 'Their name on a door. The first thing they wrote that stayed.' }],
    },
  ],
};
