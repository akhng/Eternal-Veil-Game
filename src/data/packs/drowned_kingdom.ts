import type { ContentPack } from './types';

// =====================================================================================
// THE DROWNED PALACE — fourth realm of the Dream. Grief kept underwater: a sunken palace
// where every tear became the sea. Element awakened: Blood.
// Unique boss: the Drowned Empress → wakes up as Mirei Tsukishiro.
// Dream friend: Nerissa, the tide oracle.
// =====================================================================================
export const DROWNED_KINGDOM: ContentPack = {
  id: 'drowned_kingdom',
  zones: {
    drowned_kingdom: {
      id: 'drowned_kingdom', world: 'veil', theme: 'drowned_kingdom', mirror: 'synapse_exchange',
      name: 'The Drowned Palace', subtitle: 'The Dream · A palace under a sea of tears',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'drowned_return', label: 'Return', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'nerissa', label: 'Nerissa', kind: 'npc', pos: [-6, 3], npc: 'npc:nerissa', scene: 'nerissa_meet', sceneAfter: [
          { when: { flag: 'met_nerissa' }, scene: 'nerissa_again' },
          { when: { all: [{ any: [{ flag: 'drowned_empress_defeated' }, { flag: 'drowned_empress_remembered' }] }, { notFlag: 'nerissa_joined' }] }, scene: 'nerissa_joins' },
        ], repeatable: true },
        { id: 'tide_bells', label: 'The Tide Bells', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'tide_bells', scene: 'tide_bells_again', repeatable: true },
        { id: 'drowned_mosaic', label: 'The Pearl Mosaic', kind: 'evidence', pos: [2.5, 3.2], scene: 'drowned_mosaic', repeatable: true },
        { id: 'tide_wraith', label: 'The Weeping Tide', kind: 'encounter', pos: [5, -0.5], encounter: 'tide_wraith_shoal', repeatable: true },
        { id: 'sunken_throne', label: 'The Sunken Throne', kind: 'boss', pos: [9.5, 0], encounter: 'drowned_empress', hiddenWhen: { flag: 'drowned_empress_remembered' } },
        { id: 'low_tide', label: 'Low Tide', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'drowned_empress_remembered' }, scene: 'low_tide', repeatable: true },
      ],
    },
  },
  poiAdds: {
    synapse_exchange: [
      { id: 'salt_tear', label: 'A Pool of Salt Water', kind: 'portal', pos: [11.5, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'drowned_enter', travel: { world: 'veil', zone: 'drowned_kingdom' }, repeatable: true },
      { id: 'unclaimed_policy', label: 'An Old Notice', kind: 'evidence', pos: [-6, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'unclaimed_policy', repeatable: true },
      { id: 'private_booth', label: 'A Curtained Stall', kind: 'npc', pos: [6.5, 3.2], npc: 'npc:heiress', requires: { flag: 'drowned_empress_remembered' }, scene: 'heiress_meeting', sceneAfter: [
        { when: { flag: 'met_heiress' }, scene: 'heiress_again' },
        { when: { all: [{ flag: 'met_heiress' }, { evidence: 'bells_rung_backwards' }, { notFlag: 'heiress_joined' }] }, scene: 'heiress_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    tide_wraith_shoal: {
      id: 'tide_wraith_shoal', enemy: 'tide_wraith', tier: 'standard', startReality: 'veil',
      minigame: { type: 'socialGambit', reward: { evidence: 'tear_tithe', combatBuff: 'wraith_heard' }, pitch: 'Persuade: it weeps rather than hunts. Speak to it first? (~20 s, optional)' },
      introScene: 'wraith_intro', victoryScene: 'wraith_down', resolvedScene: 'wraith_rests', victoryFlags: ['tide_wraith_defeated'], resolvedFlags: ['tide_wraith_defeated', 'tide_wraith_rested'], repeatable: true,
    },
    drowned_empress: {
      id: 'drowned_empress', enemy: 'drowned_empress', tier: 'boss', startReality: 'veil',
      introScene: 'empress_intro', victoryScene: 'empress_fallen', resolvedScene: 'empress_remembered',
      victoryFlags: ['drowned_empress_defeated'], resolvedFlags: ['drowned_empress_defeated', 'drowned_empress_remembered', 'reawakening_heiress'],
      flagBuffs: [{ flag: 'puzzle_tide_bells', buff: 'bells_in_order' }], repeatable: true,
    },
  },
  buffs: {
    wraith_heard: { name: 'Heard', text: 'It named whose tears it holds. It starts with 2 Exposed (the next 2 hits that land deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
    bells_in_order: { name: 'Bells in Order', text: 'You rang her grief in its true order. She starts with 2 Exposed (the next 2 hits that land deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
  },
  enemies: {
    tide_wraith: {
      id: 'tide_wraith', name: 'The Weeping Tide', title: 'A Grief No One Was Allowed', realm: 'The Dream: The Drowned Palace', tier: 'standard', maxHp: 60,
      model: 'creature:tide_wraith', affinities: ['frost', 'blood'],
      realities: {
        veil: { tags: ['spirit', 'drowned'], resist: { frost: -0.5 }, description: 'A drowned wraith of water, still bowing to its queen. Cold is its home: Frost heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, it is water in Market Square that never drains: harder to hurt (x0.8), weaker hits (x0.8).' },
      },
      phases: [{ id: 'undertow', name: 'Undertow', hpBelow: 1, pattern: ['undertow_grasp', 'brine_shell', 'undertow_grasp', 'keening'] }],
      intents: {
        undertow_grasp: { id: 'undertow_grasp', name: 'Undertow', tags: ['attack'], damage: 8, telegraph: 'Cold hands drag at your ankles: 8 damage.' },
        brine_shell: { id: 'brine_shell', name: 'Brine Shell', tags: ['defend', 'mourning'], block: 8, heal: 5, telegraph: 'It curls into salt water: 8 Block, heals 5.' },
        keening: { id: 'keening', name: 'Keening', tags: ['charging', 'keening'], telegraph: 'It begins to keen; next turn, Breaking Wave for 16.', followUp: 'wailing_crash' },
        wailing_crash: { id: 'wailing_crash', name: 'Breaking Wave', tags: ['attack'], damage: 16, telegraph: 'Breaking Wave: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'It hisses into steam whenever it drifts near the old fire bowls.', description: 'Weakness: Flame on either side, x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['keening'], description: 'Opening: Storm on either side while it keens (x1) cancels Breaking Wave and leaves it Stunned.' },
        { layer: 'primary', element: 'blood', reality: 'veil', mult: 1.6, requiresEvidence: ['tear_tithe'], anomalyText: 'Something warm makes it shudder, as if it remembers a heartbeat.', description: 'Hidden Weakness: Blood in the Dream, x1.6, and it becomes Exposed. A tear with no body, given a pulse.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['tear_tithe', 'mourning_decree'],
        actionName: 'Let It Weep', actionCost: 1, hpBelow: 1,
        description: 'Root: Flame in the Dream. Each wraith is a tear someone in the palace was forbidden to shed.',
        resultText: 'The heat reaches it. Its shoulders shake, and at last it weeps aloud, like a person.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Fall', hpBelow: 1, text: 'It becomes a single tear and drops into the sea. The water falls by a hair.' },
      },
      visualClues: ['It steams near the fire bowls', 'It keens before its heaviest blow'],
      narrativeClues: ['Every wraith wears palace livery', 'The pearl mosaic forbids weeping'],
      discoveryConditions: ['Weakness: Flame', 'Opening: Storm while it keens', 'Hidden Weakness: learn whose tears they are (Persuade, Nerissa, or Mochi\'s Hunt)', 'Root: whose tears + the mosaic\'s decree'],
      combatObservations: [],
      mochiClue: { evidence: 'tear_tithe', text: 'Mochi licks the water and grimaces. "Salty. Not sea salty. CRYING salty. It\'s one giant tear."' },
      lootTable: 'tide_wraith',
      adaptive: { threshold: 4, mult: 0.75, text: 'It hardens wherever you keep striking.' },
    },
    drowned_empress: {
      id: 'drowned_empress', name: 'The Drowned Empress', title: 'Sovereign of the Sunken Court', realm: 'The Dream: The Drowned Palace', tier: 'boss', maxHp: 148,
      model: 'creature:drowned_empress', affinities: ['frost', 'blood'],
      realities: {
        veil: { tags: ['arcane', 'drowned', 'royal'], resist: { frost: -0.5 }, description: 'A queen in robes that drift like ink, crowned with frozen tears. The sea is hers: Frost heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, a faint young woman holding an umbrella indoors: harder to hurt (x0.7), weaker hits (x0.7).' },
      },
      phases: [
        { id: 'court', name: 'The Mourning Court', hpBelow: 1, pattern: ['riptide', 'coral_veil', 'rising_tide'] },
        { id: 'drowning', name: 'The Deluge', hpBelow: 0.55, pattern: ['grief_surge', 'rising_tide', 'riptide', 'hidden_face'], regenPerTurn: 6, enterText: 'She draws the sea over her head. "No one will see. No one will ever see."' },
      ],
      intents: {
        riptide: { id: 'riptide', name: 'Riptide', tags: ['attack'], damage: 12, telegraph: 'The current drags you toward the throne: 12 damage.' },
        coral_veil: { id: 'coral_veil', name: 'Coral Mask', tags: ['defend', 'arcane'], block: 14, telegraph: 'Coral grows across her face: 14 Block (magic).' },
        rising_tide: { id: 'rising_tide', name: 'Rising Tide', tags: ['charging', 'flood'], telegraph: 'The water climbs the walls; next turn, Deluge for 24.', followUp: 'deluge' },
        deluge: { id: 'deluge', name: 'Deluge', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Deluge: 24 damage.' },
        grief_surge: { id: 'grief_surge', name: 'Grief Surge', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A wave of borrowed grief: 10 damage (magic).' },
        hidden_face: { id: 'hidden_face', name: 'Hidden Face', tags: ['defend', 'mourning'], block: 10, heal: 8, telegraph: 'She hides her face in her sleeve: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Her sodden robes crackle whenever the sunken lanterns flicker.', description: 'Weakness: Storm on either side, x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['flood'], description: 'Opening: Flame on either side while the tide rises (x1) cancels Deluge and leaves her Stunned.' },
        { layer: 'primary', element: 'radiance', reality: 'veil', mult: 1.6, requiresEvidence: ['bells_rung_backwards', 'nerissa_verse'], anomalyText: 'The light makes her flinch and cover her face.', description: 'Hidden Weakness: Light in the Dream, x1.6, and she becomes Exposed. She drowned a palace to hide one face.' },
      ],
      origin: {
        element: 'blood', reality: 'veil', requiresEvidence: ['tsukishiro_claim', 'bells_rung_backwards', 'empress_hides_face'],
        actionName: 'Share Her Grief', actionCost: 2, hpBelow: 0.7,
        description: 'Root: Blood in the Dream. She is Mirei Tsukishiro, who came seeking her mother\'s last afternoon and buried her tears under a sea.',
        resultText: 'You offer no pity, only a grief of your own. "...You don\'t look at me as if I\'m broken." The water stops rising.',
        removesResist: ['frost'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Tide Go Out', hpBelow: 0.35, text: 'She lowers her sleeve and weeps, openly, once. The sea drains with a long sigh, leaving a young woman on wet sand.' },
      },
      visualClues: ['Her robes crackle when the lanterns flicker', 'The water climbs before her heaviest blow', 'She never lets you see her face'],
      narrativeClues: ['An old notice in Market Square', 'The Tide Bells ring grief backwards', 'Nerissa\'s verse of the hidden face'],
      discoveryConditions: ['Weakness: Storm', 'Opening: Flame while the tide rises', 'Hidden Weakness: the Tide Bells and Nerissa\'s verse', 'Root: the old notice + the bells + what she hides'],
      combatObservations: [
        { id: 'empress_hides_face_obs', when: { type: 'intentSeen', intent: 'coral_veil' }, evidence: 'empress_hides_face', text: 'Behind the coral she lifts a sleeve to her eyes. Not to strike. To hide.' },
        { id: 'empress_hides_face_obs2', when: { type: 'intentSeen', intent: 'hidden_face' }, evidence: 'empress_hides_face', text: 'She turns from the fight to hide her face. A queen wouldn\'t. A grieving daughter would.' },
      ],
      mochiClue: { evidence: 'empress_hides_face', text: 'Mochi whispers: "She keeps hiding her face. I do that when I\'m sad. Under the sofa."' },
      lootTable: 'drowned_empress',
      reawakening: { characterId: 'heiress', humanIdentity: 'Mirei Tsukishiro' },
      adaptive: { threshold: 5, mult: 0.75, text: 'Coral thickens wherever you keep striking.' },
      aspect: 'aspect_sorrow',
    },
  },
  evidence: {
    tear_tithe: {
      id: 'tear_tithe', title: 'Whose Tears', category: 'conversation', world: 'veil', relatesTo: ['tide_wraith', 'drowned_empress'],
      text: 'The wraiths are tears the court was forbidden to shed. Blood in the Dream reminds them of a heartbeat.',
      sources: ['Persuade a Weeping Tide before the fight', 'Ask Nerissa again', 'Mochi\'s Hunt during a Weeping Tide fight'],
    },
    mourning_decree: {
      id: 'mourning_decree', title: 'The Mourning Decree', category: 'environment', world: 'veil', relatesTo: ['tide_wraith', 'drowned_empress'],
      text: 'Set in pearls on the palace floor: "By order of the Empress, no one may be seen to weep." Every figure in it weeps anyway.',
      sources: ['The Pearl Mosaic in the Drowned Palace'],
    },
    bells_rung_backwards: {
      id: 'bells_rung_backwards', title: 'The Bells Rung Backwards', category: 'history', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'The bells ring her grief backwards (funeral, promise, loss) so the funeral never ends. The fourth bell, LET GO, has never rung.',
      sources: ['Solve the Tide Bells in the Drowned Palace'],
    },
    nerissa_verse: {
      id: 'nerissa_verse', title: 'The Verse of the Hidden Face', category: 'conversation', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'Nerissa\'s verse: "The sea is one face, turned away. Light it, and the tide remembers it was only weeping." Light reveals her.',
      sources: ['Speak with Nerissa in the Drowned Palace'],
    },
    tsukishiro_claim: {
      id: 'tsukishiro_claim', title: 'Memory Locker #0001', category: 'history', world: 'kasumi', relatesTo: ['drowned_empress'],
      text: 'ECHO Memory Locker #0001. Owner: Mirei Tsukishiro. Saved: "Mother\'s last afternoon by the sea." Owner missing. Never opened.',
      sources: ['An old notice in Market Square'],
    },
    empress_hides_face: {
      id: 'empress_hides_face', title: 'What the Empress Hides', category: 'behaviour', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'Each time she defends, she hides her face. She fears not the sea, but being seen to weep, and pitied.',
      sources: ['Watch her raise the Coral Mask or hide her face', 'Mochi\'s Hunt during her fight'],
    },
  },
  scenes: {
    drowned_enter: {
      id: 'drowned_enter', cinematic: true, title: 'The Drowned Palace',
      lines: [
        { speaker: 'narrator', text: 'Behind the pawnshop, salt water spreads. Beyond it, a palace, perfectly kept, perfectly drowned.' },
        { speaker: 'mochi', text: 'I can swim. I just think it\'s beneath me. Is it going to be beneath me?', mood: 'alert' },
        { speaker: 'narrator', text: 'You remember nearly selling your parent\'s voice. The memory hardens into a card: 🩸 BLOOD.' },
      ],
      effects: [{ type: 'card', cardId: 'heartprice', count: 2 }, { type: 'flag', key: 'awakened_blood', value: true }],
    },
    unclaimed_policy: {
      id: 'unclaimed_policy', title: 'An Old Notice',
      lines: [
        { speaker: 'narrator', text: 'ECHO MEMORY LOCKER #0001. MIREI TSUKISHIRO. "MOTHER\'S LAST AFTERNOON BY THE SEA." OWNER MISSING.' },
        { speaker: 'narrator', text: 'Scrawled beneath: "Richest girl in town. Skipped her own mother\'s funeral."' },
        { speaker: 'mochi', text: 'She could keep anything. She kept one afternoon.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'tsukishiro_claim' }],
    },
    nerissa_meet: {
      id: 'nerissa_meet', title: 'Nerissa, Tide Oracle',
      lines: [
        { speaker: 'nerissa', text: 'The tide foretold a stranger with a loud heart and a small, judgemental dog.' },
        { speaker: 'mochi', text: 'Judgemental? I am DISCERNING. The difference is snacks.', mood: 'smug' },
        { speaker: 'nerissa', text: 'I am chained to these tides. The Empress has hidden her face a hundred years.' },
        { speaker: 'nerissa', text: '"The sea is one face, turned away. Light it, and it remembers weeping."' },
      ],
      effects: [{ type: 'flag', key: 'met_nerissa', value: true }, { type: 'evidence', id: 'nerissa_verse' }, { type: 'relationship', character: 'nerissa', deltas: { trust: 1, understanding: 1 }, memory: 'She insulted your dog before giving her name. Mochi has not forgiven her.' }],
    },
    nerissa_again: {
      id: 'nerissa_again',
      lines: [
        { speaker: 'nerissa', text: 'The wraiths are tears no one was allowed to shed. Give them a heartbeat.' },
        { speaker: 'nerissa', text: 'And the Empress? Light, not anger. She hides her face.' },
      ],
      effects: [{ type: 'evidence', id: 'tear_tithe' }, { type: 'evidence', id: 'nerissa_verse' }],
    },
    nerissa_joins: {
      id: 'nerissa_joins', cinematic: true, title: 'The Tide Goes Out',
      lines: [
        { speaker: 'nerissa', text: 'The tide is out, and my chains with it. Dry stone is rude. It just sits.' },
        { speaker: 'nerissa', text: 'A hundred years seeing everything, going nowhere. I\'d try the opposite. With you.' },
        { speaker: 'mochi', text: 'She can come. She smells like the beach. I love the beach.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'nerissa_joined', value: true }, { type: 'recruit', character: 'nerissa' }, { type: 'relationship', character: 'nerissa', deltas: { trust: 3, attachment: 2 }, memory: 'She took her first step on dry stone beside you.' }, { type: 'quest', id: 'q_nerissa', step: 'joined' }],
    },
    tide_bells_again: {
      id: 'tide_bells_again',
      lines: [{ speaker: 'narrator', text: 'Three bells hang silent in green water. Above them, LET GO waits, unrung.' }],
    },
    tide_bells_solved: {
      id: 'tide_bells_solved', title: 'The Tide Bells',
      lines: [
        { speaker: 'narrator', text: 'Funeral, then promise, then loss. Her grief rung backwards, so the funeral never ends.' },
        { speaker: 'narrator', text: 'A fourth bell, LET GO, is bound shut with black ribbon. It has never rung.' },
        { speaker: 'mochi', text: 'I once hid my bowl so dinner couldn\'t end. Didn\'t work either.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'bells_rung_backwards' }],
    },
    drowned_mosaic: {
      id: 'drowned_mosaic', title: 'The Pearl Mosaic',
      lines: [
        { speaker: 'narrator', text: 'Pearls across the floor: "BY ORDER OF THE EMPRESS, NO ONE MAY BE SEEN TO WEEP."' },
        { speaker: 'narrator', text: 'Every figure in it weeps anyway, behind fans, sleeves and hands.' },
        { speaker: 'mochi', text: 'You can\'t ban crying. It\'s like banning dropped food. Ideally near me.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'mourning_decree' }],
    },
    wraith_intro: {
      id: 'wraith_intro',
      lines: [
        { speaker: 'tide_wraith', text: '...We do not weep. We do not weep. We do not weep...' },
        { speaker: 'mochi', text: 'It\'s literally made of tears. Somebody give it a tissue.', mood: 'alert' },
      ],
    },
    wraith_down: {
      id: 'wraith_down',
      lines: [{ speaker: 'narrator', text: 'The wraith drains back toward the throne. More will rise.' }],
    },
    wraith_rests: {
      id: 'wraith_rests',
      lines: [
        { speaker: 'tide_wraith', text: 'Better. So much better. My brother died, and I was not allowed—' },
        { speaker: 'mochi', text: 'Allowed now. I\'ll sit on your foot. That\'s what I do for crying people.', mood: 'wise' },
      ],
    },
    empress_intro: {
      id: 'empress_intro', cinematic: true, title: 'THE DROWNED EMPRESS',
      lines: [
        { speaker: 'empress', text: 'Do not look at me. That is the first law of this palace.' },
        { speaker: 'empress', text: 'You came to pity me. They all do. I will drown you first.' },
        { speaker: 'mochi', text: 'No pity here. I\'m mostly worried about wet ears.', mood: 'alert' },
      ],
    },
    empress_fallen: {
      id: 'empress_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Empress sinks onto her throne, sleeve still raised. The water does not fall.' },
        { speaker: 'mochi', text: 'We won, and she\'s still hiding. That doesn\'t count. Not for her.', mood: 'sad' },
      ],
    },
    empress_remembered: {
      id: 'empress_remembered', cinematic: true, title: 'WAKING',
      lines: [
        { speaker: 'empress', text: 'Mirei Tsukishiro. My mother died on an ordinary Tuesday. I was at work.' },
        { speaker: 'empress', text: 'I saved her last afternoon by the sea. I came to find it, and wept.' },
        { speaker: 'empress', text: 'So no one would see, I drowned a palace to keep one face dry.' },
        { speaker: 'narrator', text: 'LET GO rings. In Market Square, a young woman wakes, face wet, and lets it be.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_sorrow' }],
    },
    low_tide: {
      id: 'low_tide',
      lines: [
        { speaker: 'narrator', text: 'Where the throne stood: wet sand, shells, a fallen bell. The sea keeps its distance.' },
        { speaker: 'mochi', text: 'Shells. I will sniff every single one. This is my reward. Don\'t rush me.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'drowned_low_tide_seen', value: true }],
    },
    heiress_meeting: {
      id: 'heiress_meeting', cinematic: true, title: 'A Curtained Stall',
      lines: [
        { speaker: 'narrator', text: 'Behind a new curtain, a young woman in a tailored coat dries her eyes, irritated.' },
        { speaker: 'heiress', text: 'Say "you poor thing" and my driver takes you home. I own the car.' },
        { speaker: 'heiress', text: 'Mirei Tsukishiro. I keep hearing three bells, in the wrong order. Know anything about bells?' },
        { speaker: 'mochi', text: 'She smells like the beach AND money. I\'m not pitying her. I\'m admiring her.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_heiress', value: true }, { type: 'relationship', character: 'heiress', deltas: { understanding: 2, trust: 1 }, memory: 'She threatened to have you driven home, then asked about bells.' }, { type: 'quest', id: 'q_heiress', step: 'met' }],
    },
    heiress_again: {
      id: 'heiress_again',
      lines: [{ speaker: 'heiress', text: 'Still the bells. If you learn the order, tell me. No sympathy. Just the order.' }],
    },
    heiress_joins: {
      id: 'heiress_joins', cinematic: true, title: 'Let Go',
      lines: [
        { speaker: 'you', text: 'Funeral, promise, loss. You rang it backwards. The fourth bell is LET GO.' },
        { speaker: 'heiress', text: '...Let go. Yes. I remember the sea going out.' },
        { speaker: 'heiress', text: 'ECHO promised my family nothing would be lost. My money will stop them. Don\'t thank me.' },
        { speaker: 'mochi', text: 'She\'s coming! And she\'s RICH! Does she buy dumplings in bulk?', mood: 'hungry' },
      ],
      effects: [{ type: 'flag', key: 'heiress_joined', value: true }, { type: 'recruit', character: 'heiress' }, { type: 'relationship', character: 'heiress', deltas: { trust: 3, understanding: 3 }, memory: 'You gave her the order of the bells, and no pity.' }, { type: 'quest', id: 'q_heiress', step: 'joined' }],
    },
  },
  speakers: {
    nerissa: { name: 'Nerissa', color: '#4fc3d9', portrait: '🐚' },
    empress: { name: 'The Drowned Empress', color: '#6b8cff', portrait: '🌊' },
    heiress: { name: 'Mirei Tsukishiro', color: '#d9a0b8', portrait: '💎' },
    tide_wraith: { name: 'The Weeping Tide', color: '#7fb8d6', portrait: '💧' },
  },
  characters: {
    heiress: {
      id: 'heiress', name: 'Mirei Tsukishiro', world: 'kasumi', role: 'Heiress of the house on the hill. Once the Drowned Empress.', color: '#d9a0b8',
      silhouette: 'Long grey coat, pearl earrings, an umbrella she carries even indoors', romanceOpen: true,
      weights: { trust: 1.3, attachment: 0.8, understanding: 1.2, compatibility: 0.9 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Hates pity and being treated as fragile. Helps quietly; hates being thanked. Can stay a close friend.', inSlice: true,
      bio: 'Heiress to the house on the hill. Her mother died while she was at work, and she hid her grief so well she became the Drowned Empress. Now she quietly funds the fight against ECHO, and lets herself weep.',
      combat: {
        title: 'Silent Patron', element: 'blood', model: 'npc:heiress',
        passive: { text: 'Old Money: your Blood cards deal 2 more damage.', stats: { power: { blood: 2 } } },
        ability: { name: 'Patronage', text: 'Gain 12 Block and heal 4 HP.', cooldown: 3, line: 'It isn\'t charity. It\'s an investment. Don\'t make it strange.', effects: [{ kind: 'block', amount: 12 }, { kind: 'heal', amount: 4 }] },
        combo: { element: 'blood', name: 'Dividend', text: 'After you play a Blood card: deal 10 Blood damage and heal for half the damage dealt.', effects: [{ kind: 'damage', amount: 10, element: 'blood', drain: 0.5 }] },
        bond: { stage: 'trust', text: 'At Trust: Patronage also gives you 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['quiet_endowment'],
      },
    },
    nerissa: {
      id: 'nerissa', name: 'Nerissa', world: 'veil', role: 'Tide Oracle', color: '#4fc3d9',
      silhouette: 'Sea-glass eyes, hair drifting as if underwater, broken chains around her ankles', romanceOpen: true,
      weights: { trust: 1, attachment: 1.1, understanding: 1.3, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Dry and blunt. Resents prophecy on demand. Needs room to be surprised.', inSlice: true,
      bio: 'An oracle chained to the palace tides for a hundred years, seeing everything and going nowhere. Now the tide is out, and she is learning, with deep suspicion, how dry ground works.',
      combat: {
        title: 'Tide Oracle', element: 'void', model: 'npc:nerissa',
        passive: { text: 'The Deep Sees: your Shadow cards deal 2 more damage.', stats: { power: { void: 2 } } },
        ability: { name: 'Deep Sight', text: 'Deal 6 Shadow damage, apply 1 Exposed (the next hit that lands deals 25% more damage) and see its next 2 moves.', cooldown: 2, line: 'I\'ve seen how this ends. You strike there.', effects: [{ kind: 'damage', amount: 6, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }, { kind: 'reveal', turns: 2 }] },
        combo: { element: 'frost', name: 'Black Ice', text: 'After you play a Frost card: deal 10 damage and apply 1 Chilled (its next attack deals 25% less damage).', effects: [{ kind: 'damage', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'At Trust: Deep Sight also draws 1 card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['tideglass_omen'],
      },
    },
  },
  cards: {
    quiet_endowment: {
      id: 'quiet_endowment', name: 'Quiet Endowment', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'rare', companion: 'heiress',
      origin: 'A hospital wing, endowed in secret, signed only with a pearl.', memory: 'Giving without being seen.', personality: 'Proud. Generous. Allergic to thanks.',
      faces: {
        kasumi: { text: 'Lose 2 HP, gain 10 Block and draw 1 card.', effects: [{ kind: 'selfDamage', amount: 2 }, { kind: 'block', amount: 10 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 8 Blood damage and heal for half the damage dealt.', effects: [{ kind: 'damage', amount: 8, element: 'blood', drain: 0.5 }] },
      },
    },
    tideglass_omen: {
      id: 'tideglass_omen', name: 'Tideglass Omen', element: 'void', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'nerissa',
      origin: 'Nerissa\'s sea-glass, worn smooth by a century of tides.', memory: 'Seeing everything; going nowhere.', personality: 'Dry. Patient. Quietly amused.',
      faces: {
        kasumi: { text: 'See its next 2 moves and draw 1 card.', effects: [{ kind: 'reveal', turns: 2 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 8 Shadow damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    every_tear_the_sea: {
      id: 'every_tear_the_sea', name: 'Every Tear', element: 'frost', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'heiress',
      origin: 'The Empress\'s last tear, shed in front of someone.', memory: 'An afternoon by the sea, found at last.', personality: 'Vast. Sorrowful. At peace.',
      faces: {
        kasumi: { text: 'Gain 12 Block, apply 2 Chilled (its next 2 attacks deal 25% less damage) and heal 4 HP.', effects: [{ kind: 'block', amount: 12 }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }, { kind: 'heal', amount: 4 }] },
        veil: { text: 'Deal 12 Frost damage, apply 2 Chilled (its next 2 attacks deal 25% less damage) and apply Sealed (it cannot regenerate).', effects: [{ kind: 'damage', amount: 12, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }, { kind: 'preserve' }] },
      },
    },
  },
  items: {
    brine_cuirass: { id: 'brine_cuirass', name: 'Brine Cuirass', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 1 }, description: '+9 max HP. Start each battle with 1 Block. Crusted with salt; it never quite dries.' },
    coral_trident: { id: 'coral_trident', name: 'Coral Trident', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { blood: 2, frost: 1 } }, description: 'Your Blood cards deal 2 more damage and Frost cards 1 more. Its coral still grows toward the light.' },
    mourning_veil: { id: 'mourning_veil', name: 'Mourning Silk', slot: 'neuralCore', category: 'equipment', baseRarity: 'epic', base: { power: { frost: 2, blood: 1 }, mochiGauge: 1 }, description: 'Your Frost cards deal 2 more damage and Blood cards 1 more. Mochi starts battles with +1 gauge. Worn to grieve, not to hide.' },
    tearpearl_diadem: { id: 'tearpearl_diadem', name: 'Diadem of Tears', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { blood: 3 }, maxHp: 10 }, description: 'Your Blood cards deal 3 more damage. +10 max HP. Awakening relic: grows stronger as you play Blood cards. Its frozen tears thaw a little with each act of courage.', living: { tracks: 'element', element: 'blood', label: 'Grows each time you play a Blood card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    salt_pearl: { name: 'Salt Pearl', description: 'Forge material. A tear the sea kept and polished.', rarity: 'uncommon' },
  },
  lootTables: {
    tide_wraith: {
      id: 'tide_wraith', tier: 'standard', rolls: 2, rollChance: 0.6, guaranteedMeaningful: false,
      materials: [{ material: 'salt_pearl', min: 1, max: 3 }, { material: 'neon_scrap', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'brine_cuirass', weight: 3 }, { kind: 'item', id: 'coral_trident', weight: 2 }, { kind: 'item', id: 'mourning_veil', weight: 1 }, { kind: 'card', id: 'heartprice', weight: 2 }],
      rarityWeights: [['common', 35], ['uncommon', 35], ['rare', 22], ['epic', 7], ['legendary', 1]],
    },
    drowned_empress: {
      id: 'drowned_empress', tier: 'boss', rolls: 2, rollChance: 0.85, guaranteedMeaningful: true,
      materials: [{ material: 'salt_pearl', min: 3, max: 5 }, { material: 'memory_dust', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'coral_trident', weight: 3 }, { kind: 'item', id: 'mourning_veil', weight: 2 }, { kind: 'item', id: 'brine_cuirass', weight: 2 }],
      signature: [{ kind: 'item', id: 'tearpearl_diadem' }, { kind: 'card', id: 'every_tear_the_sea' }],
      memory: 'bells_rung_backwards',
      rarityWeights: [['rare', 50], ['epic', 35], ['legendary', 15]],
      resolution: { materials: [{ material: 'memory_dust', amount: 2 }] },
    },
  },
  recipes: [
    { id: 'r_mourning_veil', result: 'mourning_veil', cost: { salt_pearl: 6, memory_dust: 2, ash_silk: 3 }, requiresFlag: 'drowned_empress_remembered', description: 'Silk from the citadel, pearls from the palace, and a grief released gently.' },
  ],
  puzzles: {
    tide_bells: {
      id: 'tide_bells', title: 'The Tide Bells',
      kasumiView: 'Awake: an old ECHO kiosk with three brass dials. 🐚 Promise · 🌙 Loss · 🔔 Funeral · 🌊 Let Go. No order given.',
      veilView: 'The Dream: three bells, from the throne outward, carved FUNERAL, PROMISE, LOSS. A fourth above is bound shut.',
      dials: [['🐚', '🌙', '🔔', '🌊'], ['🐚', '🌙', '🔔', '🌊'], ['🐚', '🌙', '🔔', '🌊']],
      solution: [2, 0, 1],
      solvedScene: 'tide_bells_solved',
    },
  },
  gambits: {
    tide_wraith_shoal: {
      npc: 'tide_wraith', goal: 'Make the wraith tell you whose tears it is made of.', patience: 1,
      success: 'It lowers its hands. "Mine. She said we mustn\'t, so I poured them into the sea."', failure: 'It shrieks; the water churns. "We do NOT weep."',
      rounds: [
        { line: '"...We do not weep. We do not weep..."', tell: 'Its hands never leave its face, as if holding something in.', options: [
          { text: '"Who forbade it?"', approach: 'empathy', good: true },
          { text: '"Stop chanting and move."', approach: 'pressure', good: false },
          { text: '"You\'re dripping on my boots."', approach: 'wit', good: false } ] },
        { line: '"The Empress. It is the law. No one may be SEEN."', tell: 'It flinches at "seen" and glances at the throne.', options: [
          { text: '"I\'m not looking. Mochi is. Mochi looks at everything."', approach: 'wit', good: true },
          { text: '"Laws can be broken."', approach: 'pressure', good: false },
          { text: '"That must be so hard."', approach: 'empathy', good: false } ] },
        { line: '"...The dog is looking. The dog does not seem to mind."', tell: 'It lowers one hand. Beneath, its face is only water.', options: [
          { text: '"What did you weep for, before you were a tear?"', approach: 'empathy', good: true },
          { text: '"Then show me your face."', approach: 'pressure', good: false } ] },
      ],
    },
  },
  quests: [
    { id: 'q_nerissa', title: 'The Tide Oracle', kind: 'personal', character: 'nerissa', available: { flag: 'met_nerissa' },
      steps: [
        { id: 'free', text: 'Free the Drowned Palace: defeat or Release the Empress', done: { any: [{ flag: 'drowned_empress_defeated' }, { flag: 'drowned_empress_remembered' }] } },
        { id: 'joined', text: 'Speak with Nerissa in the palace', done: { flag: 'nerissa_joined' } },
        { id: 'low_tide', text: 'Walk with Nerissa where the throne stood', done: { flag: 'drowned_low_tide_seen' } },
      ] },
    { id: 'q_heiress', title: 'The Fourth Bell', kind: 'personal', character: 'heiress', available: { flag: 'met_heiress' },
      steps: [
        { id: 'bells', text: 'Learn the order of the bells (the Tide Bells, Drowned Palace)', done: { evidence: 'bells_rung_backwards' } },
        { id: 'joined', text: 'Tell Mirei the order of the bells, plainly', done: { flag: 'heiress_joined' } },
      ] },
  ],
};
