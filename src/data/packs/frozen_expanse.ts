import type { ContentPack } from './types';

// =====================================================================================
// THE FROZEN CLOCKTOWER — sixth realm of the Dream. Keeping things taken too far: snow
// where every moment is kept and nothing may end, watched by a clock that never ticks.
// Element awakened: Patience (aether). Unique boss: the Clock Watcher → wakes up as
// Kenji Okabe. Dream friend: Isolde, the Winter Keeper.
// =====================================================================================
export const FROZEN_EXPANSE: ContentPack = {
  id: 'frozen_expanse',
  zones: {
    frozen_expanse: {
      id: 'frozen_expanse', world: 'veil', theme: 'frozen_expanse', mirror: 'aether_spire',
      name: 'The Frozen Clocktower', subtitle: 'The Dream · Snow where time has stopped',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'expanse_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'isolde', label: 'Isolde', kind: 'npc', pos: [-6, 3], npc: 'npc:isolde', scene: 'isolde_meet', sceneAfter: [
          { when: { flag: 'met_isolde' }, scene: 'isolde_again' },
          { when: { all: [{ any: [{ flag: 'eternal_witness_defeated' }, { flag: 'eternal_witness_remembered' }] }, { notFlag: 'isolde_joined' }] }, scene: 'isolde_joins' },
        ], repeatable: true },
        { id: 'unticking_clock', label: 'The Stopped Clock', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'unticking_clock', scene: 'unticking_clock_again', repeatable: true },
        { id: 'frozen_footprints', label: 'Frozen Footprints', kind: 'evidence', pos: [2.5, 3.2], scene: 'frozen_footprints', repeatable: true },
        { id: 'rime_sentinel', label: 'Snowman Sentry', kind: 'encounter', pos: [5, -0.5], encounter: 'rime_sentinel_watch', repeatable: true },
        { id: 'witness_glacier', label: 'The Clocktower', kind: 'boss', pos: [9.5, 0], encounter: 'eternal_witness', hiddenWhen: { flag: 'eternal_witness_remembered' } },
        { id: 'witness_rest', label: 'The First Thaw', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'eternal_witness_remembered' }, scene: 'first_thaw', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'rime_tear', label: 'A Frosty Doorway', kind: 'portal', pos: [10, 3.2], scene: 'expanse_enter', travel: { world: 'veil', zone: 'frozen_expanse' }, repeatable: true },
      { id: 'stopped_clocks_window', label: 'Window of Stopped Clocks', kind: 'evidence', pos: [-9, 0.5], scene: 'stopped_clocks_window', repeatable: true },
      { id: 'clock_stall', label: 'Watch-Repair Shop', kind: 'npc', pos: [-2.5, 3.2], npc: 'npc:timekeeper', requires: { flag: 'eternal_witness_remembered' }, scene: 'timekeeper_meeting', sceneAfter: [
        { when: { flag: 'met_timekeeper' }, scene: 'timekeeper_again' },
        { when: { all: [{ flag: 'met_timekeeper' }, { evidence: 'kept_moment' }, { notFlag: 'timekeeper_joined' }] }, scene: 'timekeeper_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    rime_sentinel_watch: {
      id: 'rime_sentinel_watch', enemy: 'rime_sentinel', tier: 'standard', startReality: 'veil',
      minigame: { type: 'shadowPursuit', reward: { evidence: 'sentinel_winding', combatBuff: 'rounds_learned' }, pitch: 'Mochi has spotted its patrol. Sneak after it and see who winds it up? (~20 seconds, optional)' },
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
    rounds_learned: { name: 'Patrol Learned', text: 'You know where its wind-up key is. It starts Off guard (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    moment_seen: { name: 'The Moment, Seen', text: 'You saw the moment it guards, and it can\'t stop looking. It starts Chilly (2).', enemyStatus: { status: 'chill', stacks: 2 } },
  },
  enemies: {
    rime_sentinel: {
      id: 'rime_sentinel', name: 'Snowman Sentry', title: 'Guard of Kept Things', realm: 'The Dream: The Frozen Clocktower', tier: 'standard', maxHp: 60,
      model: 'creature:rime_sentinel', affinities: ['frost', 'aether'],
      realities: {
        veil: { tags: ['construct', 'frozen'], resist: { frost: -0.5 }, description: 'A frozen guard of packed snow, with a little lantern for a heart. Cold makes it thicker: 🧊 Calm heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, it\'s a snowman still standing Downtown in summer. Nobody knows why it won\'t melt.' },
      },
      phases: [{ id: 'rounds', name: 'The Patrol', hpBelow: 1, pattern: ['rime_strike', 'frost_lock', 'rime_strike', 'rewind_ice'] }],
      intents: {
        rime_strike: { id: 'rime_strike', name: 'Snowball Punch', tags: ['attack'], damage: 8, telegraph: 'It swings a fist of packed snow: 8 damage.' },
        frost_lock: { id: 'frost_lock', name: 'Freeze Frame', tags: ['charging', 'freezing'], telegraph: 'Its key winds tight, freezing the moment. Next turn: Big Crack (16). (Freezing)', followUp: 'shatter_instant' },
        shatter_instant: { id: 'shatter_instant', name: 'Big Crack', tags: ['attack'], damage: 16, telegraph: 'Big Crack: 16 damage.' },
        rewind_ice: { id: 'rewind_ice', name: 'Patch Up', tags: ['defend', 'freezing'], block: 8, heal: 6, telegraph: 'Its cracks seal up as if they never happened: 8 Block, heals 6. (Freezing)' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its snow is thinnest near its lantern heart, and it keeps its back to warm light.', description: 'Thin snow: ☕ Warmth deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['freezing'], description: '⚡ Spark while it freezes jolts its key forward a tick: the freeze fails, and it gets Dizzy.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['sentinel_winding'], anomalyText: 'The quiet catches on something behind it: a key, turning, turning...', description: 'The Clock Watcher winds its key. 🌙 Quiet in the Dream stops the winding: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['sentinel_winding', 'kept_moment'],
        actionName: 'End Its Shift', actionCost: 1, hpBelow: 1,
        description: 'The sentry isn\'t a soldier. It\'s one frozen "not yet" from the Clock Watcher. Warmth lets its shift end.',
        resultText: 'Warmth spreads over its snow. Its key slows... and, for the first time, stops by itself.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Send It Home', hpBelow: 1, text: 'It sets down its lantern and melts into water. Somewhere, a clock moves forward one second.' },
      },
      visualClues: ['Its snow is thinnest around its lantern heart', 'A wind-up key in its back, still turning'],
      narrativeClues: ['Every sentry is wound by the same hands'],
      discoveryConditions: ['Obvious: hit it with ☕ Warmth', 'Timing: ⚡ Spark while it freezes', 'Secret: learn about the wind-up key (Follow the Trail, the Frozen Footprints, or Mochi)', 'The Real Problem: the wind-up key + the moment it keeps'],
      combatObservations: [],
      mochiClue: { evidence: 'sentinel_winding', text: 'Mochi sniffs the key in its back. "Same hands wind this every time. Old hands. They smell like oil and cold tea."' },
      lootTable: 'rime_sentinel',
      adaptive: { threshold: 4, mult: 0.75, text: 'It packs on more snow wherever you keep hitting.' },
    },
    eternal_witness: {
      id: 'eternal_witness', name: 'The Clock Watcher', title: 'Keeper of One Moment', realm: 'The Dream: The Frozen Clocktower', tier: 'boss', maxHp: 145,
      model: 'creature:eternal_witness', affinities: ['frost', 'aether'],
      realities: {
        veil: { tags: ['arcane', 'frozen', 'ancient'], resist: { frost: -0.5 }, description: 'A tall figure of ice, its face a clock with no hands. It has watched one moment for ages. Cold feeds it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, it\'s a faint old man holding a pocket watch up to the light: harder to hurt (x0.7), weaker hits (x0.7).' },
      },
      phases: [
        { id: 'vigil', name: 'The Long Watch', hpBelow: 1, pattern: ['glacial_gaze', 'rime_mantle', 'hold_the_moment'] },
        { id: 'nothing_ends', name: 'Nothing Ends', hpBelow: 0.55, pattern: ['frozen_hour', 'hold_the_moment', 'glacial_gaze', 'keep_vigil'], regenPerTurn: 6, enterText: 'It turns every wound back to the moment before. Nothing may end. Not even this.' },
      ],
      intents: {
        glacial_gaze: { id: 'glacial_gaze', name: 'Icy Stare', tags: ['attack'], damage: 12, telegraph: 'Its handless face turns to you: 12 damage.' },
        rime_mantle: { id: 'rime_mantle', name: 'Glass Case', tags: ['defend', 'arcane'], block: 14, telegraph: 'Ice closes over it like a glass case: 14 Block. (Magic)' },
        hold_the_moment: { id: 'hold_the_moment', name: 'Hold the Moment', tags: ['charging', 'stasis'], telegraph: 'Time stops, snow hanging in the air. Next turn: Forever (24). (Frozen time)', followUp: 'eternal_instant' },
        eternal_instant: { id: 'eternal_instant', name: 'Forever', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Forever: 24 damage.' },
        frozen_hour: { id: 'frozen_hour', name: 'The Frozen Hour', tags: ['attack', 'arcane'], damage: 10, telegraph: 'An hour of cold, all at once: 10 damage. (Magic)' },
        keep_vigil: { id: 'keep_vigil', name: 'Keep Watch', tags: ['defend'], block: 10, heal: 8, telegraph: 'It turns to a woman frozen in the ice and guards her: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Its glass face is covered in hairline cracks that crackle when the northern lights flicker.', description: 'Cracked glass: ⚡ Spark deals x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['stasis'], description: '☕ Warmth while time stands still melts the moment: no Forever, and it gets Dizzy.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['kept_moment', 'isolde_vow'], anomalyText: 'The warmth makes the ice drip. For a heartbeat, something in it moves...', description: 'It won\'t let one moment end. ☕ Warmth in the Dream thaws its watch: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'aether', reality: 'veil', requiresEvidence: ['okabe_ticket', 'kept_moment', 'witness_vigil'],
        actionName: 'Let the Clock Tick', actionCost: 2, hpBelow: 0.7,
        description: 'The Clock Watcher is Kenji Okabe, who fixes watches. He once marked every ECHO memory "forever", because he couldn\'t let one minute end.',
        resultText: 'You give the stopped clock one tick. Just one. It flinches, then listens. "...That sound. I\'d forgotten it. Tick."',
        removesResist: ['frost'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Moment End', hpBelow: 0.35, text: 'In the ice, the woman at the window finishes her laugh. The ice lets go of her, and of him. An old man stands in the meltwater, his watch ticking.' },
      },
      visualClues: ['Hairline cracks across its glass face', 'Time stops before its biggest hit', 'It keeps turning back to a woman frozen in the ice'],
      narrativeClues: ['A window full of clocks Downtown, all stopped at 4:47', 'The frozen moment behind the Stopped Clock', 'Isolde\'s Winter Keeper promise'],
      discoveryConditions: ['Obvious: hit it with ⚡ Spark', 'Timing: ☕ Warmth while time stands still', 'Secret: the Stopped Clock, or Isolde\'s promise', 'The Real Problem: the stopped clocks + the kept moment + who it guards'],
      combatObservations: [
        { id: 'witness_vigil_obs', when: { type: 'intentSeen', intent: 'keep_vigil' }, evidence: 'witness_vigil', text: 'It turns its back on you to stand over the frozen woman. It isn\'t guarding the ice. It\'s guarding her.' },
        { id: 'witness_vigil_obs2', when: { type: 'statusInReality', status: 'burn', reality: 'veil' }, evidence: 'witness_vigil', text: 'As the ice drips, it whispers: "Not yet, Hana. Don\'t finish laughing. If you finish, it\'s over."' },
      ],
      mochiClue: { evidence: 'witness_vigil', text: 'Mochi stares into the ice, tail low. "There\'s a lady in there, mid-laugh. He keeps checking on her. Like you check on me asleep."' },
      lootTable: 'eternal_witness',
      reawakening: { characterId: 'timekeeper', humanIdentity: 'Kenji Okabe' },
      adaptive: { threshold: 5, mult: 0.75, text: 'It rewinds the ice wherever you keep hitting.' },
      aspect: 'aspect_time',
    },
  },
  evidence: {
    sentinel_winding: {
      id: 'sentinel_winding', title: 'The Wind-Up Key', category: 'environment', world: 'veil', relatesTo: ['rime_sentinel', 'eternal_witness'],
      text: 'Every sentry has a wind-up key, and footprints lead from the Clocktower to each one. The Clock Watcher winds them all. 🌙 Quiet stops the winding.',
      sources: ['Follow the Trail before fighting a Snowman Sentry', 'The Frozen Footprints in the Frozen Clocktower', 'Mochi\'s Sniff during a Snowman Sentry fight'],
    },
    kept_moment: {
      id: 'kept_moment', title: 'The Kept Moment', category: 'history', world: 'veil', relatesTo: ['rime_sentinel', 'eternal_witness'],
      text: 'Behind the Stopped Clock, the ice holds one moment in three layers: a woman about to laugh, the laugh arriving, and where it should end, only more ice.',
      sources: ['Solve the Stopped Clock in the Frozen Clocktower'],
    },
    isolde_vow: {
      id: 'isolde_vow', title: 'The Winter Keepers\' Promise', category: 'conversation', world: 'veil', relatesTo: ['eternal_witness'],
      text: 'Isolde\'s promise: "We keep the snow until the spring can carry it." Keep things only until it\'s time to let go. Warmth, not force, ends a winter.',
      sources: ['Talk to Isolde in the Frozen Clocktower'],
    },
    okabe_ticket: {
      id: 'okabe_ticket', title: 'Okabe Watch Repair: Closed', category: 'history', world: 'kasumi', relatesTo: ['eternal_witness'],
      text: 'A closed shop Downtown, full of clocks all stopped at 4:47. An old ECHO badge for Kenji Okabe is taped inside. A sign: "No calendars. Come back when it\'s time."',
      sources: ['The Window of Stopped Clocks, Downtown'],
    },
    witness_vigil: {
      id: 'witness_vigil', title: 'Who the Clock Watcher Guards', category: 'behaviour', world: 'veil', relatesTo: ['eternal_witness'],
      text: 'The Clock Watcher turns from the fight to guard one woman in the ice, mid-laugh. It isn\'t hoarding the past. It won\'t let her moment end.',
      sources: ['Watch it Keep Watch, or make it Heated in the Dream', 'Mochi\'s Sniff during its fight'],
    },
  },
  scenes: {
    expanse_enter: {
      id: 'expanse_enter', cinematic: true, title: 'The Frozen Clocktower',
      lines: [
        { speaker: 'narrator', text: 'Behind an office tower, a frosty doorway. Beyond: endless snow, and moments frozen in ice. A dropped cup. A wave.' },
        { speaker: 'mochi', text: 'It\'s COLD. My paws are complaining. ...Is that a sandwich in the ice? Somebody never ate that. Tragic.', mood: 'hungry' },
        { speaker: 'narrator', text: 'A huge clock with no hands hangs above. You remember your parent\'s watch, stopped at 03:12. It becomes a card: ⏳ PATIENCE.' },
        { speaker: 'mochi', text: 'Time stuff. Great. Can it make dinner come sooner? Ask the card.', mood: 'smug' },
      ],
      effects: [{ type: 'card', cardId: 'stopped_clock', count: 2 }, { type: 'flag', key: 'awakened_aether', value: true }],
    },
    stopped_clocks_window: {
      id: 'stopped_clocks_window', title: 'Window of Stopped Clocks',
      lines: [
        { speaker: 'narrator', text: 'A tiny shop squeezed between office towers: OKABE WATCH REPAIR. Behind dusty glass, a hundred clocks. Every one says 4:47.' },
        { speaker: 'narrator', text: 'Taped inside: an old ECHO badge, KENJI OKABE, and a neat handwritten sign. "No calendars. Come back when it\'s time."' },
        { speaker: 'mochi', text: 'A hundred clocks and not one knows when lunch is. I don\'t trust this man. ...I want to meet him.', mood: 'alert' },
      ],
      effects: [{ type: 'evidence', id: 'okabe_ticket' }],
    },
    isolde_meet: {
      id: 'isolde_meet', title: 'Isolde, Winter Keeper',
      lines: [
        { speaker: 'isolde', text: 'Stop! Don\'t step there. That snowdrift is someone\'s Tuesday. ...You\'re warm. Nobody here has been warm in ages.' },
        { speaker: 'you', text: 'Who are you?' },
        { speaker: 'isolde', text: 'Isolde, the last Winter Keeper. Our promise: "We keep the snow until the spring can carry it."' },
        { speaker: 'isolde', text: 'Then the Clock Watcher came, and spring never did. Force won\'t end this winter. Only warmth ever has.' },
        { speaker: 'mochi', text: 'Icicle crown, and she told you where not to step. Two things I respect. I\'ll allow her.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_isolde', value: true }, { type: 'evidence', id: 'isolde_vow' }, { type: 'relationship', character: 'isolde', deltas: { trust: 1, understanding: 1 }, memory: 'She stopped you stepping on someone\'s Tuesday.' }],
    },
    isolde_again: {
      id: 'isolde_again',
      lines: [
        { speaker: 'isolde', text: 'The sentries walk the same rounds they walked a thousand years ago. Someone winds them. You know who.' },
        { speaker: 'isolde', text: 'Remember the promise. Keep things until it\'s time to let go. Bring warmth, not a hammer.' },
      ],
      effects: [{ type: 'evidence', id: 'isolde_vow' }],
    },
    isolde_joins: {
      id: 'isolde_joins', cinematic: true, title: 'Spring Comes',
      lines: [
        { speaker: 'isolde', text: 'Listen. Dripping. The ice is dripping. I\'ve never heard that sound in my life.' },
        { speaker: 'isolde', text: 'Spring is here. My promise is done. So I\'ll keep something else: you. Until you don\'t need keeping.' },
        { speaker: 'isolde', text: '...That sounded less strange in my head.' },
        { speaker: 'mochi', text: 'She\'s coming! She can keep my snacks cold. That\'s a job. I\'m giving her a job.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'isolde_joined', value: true }, { type: 'recruit', character: 'isolde' }, { type: 'relationship', character: 'isolde', deltas: { trust: 3, attachment: 2 }, memory: 'Her promise ended, and she chose to walk beside you.' }, { type: 'quest', id: 'q_isolde', step: 'joined' }],
    },
    unticking_clock_again: {
      id: 'unticking_clock_again',
      lines: [{ speaker: 'narrator', text: 'Behind the Stopped Clock, the woman is still about to laugh. Where the moment should end, there\'s still only ice.' }],
    },
    unticking_clock_solved: {
      id: 'unticking_clock_solved', title: 'The Stopped Clock',
      lines: [
        { speaker: 'narrator', text: 'The dials click. The clock face swings open like a door. Behind it, the ice is clear as glass.' },
        { speaker: 'narrator', text: 'A woman at a kitchen window, about to laugh. The laugh, arriving. And where it should end, only more ice.' },
        { speaker: 'mochi', text: 'He froze her mid-laugh. Saddest thing I\'ve seen, and I once saw a sandwich fall in a fountain.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'kept_moment' }],
    },
    frozen_footprints: {
      id: 'frozen_footprints', title: 'Frozen Footprints',
      lines: [
        { speaker: 'narrator', text: 'Old, careful footprints, frozen solid, walked over and over. They lead from the Clocktower to every sentry, and back.' },
        { speaker: 'narrator', text: 'At each spot, the snow is scuffed where someone stood and turned a key.' },
        { speaker: 'mochi', text: 'Same feet every time, winding every guard by hand. Very devoted or very lonely. Usually both.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'sentinel_winding' }],
    },
    sentinel_intro: {
      id: 'sentinel_intro',
      lines: [{ speaker: 'mochi', text: 'A snowman guarding... more snow. I respect commitment. I do not respect being kept from that sandwich.', mood: 'alert' }],
    },
    sentinel_down: {
      id: 'sentinel_down',
      lines: [{ speaker: 'narrator', text: 'The snowman crumbles. Its key keeps turning, and far off, footsteps head its way. Another will be wound by morning.' }],
    },
    sentinel_rests: {
      id: 'sentinel_rests',
      lines: [{ speaker: 'mochi', text: 'It just wanted someone to say the shift was over. Honestly? Same.', mood: 'wise' }],
    },
    witness_intro: {
      id: 'witness_intro', cinematic: true, title: 'THE CLOCK WATCHER',
      lines: [
        { speaker: 'witness', text: 'Hush. Don\'t move. Every moment that moves is a moment that ends. And every end is a loss.' },
        { speaker: 'witness', text: 'I have watched this one for ages. I will keep yours too. Safe. Forever.' },
        { speaker: 'mochi', text: 'That\'s not "safe." That\'s a freezer. Nobody likes the back of the freezer.', mood: 'alert' },
      ],
    },
    witness_fallen: {
      id: 'witness_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Clock Watcher shatters into snow. The ice doesn\'t melt. The woman inside is still about to laugh.' },
        { speaker: 'mochi', text: 'He was guarding a lady at a window. We never asked who she was.', mood: 'sad' },
      ],
    },
    witness_remembered: {
      id: 'witness_remembered', cinematic: true, title: 'WAKING UP',
      lines: [
        { speaker: 'witness', text: 'Kenji Okabe. I fixed watches. Then ECHO hired me to date every memory. I wrote "forever" on them all.' },
        { speaker: 'witness', text: 'Hana laughed at something I said, at the kitchen window, at 4:47. The next week, she was gone.' },
        { speaker: 'witness', text: 'I stopped every clock I owned, and came here to keep that minute forever.' },
        { speaker: 'witness', text: 'A moment you won\'t let end isn\'t a memory. It\'s a cage. She\'d have laughed at me for that.' },
        { speaker: 'narrator', text: 'The ice sighs. Downtown, an old man wakes at his workbench, and every clock in his shop ticks at once.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_time' }],
    },
    first_thaw: {
      id: 'first_thaw',
      lines: [
        { speaker: 'narrator', text: 'Where the Clocktower stood, meltwater runs. The moments finish: a cup lands, a wave ends, a candle goes out.' },
        { speaker: 'isolde', text: 'The first thaw. My grandmother told me about it. I thought she made it up so I\'d sleep.' },
        { speaker: 'mochi', text: 'The sandwich is free. Nobody look at me. I\'m not going to do anything about the sandwich.', mood: 'hungry' },
      ],
      effects: [{ type: 'flag', key: 'isolde_saw_thaw', value: true }],
    },
    timekeeper_meeting: {
      id: 'timekeeper_meeting', cinematic: true, title: 'The Watch-Repair Shop',
      lines: [
        { speaker: 'narrator', text: 'The little shop is open again. An old man in a cardigan mends a watch. A hundred clocks tick.' },
        { speaker: 'timekeeper', text: 'No appointments, sorry. No calendar either. Calendars tell you what\'s going to end. ...Kenji Okabe. I fix things that tick.' },
        { speaker: 'timekeeper', text: 'I keep dreaming of a window, and someone about to laugh. I wake before she does. Why?' },
        { speaker: 'mochi', text: 'He smells like oil and cold tea, like the footprints. He\'s nicer when he\'s not made of ice.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'met_timekeeper', value: true }, { type: 'relationship', character: 'timekeeper', deltas: { understanding: 2, trust: 1 }, memory: 'He fixes watches for free if you promise to let them run down someday.' }, { type: 'quest', id: 'q_timekeeper', step: 'met' }],
    },
    timekeeper_again: {
      id: 'timekeeper_again',
      lines: [{ speaker: 'timekeeper', text: 'Still the window, and the laugh I never hear finish. If you learn what happened, tell me. Take your time.' }],
    },
    timekeeper_joins: {
      id: 'timekeeper_joins', cinematic: true, title: '4:48',
      lines: [
        { speaker: 'you', text: 'She finished laughing. In the ice. It let her finish.' },
        { speaker: 'timekeeper', text: '...Hana. I said something silly about the toaster, and she laughed. Then it was 4:48, and the kettle boiled.' },
        { speaker: 'timekeeper', text: 'And the day went on. I\'d forgotten the day went on.' },
        { speaker: 'timekeeper', text: 'ECHO marked every memory "forever" because I told them to. Let me help teach them how to end.' },
      ],
      effects: [{ type: 'flag', key: 'timekeeper_joined', value: true }, { type: 'recruit', character: 'timekeeper' }, { type: 'relationship', character: 'timekeeper', deltas: { trust: 3, understanding: 3 }, memory: 'You told him the moment was allowed to end.' }, { type: 'quest', id: 'q_timekeeper', step: 'joined' }],
    },
  },
  speakers: {
    isolde: { name: 'Isolde', color: '#9fe0ff', portrait: '❄️' },
    witness: { name: 'The Clock Watcher', color: '#d8d0ff', portrait: '🕰️' },
    timekeeper: { name: 'Kenji Okabe', color: '#c9a7ff', portrait: '⌚' },
  },
  characters: {
    timekeeper: {
      id: 'timekeeper', name: 'Kenji Okabe', world: 'kasumi', role: 'Fixes watches in a tiny shop. Was the Clock Watcher.', color: '#c9a7ff',
      silhouette: 'Stooped and neat, a holey cardigan, a magnifying eyepiece on a chain, a pocket watch that ticks a bit too loudly', romanceOpen: true,
      weights: { trust: 1.1, attachment: 0.8, understanding: 1.5, compatibility: 0.7 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Won\'t be hurried or scheduled. Still grieving, and will say so. Needs honesty about endings. Can stay a dear friend.', inSlice: true,
      bio: 'Kenji fixed watches, then marked every ECHO memory "forever", then froze one minute as the Clock Watcher. Now he mends watches Downtown, owns no calendar, and lets his clocks run down.',
      combat: {
        title: 'Watchmaker', element: 'aether', model: 'npc:timekeeper',
        passive: { text: 'Steady hands: +1 ⏳ power, +1 starting Energy.', stats: { power: { aether: 1 }, resonance: 1 } },
        ability: { name: 'One More Minute', text: 'Delay its move. Gain 6 Block.', cooldown: 3, line: 'Wait. Not yet. Just one more minute.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 6 }] },
        combo: { element: 'frost', name: 'Freeze Frame', text: 'After a 🧊 card: stop a charging attack. Draw 1.', effects: [{ kind: 'interrupt', tags: ['charging'] }, { kind: 'draw', amount: 1 }] },
        bond: { stage: 'trust', text: 'Trust: One More Minute also gives 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['okabe_minute'],
      },
    },
    isolde: {
      id: 'isolde', name: 'Isolde', world: 'veil', role: 'Winter Keeper', color: '#9fe0ff',
      silhouette: 'Pale and tall, a crown of icicles, a long white coat with a lantern of northern lights at the hip', romanceOpen: true,
      weights: { trust: 1.2, attachment: 1.1, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Formal and careful at first; hates being called cold. Won\'t be rushed past grief for her people. Loves warm things: food, hands, Mochi.', inSlice: true,
      bio: 'The last Winter Keeper, who kept the snow until spring could carry it. The Clock Watcher stopped the spring. Now the snow is moving again, and so is she.',
      combat: {
        title: 'Northern Lights Guard', element: 'radiance', model: 'npc:isolde',
        passive: { text: 'The northern lights answer her: +2 ☀️ power.', stats: { power: { radiance: 2 } } },
        ability: { name: 'Northern Lantern', text: 'Deal 6 ☀️. Off guard 1.', cooldown: 2, line: 'Look. There it is. In the light, it can\'t hide.', effects: [{ kind: 'damage', amount: 6, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        combo: { element: 'ember', name: 'Spring Thaw', text: 'After a ☕ card: deal 10. Gain 4 Block.', effects: [{ kind: 'damage', amount: 10 }, { kind: 'block', amount: 4 }] },
        bond: { stage: 'trust', text: 'Trust: Northern Lantern also shows its next 2 moves.', effects: [{ kind: 'reveal', turns: 2 }] },
        cards: ['isolde_aurora'],
      },
    },
  },
  cards: {
    okabe_minute: {
      id: 'okabe_minute', name: 'A Minute More', element: 'aether', discipline: 'memory', cost: 1, rarity: 'rare', companion: 'timekeeper',
      origin: 'Kenji\'s workbench, the first morning his clocks ran again.', memory: 'A pocket watch, ticking, allowed to run down.', personality: 'Patient. Gentle. A little stubborn.',
      faces: {
        kasumi: { text: 'Gain 7 Block. Draw 1. +1 Energy.', effects: [{ kind: 'block', amount: 7 }, { kind: 'draw', amount: 1 }, { kind: 'resonance', amount: 1 }] },
        veil: { text: 'Delay its move. Deal 6 ⏳.', effects: [{ kind: 'delay' }, { kind: 'damage', amount: 6, element: 'aether' }] },
      },
    },
    isolde_aurora: {
      id: 'isolde_aurora', name: 'Winter Lantern', element: 'radiance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'isolde',
      origin: 'The lantern the Winter Keepers carried to light spring home.', memory: 'Northern lights in a jar, kept only until needed.', personality: 'Cool. Clear. Secretly warm.',
      faces: {
        kasumi: { text: 'Deal 5 ☀️. See 2 moves. Gain 4 Block.', effects: [{ kind: 'damage', amount: 5, element: 'radiance' }, { kind: 'reveal', turns: 2 }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 8 ☀️. Off guard 1.', effects: [{ kind: 'damage', amount: 8, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    witness_last_tick: {
      id: 'witness_last_tick', name: 'The Moment Ends', element: 'aether', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'timekeeper',
      origin: 'The Clock Watcher\'s last watch, given up freely.', memory: 'A laugh at a kitchen window, finished at last. 4:48.', personality: 'Huge. Still. At peace.',
      faces: {
        kasumi: { text: 'Draw 2. +2 Energy. Gain 8 Block.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 2 }, { kind: 'block', amount: 8 }] },
        veil: { text: 'Delay its move. Deal 12 ⏳. Pause.', effects: [{ kind: 'delay' }, { kind: 'damage', amount: 12, element: 'aether' }, { kind: 'preserve' }] },
      },
    },
  },
  items: {
    glacier_mantle: { id: 'glacier_mantle', name: 'Snow Cloak', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 2 }, description: 'A cloak of blue ice that never drips. Somehow warm inside.' },
    icicle_rapier: { id: 'icicle_rapier', name: 'Icicle', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { frost: 2, aether: 1 } }, description: 'A long icicle, frozen the instant it formed. Still a little warm in the middle.' },
    hourglass_ring: { id: 'hourglass_ring', name: 'Egg-Timer Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'rare', base: { power: { aether: 2 } }, description: 'The sand never finishes falling. Shake it and it starts over.' },
    unticking_heart: { id: 'unticking_heart', name: 'The Handless Watch', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { aether: 3, frost: 1 }, maxHp: 8 }, description: 'The Clock Watcher\'s pocket watch, with no hands and cold as ice. It has quietly started to tick.', living: { tracks: 'element', element: 'aether', label: 'Grows each time you play a ⏳ card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    stilled_rime: { name: 'Still Snow', description: 'Snow that never finished falling. It hangs in the jar.', rarity: 'uncommon' },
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
      kasumiView: 'Awake, it\'s a frozen station clock behind an office tower. A brass plate lists four chimes: 🌅 "just before" · 🔔 "it happens" · 🕯 "it ends" · ❄ "it\'s kept". Three dials sit below.',
      veilView: 'In the Dream, the clock is set in ice. Behind it, one moment in three layers, oldest first: a woman about to laugh; the laugh arriving; and where it should end, only more ice. Kept.',
      dials: [['❄', '🔔', '🕯', '🌅'], ['❄', '🔔', '🕯', '🌅'], ['❄', '🔔', '🕯', '🌅']],
      solution: [3, 1, 0],
      solvedScene: 'unticking_clock_solved',
    },
  },
  quests: [
    { id: 'q_isolde', title: 'The Last Winter Keeper', kind: 'personal', character: 'isolde', available: { flag: 'met_isolde' },
      steps: [
        { id: 'free', text: 'Free the Frozen Clocktower from the Clock Watcher (beat it or make peace)', done: { any: [{ flag: 'eternal_witness_defeated' }, { flag: 'eternal_witness_remembered' }] } },
        { id: 'joined', text: 'Talk to Isolde in the snow', done: { flag: 'isolde_joined' } },
        { id: 'thaw', text: 'See the first thaw where the Clocktower stood', done: { flag: 'isolde_saw_thaw' } },
      ] },
    { id: 'q_timekeeper', title: '4:48', kind: 'personal', character: 'timekeeper', available: { flag: 'met_timekeeper' },
      steps: [
        { id: 'moment', text: 'Find out what happened at the window (the Stopped Clock)', done: { evidence: 'kept_moment' } },
        { id: 'joined', text: 'Tell Kenji the moment was allowed to end', done: { flag: 'timekeeper_joined' } },
      ] },
  ],
};
