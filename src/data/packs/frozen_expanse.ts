import type { ContentPack } from './types';

// =====================================================================================
// THE FROZEN CLOCKTOWER — sixth realm of the Dream. Keeping things taken too far: snow
// where every moment is kept and nothing may end, watched by a clock that never ticks.
// Element awakened: Time (aether). Unique boss: the Eternal Witness → wakes up as
// Kenji Okabe. Dream friend: Isolde, the Winter Keeper.
// =====================================================================================
export const FROZEN_EXPANSE: ContentPack = {
  id: 'frozen_expanse',
  zones: {
    frozen_expanse: {
      id: 'frozen_expanse', world: 'veil', theme: 'frozen_expanse', mirror: 'aether_spire',
      name: 'The Frozen Clocktower', subtitle: 'The Dream · A tundra where time has stopped',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'expanse_return', label: 'Return', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'isolde', label: 'Isolde', kind: 'npc', pos: [-6, 3], npc: 'npc:isolde', scene: 'isolde_meet', sceneAfter: [
          { when: { flag: 'met_isolde' }, scene: 'isolde_again' },
          { when: { all: [{ any: [{ flag: 'eternal_witness_defeated' }, { flag: 'eternal_witness_remembered' }] }, { notFlag: 'isolde_joined' }] }, scene: 'isolde_joins' },
        ], repeatable: true },
        { id: 'unticking_clock', label: 'The Stopped Clock', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'unticking_clock', scene: 'unticking_clock_again', repeatable: true },
        { id: 'frozen_footprints', label: 'Frozen Footprints', kind: 'evidence', pos: [2.5, 3.2], scene: 'frozen_footprints', repeatable: true },
        { id: 'rime_sentinel', label: 'Rime Sentinel', kind: 'encounter', pos: [5, -0.5], encounter: 'rime_sentinel_watch', repeatable: true },
        { id: 'witness_glacier', label: 'The Clocktower', kind: 'boss', pos: [9.5, 0], encounter: 'eternal_witness', hiddenWhen: { flag: 'eternal_witness_remembered' } },
        { id: 'witness_rest', label: 'The First Thaw', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'eternal_witness_remembered' }, scene: 'first_thaw', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'rime_tear', label: 'A Frosted Doorway', kind: 'portal', pos: [10, 3.2], scene: 'expanse_enter', travel: { world: 'veil', zone: 'frozen_expanse' }, repeatable: true },
      { id: 'stopped_clocks_window', label: 'Window of Stopped Clocks', kind: 'evidence', pos: [-9, 0.5], scene: 'stopped_clocks_window', repeatable: true },
      { id: 'clock_stall', label: 'The Watchmaker\'s Shop', kind: 'npc', pos: [-2.5, 3.2], npc: 'npc:timekeeper', requires: { flag: 'eternal_witness_remembered' }, scene: 'timekeeper_meeting', sceneAfter: [
        { when: { flag: 'met_timekeeper' }, scene: 'timekeeper_again' },
        { when: { all: [{ flag: 'met_timekeeper' }, { evidence: 'kept_moment' }, { notFlag: 'timekeeper_joined' }] }, scene: 'timekeeper_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    rime_sentinel_watch: {
      id: 'rime_sentinel_watch', enemy: 'rime_sentinel', tier: 'standard', startReality: 'veil',
      minigame: { type: 'shadowPursuit', reward: { evidence: 'sentinel_winding', combatBuff: 'rounds_learned' }, pitch: 'Pursuit: Mochi has spotted its patrol. Shadow it and learn who winds it? (~20 s, optional)' },
      introScene: 'sentinel_intro', victoryScene: 'sentinel_down', resolvedScene: 'sentinel_rests', victoryFlags: ['rime_sentinel_defeated'], resolvedFlags: ['rime_sentinel_defeated', 'rime_sentinel_rested'], repeatable: true,
    },
    eternal_witness: {
      id: 'eternal_witness', enemy: 'eternal_witness', tier: 'boss', startReality: 'veil',
      introScene: 'witness_intro', victoryScene: 'witness_fallen', resolvedScene: 'witness_remembered',
      victoryFlags: ['eternal_witness_defeated'], resolvedFlags: ['eternal_witness_defeated', 'eternal_witness_remembered', 'reawakening_timekeeper'],
      flagBuffs: [{ flag: 'puzzle_unticking_clock', buff: 'moment_seen' }], repeatable: true,
    },
  },
  buffs: {
    rounds_learned: { name: 'Patrol Learned', text: 'You know where its winding key sits. It starts with 2 Exposed (the next 2 hits that land deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
    moment_seen: { name: 'The Moment, Seen', text: 'You saw the moment it guards, and it cannot look away. It starts with 2 Chilled (its next 2 attacks deal 25% less damage).', enemyStatus: { status: 'chill', stacks: 2 } },
  },
  enemies: {
    rime_sentinel: {
      id: 'rime_sentinel', name: 'Rime Sentinel', title: 'Warden of Kept Things', realm: 'The Dream: The Frozen Clocktower', tier: 'standard', maxHp: 60,
      model: 'creature:rime_sentinel', affinities: ['frost', 'aether'],
      realities: {
        veil: { tags: ['construct', 'frozen'], resist: { frost: -0.5 }, description: 'A frozen guard of packed rime with a small lantern for a heart. Cold thickens it: Frost heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, a frost figure Downtown that never melts, even in summer: harder to hurt (x0.8), weaker hits (x0.8).' },
      },
      phases: [{ id: 'rounds', name: 'The Patrol', hpBelow: 1, pattern: ['rime_strike', 'frost_lock', 'rime_strike', 'rewind_ice'] }],
      intents: {
        rime_strike: { id: 'rime_strike', name: 'Rime Fist', tags: ['attack'], damage: 8, telegraph: 'A fist of packed ice swings: 8 damage.' },
        frost_lock: { id: 'frost_lock', name: 'Frost Lock', tags: ['charging', 'freezing'], telegraph: 'Its key winds tight, freezing the moment; next turn, Shatter for 16.', followUp: 'shatter_instant' },
        shatter_instant: { id: 'shatter_instant', name: 'Shatter', tags: ['attack'], damage: 16, telegraph: 'Shatter: 16 damage.' },
        rewind_ice: { id: 'rewind_ice', name: 'Rewind', tags: ['defend', 'freezing'], block: 8, heal: 6, telegraph: 'Its cracks seal as if they never were: 8 Block, heals 6.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its rime is thinnest around its lantern heart, and it keeps its back to warm light.', description: 'Weakness: Flame on either side, x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['freezing'], description: 'Opening: Storm on either side while it freezes (x1) cancels Frost Lock or Rewind and leaves it Stunned.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['sentinel_winding'], anomalyText: 'The silence catches on something behind it: a key, turning, turning.', description: 'Hidden Weakness: Shadow in the Dream, x1.6, and it becomes Exposed. Silence stops the hand that winds it.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['sentinel_winding', 'kept_moment'],
        actionName: 'End Its Watch', actionCost: 1, hpBelow: 1,
        description: 'Root: Flame in the Dream. Not a soldier: one frozen "not yet", wound by the Eternal Witness.',
        resultText: 'Heat spreads across its rime. Its key slows, and for the first time stops on its own.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Stand It Down', hpBelow: 1, text: 'It sets down its lantern and melts to water. Somewhere, a clock moves forward one second.' },
      },
      visualClues: ['Its rime is thinnest around its lantern heart', 'A winding key in its back, still turning'],
      narrativeClues: ['Every sentinel is wound by the same hands'],
      discoveryConditions: ['Weakness: Flame', 'Opening: Storm while it freezes', 'Hidden Weakness: learn of the winding key (Pursuit, the Frozen Footprints, or Mochi\'s Hunt)', 'Root: the winding key + the moment it keeps'],
      combatObservations: [],
      mochiClue: { evidence: 'sentinel_winding', text: 'Mochi sniffs the key. "Same hands wind this every time. Old hands. Oil and cold tea."' },
      lootTable: 'rime_sentinel',
      adaptive: { threshold: 4, mult: 0.75, text: 'It packs on rime wherever you keep striking.' },
    },
    eternal_witness: {
      id: 'eternal_witness', name: 'The Eternal Witness', title: 'Keeper of One Moment', realm: 'The Dream: The Frozen Clocktower', tier: 'boss', maxHp: 145,
      model: 'creature:eternal_witness', affinities: ['frost', 'aether'],
      realities: {
        veil: { tags: ['arcane', 'frozen', 'ancient'], resist: { frost: -0.5 }, description: 'A tall figure of ice, its face a clock without hands, watching one moment for an age. Frost heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, a faint old man holding a pocket watch to the light: harder to hurt (x0.7), weaker hits (x0.7).' },
      },
      phases: [
        { id: 'vigil', name: 'The Long Vigil', hpBelow: 1, pattern: ['glacial_gaze', 'rime_mantle', 'hold_the_moment'] },
        { id: 'nothing_ends', name: 'Nothing Ends', hpBelow: 0.55, pattern: ['frozen_hour', 'hold_the_moment', 'glacial_gaze', 'keep_vigil'], regenPerTurn: 6, enterText: 'It turns every wound back to the moment before. Nothing may end. Not even this.' },
      ],
      intents: {
        glacial_gaze: { id: 'glacial_gaze', name: 'Glacial Gaze', tags: ['attack'], damage: 12, telegraph: 'Its handless face turns to you: 12 damage.' },
        rime_mantle: { id: 'rime_mantle', name: 'Rime Mantle', tags: ['defend', 'arcane'], block: 14, telegraph: 'Ice closes over it like a glass case: 14 Block (magic).' },
        hold_the_moment: { id: 'hold_the_moment', name: 'Hold the Moment', tags: ['charging', 'stasis'], telegraph: 'Time stops, snow hanging mid-air; next turn, Eternity for 24.', followUp: 'eternal_instant' },
        eternal_instant: { id: 'eternal_instant', name: 'Eternity', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Eternity: 24 damage.' },
        frozen_hour: { id: 'frozen_hour', name: 'The Frozen Hour', tags: ['attack', 'arcane'], damage: 10, telegraph: 'An hour of cold at once: 10 damage (magic).' },
        keep_vigil: { id: 'keep_vigil', name: 'Keep Vigil', tags: ['defend'], block: 10, heal: 8, telegraph: 'It stands guard over a woman in the ice: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Hairline cracks across its glass face crackle when the northern lights flicker.', description: 'Weakness: Storm on either side, x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['stasis'], description: 'Opening: Flame on either side while time stands still (x1) cancels Eternity and leaves it Stunned.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['kept_moment', 'isolde_vow'], anomalyText: 'The heat makes the ice drip. For a heartbeat, something inside it moves.', description: 'Hidden Weakness: Flame in the Dream, x1.6, and it becomes Exposed. Thaw the vigil it will not end.' },
      ],
      origin: {
        element: 'aether', reality: 'veil', requiresEvidence: ['okabe_ticket', 'kept_moment', 'witness_vigil'],
        actionName: 'Let the Clock Tick', actionCost: 2, hpBelow: 0.7,
        description: 'Root: ⏳ Time in the Dream. It is Kenji Okabe, watchmaker, who marked every ECHO memory "forever" to keep one minute.',
        resultText: 'You give the stopped clock one tick. Just one. It flinches, then listens. "...That sound. I had forgotten it."',
        removesResist: ['frost'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Moment End', hpBelow: 0.35, text: 'In the ice, the woman finishes her laugh. The ice releases her, and him. An old man stands in meltwater, his watch ticking.' },
      },
      visualClues: ['Hairline cracks across its glass face', 'Time stops before its heaviest blow', 'It keeps turning back to a woman in the ice'],
      narrativeClues: ['A window of clocks Downtown, all stopped at 4:47', 'The frozen moment behind the Stopped Clock', 'Isolde\'s Winter Keeper vow'],
      discoveryConditions: ['Weakness: Storm', 'Opening: Flame while time stands still', 'Hidden Weakness: the Stopped Clock and Isolde\'s vow', 'Root: the stopped clocks + the kept moment + who it guards'],
      combatObservations: [
        { id: 'witness_vigil_obs', when: { type: 'intentSeen', intent: 'keep_vigil' }, evidence: 'witness_vigil', text: 'It turns its back on you to stand over the frozen woman. Not guarding the ice. Guarding her.' },
        { id: 'witness_vigil_obs2', when: { type: 'statusInReality', status: 'burn', reality: 'veil' }, evidence: 'witness_vigil', text: 'As the ice drips, it whispers: "Not yet, Hana. Don\'t finish laughing. If you finish, it\'s over."' },
      ],
      mochiClue: { evidence: 'witness_vigil', text: 'Mochi stares into the ice, tail low. "A lady, mid-laugh. He keeps checking on her. Like you check on me asleep."' },
      lootTable: 'eternal_witness',
      reawakening: { characterId: 'timekeeper', humanIdentity: 'Kenji Okabe' },
      adaptive: { threshold: 5, mult: 0.75, text: 'It rewinds the ice wherever you keep striking.' },
      aspect: 'aspect_time',
    },
  },
  evidence: {
    sentinel_winding: {
      id: 'sentinel_winding', title: 'The Winding Key', category: 'environment', world: 'veil', relatesTo: ['rime_sentinel', 'eternal_witness'],
      text: 'Each sentinel has a winding key, and one set of footprints leads from the Clocktower to them all. Shadow stops the winding.',
      sources: ['Pursuit before fighting a Rime Sentinel', 'The Frozen Footprints in the Frozen Clocktower', 'Mochi\'s Hunt during a Rime Sentinel fight'],
    },
    kept_moment: {
      id: 'kept_moment', title: 'The Kept Moment', category: 'history', world: 'veil', relatesTo: ['rime_sentinel', 'eternal_witness'],
      text: 'Behind the Stopped Clock, ice holds one moment in three layers: a woman about to laugh, the laugh arriving, then only more ice.',
      sources: ['Solve the Stopped Clock in the Frozen Clocktower'],
    },
    isolde_vow: {
      id: 'isolde_vow', title: 'The Winter Keepers\' Vow', category: 'conversation', world: 'veil', relatesTo: ['eternal_witness'],
      text: 'Isolde\'s vow: "We keep the snow until the spring can carry it." Keep only until it is time to let go. Flame, not force, ends a winter.',
      sources: ['Speak with Isolde in the Frozen Clocktower'],
    },
    okabe_ticket: {
      id: 'okabe_ticket', title: 'Okabe Watch Repair: Closed', category: 'history', world: 'kasumi', relatesTo: ['eternal_witness'],
      text: 'A shuttered shop Downtown, every clock stopped at 4:47. Inside, an old ECHO badge: Kenji Okabe. A sign: "No calendars. Come back when it\'s time."',
      sources: ['The Window of Stopped Clocks, Downtown'],
    },
    witness_vigil: {
      id: 'witness_vigil', title: 'Who the Witness Guards', category: 'behaviour', world: 'veil', relatesTo: ['eternal_witness'],
      text: 'It turns from the fight to guard one woman in the ice, mid-laugh. Not hoarding the past: refusing to let her moment end.',
      sources: ['Watch it Keep Vigil, or set it Burning in the Dream', 'Mochi\'s Hunt during its fight'],
    },
  },
  scenes: {
    expanse_enter: {
      id: 'expanse_enter', cinematic: true, title: 'The Frozen Clocktower',
      lines: [
        { speaker: 'narrator', text: 'Beyond a frosted doorway: endless snow, moments frozen in ice. A falling cup. A wave.' },
        { speaker: 'mochi', text: 'COLD. My paws are filing a complaint. Is that a sandwich in the ice? Tragic.', mood: 'hungry' },
        { speaker: 'narrator', text: 'A handless clock hangs above. Your parent\'s watch stopped at 03:12. Now a card: ⏳ TIME.' },
      ],
      effects: [{ type: 'card', cardId: 'stopped_clock', count: 2 }, { type: 'flag', key: 'awakened_aether', value: true }],
    },
    stopped_clocks_window: {
      id: 'stopped_clocks_window', title: 'Window of Stopped Clocks',
      lines: [
        { speaker: 'narrator', text: 'OKABE WATCH REPAIR. Behind dusty glass, a hundred clocks. Every one reads 4:47.' },
        { speaker: 'narrator', text: 'Taped inside: an old ECHO badge, KENJI OKABE. "No calendars. Come back when it\'s time."' },
        { speaker: 'mochi', text: 'A hundred clocks and not one knows when dinner is. Suspicious. I want to meet him.', mood: 'alert' },
      ],
      effects: [{ type: 'evidence', id: 'okabe_ticket' }],
    },
    isolde_meet: {
      id: 'isolde_meet', title: 'Isolde, Winter Keeper',
      lines: [
        { speaker: 'isolde', text: 'Stop. Not there. That drift is someone\'s Tuesday. ...You\'re warm. No one is warm here.' },
        { speaker: 'isolde', text: 'Isolde, last of the Winter Keepers. "We keep the snow until the spring can carry it."' },
        { speaker: 'isolde', text: 'Then the Witness came, and spring never did. Force won\'t end this winter. Only warmth has.' },
        { speaker: 'mochi', text: 'Icicle crown, and she told you where not to step. I\'ll allow her.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_isolde', value: true }, { type: 'evidence', id: 'isolde_vow' }, { type: 'relationship', character: 'isolde', deltas: { trust: 1, understanding: 1 }, memory: 'She stopped you treading on someone\'s Tuesday.' }],
    },
    isolde_again: {
      id: 'isolde_again',
      lines: [
        { speaker: 'isolde', text: 'The sentinels walk rounds a thousand years old. Someone winds them. You know who.' },
        { speaker: 'isolde', text: 'Keep things until it is time to let go. Bring fire, not a hammer.' },
      ],
      effects: [{ type: 'evidence', id: 'isolde_vow' }],
    },
    isolde_joins: {
      id: 'isolde_joins', cinematic: true, title: 'Spring Comes',
      lines: [
        { speaker: 'isolde', text: 'Listen. Dripping. I have never heard that sound in my life.' },
        { speaker: 'isolde', text: 'My vow is done. So I will keep something else: you. Until you need no keeping.' },
        { speaker: 'isolde', text: '...That sounded less strange in my head.' },
        { speaker: 'mochi', text: 'She can keep my snacks cold. That\'s a job. I\'m giving her a job.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'isolde_joined', value: true }, { type: 'recruit', character: 'isolde' }, { type: 'relationship', character: 'isolde', deltas: { trust: 3, attachment: 2 }, memory: 'Her vow ended, and she chose to walk beside you.' }, { type: 'quest', id: 'q_isolde', step: 'joined' }],
    },
    unticking_clock_again: {
      id: 'unticking_clock_again',
      lines: [{ speaker: 'narrator', text: 'Behind the Stopped Clock, the woman is still about to laugh. Beyond that, only ice.' }],
    },
    unticking_clock_solved: {
      id: 'unticking_clock_solved', title: 'The Stopped Clock',
      lines: [
        { speaker: 'narrator', text: 'The dials lock. The clock face swings open. Behind it, ice clear as glass.' },
        { speaker: 'narrator', text: 'A woman at a kitchen window, about to laugh. The laugh, arriving. Then only ice.' },
        { speaker: 'mochi', text: 'Frozen mid-laugh. Saddest thing I\'ve seen, and I once saw a sandwich fall in a fountain.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'kept_moment' }],
    },
    frozen_footprints: {
      id: 'frozen_footprints', title: 'Frozen Footprints',
      lines: [
        { speaker: 'narrator', text: 'Careful footprints, frozen solid, walked a thousand times: from the Clocktower to every sentinel, and back.' },
        { speaker: 'narrator', text: 'At each post, the snow is scuffed where someone stood and turned a key.' },
        { speaker: 'mochi', text: 'Same feet, every guard, by hand. Very devoted or very lonely. Usually both.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'sentinel_winding' }],
    },
    sentinel_intro: {
      id: 'sentinel_intro',
      lines: [{ speaker: 'mochi', text: 'An ice guard guarding... more ice. Fine. But it stands between me and that sandwich.', mood: 'alert' }],
    },
    sentinel_down: {
      id: 'sentinel_down',
      lines: [{ speaker: 'narrator', text: 'The sentinel crumbles. Its key keeps turning; far off, footsteps approach. Another will stand by morning.' }],
    },
    sentinel_rests: {
      id: 'sentinel_rests',
      lines: [{ speaker: 'mochi', text: 'It just wanted someone to say the watch was over. Honestly? Same.', mood: 'wise' }],
    },
    witness_intro: {
      id: 'witness_intro', cinematic: true, title: 'THE ETERNAL WITNESS',
      lines: [
        { speaker: 'witness', text: 'Hush. Do not move. Every moment that moves is a moment that ends.' },
        { speaker: 'witness', text: 'I have watched this one for an age. I will keep yours too. Safe. Forever.' },
        { speaker: 'mochi', text: 'That\'s not safe. That\'s a freezer. Nobody likes the back of the freezer.', mood: 'alert' },
      ],
    },
    witness_fallen: {
      id: 'witness_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Witness shatters into snow. The ice holds. The woman inside is still about to laugh.' },
        { speaker: 'mochi', text: 'He was guarding a lady at a window. We never asked who she was.', mood: 'sad' },
      ],
    },
    witness_remembered: {
      id: 'witness_remembered', cinematic: true, title: 'WAKING',
      lines: [
        { speaker: 'witness', text: 'Kenji Okabe. Watchmaker. ECHO hired me to date their memories. I wrote "forever" on all.' },
        { speaker: 'witness', text: 'Hana laughed at something I said, at the kitchen window, at 4:47. A week later, gone.' },
        { speaker: 'witness', text: 'I stopped every clock I owned, and came here to keep that minute.' },
        { speaker: 'witness', text: 'A moment you won\'t let end isn\'t a memory. It\'s a cage. She\'d have laughed.' },
        { speaker: 'narrator', text: 'Downtown, an old man wakes at his workbench, and every clock ticks at once.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_time' }],
    },
    first_thaw: {
      id: 'first_thaw',
      lines: [
        { speaker: 'narrator', text: 'Meltwater runs where the Clocktower stood. A cup lands, a wave ends, a candle gutters.' },
        { speaker: 'isolde', text: 'The first thaw. The old Keepers spoke of it. I thought it a children\'s tale.' },
        { speaker: 'mochi', text: 'The sandwich is free. Nobody look at me. I\'m not going to do anything.', mood: 'hungry' },
      ],
      effects: [{ type: 'flag', key: 'isolde_saw_thaw', value: true }],
    },
    timekeeper_meeting: {
      id: 'timekeeper_meeting', cinematic: true, title: 'The Watchmaker\'s Shop',
      lines: [
        { speaker: 'narrator', text: 'The shop is open. An old man mends a watch. A hundred clocks tick.' },
        { speaker: 'timekeeper', text: 'No appointments. No calendar. Calendars tell you what will end. Kenji Okabe.' },
        { speaker: 'timekeeper', text: 'I dream of a window, and someone about to laugh. I always wake first. Why?' },
        { speaker: 'mochi', text: 'Oil and cold tea, like the footprints. He\'s nicer when he isn\'t made of ice.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'met_timekeeper', value: true }, { type: 'relationship', character: 'timekeeper', deltas: { understanding: 2, trust: 1 }, memory: 'He mends watches for free if you promise to let them run down someday.' }, { type: 'quest', id: 'q_timekeeper', step: 'met' }],
    },
    timekeeper_again: {
      id: 'timekeeper_again',
      lines: [{ speaker: 'timekeeper', text: 'Still the window, and a laugh I never hear end. If you learn why, tell me.' }],
    },
    timekeeper_joins: {
      id: 'timekeeper_joins', cinematic: true, title: '4:48',
      lines: [
        { speaker: 'you', text: 'She finished laughing. In the ice. It let her finish.' },
        { speaker: 'timekeeper', text: '...Hana. A foolish joke about the toaster. Then it was 4:48, and the kettle boiled.' },
        { speaker: 'timekeeper', text: 'And the day went on. I had forgotten that the day went on.' },
        { speaker: 'timekeeper', text: 'ECHO keeps everything forever because I told them to. Let me teach it how to end.' },
      ],
      effects: [{ type: 'flag', key: 'timekeeper_joined', value: true }, { type: 'recruit', character: 'timekeeper' }, { type: 'relationship', character: 'timekeeper', deltas: { trust: 3, understanding: 3 }, memory: 'You told him the moment was allowed to end.' }, { type: 'quest', id: 'q_timekeeper', step: 'joined' }],
    },
  },
  speakers: {
    isolde: { name: 'Isolde', color: '#9fe0ff', portrait: '❄️' },
    witness: { name: 'The Eternal Witness', color: '#d8d0ff', portrait: '🕰️' },
    timekeeper: { name: 'Kenji Okabe', color: '#c9a7ff', portrait: '⌚' },
  },
  characters: {
    timekeeper: {
      id: 'timekeeper', name: 'Kenji Okabe', world: 'kasumi', role: 'Watchmaker. Once the Eternal Witness.', color: '#c9a7ff',
      silhouette: 'Stooped and neat, a darned cardigan, a loupe on a chain, a pocket watch that ticks a little too loudly', romanceOpen: true,
      weights: { trust: 1.1, attachment: 0.8, understanding: 1.5, compatibility: 0.7 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Will not be hurried or scheduled. Still grieving, and says so. Needs honesty about endings. Can stay a dear friend.', inSlice: true,
      bio: 'A watchmaker who marked every ECHO memory "forever", then froze one minute as the Eternal Witness. Now he mends watches Downtown, owns no calendar, and lets his clocks run down.',
      combat: {
        title: 'Watchmaker', element: 'aether', model: 'npc:timekeeper',
        passive: { text: 'Steady Hands: your ⏳ Time cards deal 1 more damage, and you have 1 more maximum Energy.', stats: { power: { aether: 1 }, resonance: 1 } },
        ability: { name: 'Borrowed Minute', text: 'Push its current move to next turn and gain 6 Block.', cooldown: 3, line: 'Wait. Not yet. One more minute.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 6 }] },
        combo: { element: 'frost', name: 'Still Frame', text: 'After you play a Frost card: cancel its move if it is charging a big attack, and draw 1 card.', effects: [{ kind: 'interrupt', tags: ['charging'] }, { kind: 'draw', amount: 1 }] },
        bond: { stage: 'trust', text: 'At Trust: Borrowed Minute also gives you 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['okabe_minute'],
      },
    },
    isolde: {
      id: 'isolde', name: 'Isolde', world: 'veil', role: 'Winter Keeper', color: '#9fe0ff',
      silhouette: 'Pale and tall, a crown of icicles, a long white coat with a lantern of northern lights at the hip', romanceOpen: true,
      weights: { trust: 1.2, attachment: 1.1, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Formal and careful at first; hates being called cold. Will not be rushed past grief for her people. Loves warm things: food, hands, Mochi.', inSlice: true,
      bio: 'The last Winter Keeper, sworn to keep the snow until spring could carry it. The Eternal Witness stopped the spring. Now the snow moves again, and so does she.',
      combat: {
        title: 'Aurora Warden', element: 'radiance', model: 'npc:isolde',
        passive: { text: 'Aurora\'s Answer: your Light cards deal 2 more damage.', stats: { power: { radiance: 2 } } },
        ability: { name: 'Aurora Lantern', text: 'Deal 6 Light damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', cooldown: 2, line: 'Look. There. In this light, it cannot hide.', effects: [{ kind: 'damage', amount: 6, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        combo: { element: 'ember', name: 'Spring Thaw', text: 'After you play a Flame card: deal 10 damage and gain 4 Block.', effects: [{ kind: 'damage', amount: 10 }, { kind: 'block', amount: 4 }] },
        bond: { stage: 'trust', text: 'At Trust: Aurora Lantern also shows its next 2 moves.', effects: [{ kind: 'reveal', turns: 2 }] },
        cards: ['isolde_aurora'],
      },
    },
  },
  cards: {
    okabe_minute: {
      id: 'okabe_minute', name: 'Borrowed Time', element: 'aether', discipline: 'memory', cost: 1, rarity: 'rare', companion: 'timekeeper',
      origin: 'Kenji\'s workbench, the first morning his clocks ran again.', memory: 'A pocket watch, ticking, allowed to run down.', personality: 'Patient. Gentle. Quietly stubborn.',
      faces: {
        kasumi: { text: 'Gain 7 Block, draw 1 card and gain 1 Energy.', effects: [{ kind: 'block', amount: 7 }, { kind: 'draw', amount: 1 }, { kind: 'resonance', amount: 1 }] },
        veil: { text: 'Push its current move to next turn, then deal 6 Time damage.', effects: [{ kind: 'delay' }, { kind: 'damage', amount: 6, element: 'aether' }] },
      },
    },
    isolde_aurora: {
      id: 'isolde_aurora', name: 'Winter Lantern', element: 'radiance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'isolde',
      origin: 'The lantern the Winter Keepers carried to light the spring home.', memory: 'Northern lights in a jar, kept only until needed.', personality: 'Cool. Clear. Secretly warm.',
      faces: {
        kasumi: { text: 'Deal 5 Light damage, see its next 2 moves and gain 4 Block.', effects: [{ kind: 'damage', amount: 5, element: 'radiance' }, { kind: 'reveal', turns: 2 }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 8 Light damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', effects: [{ kind: 'damage', amount: 8, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    witness_last_tick: {
      id: 'witness_last_tick', name: 'Last Tick', element: 'aether', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'timekeeper',
      origin: 'The Witness\'s final vigil, surrendered freely.', memory: 'A laugh at a kitchen window, finished at last. 4:48.', personality: 'Vast. Still. At peace.',
      faces: {
        kasumi: { text: 'Draw 2 cards, gain 2 Energy and gain 8 Block.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 2 }, { kind: 'block', amount: 8 }] },
        veil: { text: 'Push its current move to next turn, deal 12 Time damage and apply Sealed (it cannot regenerate).', effects: [{ kind: 'delay' }, { kind: 'damage', amount: 12, element: 'aether' }, { kind: 'preserve' }] },
      },
    },
  },
  items: {
    glacier_mantle: { id: 'glacier_mantle', name: 'Glacier Mantle', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 2 }, description: '+9 max HP. Start each battle with 2 Block. Blue ice that never drips, and is somehow warm inside.' },
    icicle_rapier: { id: 'icicle_rapier', name: 'Icicle Rapier', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { frost: 2, aether: 1 } }, description: 'Your Frost cards deal 2 more damage and ⏳ Time cards 1 more. Frozen the instant it formed.' },
    hourglass_ring: { id: 'hourglass_ring', name: 'Hourglass Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'rare', base: { power: { aether: 2 } }, description: 'Your ⏳ Time cards deal 2 more damage. Its sand never finishes falling.' },
    unticking_heart: { id: 'unticking_heart', name: 'The Handless Watch', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { aether: 3, frost: 1 }, maxHp: 8 }, description: 'Your ⏳ Time cards deal 3 more damage and Frost cards 1 more. +8 max HP. Awakening relic: grows stronger as you play Time cards. It has quietly begun to tick.', living: { tracks: 'element', element: 'aether', label: 'Grows each time you play a ⏳ Time card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    stilled_rime: { name: 'Stilled Rime', description: 'Forge material. Snow that never finished falling; it hangs in the jar.', rarity: 'uncommon' },
  },
  lootTables: {
    rime_sentinel: {
      id: 'rime_sentinel', tier: 'standard', rolls: 2, rollChance: 0.6, guaranteedMeaningful: false,
      materials: [{ material: 'stilled_rime', min: 1, max: 3 }, { material: 'neon_scrap', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'glacier_mantle', weight: 3 }, { kind: 'item', id: 'hourglass_ring', weight: 2 }, { kind: 'item', id: 'icicle_rapier', weight: 2 }, { kind: 'card', id: 'stopped_clock', weight: 2 }],
      rarityWeights: [['common', 35], ['uncommon', 35], ['rare', 22], ['epic', 7], ['legendary', 1]],
    },
    eternal_witness: {
      id: 'eternal_witness', tier: 'boss', rolls: 2, rollChance: 0.85, guaranteedMeaningful: true,
      materials: [{ material: 'stilled_rime', min: 3, max: 5 }, { material: 'memory_dust', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'icicle_rapier', weight: 3 }, { kind: 'item', id: 'hourglass_ring', weight: 3 }, { kind: 'item', id: 'glacier_mantle', weight: 2 }],
      signature: [{ kind: 'item', id: 'unticking_heart' }, { kind: 'card', id: 'witness_last_tick' }],
      memory: 'kept_moment',
      rarityWeights: [['rare', 50], ['epic', 35], ['legendary', 15]],
      resolution: { materials: [{ material: 'memory_dust', amount: 2 }] },
    },
  },
  recipes: [
    { id: 'r_fx_chrono_prism', result: 'chrono_prism', cost: { stilled_rime: 6, memory_dust: 3, lattice_shard: 1 }, requiresFlag: 'eternal_witness_remembered', description: 'Snow that never finished falling, a sliver of ECHO\'s glass, and one second split seven ways.' },
  ],
  puzzles: {
    unticking_clock: {
      id: 'unticking_clock', title: 'The Stopped Clock',
      kasumiView: 'Awake: a frozen station clock behind an office tower. Four chimes: 🌅 Just before · 🔔 It happens · 🕯 It ends · ❄ It is kept. Three dials.',
      veilView: 'The Dream: one moment in ice, oldest first. A woman about to laugh; the laugh arriving; then, where it should end, only ice. Kept.',
      dials: [['❄', '🔔', '🕯', '🌅'], ['❄', '🔔', '🕯', '🌅'], ['❄', '🔔', '🕯', '🌅']],
      solution: [3, 1, 0],
      solvedScene: 'unticking_clock_solved',
    },
  },
  quests: [
    { id: 'q_isolde', title: 'The Last Winter Keeper', kind: 'personal', character: 'isolde', available: { flag: 'met_isolde' },
      steps: [
        { id: 'free', text: 'Free the Frozen Clocktower: defeat or Release the Eternal Witness', done: { any: [{ flag: 'eternal_witness_defeated' }, { flag: 'eternal_witness_remembered' }] } },
        { id: 'joined', text: 'Speak with Isolde in the snow', done: { flag: 'isolde_joined' } },
        { id: 'thaw', text: 'See the first thaw where the Clocktower stood', done: { flag: 'isolde_saw_thaw' } },
      ] },
    { id: 'q_timekeeper', title: '4:48', kind: 'personal', character: 'timekeeper', available: { flag: 'met_timekeeper' },
      steps: [
        { id: 'moment', text: 'Learn what happened at the window (the Stopped Clock)', done: { evidence: 'kept_moment' } },
        { id: 'joined', text: 'Tell Kenji the moment was allowed to end', done: { flag: 'timekeeper_joined' } },
      ] },
  ],
};
