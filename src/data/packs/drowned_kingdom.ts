import type { ContentPack } from './types';

// =====================================================================================
// THE DROWNED PALACE — fourth realm of the Dream. Grief kept underwater: a sunken palace
// where every tear became the sea. Element awakened: Kindness (blood).
// Unique boss: the Drowned Empress → wakes up as Mirei Tsukishiro.
// Dream friend: Nerissa, the tide fortune-teller.
// =====================================================================================
export const DROWNED_KINGDOM: ContentPack = {
  id: 'drowned_kingdom',
  zones: {
    drowned_kingdom: {
      id: 'drowned_kingdom', world: 'veil', theme: 'drowned_kingdom', mirror: 'synapse_exchange',
      name: 'The Drowned Palace', subtitle: 'The Dream · A palace under a sea of tears',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'drowned_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'nerissa', label: 'Nerissa', kind: 'npc', pos: [-6, 3], npc: 'npc:nerissa', scene: 'nerissa_meet', sceneAfter: [
          { when: { flag: 'met_nerissa' }, scene: 'nerissa_again' },
          { when: { all: [{ any: [{ flag: 'drowned_empress_defeated' }, { flag: 'drowned_empress_remembered' }] }, { notFlag: 'nerissa_joined' }] }, scene: 'nerissa_joins' },
        ], repeatable: true },
        { id: 'tide_bells', label: 'The Tide Bells', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'tide_bells', scene: 'tide_bells_again', repeatable: true },
        { id: 'drowned_mosaic', label: 'The Floor Picture', kind: 'evidence', pos: [2.5, 3.2], scene: 'drowned_mosaic', repeatable: true },
        { id: 'tide_wraith', label: 'Weeping Puddle', kind: 'encounter', pos: [5, -0.5], encounter: 'tide_wraith_shoal', repeatable: true },
        { id: 'sunken_throne', label: 'The Sunken Throne', kind: 'boss', pos: [9.5, 0], encounter: 'drowned_empress', hiddenWhen: { flag: 'drowned_empress_remembered' } },
        { id: 'low_tide', label: 'Low Tide', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'drowned_empress_remembered' }, scene: 'low_tide', repeatable: true },
      ],
    },
  },
  poiAdds: {
    synapse_exchange: [
      { id: 'salt_tear', label: 'A Salty Puddle', kind: 'portal', pos: [11.5, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'drowned_enter', travel: { world: 'veil', zone: 'drowned_kingdom' }, repeatable: true },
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
      minigame: { type: 'socialGambit', reward: { evidence: 'tear_tithe', combatBuff: 'wraith_heard' }, pitch: 'It\'s crying, not hunting. Talk to it first? (~20 seconds, optional)' },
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
    wraith_heard: { name: 'Listened To', text: 'It told you whose tears it is. It starts Off guard (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    bells_in_order: { name: 'Bells in Order', text: 'You rang her sadness the right way round. She starts Off guard (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
  },
  enemies: {
    tide_wraith: {
      id: 'tide_wraith', name: 'Weeping Puddle', title: 'A Tear Nobody Was Allowed to Cry', realm: 'The Dream: The Drowned Palace', tier: 'standard', maxHp: 60,
      model: 'creature:tide_wraith', affinities: ['frost', 'blood'],
      realities: {
        veil: { tags: ['spirit', 'drowned'], resist: { frost: -0.5 }, description: 'A crying ghost of water, still bowing. Cold is its home: 🧊 Calm heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, it\'s a puddle in Market Square that never dries, shaped a bit like a sad person.' },
      },
      phases: [{ id: 'undertow', name: 'The Pull', hpBelow: 1, pattern: ['undertow_grasp', 'brine_shell', 'undertow_grasp', 'keening'] }],
      intents: {
        undertow_grasp: { id: 'undertow_grasp', name: 'Cold Grab', tags: ['attack'], damage: 8, telegraph: 'Cold hands grab your ankles: 8 damage.' },
        brine_shell: { id: 'brine_shell', name: 'Salty Shell', tags: ['defend', 'mourning'], block: 8, heal: 5, telegraph: 'It curls into a shell of salt water: 8 Block, heals 5.' },
        keening: { id: 'keening', name: 'Wailing', tags: ['charging', 'keening'], telegraph: 'It starts to wail. Next turn: Big Splash (16). (Wailing)', followUp: 'wailing_crash' },
        wailing_crash: { id: 'wailing_crash', name: 'Big Splash', tags: ['attack'], damage: 16, telegraph: 'Big Splash: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'It steams and flinches whenever it drifts near the old fire bowls.', description: 'Made of water: ☕ Warmth boils it. x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['keening'], description: '⚡ Spark while it wails cuts the cry short: no Big Splash, and it gets Dizzy.' },
        { layer: 'primary', element: 'blood', reality: 'veil', mult: 1.6, requiresEvidence: ['tear_tithe'], anomalyText: 'Something warm makes it shiver, as if it remembers having a heartbeat...', description: 'It\'s a tear with no body. ❤️ Kindness in the Dream gives it a heartbeat: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['tear_tithe', 'mourning_decree'],
        actionName: 'Let It Cry', actionCost: 1, hpBelow: 1,
        description: 'Each puddle is a tear someone in the palace wasn\'t allowed to cry. Warmth lets it fall.',
        resultText: 'The warmth reaches it. Its shoulders shake, and at last it just cries, out loud, like a person.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Fall', hpBelow: 1, text: 'It becomes one tear and drops into the sea. The water falls by a hair.' },
      },
      visualClues: ['It steams near the fire bowls', 'It wails before its biggest hit'],
      narrativeClues: ['Every puddle wears palace clothes', 'The floor picture bans crying'],
      discoveryConditions: ['Obvious: hit it with ☕ Warmth', 'Timing: ⚡ Spark while it wails', 'Secret: find out whose tears they are (Talk It Out, Nerissa, or Mochi)', 'The Real Problem: whose tears + the floor picture\'s rule'],
      combatObservations: [],
      mochiClue: { evidence: 'tear_tithe', text: 'Mochi licks the puddle and pulls a face. "Salty. Not sea-salty. CRYING-salty. It\'s one big tear."' },
      lootTable: 'tide_wraith',
      adaptive: { threshold: 4, mult: 0.75, text: 'It hardens wherever you keep hitting.' },
    },
    drowned_empress: {
      id: 'drowned_empress', name: 'The Drowned Empress', title: 'Queen of the Sunken Palace', realm: 'The Dream: The Drowned Palace', tier: 'boss', maxHp: 148,
      model: 'creature:drowned_empress', affinities: ['frost', 'blood'],
      realities: {
        veil: { tags: ['arcane', 'drowned', 'royal'], resist: { frost: -0.5 }, description: 'A queen in a black robe that drifts like ink, with a crown of frozen tears. The sea is hers: 🧊 Calm heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, she\'s a faint young woman holding an umbrella indoors: harder to hurt (x0.7), weaker hits (x0.7).' },
      },
      phases: [
        { id: 'court', name: 'The Sad Palace', hpBelow: 1, pattern: ['riptide', 'coral_veil', 'rising_tide'] },
        { id: 'drowning', name: 'The Flood', hpBelow: 0.55, pattern: ['grief_surge', 'rising_tide', 'riptide', 'hidden_face'], regenPerTurn: 6, enterText: 'She pulls the sea over her head. "No one will see. No one will EVER see."' },
      ],
      intents: {
        riptide: { id: 'riptide', name: 'Riptide', tags: ['attack'], damage: 12, telegraph: 'The water drags you toward the throne: 12 damage.' },
        coral_veil: { id: 'coral_veil', name: 'Coral Mask', tags: ['defend', 'arcane'], block: 14, telegraph: 'Coral grows over her face: 14 Block. (Magic)' },
        rising_tide: { id: 'rising_tide', name: 'Rising Water', tags: ['charging', 'flood'], telegraph: 'The water climbs the walls. Next turn: Flood (24). (Flood)', followUp: 'deluge' },
        deluge: { id: 'deluge', name: 'Flood', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Flood: 24 damage.' },
        grief_surge: { id: 'grief_surge', name: 'Wave of Sadness', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A wave of someone else\'s sadness: 10 damage. (Magic)' },
        hidden_face: { id: 'hidden_face', name: 'Hidden Face', tags: ['defend', 'mourning'], block: 10, heal: 8, telegraph: 'She hides her face in her sleeve: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Her wet robes crackle whenever the sunken lanterns flicker.', description: 'Soaked through: ⚡ Spark deals x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['flood'], description: '☕ Warmth while the water rises turns the wave to steam: no Flood, and she gets Dizzy.' },
        { layer: 'primary', element: 'radiance', reality: 'veil', mult: 1.6, requiresEvidence: ['bells_rung_backwards', 'nerissa_verse'], anomalyText: 'The light makes her flinch and cover her face...', description: 'She flooded the palace so no one would see her cry. ☀️ Joy in the Dream lights her face: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'blood', reality: 'veil', requiresEvidence: ['tsukishiro_claim', 'bells_rung_backwards', 'empress_hides_face'],
        actionName: 'Be Sad With Her', actionCost: 2, hpBelow: 0.7,
        description: 'The Empress is Mirei Tsukishiro from the big house on the hill. She came to find her mum\'s last afternoon by the sea, and hid her tears under a whole sea.',
        resultText: 'You don\'t pity her. You share a sadness of your own. "...You\'re not looking at me like I\'m broken." The water stops rising.',
        removesResist: ['frost'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Tide Go Out', hpBelow: 0.35, text: 'She lowers her sleeve and cries, openly, once. The sea drains away with a long sigh, leaving a young woman on wet sand.' },
      },
      visualClues: ['Her wet robes crackle when the lanterns flicker', 'The water climbs before her biggest hit', 'She never lets you see her face'],
      narrativeClues: ['An old notice in Market Square', 'The Tide Bells ring sadness backwards', 'Nerissa\'s rhyme about the hidden face'],
      discoveryConditions: ['Obvious: hit her with ⚡ Spark', 'Timing: ☕ Warmth while the water rises', 'Secret: the Tide Bells, or Nerissa\'s rhyme', 'The Real Problem: the old notice + the bells + what she hides'],
      combatObservations: [
        { id: 'empress_hides_face_obs', when: { type: 'intentSeen', intent: 'coral_veil' }, evidence: 'empress_hides_face', text: 'Behind the coral she lifts a sleeve to her eyes. Not to strike. To hide. She\'s crying.' },
        { id: 'empress_hides_face_obs2', when: { type: 'intentSeen', intent: 'hidden_face' }, evidence: 'empress_hides_face', text: 'She turns her back on the fight to hide her face. A queen wouldn\'t. A sad daughter would.' },
      ],
      mochiClue: { evidence: 'empress_hides_face', text: 'Mochi whispers: "She keeps hiding her face. I do that when I\'m sad. Under the sofa."' },
      lootTable: 'drowned_empress',
      reawakening: { characterId: 'heiress', humanIdentity: 'Mirei Tsukishiro' },
      adaptive: { threshold: 5, mult: 0.75, text: 'Coral grows thick wherever you keep hitting.' },
      aspect: 'aspect_sorrow',
    },
  },
  evidence: {
    tear_tithe: {
      id: 'tear_tithe', title: 'Whose Tears', category: 'conversation', world: 'veil', relatesTo: ['tide_wraith', 'drowned_empress'],
      text: 'The puddles are tears people in the palace weren\'t allowed to cry. ❤️ Kindness in the Dream reminds them of a heartbeat.',
      sources: ['Talk It Out before fighting a Weeping Puddle', 'Ask Nerissa again', 'Mochi\'s Sniff during a Weeping Puddle fight'],
    },
    mourning_decree: {
      id: 'mourning_decree', title: 'The No-Crying Rule', category: 'environment', world: 'veil', relatesTo: ['tide_wraith', 'drowned_empress'],
      text: 'Written in pearls on the palace floor: "By order of the Empress, no one may be seen to cry." Everyone in the picture is crying anyway.',
      sources: ['The Floor Picture in the Drowned Palace'],
    },
    bells_rung_backwards: {
      id: 'bells_rung_backwards', title: 'The Bells Rung Backwards', category: 'history', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'The bells ring her sadness backwards (funeral, promise, loss) so the funeral never ends. The fourth bell, "Let Go", has never rung.',
      sources: ['Solve the Tide Bells in the Drowned Palace'],
    },
    nerissa_verse: {
      id: 'nerissa_verse', title: 'The Rhyme of the Hidden Face', category: 'conversation', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'Nerissa\'s rhyme: "The sea is one face, turned away. Light it, and the tide remembers it was only crying." Light shows what she hides.',
      sources: ['Talk to Nerissa in the Drowned Palace'],
    },
    tsukishiro_claim: {
      id: 'tsukishiro_claim', title: 'Memory Locker #0001', category: 'history', world: 'kasumi', relatesTo: ['drowned_empress'],
      text: 'An ECHO notice: Memory Locker #0001. Owner: Mirei Tsukishiro. Saved: "Mum\'s last afternoon by the sea." Owner missing. Never opened.',
      sources: ['An old notice in Market Square'],
    },
    empress_hides_face: {
      id: 'empress_hides_face', title: 'What the Empress Hides', category: 'behaviour', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'Each time she defends, she hides her face. She isn\'t ashamed of the sea. She\'s afraid of being seen crying, and pitied.',
      sources: ['Watch her raise her coral mask or hide her face', 'Mochi\'s Sniff during her fight'],
    },
  },
  scenes: {
    drowned_enter: {
      id: 'drowned_enter', cinematic: true, title: 'The Drowned Palace',
      lines: [
        { speaker: 'narrator', text: 'Behind the pawnshop, a salty puddle won\'t stop spreading. Beyond it lies a palace, perfectly kept, perfectly underwater.' },
        { speaker: 'mochi', text: 'I can swim. I just think it\'s beneath me. ...Is it going to be beneath me? Literally?', mood: 'alert' },
        { speaker: 'narrator', text: 'You can still breathe. Your heart remembers the day you almost sold your parent\'s voice. It becomes a card: ❤️ KINDNESS.' },
      ],
      effects: [{ type: 'card', cardId: 'heartprice', count: 2 }, { type: 'flag', key: 'awakened_blood', value: true }],
    },
    unclaimed_policy: {
      id: 'unclaimed_policy', title: 'An Old Notice',
      lines: [
        { speaker: 'narrator', text: 'Taped by the pawnshop: ECHO MEMORY LOCKER #0001. OWNER: MIREI TSUKISHIRO. SAVED: "MUM\'S LAST AFTERNOON BY THE SEA." OWNER MISSING.' },
        { speaker: 'narrator', text: 'Someone wrote under it in marker: "Richest girl in town. Didn\'t even go to her mum\'s funeral."' },
        { speaker: 'mochi', text: 'She could have anything. And all she saved was... a nice afternoon.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'tsukishiro_claim' }],
    },
    nerissa_meet: {
      id: 'nerissa_meet', title: 'Nerissa, Tide Fortune-Teller',
      lines: [
        { speaker: 'nerissa', text: 'The tide said a stranger would come, with a loud heart and a small, judgy dog. Annoyingly right.' },
        { speaker: 'mochi', text: 'Judgy? I am PICKY. There\'s a difference, and it\'s snacks.', mood: 'smug' },
        { speaker: 'nerissa', text: 'I\'m chained to the tides here. The Empress hasn\'t shown her face in a hundred years.' },
        { speaker: 'nerissa', text: 'My rhyme: "The sea is one face, turned away. Light it, and the tide remembers it was only crying."' },
      ],
      effects: [{ type: 'flag', key: 'met_nerissa', value: true }, { type: 'evidence', id: 'nerissa_verse' }, { type: 'relationship', character: 'nerissa', deltas: { trust: 1, understanding: 1 }, memory: 'She insulted your dog before telling you her name. Mochi hasn\'t forgiven her.' }],
    },
    nerissa_again: {
      id: 'nerissa_again',
      lines: [
        { speaker: 'nerissa', text: 'The puddles? They\'re tears nobody was allowed to cry. Give them a heartbeat and they remember being people.' },
        { speaker: 'nerissa', text: 'And remember the rhyme. Light, not anger. She hides her face.' },
      ],
      effects: [{ type: 'evidence', id: 'tear_tithe' }, { type: 'evidence', id: 'nerissa_verse' }],
    },
    nerissa_joins: {
      id: 'nerissa_joins', cinematic: true, title: 'The Tide Goes Out',
      lines: [
        { speaker: 'nerissa', text: 'The tide has gone out, and my chains with it. Dry stone is... rude. It doesn\'t move.' },
        { speaker: 'nerissa', text: 'For a hundred years I saw everything and went nowhere. I\'d like to try the opposite. With you?' },
        { speaker: 'mochi', text: 'She can come. She smells like the beach. I love the beach.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'nerissa_joined', value: true }, { type: 'recruit', character: 'nerissa' }, { type: 'relationship', character: 'nerissa', deltas: { trust: 3, attachment: 2 }, memory: 'She took her first step on dry stone beside you.' }, { type: 'quest', id: 'q_nerissa', step: 'joined' }],
    },
    tide_bells_again: {
      id: 'tide_bells_again',
      lines: [{ speaker: 'narrator', text: 'Three bells hang silent in the green water. Above them, the fourth bell, LET GO, still hasn\'t rung.' }],
    },
    tide_bells_solved: {
      id: 'tide_bells_solved', title: 'The Tide Bells',
      lines: [
        { speaker: 'narrator', text: 'Three bells ring under the water: funeral, then promise, then loss. Her sadness, backwards, so the funeral never ends.' },
        { speaker: 'narrator', text: 'Above hangs a fourth bell, tied shut with a black ribbon. It says LET GO. It has never rung.' },
        { speaker: 'mochi', text: 'She tied it shut so it can\'t be over. I once hid my bowl so dinner couldn\'t end. Didn\'t work.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'bells_rung_backwards' }],
    },
    drowned_mosaic: {
      id: 'drowned_mosaic', title: 'The Floor Picture',
      lines: [
        { speaker: 'narrator', text: 'A picture in pearls covers the floor: "BY ORDER OF THE EMPRESS, NO ONE MAY BE SEEN TO CRY."' },
        { speaker: 'narrator', text: 'Everyone in it is crying anyway, behind fans, sleeves and hands.' },
        { speaker: 'mochi', text: 'You can\'t ban crying. It\'s like banning dropped food. It happens. Ideally near me.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'mourning_decree' }],
    },
    wraith_intro: {
      id: 'wraith_intro',
      lines: [
        { speaker: 'tide_wraith', text: '...We do not cry. We do not cry. We do not cry...' },
        { speaker: 'mochi', text: 'It\'s literally made of tears. Someone give this puddle a hug.', mood: 'alert' },
      ],
    },
    wraith_down: {
      id: 'wraith_down',
      lines: [{ speaker: 'narrator', text: 'The puddle drains back toward the throne. More will rise.' }],
    },
    wraith_rests: {
      id: 'wraith_rests',
      lines: [
        { speaker: 'tide_wraith', text: 'Oh, that\'s so much better. My brother died, and I wasn\'t allowed to—' },
        { speaker: 'mochi', text: 'Allowed now. Cry all you want. I\'ll sit on your foot. That\'s what I do for crying people.', mood: 'wise' },
      ],
    },
    empress_intro: {
      id: 'empress_intro', cinematic: true, title: 'THE DROWNED EMPRESS',
      lines: [
        { speaker: 'empress', text: 'Do not look at me. No one looks at me. That is the first rule of this palace.' },
        { speaker: 'empress', text: 'You came to pity me. Everyone does. I will drown you first.' },
        { speaker: 'mochi', text: 'I don\'t pity you. I\'m mostly worried about wet ears. It\'s a very me-focused day.', mood: 'alert' },
      ],
    },
    empress_fallen: {
      id: 'empress_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Empress sinks onto her throne, sleeve still over her face. The water doesn\'t go down.' },
        { speaker: 'mochi', text: 'We won, and she\'s still hiding. I don\'t think that counts. Not for her.', mood: 'sad' },
      ],
    },
    empress_remembered: {
      id: 'empress_remembered', cinematic: true, title: 'WAKING UP',
      lines: [
        { speaker: 'empress', text: 'Mirei. Mirei Tsukishiro. My mum died on an ordinary Tuesday, and I was at work.' },
        { speaker: 'empress', text: 'I saved her last afternoon by the sea. I came here to find it, and couldn\'t stop crying.' },
        { speaker: 'empress', text: 'So I made sure no one would see. I flooded a whole palace to keep one face dry.' },
        { speaker: 'narrator', text: 'The fourth bell rings: LET GO. In Market Square, a young woman wakes with a wet face, and lets it be.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_sorrow' }],
    },
    low_tide: {
      id: 'low_tide',
      lines: [
        { speaker: 'narrator', text: 'Where the throne stood: wet sand, shells, a bell on its side. The sea is far off, doing sea things.' },
        { speaker: 'mochi', text: 'Shells. I\'m going to sniff every single one. This is my reward. Don\'t rush me.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'drowned_low_tide_seen', value: true }],
    },
    heiress_meeting: {
      id: 'heiress_meeting', cinematic: true, title: 'A Curtained Stall',
      lines: [
        { speaker: 'narrator', text: 'A curtained stall that wasn\'t here yesterday. Inside, a young woman in a fancy coat dries her eyes, annoyed.' },
        { speaker: 'heiress', text: 'Don\'t. Say "you poor thing" and my driver takes you home. I own the car. And most of the town.' },
        { speaker: 'heiress', text: 'Mirei Tsukishiro. I keep hearing bells. Three of them, in the wrong order. Know anything about bells?' },
        { speaker: 'mochi', text: 'She smells like the beach AND money. I\'m not pitying her. I\'m admiring her.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_heiress', value: true }, { type: 'relationship', character: 'heiress', deltas: { understanding: 2, trust: 1 }, memory: 'She threatened to have you driven home, then asked about bells.' }, { type: 'quest', id: 'q_heiress', step: 'met' }],
    },
    heiress_again: {
      id: 'heiress_again',
      lines: [{ speaker: 'heiress', text: 'Still hearing the bells. If you learn the right order, just tell me. No sympathy. Just the order.' }],
    },
    heiress_joins: {
      id: 'heiress_joins', cinematic: true, title: 'Let Go',
      lines: [
        { speaker: 'you', text: 'Funeral, promise, loss. You rang it backwards so it would never end. There\'s a fourth bell: let go.' },
        { speaker: 'heiress', text: '...Let go. Yes. I remember the sea going out.' },
        { speaker: 'heiress', text: 'ECHO promised my family nothing would ever be lost. I\'ll spend my money stopping them. Don\'t thank me.' },
        { speaker: 'mochi', text: 'She\'s coming! And she\'s RICH! Do you think she buys dumplings in bulk?', mood: 'hungry' },
      ],
      effects: [{ type: 'flag', key: 'heiress_joined', value: true }, { type: 'recruit', character: 'heiress' }, { type: 'relationship', character: 'heiress', deltas: { trust: 3, understanding: 3 }, memory: 'You told her the order of the bells, and didn\'t pity her.' }, { type: 'quest', id: 'q_heiress', step: 'joined' }],
    },
  },
  speakers: {
    nerissa: { name: 'Nerissa', color: '#4fc3d9', portrait: '🐚' },
    empress: { name: 'The Drowned Empress', color: '#6b8cff', portrait: '🌊' },
    heiress: { name: 'Mirei Tsukishiro', color: '#d9a0b8', portrait: '💎' },
    tide_wraith: { name: 'Weeping Puddle', color: '#7fb8d6', portrait: '💧' },
  },
  characters: {
    heiress: {
      id: 'heiress', name: 'Mirei Tsukishiro', world: 'kasumi', role: 'Lives in the big house on the hill. Was the Drowned Empress.', color: '#d9a0b8',
      silhouette: 'Long grey coat, pearl earrings, an umbrella she carries even indoors', romanceOpen: true,
      weights: { trust: 1.3, attachment: 0.8, understanding: 1.2, compatibility: 0.9 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Hates being pitied or treated as fragile. Helps quietly and hates being thanked. Can stay a close friend.', inSlice: true,
      bio: 'Mirei grew up rich in the big house on the hill. Her mum died while she was at work, and she hid her tears so well she became the Drowned Empress. Now she secretly pays to fight ECHO, and lets herself cry.',
      combat: {
        title: 'Secret Helper', element: 'blood', model: 'npc:heiress',
        passive: { text: 'Old money: +2 ❤️ power.', stats: { power: { blood: 2 } } },
        ability: { name: 'Pick Up the Bill', text: 'Gain 12 Block. Heal 4.', cooldown: 3, line: 'It isn\'t charity. It\'s a good investment. Don\'t make it weird.', effects: [{ kind: 'block', amount: 12 }, { kind: 'heal', amount: 4 }] },
        combo: { element: 'blood', name: 'Big Payout', text: 'After a ❤️ card: deal 10 ❤️, heal half.', effects: [{ kind: 'damage', amount: 10, element: 'blood', drain: 0.5 }] },
        bond: { stage: 'trust', text: 'Trust: Pick Up the Bill also gives 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['quiet_endowment'],
      },
    },
    nerissa: {
      id: 'nerissa', name: 'Nerissa', world: 'veil', role: 'Tide Fortune-Teller', color: '#4fc3d9',
      silhouette: 'Sea-glass eyes, hair drifting as if underwater, broken chains around her ankles', romanceOpen: true,
      weights: { trust: 1, attachment: 1.1, understanding: 1.3, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Dry and blunt. Dislikes being asked to tell the future on demand. Needs room to be surprised.', inSlice: true,
      bio: 'A fortune-teller chained to the palace tides for a hundred years, seeing everything and going nowhere. Now the tide is out, and she is learning, very suspiciously, how dry ground works.',
      combat: {
        title: 'Tide Fortune-Teller', element: 'void', model: 'npc:nerissa',
        passive: { text: 'The deep sees all: +2 🌙 power.', stats: { power: { void: 2 } } },
        ability: { name: 'Deep Sight', text: 'Deal 6 🌙. Off guard 1. See 2 moves ahead.', cooldown: 2, line: 'I\'ve seen how this ends. You hit it there.', effects: [{ kind: 'damage', amount: 6, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }, { kind: 'reveal', turns: 2 }] },
        combo: { element: 'frost', name: 'Black Ice', text: 'After a 🧊 card: deal 10. Chilly 1.', effects: [{ kind: 'damage', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'Trust: Deep Sight also draws a card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['tideglass_omen'],
      },
    },
  },
  cards: {
    quiet_endowment: {
      id: 'quiet_endowment', name: 'Secret Gift', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'rare', companion: 'heiress',
      origin: 'A gift to a children\'s hospital, signed only with a pearl.', memory: 'Giving without being seen.', personality: 'Proud. Generous. Allergic to thank-yous.',
      faces: {
        kasumi: { text: 'Lose 2 HP. Gain 10 Block. Draw 1.', effects: [{ kind: 'selfDamage', amount: 2 }, { kind: 'block', amount: 10 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 8 ❤️. Heal half of it.', effects: [{ kind: 'damage', amount: 8, element: 'blood', drain: 0.5 }] },
      },
    },
    tideglass_omen: {
      id: 'tideglass_omen', name: 'Sea-Glass Peek', element: 'void', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'nerissa',
      origin: 'Nerissa\'s sea-glass, worn smooth by a hundred years of tides.', memory: 'Seeing everything; going nowhere.', personality: 'Dry. Patient. Quietly amused.',
      faces: {
        kasumi: { text: 'See 2 moves ahead. Draw 1.', effects: [{ kind: 'reveal', turns: 2 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 8 🌙. Off guard 1.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    every_tear_the_sea: {
      id: 'every_tear_the_sea', name: 'A Good Cry', element: 'frost', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'heiress',
      origin: 'The Empress\'s last tear, cried in front of someone.', memory: 'An afternoon by the sea, found at last.', personality: 'Huge. Sad. At peace.',
      faces: {
        kasumi: { text: 'Gain 12 Block. Chilly 2. Heal 4.', effects: [{ kind: 'block', amount: 12 }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }, { kind: 'heal', amount: 4 }] },
        veil: { text: 'Deal 12 🧊. Chilly 2. Pause.', effects: [{ kind: 'damage', amount: 12, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }, { kind: 'preserve' }] },
      },
    },
  },
  items: {
    brine_cuirass: { id: 'brine_cuirass', name: 'Salty Raincoat', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 1 }, description: 'Crusted with salt. It never quite dries.' },
    coral_trident: { id: 'coral_trident', name: 'Coral Umbrella', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { blood: 2, frost: 1 } }, description: 'A palace guard\'s umbrella. The coral keeps slowly growing toward the light.' },
    mourning_veil: { id: 'mourning_veil', name: 'Black Silk Scarf', slot: 'neuralCore', category: 'equipment', baseRarity: 'epic', base: { power: { frost: 2, blood: 1 }, mochiGauge: 1 }, description: 'Black silk with tiny pearls. Worn to be sad, not to hide.' },
    tearpearl_diadem: { id: 'tearpearl_diadem', name: 'Crown of Tears', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { blood: 3 }, maxHp: 10 }, description: 'The Empress\'s crown of frozen tears. They melt a little each time you\'re brave.', living: { tracks: 'element', element: 'blood', label: 'Grows each time you play a ❤️ card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    salt_pearl: { name: 'Salt Pearl', description: 'A tear the sea kept and polished.', rarity: 'uncommon' },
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
    { id: 'r_mourning_veil', result: 'mourning_veil', cost: { salt_pearl: 6, memory_dust: 2, ash_silk: 3 }, requiresFlag: 'drowned_empress_remembered', description: 'Silk from the castle, pearls from the palace, and a little sadness let go gently.' },
  ],
  puzzles: {
    tide_bells: {
      id: 'tide_bells', title: 'The Tide Bells',
      kasumiView: 'Awake, it\'s an old ECHO kiosk with three brass dials. A sticker reads: 🐚 Promise · 🌙 Loss · 🔔 Funeral · 🌊 Let Go. No order given.',
      veilView: 'In the Dream, three bells hang in a row from the throne outward. Words are carved on them: FUNERAL, then PROMISE, then LOSS. A fourth bell above is tied shut.',
      dials: [['🐚', '🌙', '🔔', '🌊'], ['🐚', '🌙', '🔔', '🌊'], ['🐚', '🌙', '🔔', '🌊']],
      solution: [2, 0, 1],
      solvedScene: 'tide_bells_solved',
    },
  },
  gambits: {
    tide_wraith_shoal: {
      npc: 'tide_wraith', goal: 'Get the puddle to tell you whose tears it\'s made of.', patience: 1,
      success: 'It lowers its hands. "Mine. They were mine. She said we mustn\'t, so I poured them into the sea."', failure: 'It shrieks and the water churns. "We do not CRY."',
      rounds: [
        { line: '"...We do not cry. We do not cry..."', tell: 'Its hands never leave its face, as if holding something in.', options: [
          { text: '"Who told you not to?"', approach: 'empathy', good: true },
          { text: '"Stop chanting and move."', approach: 'pressure', good: false },
          { text: '"You\'re dripping on my shoes."', approach: 'wit', good: false } ] },
        { line: '"The Empress. It\'s the rule. No one may be SEEN."', tell: 'It flinches at "seen" and glances at the throne.', options: [
          { text: '"I\'m not looking. Mochi is, though. Mochi looks at everything."', approach: 'wit', good: true },
          { text: '"Rules can be broken."', approach: 'pressure', good: false },
          { text: '"That must be so hard."', approach: 'empathy', good: false } ] },
        { line: '"...The dog is looking. The dog doesn\'t seem to mind."', tell: 'It lowers one hand. Underneath, its face is only water.', options: [
          { text: '"What were you crying about, before you were a tear?"', approach: 'empathy', good: true },
          { text: '"Then show me your face."', approach: 'pressure', good: false } ] },
      ],
    },
  },
  quests: [
    { id: 'q_nerissa', title: 'The Tide Fortune-Teller', kind: 'personal', character: 'nerissa', available: { flag: 'met_nerissa' },
      steps: [
        { id: 'free', text: 'Free the Drowned Palace from the Empress (beat her or make peace)', done: { any: [{ flag: 'drowned_empress_defeated' }, { flag: 'drowned_empress_remembered' }] } },
        { id: 'joined', text: 'Talk to Nerissa in the palace', done: { flag: 'nerissa_joined' } },
        { id: 'low_tide', text: 'Walk with Nerissa where the throne stood, now the tide is out', done: { flag: 'drowned_low_tide_seen' } },
      ] },
    { id: 'q_heiress', title: 'The Fourth Bell', kind: 'personal', character: 'heiress', available: { flag: 'met_heiress' },
      steps: [
        { id: 'bells', text: 'Find the order of the bells (the Tide Bells in the Drowned Palace)', done: { evidence: 'bells_rung_backwards' } },
        { id: 'joined', text: 'Tell Mirei the order of the bells, plainly', done: { flag: 'heiress_joined' } },
      ] },
  ],
};
