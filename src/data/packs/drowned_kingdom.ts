import type { ContentPack } from './types';

// =====================================================================================
// THE DROWNED KINGDOM — fourth realm of the Veil. Grief kept underwater: a sunken palace
// where every tear became the sea. Element awakened: Blood.
// Unique boss: the Drowned Empress → Reawakening: The Heiress.
// Veil sidekick: Nerissa, the Tidebound Oracle.
// =====================================================================================
export const DROWNED_KINGDOM: ContentPack = {
  id: 'drowned_kingdom',
  zones: {
    drowned_kingdom: {
      id: 'drowned_kingdom', world: 'veil', theme: 'drowned_kingdom', mirror: 'synapse_exchange',
      name: 'The Drowned Kingdom', subtitle: 'The Veil · Fourth of the Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'drowned_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'nerissa', label: 'Nerissa', kind: 'npc', pos: [-6, 3], npc: 'npc:nerissa', scene: 'nerissa_meet', sceneAfter: [
          { when: { flag: 'met_nerissa' }, scene: 'nerissa_again' },
          { when: { all: [{ any: [{ flag: 'drowned_empress_defeated' }, { flag: 'drowned_empress_remembered' }] }, { notFlag: 'nerissa_joined' }] }, scene: 'nerissa_joins' },
        ], repeatable: true },
        { id: 'tide_bells', label: 'The Tide Bells', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'tide_bells', scene: 'tide_bells_again', repeatable: true },
        { id: 'drowned_mosaic', label: 'The Drowned Mosaic', kind: 'evidence', pos: [2.5, 3.2], scene: 'drowned_mosaic', repeatable: true },
        { id: 'tide_wraith', label: 'Tide Wraith', kind: 'encounter', pos: [5, -0.5], encounter: 'tide_wraith_shoal', repeatable: true },
        { id: 'sunken_throne', label: 'The Sunken Throne', kind: 'boss', pos: [9.5, 0], encounter: 'drowned_empress', hiddenWhen: { flag: 'drowned_empress_remembered' } },
        { id: 'low_tide', label: 'Low Tide', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'drowned_empress_remembered' }, scene: 'low_tide', repeatable: true },
      ],
    },
  },
  poiAdds: {
    synapse_exchange: [
      { id: 'salt_tear', label: 'A Salt-Water Tear', kind: 'portal', pos: [11.5, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'drowned_enter', travel: { world: 'veil', zone: 'drowned_kingdom' }, repeatable: true },
      { id: 'unclaimed_policy', label: 'Unclaimed Policy Notice', kind: 'evidence', pos: [-6, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'unclaimed_policy', repeatable: true },
      { id: 'private_booth', label: 'A Private Booth', kind: 'npc', pos: [6.5, 3.2], npc: 'npc:heiress', requires: { flag: 'drowned_empress_remembered' }, scene: 'heiress_meeting', sceneAfter: [
        { when: { flag: 'met_heiress' }, scene: 'heiress_again' },
        { when: { all: [{ flag: 'met_heiress' }, { evidence: 'bells_rung_backwards' }, { notFlag: 'heiress_joined' }] }, scene: 'heiress_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    tide_wraith_shoal: {
      id: 'tide_wraith_shoal', enemy: 'tide_wraith', tier: 'standard', startReality: 'veil',
      minigame: { type: 'socialGambit', reward: { evidence: 'tear_tithe', combatBuff: 'wraith_heard' }, pitch: 'The wraith is weeping, not hunting. Talk to it before it remembers to be angry? (~20 seconds, optional)' },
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
    wraith_heard: { name: 'Heard Out', text: 'It told you whose tears it is: it starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    bells_in_order: { name: 'The Bells in Order', text: 'You rang her grief the right way round: she starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
  },
  enemies: {
    tide_wraith: {
      id: 'tide_wraith', name: 'Tide Wraith', title: 'A Tear the Court Was Not Allowed to Cry', realm: 'The Veil — The Drowned Kingdom', tier: 'standard', maxHp: 60,
      model: 'creature:tide_wraith', affinities: ['frost', 'blood'],
      realities: {
        veil: { tags: ['spirit', 'drowned'], resist: { frost: -0.5 }, description: 'A courtier made of seawater, still bowing, still weeping. Cold is its home: Frost heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'In Kasumi-9 it is a glitching ECHO projection of a commuter in a soaked suit, dripping onto the trading floor.' },
      },
      phases: [{ id: 'undertow', name: 'The Undertow', hpBelow: 1, pattern: ['undertow_grasp', 'brine_shell', 'undertow_grasp', 'keening'] }],
      intents: {
        undertow_grasp: { id: 'undertow_grasp', name: 'Undertow Grasp', tags: ['attack'], damage: 8, telegraph: 'Cold hands close around your ankles — 8 damage.' },
        brine_shell: { id: 'brine_shell', name: 'Brine Shell', tags: ['defend', 'mourning'], block: 8, heal: 5, telegraph: 'It folds into a shell of salt water — gains 8 Block and heals 5.' },
        keening: { id: 'keening', name: 'Keening', tags: ['charging', 'keening'], telegraph: 'It begins to wail, and the water answers — next turn: Wailing Crash (16). (Keening)', followUp: 'wailing_crash' },
        wailing_crash: { id: 'wailing_crash', name: 'Wailing Crash', tags: ['attack'], damage: 16, telegraph: 'Wailing Crash — 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'It hisses into steam whenever it drifts near the drowned braziers, and flinches away.', description: 'Sea-spray body: Ember boils it — x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['keening'], description: 'Volt while it keens runs lightning through the water carrying its cry: the Wailing Crash never comes and it is Staggered.' },
        { layer: 'primary', element: 'blood', reality: 'veil', mult: 1.6, requiresEvidence: ['tear_tithe'], anomalyText: 'Something warm and pulsing makes it shudder, as if it remembers having a heartbeat...', description: 'It is a tear without a body: Blood in the Veil gives it back a pulse to feel — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['tear_tithe', 'mourning_decree'],
        actionName: 'Let It Finish Crying', actionCost: 1, hpBelow: 1,
        description: 'A tide wraith is a tear someone in the Empress\'s court was forbidden to shed. Warmth lets it fall at last.',
        resultText: 'The warmth reaches it. Its shoulders shake — and then, finally, it just cries, out loud, like a person.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Fall', hpBelow: 1, text: 'The wraith becomes a single tear and drops into the sea. The water level of the palace falls by the width of a hair.' },
      },
      visualClues: ['It steams near the braziers', 'It wails before its strongest blow'],
      narrativeClues: ['Every wraith wears court dress', 'The mosaic forbids mourning'],
      discoveryConditions: ['Surface: hit it with Ember', 'Behaviour: Volt while it keens', 'Primary: learn whose tears they are (Social Gambit, Nerissa, or Mochi)', 'Origin: the tear tithe + the Drowned Mosaic\'s decree'],
      combatObservations: [],
      mochiClue: { evidence: 'tear_tithe', text: 'Mochi licks the puddle it leaves and pulls a face. "Salty. Not sea-salty. CRYING-salty. This whole ghost is one big tear."' },
      lootTable: 'tide_wraith',
      adaptive: { threshold: 4, mult: 0.75, text: 'It hardens its brine where you keep striking.' },
    },
    drowned_empress: {
      id: 'drowned_empress', name: 'The Drowned Empress', title: 'Sovereign of the Sunken Palace', realm: 'The Veil — The Drowned Kingdom', tier: 'boss', maxHp: 148,
      model: 'creature:drowned_empress', affinities: ['frost', 'blood'],
      realities: {
        veil: { tags: ['arcane', 'drowned', 'royal'], resist: { frost: -0.5 }, description: 'A queen in a black funeral kimono that billows like ink, crowned with pearls that are frozen tears. The sea is hers: Frost heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'In Kasumi-9 she is a corrupted ECHO hologram of a young woman holding an umbrella indoors in an empty insurance office: harder to hurt (x0.7), weaker blows (x0.7).' },
      },
      phases: [
        { id: 'court', name: 'The Court in Mourning', hpBelow: 1, pattern: ['riptide', 'coral_veil', 'rising_tide'] },
        { id: 'drowning', name: 'The Drowning', hpBelow: 0.55, pattern: ['grief_surge', 'rising_tide', 'riptide', 'hidden_face'], regenPerTurn: 6, enterText: 'She pulls the sea in over her head. "No one will see. No one will EVER see."' },
      ],
      intents: {
        riptide: { id: 'riptide', name: 'Riptide', tags: ['attack'], damage: 12, telegraph: 'The current drags you toward the throne — 12 damage.' },
        coral_veil: { id: 'coral_veil', name: 'Coral Veil', tags: ['defend', 'arcane'], block: 14, telegraph: 'A veil of coral grows over her face — gains 14 Block. (Arcane)' },
        rising_tide: { id: 'rising_tide', name: 'Rising Tide', tags: ['charging', 'flood'], telegraph: 'The water climbs the palace walls — next turn: Deluge (24). (Flood)', followUp: 'deluge' },
        deluge: { id: 'deluge', name: 'Deluge', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Deluge — 24 damage.' },
        grief_surge: { id: 'grief_surge', name: 'Grief Surge', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A wave of someone else\'s sorrow — 10 damage. (Arcane)' },
        hidden_face: { id: 'hidden_face', name: 'The Hidden Face', tags: ['defend', 'mourning'], block: 10, heal: 8, telegraph: 'She turns away and hides her face in her sleeve — gains 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Her soaked robes crackle and spark whenever the drowned lanterns flicker.', description: 'Drenched to the bone: Volt deals x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['flood'], description: 'Ember while the tide rises boils the wave to mist: the Deluge never comes and she is Staggered.' },
        { layer: 'primary', element: 'radiance', reality: 'veil', mult: 1.6, requiresEvidence: ['bells_rung_backwards', 'nerissa_verse'], anomalyText: 'The light makes her flinch and cover her face...', description: 'She drowned the palace so no one would see her cry: Radiance in the Veil lights her face — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'blood', reality: 'veil', requiresEvidence: ['tsukishiro_claim', 'bells_rung_backwards', 'empress_hides_face'],
        actionName: 'Pay the Price of Grief With Her', actionCost: 2, hpBelow: 0.7,
        description: 'The Drowned Empress is Mirei Tsukishiro, heir to Tsukishiro Mnemonic Assurance, who came into the Veil to claim the insured memory of her mother\'s last afternoon by the sea. She would not let anyone see her grieve, so she drowned everything instead.',
        resultText: 'You do not pity her. You grieve beside her — a loss of your own, paid in the same coin. "...You are not looking at me like I am broken." The water stops rising.',
        removesResist: ['frost'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Tide Go Out', hpBelow: 0.35, text: 'She lowers her sleeve. She cries, openly, once — and the sea drains out of the palace in a long, slow sigh, leaving a young woman standing in wet sand.' },
      },
      visualClues: ['Her soaked robes spark when the lanterns flicker', 'The water climbs the walls before her strongest attack', 'She never lets you see her face'],
      narrativeClues: ['An unclaimed insurance policy in the Synapse Exchange', 'The Tide Bells ring grief backwards', 'Nerissa\'s verse of the hidden face'],
      discoveryConditions: ['Surface: hit her with Volt', 'Behaviour: Ember while the tide rises', 'Primary: the Tide Bells, or Nerissa\'s verse', 'Origin: the unclaimed policy + the bells + what she hides'],
      combatObservations: [
        { id: 'empress_hides_face_obs', when: { type: 'intentSeen', intent: 'coral_veil' }, evidence: 'empress_hides_face', text: 'Behind the coral she lifts a sleeve to her eyes. Not to strike. To hide. She is crying, and she cannot bear for you to see it.' },
        { id: 'empress_hides_face_obs2', when: { type: 'intentSeen', intent: 'hidden_face' }, evidence: 'empress_hides_face', text: 'She turns her back on the fight entirely to hide her face. A queen would never do that. A grieving daughter would.' },
      ],
      mochiClue: { evidence: 'empress_hides_face', text: 'Mochi goes very still, then whispers: "She smells like a funeral nobody let her go to. She keeps hiding her face. I do that when I\'ve been sad. Under the sofa."' },
      lootTable: 'drowned_empress',
      reawakening: { characterId: 'heiress', humanIdentity: 'The Heiress' },
      adaptive: { threshold: 5, mult: 0.75, text: 'Coral grows thick wherever you keep striking.' },
      aspect: 'aspect_sorrow',
    },
  },
  evidence: {
    tear_tithe: {
      id: 'tear_tithe', title: 'The Tear Tithe', category: 'conversation', world: 'veil', relatesTo: ['tide_wraith', 'drowned_empress'],
      text: 'The tide wraiths are tears: every one is a courtier\'s grief the Empress forbade them to shed. They have no bodies — a living pulse (Blood) in the Veil reminds them what a heartbeat felt like.',
      sources: ['Social Gambit before fighting a Tide Wraith', 'Ask Nerissa again in the Drowned Kingdom', 'Mochi\'s Lucky Sniff during a Tide Wraith fight'],
    },
    mourning_decree: {
      id: 'mourning_decree', title: 'The Decree Against Mourning', category: 'environment', world: 'veil', relatesTo: ['tide_wraith', 'drowned_empress'],
      text: 'A mosaic on the drowned palace floor, written in pearl: "By order of the Empress, no one in this court shall be seen to weep." Every courtier in the mosaic is crying anyway, behind their hands.',
      sources: ['The Drowned Mosaic in the Drowned Kingdom'],
    },
    bells_rung_backwards: {
      id: 'bells_rung_backwards', title: 'The Bells Rung Backwards', category: 'history', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'The palace bells ring her grief in reverse — funeral, vow, loss — so the funeral never has to end. The fourth bell, "Claim Settled", has never rung once.',
      sources: ['Solve the Tide Bells in the Drowned Kingdom'],
    },
    nerissa_verse: {
      id: 'nerissa_verse', title: 'The Verse of the Hidden Face', category: 'conversation', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'Nerissa\'s oracle verse: "The sea is one face, turned away. Light it, and the tide remembers it was only ever weeping." Light shows what she hides.',
      sources: ['Talk to Nerissa in the Drowned Kingdom'],
    },
    tsukishiro_claim: {
      id: 'tsukishiro_claim', title: 'Claim #0001 — Unsettled', category: 'history', world: 'kasumi', relatesTo: ['drowned_empress'],
      text: 'A notice in the Synapse Exchange: TSUKISHIRO MNEMONIC ASSURANCE, CLAIM #0001. Claimant: Mirei Tsukishiro (heir). Insured memory: "My mother\'s last afternoon by the sea." Status: CLAIMANT MISSING. Never settled.',
      sources: ['An unclaimed policy notice in the Synapse Exchange'],
    },
    empress_hides_face: {
      id: 'empress_hides_face', title: 'What the Empress Hides', category: 'behaviour', world: 'veil', relatesTo: ['drowned_empress'],
      text: 'Whenever she raises a defence, the Drowned Empress hides her face. She is not ashamed of the sea. She is ashamed of being seen crying — of being pitied.',
      sources: ['Watch the Drowned Empress raise her coral veil or hide her face', 'Mochi\'s Lucky Sniff during her fight'],
    },
  },
  scenes: {
    drowned_enter: {
      id: 'drowned_enter', cinematic: true, title: 'The Drowned Kingdom',
      lines: [
        { speaker: 'narrator', text: 'Behind the memory-pawn booths a tear has opened, and it is leaking. Salt water runs across the trading floor and nobody looks down. Beyond it: a palace, perfectly preserved, perfectly underwater.' },
        { speaker: 'mochi', text: 'I can\'t swim. I mean I CAN, technically. I just think it\'s beneath me. ...Is it going to be beneath me? Literally?', mood: 'alert' },
        { speaker: 'narrator', text: 'You step through and you can breathe. The water tastes like tears. Your heart pounds against it, loud and stubborn — the memory of the day you almost sold your parent\'s voice and didn\'t. It becomes a card. Element awakened: BLOOD.' },
      ],
      effects: [{ type: 'card', cardId: 'heartprice', count: 2 }, { type: 'flag', key: 'awakened_blood', value: true }],
    },
    unclaimed_policy: {
      id: 'unclaimed_policy', title: 'An Unclaimed Policy',
      lines: [
        { speaker: 'narrator', text: 'Pinned under glass beside a pawn booth: TSUKISHIRO MNEMONIC ASSURANCE — CLAIM #0001. CLAIMANT: MIREI TSUKISHIRO (HEIR). INSURED MEMORY: "MY MOTHER\'S LAST AFTERNOON BY THE SEA." STATUS: CLAIMANT MISSING.' },
        { speaker: 'narrator', text: 'Someone has scrawled under it in marker: "She paid for everyone\'s funerals and never came to her own mother\'s."' },
        { speaker: 'mochi', text: 'The richest person in the city. And the claim is just... a nice afternoon. That\'s all she wanted back.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'tsukishiro_claim' }],
    },
    nerissa_meet: {
      id: 'nerissa_meet', title: 'Nerissa, Tidebound Oracle',
      lines: [
        { speaker: 'nerissa', text: 'Ah. The tide said a stranger would come with a loud heart and a small, judgmental dog. The tide is usually right. It is very annoying.' },
        { speaker: 'mochi', text: 'Judgmental? I am DISCERNING. There\'s a difference and it\'s snacks.', mood: 'smug' },
        { speaker: 'nerissa', text: 'I am chained to this palace\'s tides. I see what the water sees — and the water sees only her. The Empress. She has not shown her face in a hundred years.' },
        { speaker: 'nerissa', text: 'My verse, for what it is worth: "The sea is one face, turned away. Light it, and the tide remembers it was only ever weeping."' },
      ],
      effects: [{ type: 'flag', key: 'met_nerissa', value: true }, { type: 'evidence', id: 'nerissa_verse' }, { type: 'relationship', character: 'nerissa', deltas: { trust: 1, understanding: 1 }, memory: 'She insulted your dog before she told you her name. Mochi has not forgiven her.' }],
    },
    nerissa_again: {
      id: 'nerissa_again',
      lines: [
        { speaker: 'nerissa', text: 'The wraiths? They are tears. Every courtier who was forbidden to cry — the crying went on without them. Give them a heartbeat and they remember they were people.' },
        { speaker: 'nerissa', text: 'And remember the verse. Light, not fury. She hides her face.' },
      ],
      effects: [{ type: 'evidence', id: 'tear_tithe' }, { type: 'evidence', id: 'nerissa_verse' }],
    },
    nerissa_joins: {
      id: 'nerissa_joins', cinematic: true, title: 'The Tide Goes Out',
      lines: [
        { speaker: 'nerissa', text: 'The chains on my ankles were tides. The tide has gone out. I have never stood on dry stone before. It is... rude. It does not move.' },
        { speaker: 'nerissa', text: 'For a hundred years I could see everything and go nowhere. I would like to try the opposite. With you, if you will have an oracle who cannot see past the next street corner anymore.' },
        { speaker: 'mochi', text: 'She can come. But she has to apologise for "judgmental." ...Fine. She doesn\'t have to. She smells like the beach. I love the beach.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'nerissa_joined', value: true }, { type: 'recruit', character: 'nerissa' }, { type: 'relationship', character: 'nerissa', deltas: { trust: 3, attachment: 2 }, memory: 'She took her first step on dry stone beside you.' }, { type: 'quest', id: 'q_nerissa', step: 'joined' }],
    },
    tide_bells_again: {
      id: 'tide_bells_again',
      lines: [{ speaker: 'narrator', text: 'The three bells hang silent in the green water. Above them, the fourth bell — CLAIM SETTLED — still has not rung.' }],
    },
    tide_bells_solved: {
      id: 'tide_bells_solved', title: 'The Tide Bells',
      lines: [
        { speaker: 'narrator', text: 'The dials turn. Three bells toll under the water: the funeral, then the vow, then the loss. Her grief, rung backwards, over and over, so the funeral never has to end.' },
        { speaker: 'narrator', text: 'Above them hangs a fourth bell, green with age, its clapper tied with a black ribbon. It is labelled CLAIM SETTLED. It has never rung.' },
        { speaker: 'mochi', text: 'She tied the last bell shut. So it can\'t be over. ...I hid my food bowl once so dinner couldn\'t end. Didn\'t work either.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'bells_rung_backwards' }],
    },
    drowned_mosaic: {
      id: 'drowned_mosaic', title: 'The Drowned Mosaic',
      lines: [
        { speaker: 'narrator', text: 'A mosaic of pearl and black glass covers the palace floor. A decree, in the old court script: "BY ORDER OF THE EMPRESS, NO ONE IN THIS COURT SHALL BE SEEN TO WEEP."' },
        { speaker: 'narrator', text: 'Every courtier in the picture is crying anyway — behind fans, behind sleeves, behind their hands. The water above them is the same colour as the tears.' },
        { speaker: 'mochi', text: 'You can\'t ban crying. That\'s like banning dropping food. It\'s going to happen. Mostly near me, ideally.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'mourning_decree' }],
    },
    wraith_intro: {
      id: 'wraith_intro',
      lines: [
        { speaker: 'tide_wraith', text: '...We do not weep. We do not weep. We do not weep...' },
        { speaker: 'mochi', text: 'It\'s literally made of tears and it\'s saying that. Someone get this ghost a therapist.', mood: 'alert' },
      ],
    },
    wraith_down: {
      id: 'wraith_down',
      lines: [{ speaker: 'narrator', text: 'The wraith collapses into a puddle that slowly drains back toward the throne. The sea gives up nothing. More will rise.' }],
    },
    wraith_rests: {
      id: 'wraith_rests',
      lines: [
        { speaker: 'tide_wraith', text: 'Oh. Oh, that is so much better. I was a lady-in-waiting. My brother died. I was not allowed—' },
        { speaker: 'mochi', text: 'Allowed now. Cry all you want. I\'ll sit on your foot. That\'s what I do for crying people.', mood: 'wise' },
      ],
    },
    empress_intro: {
      id: 'empress_intro', cinematic: true, title: 'THE DROWNED EMPRESS',
      lines: [
        { speaker: 'empress', text: 'Do not look at me. No one looks at me. That is the first law of this court and the last.' },
        { speaker: 'empress', text: 'You came to pity me. Everyone comes to pity me. I will drown you before I let you.' },
        { speaker: 'mochi', text: 'I don\'t pity you. I\'m mostly worried about getting my ears wet. It\'s a very self-centred day for me.', mood: 'alert' },
      ],
    },
    empress_fallen: {
      id: 'empress_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Drowned Empress sinks back onto her throne, sleeve still pressed to her face. The water does not go down. It never does.' },
        { speaker: 'mochi', text: 'We won, and she\'s still hiding. I don\'t think that counts as winning. Not for her.', mood: 'sad' },
      ],
    },
    empress_remembered: {
      id: 'empress_remembered', cinematic: true, title: 'REAWAKENING',
      lines: [
        { speaker: 'empress', text: 'Mirei. Mirei Tsukishiro. My mother sold memory insurance to half the city and died on an ordinary Tuesday, and I was in a board meeting.' },
        { speaker: 'empress', text: 'I insured her last afternoon by the sea. I came into the Veil to claim it. And when I found it, I could not stop crying — so I made sure no one would ever see. I drowned the whole kingdom to keep one face dry.' },
        { speaker: 'narrator', text: 'The fourth bell rings. CLAIM SETTLED. The sea goes out. Somewhere in the Synapse Exchange, a young woman in an expensive coat wakes up in a private booth, and her face is wet, and she lets it be.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_sorrow' }],
    },
    low_tide: {
      id: 'low_tide',
      lines: [
        { speaker: 'narrator', text: 'Where the throne stood there is only wet sand, a few shells, and a fourth bell lying on its side. The sea is somewhere far off now, doing ordinary sea things.' },
        { speaker: 'mochi', text: 'Shells. I am going to sniff every single shell. This is my reward. Don\'t rush me.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'drowned_low_tide_seen', value: true }],
    },
    heiress_meeting: {
      id: 'heiress_meeting', cinematic: true, title: 'A Private Booth',
      lines: [
        { speaker: 'narrator', text: 'A memory-pawn booth with a velvet curtain that was not here yesterday. Inside, a young woman in a coat worth more than the block is drying her eyes, furious about it.' },
        { speaker: 'heiress', text: 'Don\'t. If you are about to say "you poor thing", I will have security escort you to a different district. I own the security. I own the district.' },
        { speaker: 'heiress', text: 'Mirei Tsukishiro. I have an insurance claim I don\'t remember filing and a sound in my head like bells. Three of them, in the wrong order. Do you know anything about bells?' },
        { speaker: 'mochi', text: 'She smells like the beach AND money. Two of my favourite smells. I\'m not pitying her. I\'m admiring her.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_heiress', value: true }, { type: 'relationship', character: 'heiress', deltas: { understanding: 2, trust: 1 }, memory: 'She threatened to have you escorted out, then asked about bells.' }, { type: 'quest', id: 'q_heiress', step: 'met' }],
    },
    heiress_again: {
      id: 'heiress_again',
      lines: [{ speaker: 'heiress', text: 'Still hearing the bells. If you find out what order they belong in — tell me plainly. No sympathy. Just the order.' }],
    },
    heiress_joins: {
      id: 'heiress_joins', cinematic: true, title: 'Claim Settled',
      lines: [
        { speaker: 'you', text: 'Funeral, vow, loss. You were ringing it backwards so it would never end. There\'s a fourth bell. Claim settled.' },
        { speaker: 'heiress', text: '...Claim settled. Yes. I remember now. I remember the sea going out.' },
        { speaker: 'heiress', text: 'ECHO sold my family a promise that nothing would ever be lost. It is still selling it. I have a great deal of money and nothing I would rather spend it on than taking it apart. Quietly. Don\'t thank me.' },
        { speaker: 'mochi', text: 'She\'s coming! And she\'s RICH! Do you think she buys dumplings in bulk?', mood: 'hungry' },
      ],
      effects: [{ type: 'flag', key: 'heiress_joined', value: true }, { type: 'recruit', character: 'heiress' }, { type: 'relationship', character: 'heiress', deltas: { trust: 3, understanding: 3 }, memory: 'You told her the order of the bells, and did not pity her.' }, { type: 'quest', id: 'q_heiress', step: 'joined' }],
    },
  },
  speakers: {
    nerissa: { name: 'Nerissa', color: '#4fc3d9', portrait: '🐚' },
    empress: { name: 'The Drowned Empress', color: '#6b8cff', portrait: '🌊' },
    heiress: { name: 'Mirei Tsukishiro', color: '#d9a0b8', portrait: '💎' },
    tide_wraith: { name: 'Tide Wraith', color: '#7fb8d6', portrait: '💧' },
  },
  characters: {
    heiress: {
      id: 'heiress', name: 'The Heiress', world: 'kasumi', role: 'Reawakened Drowned Empress. Heir to Tsukishiro Mnemonic Assurance.', color: '#d9a0b8',
      silhouette: 'Long charcoal coat, pearl earrings, an umbrella she carries even indoors', romanceOpen: true,
      weights: { trust: 1.3, attachment: 0.8, understanding: 1.2, compatibility: 0.9 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Will not be pitied or treated as fragile. Gives help quietly and hates being thanked for it. Can remain a close friend.', inSlice: true,
      bio: 'Mirei Tsukishiro inherited a memory-insurance empire and lost her mother on an ordinary Tuesday. She went into the Veil to claim one insured afternoon and became the Drowned Empress. Now she funds the fight against ECHO, anonymously, and lets herself cry when she needs to.',
      combat: {
        title: 'Silent Patron', element: 'blood', model: 'npc:heiress',
        passive: { text: 'Old money: +2 Blood power.', stats: { power: { blood: 2 } } },
        ability: { name: 'Underwrite', text: 'Gain 12 Block and heal 4.', cooldown: 3, line: 'This isn\'t charity. It\'s a sound investment. Don\'t make it weird.', effects: [{ kind: 'block', amount: 12 }, { kind: 'heal', amount: 4 }] },
        combo: { element: 'blood', name: 'Premium Payout', text: 'After a Blood card: deal 10 Blood damage and heal half of it.', effects: [{ kind: 'damage', amount: 10, element: 'blood', drain: 0.5 }] },
        bond: { stage: 'trust', text: 'Trust: Underwrite also grants 1 Resonance.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['quiet_endowment'],
      },
    },
    nerissa: {
      id: 'nerissa', name: 'Nerissa', world: 'veil', role: 'Tidebound Oracle', color: '#4fc3d9',
      silhouette: 'Sea-glass eyes, hair drifting as if still underwater, broken tide-chains around her ankles', romanceOpen: true,
      weights: { trust: 1, attachment: 1.1, understanding: 1.3, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Dry-humoured and blunt; dislikes being asked to predict the future on demand. Needs room to be surprised.', inSlice: true,
      bio: 'An oracle chained to the drowned palace\'s tides for a hundred years, able to see everything the water saw and go nowhere. Now the tide has gone out and she is learning, with great suspicion, how solid ground works.',
      combat: {
        title: 'Tidebound Oracle', element: 'void', model: 'npc:nerissa',
        passive: { text: 'The deep sees all: +2 Void power.', stats: { power: { void: 2 } } },
        ability: { name: 'Undertow Sight', text: 'Deal 6 Void damage, apply 1 Exposed and reveal the next 2 intents.', cooldown: 2, line: 'I have seen how this ends. You hit it there.', effects: [{ kind: 'damage', amount: 6, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }, { kind: 'reveal', turns: 2 }] },
        combo: { element: 'frost', name: 'Black Ice', text: 'After a Frost card: the deep freezes over — 10 damage and 1 Chill.', effects: [{ kind: 'damage', amount: 10 }, { kind: 'status', status: 'chill', stacks: 1, target: 'enemy' }] },
        bond: { stage: 'trust', text: 'Trust: Undertow Sight also draws a card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['tideglass_omen'],
      },
    },
  },
  cards: {
    quiet_endowment: {
      id: 'quiet_endowment', name: 'Quiet Endowment', element: 'blood', discipline: 'instinct', cost: 1, rarity: 'rare', companion: 'heiress',
      origin: 'An anonymous donation to a children\'s hospital, signed only with a pearl', memory: 'Giving without being seen to give.', personality: 'Proud. Generous. Allergic to gratitude.',
      faces: {
        kasumi: { text: 'Lose 2 HP. Gain 10 Block. Draw a card.', effects: [{ kind: 'selfDamage', amount: 2 }, { kind: 'block', amount: 10 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 8 Blood damage. Heal half the damage dealt.', effects: [{ kind: 'damage', amount: 8, element: 'blood', drain: 0.5 }] },
      },
    },
    tideglass_omen: {
      id: 'tideglass_omen', name: 'Tideglass Omen', element: 'void', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'nerissa',
      origin: 'Nerissa\'s scrying glass, worn smooth by a hundred years of tides', memory: 'Seeing everything; going nowhere.', personality: 'Dry. Patient. Quietly amused.',
      faces: {
        kasumi: { text: 'Reveal the next 2 intents. Draw a card.', effects: [{ kind: 'reveal', turns: 2 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 8 Void damage. Apply 1 Exposed.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    every_tear_the_sea: {
      id: 'every_tear_the_sea', name: 'Every Tear, the Sea', element: 'frost', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'heiress',
      origin: 'The Drowned Empress\'s last tear, shed in front of someone', memory: 'An afternoon by the sea, finally claimed.', personality: 'Vast. Sorrowful. At peace.',
      faces: {
        kasumi: { text: 'Gain 12 Block. Apply 2 Chill. Heal 4.', effects: [{ kind: 'block', amount: 12 }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }, { kind: 'heal', amount: 4 }] },
        veil: { text: 'Deal 12 Frost damage. Apply 2 Chill. Preserve.', effects: [{ kind: 'damage', amount: 12, element: 'frost' }, { kind: 'status', status: 'chill', stacks: 2, target: 'enemy' }, { kind: 'preserve' }] },
      },
    },
  },
  items: {
    brine_cuirass: { id: 'brine_cuirass', name: 'Brine Cuirass', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 1 }, description: 'Court armour crusted with salt. It never quite dries.' },
    coral_trident: { id: 'coral_trident', name: 'Coral Trident', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { blood: 2, frost: 1 } }, description: 'A palace guard\'s trident. The coral keeps growing, very slowly, toward the light.' },
    mourning_veil: { id: 'mourning_veil', name: 'Mourning Veil', slot: 'neuralCore', category: 'equipment', baseRarity: 'epic', base: { power: { frost: 2, blood: 1 }, mochiGauge: 1 }, description: 'Black silk shot through with sea-pearl. Worn to grieve, not to hide.' },
    tearpearl_diadem: { id: 'tearpearl_diadem', name: 'Tearpearl Diadem', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { blood: 3 }, maxHp: 10 }, description: 'The Drowned Empress\'s signature relic: a crown of frozen tears. They thaw a little every time you are brave enough to bleed.', living: { tracks: 'element', element: 'blood', label: 'Grows each time you play a Blood card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    salt_pearl: { name: 'Salt Pearl', description: 'A tear that the sea kept and polished.', rarity: 'uncommon' },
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
    { id: 'r_mourning_veil', result: 'mourning_veil', cost: { salt_pearl: 6, memory_dust: 2, ash_silk: 3 }, requiresFlag: 'drowned_empress_remembered', description: 'Silk from the first realm, pearls from the fourth, and a little grief let go gently.' },
  ],
  puzzles: {
    tide_bells: {
      id: 'tide_bells', title: 'The Tide Bells',
      kasumiView: 'In Kasumi-9 this is a Tsukishiro Mnemonic Assurance kiosk with three brass dials. Its laminated claims placard has a legend: 🐚 Policy Vow · 🌙 Notice of Loss · 🔔 Funeral Service · 🌊 Claim Settled. No order is given.',
      veilView: 'Through the Veil, three drowned bells hang in a row from the throne outward. They have no pictures — only words engraved in the old court script: FUNERAL, then VOW, then LOSS. A fourth bell hangs above, tied shut.',
      dials: [['🐚', '🌙', '🔔', '🌊'], ['🐚', '🌙', '🔔', '🌊'], ['🐚', '🌙', '🔔', '🌊']],
      solution: [2, 0, 1],
      solvedScene: 'tide_bells_solved',
    },
  },
  gambits: {
    tide_wraith_shoal: {
      npc: 'tide_wraith', goal: 'Get the wraith to tell you whose tears it is made of.', patience: 1,
      success: 'The wraith lowers its hands from its face. "Mine. They were mine. She said we must not, so I... I poured them into the sea."', failure: 'The wraith shrieks and the water around it curdles. "We do not WEEP."',
      rounds: [
        { line: '"...We do not weep. We do not weep..."', tell: 'Its hands never leave its face, as if holding something in.', options: [
          { text: '"Who told you not to?"', approach: 'empathy', good: true },
          { text: '"Stop chanting and move."', approach: 'pressure', good: false },
          { text: '"You\'re dripping on my shoes."', approach: 'wit', good: false } ] },
        { line: '"The Empress. It is the law. No one may be SEEN."', tell: 'It flinches at the word "seen", and glances toward the throne.', options: [
          { text: '"I\'m not looking. Mochi is, though. Mochi looks at everything."', approach: 'wit', good: true },
          { text: '"Laws can be broken."', approach: 'pressure', good: false },
          { text: '"That must be so hard."', approach: 'empathy', good: false } ] },
        { line: '"...The dog is looking. The dog does not seem to mind."', tell: 'For the first time it lowers one hand. Underneath, its face is only water.', options: [
          { text: '"What were you crying for, before you were a tear?"', approach: 'empathy', good: true },
          { text: '"Then show me your face."', approach: 'pressure', good: false } ] },
      ],
    },
  },
  quests: [
    { id: 'q_nerissa', title: 'The Tidebound Oracle', kind: 'personal', character: 'nerissa', available: { flag: 'met_nerissa' },
      steps: [
        { id: 'free', text: 'Free the Drowned Kingdom from the Empress (defeat or Reawaken her)', done: { any: [{ flag: 'drowned_empress_defeated' }, { flag: 'drowned_empress_remembered' }] } },
        { id: 'joined', text: 'Talk to Nerissa in the palace', done: { flag: 'nerissa_joined' } },
        { id: 'low_tide', text: 'Walk with Nerissa where the throne stood, now the tide has gone out', done: { flag: 'drowned_low_tide_seen' } },
      ] },
    { id: 'q_heiress', title: 'Claim Settled', kind: 'personal', character: 'heiress', available: { flag: 'met_heiress' },
      steps: [
        { id: 'bells', text: 'Find out the order of the bells (the Tide Bells in the Drowned Kingdom)', done: { evidence: 'bells_rung_backwards' } },
        { id: 'joined', text: 'Tell Mirei the order of the bells — plainly', done: { flag: 'heiress_joined' } },
      ] },
  ],
};
