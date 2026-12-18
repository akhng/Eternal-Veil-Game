import type { ContentPack } from './types';

// =====================================================================================
// THE FROZEN EXPANSE — sixth realm of the Veil. Preservation taken too far: a glacier
// where every moment is kept and nothing is allowed to end, watched by a clock that
// never ticks. Element awakened: Aether. Unique boss: the Eternal Witness →
// Reawakening: The Timekeeper. Veil sidekick: Isolde, the Winter Keeper.
// =====================================================================================
export const FROZEN_EXPANSE: ContentPack = {
  id: 'frozen_expanse',
  zones: {
    frozen_expanse: {
      id: 'frozen_expanse', world: 'veil', theme: 'frozen_expanse', mirror: 'aether_spire',
      name: 'The Frozen Expanse', subtitle: 'The Veil · Sixth of the Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'expanse_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'isolde', label: 'Isolde', kind: 'npc', pos: [-6, 3], npc: 'npc:isolde', scene: 'isolde_meet', sceneAfter: [
          { when: { flag: 'met_isolde' }, scene: 'isolde_again' },
          { when: { all: [{ any: [{ flag: 'eternal_witness_defeated' }, { flag: 'eternal_witness_remembered' }] }, { notFlag: 'isolde_joined' }] }, scene: 'isolde_joins' },
        ], repeatable: true },
        { id: 'unticking_clock', label: 'The Unticking Clock', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'unticking_clock', scene: 'unticking_clock_again', repeatable: true },
        { id: 'frozen_footprints', label: 'Frozen Footprints', kind: 'evidence', pos: [2.5, 3.2], scene: 'frozen_footprints', repeatable: true },
        { id: 'rime_sentinel', label: 'Rime Sentinel', kind: 'encounter', pos: [5, -0.5], encounter: 'rime_sentinel_watch', repeatable: true },
        { id: 'witness_glacier', label: 'The Glacier of Hours', kind: 'boss', pos: [9.5, 0], encounter: 'eternal_witness', hiddenWhen: { flag: 'eternal_witness_remembered' } },
        { id: 'witness_rest', label: 'The First Thaw', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'eternal_witness_remembered' }, scene: 'first_thaw', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'rime_tear', label: 'A Frosted Tear', kind: 'portal', pos: [10, 3.2], scene: 'expanse_enter', travel: { world: 'veil', zone: 'frozen_expanse' }, repeatable: true },
      { id: 'stopped_clocks_window', label: 'Window of Stopped Clocks', kind: 'evidence', pos: [-9, 0.5], scene: 'stopped_clocks_window', repeatable: true },
      { id: 'clock_stall', label: 'Clock-Repair Stall', kind: 'npc', pos: [-2.5, 3.2], npc: 'npc:timekeeper', requires: { flag: 'eternal_witness_remembered' }, scene: 'timekeeper_meeting', sceneAfter: [
        { when: { flag: 'met_timekeeper' }, scene: 'timekeeper_again' },
        { when: { all: [{ flag: 'met_timekeeper' }, { evidence: 'kept_moment' }, { notFlag: 'timekeeper_joined' }] }, scene: 'timekeeper_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    rime_sentinel_watch: {
      id: 'rime_sentinel_watch', enemy: 'rime_sentinel', tier: 'standard', startReality: 'veil',
      minigame: { type: 'shadowPursuit', reward: { evidence: 'sentinel_winding', combatBuff: 'rounds_learned' }, pitch: 'Mochi has spotted its patrol route. Slip past the frozen lanterns and follow it back to where it is wound? (~20 seconds, optional)' },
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
    rounds_learned: { name: 'Rounds Learned', text: 'You know where its winding key turns: it starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    moment_seen: { name: 'The Moment, Seen', text: 'You have seen the moment it guards. It cannot stop looking at it: it starts Chilled (2).', enemyStatus: { status: 'chill', stacks: 2 } },
  },
  enemies: {
    rime_sentinel: {
      id: 'rime_sentinel', name: 'Rime Sentinel', title: 'Keeper of the Kept', realm: 'The Veil — The Frozen Expanse', tier: 'standard', maxHp: 60,
      model: 'creature:rime_sentinel', affinities: ['frost', 'aether'],
      realities: {
        veil: { tags: ['construct', 'frozen'], resist: { frost: -0.5 }, description: 'A guard of packed ice and clockwork, a frozen lantern where its heart should be. Cold only thickens its armour: Frost heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'In Kasumi-9 it is a glitching ECHO projection of a security guard with a frosted-over visor, still doing its rounds.' },
      },
      phases: [{ id: 'rounds', name: 'The Rounds', hpBelow: 1, pattern: ['rime_strike', 'frost_lock', 'rime_strike', 'rewind_ice'] }],
      intents: {
        rime_strike: { id: 'rime_strike', name: 'Rime Strike', tags: ['attack'], damage: 8, telegraph: 'It raises a fist of packed ice — 8 damage.' },
        frost_lock: { id: 'frost_lock', name: 'Frost Lock', tags: ['charging', 'freezing'], telegraph: 'Its clockwork winds tight, freezing the moment — next turn: Shatter Instant (16). (Freezing)', followUp: 'shatter_instant' },
        shatter_instant: { id: 'shatter_instant', name: 'Shatter Instant', tags: ['attack'], damage: 16, telegraph: 'Shatter Instant — 16 damage.' },
        rewind_ice: { id: 'rewind_ice', name: 'Rewind the Ice', tags: ['defend', 'freezing'], block: 8, heal: 6, telegraph: 'Its cracks seal as if they never happened — gains 8 Block and heals 6. (Freezing)' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its ice is thinnest near its lantern-heart, and it keeps its back to the warm glow of the Spire.', description: 'Thin ice: Ember deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['freezing'], description: 'Volt while it freezes jolts its clockwork forward a tick: the moment slips, the freeze fails and it is Staggered.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['sentinel_winding'], anomalyText: 'The Void catches on something behind it — a key, turning, turning...', description: 'It runs on a winding key the Witness turns: Void in the Veil cuts the winding — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'ember', reality: 'veil', requiresEvidence: ['sentinel_winding', 'kept_moment'],
        actionName: 'Let the Watch End', actionCost: 1, hpBelow: 1,
        description: 'A Rime Sentinel is not a soldier. It is one of the Witness\'s refusals — a single "not yet" frozen into a guard. Warmth lets its watch end.',
        resultText: 'Warmth spreads across its ice. Its winding key slows... and, for the first time, stops on its own.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Relieve It of Duty', hpBelow: 1, text: 'The sentinel sets down its frozen lantern and kneels. The ice runs off it as water. Somewhere, a clock you cannot see moves forward one second.' },
      },
      visualClues: ['Its ice is thinnest around its lantern-heart', 'A winding key in its back, still turning'],
      narrativeClues: ['Every sentinel is wound by the same hand'],
      discoveryConditions: ['Surface: hit it with Ember', 'Behaviour: Volt while it freezes', 'Primary: learn about the winding key (Shadow Pursuit, the Frozen Footprints, or Mochi)', 'Origin: the winding key + the moment it keeps'],
      combatObservations: [],
      mochiClue: { evidence: 'sentinel_winding', text: 'Mochi circles behind it and sniffs the key in its back. "Someone keeps winding this. Same hands every time. Old hands. They smell like oil and cold tea."' },
      lootTable: 'rime_sentinel',
      adaptive: { threshold: 4, mult: 0.75, text: 'It freezes a thicker layer over wherever you keep hitting.' },
    },
    eternal_witness: {
      id: 'eternal_witness', name: 'The Eternal Witness', title: 'Keeper of Every Moment', realm: 'The Veil — The Frozen Expanse', tier: 'boss', maxHp: 145,
      model: 'creature:eternal_witness', affinities: ['frost', 'aether'],
      realities: {
        veil: { tags: ['arcane', 'frozen', 'ancient'], resist: { frost: -0.5 }, description: 'A tall, robed shape of frost and glass, its face a clock with no hands. It has watched one moment for longer than the glacier has existed. Cold feeds it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'In Kasumi-9 it is a corrupted ECHO hologram of an old man holding a pocket watch up to the light: harder to hurt (x0.7), weaker blows (x0.7).' },
      },
      phases: [
        { id: 'vigil', name: 'The Long Vigil', hpBelow: 1, pattern: ['glacial_gaze', 'rime_mantle', 'hold_the_moment'] },
        { id: 'nothing_ends', name: 'Nothing Ends', hpBelow: 0.55, pattern: ['frozen_hour', 'hold_the_moment', 'glacial_gaze', 'keep_vigil'], regenPerTurn: 6, enterText: 'The Witness turns every wound back to the moment before it happened. Nothing may end. Not even this.' },
      ],
      intents: {
        glacial_gaze: { id: 'glacial_gaze', name: 'Glacial Gaze', tags: ['attack'], damage: 12, telegraph: 'Its handless face turns to you — 12 damage.' },
        rime_mantle: { id: 'rime_mantle', name: 'Rime Mantle', tags: ['defend', 'arcane'], block: 14, telegraph: 'Frost closes over it like a glass case — gains 14 Block. (Arcane)' },
        hold_the_moment: { id: 'hold_the_moment', name: 'Hold the Moment', tags: ['charging', 'stasis'], telegraph: 'Time stops around you, snow hanging in the air — next turn: The Eternal Instant (24). (Stasis)', followUp: 'eternal_instant' },
        eternal_instant: { id: 'eternal_instant', name: 'The Eternal Instant', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'The Eternal Instant — 24 damage.' },
        frozen_hour: { id: 'frozen_hour', name: 'The Frozen Hour', tags: ['attack', 'arcane'], damage: 10, telegraph: 'An hour of cold, all at once — 10 damage. (Arcane)' },
        keep_vigil: { id: 'keep_vigil', name: 'Keep Vigil', tags: ['defend'], block: 10, heal: 8, telegraph: 'It turns from you to a single figure frozen in the ice, and stands guard over her — gains 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Its glass face is crazed with hairline cracks, and static crawls along them whenever the aurora flickers.', description: 'Cracked glass: Volt deals x1.3.' },
        { layer: 'behaviour', element: 'ember', mult: 1, reactsToTags: ['stasis'], description: 'Ember while time stands still melts the held moment: the Eternal Instant never arrives and it is Staggered.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['kept_moment', 'isolde_vow'], anomalyText: 'The warmth makes the ice weep. For a heartbeat, something in the glacier moves...', description: 'It has refused to let a single moment end: Ember in the Veil thaws the vigil — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'aether', reality: 'veil', requiresEvidence: ['okabe_ticket', 'kept_moment', 'witness_vigil'],
        actionName: 'Let the Clock Tick', actionCost: 2, hpBelow: 0.7,
        description: 'The Eternal Witness is Kenji Okabe, ECHO\'s temporal archivist, whose mind was lost in the Veil. He timestamped every memory "forever" — because he could not bear to let one particular minute end.',
        resultText: 'You give the stopped clock one tick. Just one. The Witness flinches as if struck — then listens. "...That sound. I had forgotten that sound. Tick."',
        removesResist: ['frost'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Moment End', hpBelow: 0.35, text: 'The Witness lowers its hands. In the ice, the woman at the window finishes her laugh at last — and the glacier lets go of her, and of him. An old man stands in the meltwater, holding a pocket watch that is ticking.' },
      },
      visualClues: ['Hairline cracks across its glass face', 'Time stops before its strongest attack', 'It keeps turning back to a figure frozen in the ice'],
      narrativeClues: ['A window full of clocks in the Spire\'s shadow, all stopped at 4:47', 'The frozen moment behind the Unticking Clock', 'Isolde\'s vow of the Winter Keepers'],
      discoveryConditions: ['Surface: hit it with Volt', 'Behaviour: Ember while time stands still', 'Primary: the Unticking Clock, or Isolde\'s vow', 'Origin: the stopped clocks + the kept moment + who it is guarding'],
      combatObservations: [
        { id: 'witness_vigil_obs', when: { type: 'intentSeen', intent: 'keep_vigil' }, evidence: 'witness_vigil', text: 'It turns its back on you to stand over the frozen woman, hands spread over the ice. It is not guarding the glacier. It is guarding her.' },
        { id: 'witness_vigil_obs2', when: { type: 'statusInReality', status: 'burn', reality: 'veil' }, evidence: 'witness_vigil', text: 'As the ice runs, it whispers: "Not yet, Hana. Don\'t finish laughing. If you finish, it\'s over."' },
      ],
      mochiClue: { evidence: 'witness_vigil', text: 'Mochi stares into the ice behind the Witness, tail low. "There\'s a lady in there. Mid-laugh. He keeps checking on her. Like you check on me when I\'m asleep."' },
      lootTable: 'eternal_witness',
      reawakening: { characterId: 'timekeeper', humanIdentity: 'The Timekeeper' },
      adaptive: { threshold: 5, mult: 0.75, text: 'It rewinds the ice wherever you keep striking.' },
      aspect: 'aspect_time',
    },
  },
  evidence: {
    sentinel_winding: {
      id: 'sentinel_winding', title: 'The Winding Key', category: 'environment', world: 'veil', relatesTo: ['rime_sentinel', 'eternal_witness'],
      text: 'Every Rime Sentinel has a winding key in its back, and every set of footprints leads from the Glacier of Hours to the sentinels and back again. The Witness winds them all. Cut the winding with Void and they run down.',
      sources: ['Shadow Pursuit before fighting a Rime Sentinel', 'The Frozen Footprints in the Frozen Expanse', 'Mochi\'s Lucky Sniff during a Rime Sentinel fight'],
    },
    kept_moment: {
      id: 'kept_moment', title: 'The Kept Moment', category: 'history', world: 'veil', relatesTo: ['rime_sentinel', 'eternal_witness'],
      text: 'Behind the Unticking Clock, the glacier holds one moment in three layers: a woman at a window about to laugh, the laugh arriving — and, where the moment should end, only more ice. It has been kept, unfinished, for as long as the glacier has stood.',
      sources: ['Solve the Unticking Clock in the Frozen Expanse'],
    },
    isolde_vow: {
      id: 'isolde_vow', title: 'The Winter Keepers\' Vow', category: 'conversation', world: 'veil', relatesTo: ['eternal_witness'],
      text: 'Isolde recites the vow of the Winter Keepers: "We keep the snow until the spring can carry it." They were meant to keep things only until it was time to let them go. Warmth, not force, ends a winter.',
      sources: ['Talk to Isolde in the Frozen Expanse'],
    },
    okabe_ticket: {
      id: 'okabe_ticket', title: 'Okabe Clock Repair — Closed', category: 'history', world: 'kasumi', relatesTo: ['eternal_witness'],
      text: 'A shuttered shop in the Aether Spire\'s shadow, its window full of clocks all stopped at 4:47. Taped to the glass: an ECHO Temporal Archive badge for Kenji Okabe, and a handwritten sign — "No calendars. No appointments. Come back when it\'s time."',
      sources: ['The Window of Stopped Clocks at the Aether Dynamics Spire'],
    },
    witness_vigil: {
      id: 'witness_vigil', title: 'Who the Witness Guards', category: 'behaviour', world: 'veil', relatesTo: ['eternal_witness'],
      text: 'The Eternal Witness turns its back on battle to stand guard over one figure in the ice: a woman, mid-laugh. It is not hoarding the past. It is refusing to let her moment end.',
      sources: ['Watch the Eternal Witness Keep Vigil, or Burn it in the Veil', 'Mochi\'s Lucky Sniff during its fight'],
    },
  },
  scenes: {
    expanse_enter: {
      id: 'expanse_enter', cinematic: true, title: 'The Frozen Expanse',
      lines: [
        { speaker: 'narrator', text: 'Behind the Spire, where the wind should be, a tear in the air is rimed with frost. Beyond it: a glacier to the edge of sight, and inside the ice, moments — a dropped cup, a wave goodbye, a candle mid-flicker — all kept, none finished.' },
        { speaker: 'mochi', text: 'It\'s COLD. My paws are filing a complaint. ...Also, is that a sandwich in the ice? Somebody never got to eat that sandwich. That\'s the real tragedy here.', mood: 'hungry' },
        { speaker: 'narrator', text: 'Far off, a vast clock face hangs over the glacier. Its hands are missing. Your parent\'s wristwatch, stopped at 03:12, grows heavy in your memory — and becomes a card. Element awakened: AETHER.' },
        { speaker: 'mochi', text: 'Time stuff. Great. Can it make dinner come sooner? Ask it. Ask the card.', mood: 'smug' },
      ],
      effects: [{ type: 'card', cardId: 'stopped_clock', count: 2 }, { type: 'flag', key: 'awakened_aether', value: true }],
    },
    stopped_clocks_window: {
      id: 'stopped_clocks_window', title: 'Window of Stopped Clocks',
      lines: [
        { speaker: 'narrator', text: 'A narrow shop squeezed between the Spire\'s loading docks: OKABE CLOCK REPAIR. Behind the dusty glass, a hundred clocks. Every one of them says 4:47.' },
        { speaker: 'narrator', text: 'Taped inside the window: an expired ECHO badge — KENJI OKABE, TEMPORAL ARCHIVE — and a sign in careful handwriting. "No calendars. No appointments. Come back when it\'s time."' },
        { speaker: 'mochi', text: 'A hundred clocks and not one of them knows when lunch is. I don\'t trust this man. ...I want to meet this man.', mood: 'alert' },
      ],
      effects: [{ type: 'evidence', id: 'okabe_ticket' }],
    },
    isolde_meet: {
      id: 'isolde_meet', title: 'Isolde, Winter Keeper',
      lines: [
        { speaker: 'isolde', text: 'Stop. Don\'t step there — that drift is someone\'s Tuesday. ...You\'re warm. Nobody here has been warm in a very long time.' },
        { speaker: 'you', text: 'Who are you?' },
        { speaker: 'isolde', text: 'Isolde. The last Winter Keeper. We kept the snow, once — kept it until the spring could carry it. That was the vow: "We keep the snow until the spring can carry it."' },
        { speaker: 'isolde', text: 'Then the Witness came, and the spring never did. Now everything is kept and nothing is carried. Force will not end this winter. Only warmth ever did.' },
        { speaker: 'mochi', text: 'She has a crown made of icicles and she told you where not to step. That\'s two things I respect. I\'ll allow her.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_isolde', value: true }, { type: 'evidence', id: 'isolde_vow' }, { type: 'relationship', character: 'isolde', deltas: { trust: 1, understanding: 1 }, memory: 'She stopped you from stepping on someone\'s Tuesday.' }],
    },
    isolde_again: {
      id: 'isolde_again',
      lines: [
        { speaker: 'isolde', text: 'The sentinels walk the same rounds they walked a thousand years ago. Someone winds them. You know who.' },
        { speaker: 'isolde', text: 'Remember the vow. We keep things until it is time to let them go. Bring warmth, not a hammer.' },
      ],
      effects: [{ type: 'evidence', id: 'isolde_vow' }],
    },
    isolde_joins: {
      id: 'isolde_joins', cinematic: true, title: 'The Spring Carries It',
      lines: [
        { speaker: 'isolde', text: 'Listen. Do you hear that? Dripping. The glacier is dripping. I have never heard that sound in my life.' },
        { speaker: 'isolde', text: 'A Winter Keeper keeps the snow until the spring can carry it. The spring is here. My vow is done.' },
        { speaker: 'isolde', text: 'So I will keep something else. You. Until you don\'t need keeping. ...That sounded less strange in my head.' },
        { speaker: 'mochi', text: 'She\'s coming with us! She can keep my snacks cold. That\'s a job. I\'m giving her a job.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'isolde_joined', value: true }, { type: 'recruit', character: 'isolde' }, { type: 'relationship', character: 'isolde', deltas: { trust: 3, attachment: 2 }, memory: 'Her vow ended, and she chose to walk beside you.' }, { type: 'quest', id: 'q_isolde', step: 'joined' }],
    },
    unticking_clock_again: {
      id: 'unticking_clock_again',
      lines: [{ speaker: 'narrator', text: 'Behind the Unticking Clock, the woman at the window is still about to laugh. The third layer of ice, where the moment should end, is still empty.' }],
    },
    unticking_clock_solved: {
      id: 'unticking_clock_solved', title: 'The Unticking Clock',
      lines: [
        { speaker: 'narrator', text: 'The dials lock into place. The clock face swings open like a door, and behind it the glacier is clear as glass.' },
        { speaker: 'narrator', text: 'One moment, in three layers. A woman at a kitchen window, about to laugh. The laugh, arriving. And where the moment should end — nothing. Only more ice. It was never allowed to finish.' },
        { speaker: 'mochi', text: 'He froze her mid-laugh so it would never be over. ...That\'s the saddest thing I\'ve ever seen, and I once watched a sandwich fall in a fountain.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'kept_moment' }],
    },
    frozen_footprints: {
      id: 'frozen_footprints', title: 'Frozen Footprints',
      lines: [
        { speaker: 'narrator', text: 'A trail of footprints pressed into the snow and frozen solid — the same old, careful steps, walked over and over. They lead from the Glacier of Hours to every sentinel post, and back.' },
        { speaker: 'narrator', text: 'At each post, the snow is scuffed where someone stood and turned a key. A curl of brass-coloured frost lies where it fell.' },
        { speaker: 'mochi', text: 'Same feet every time. Somebody winds every single guard by hand. That\'s either very devoted or very lonely. ...Probably both. It\'s usually both.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'sentinel_winding' }],
    },
    sentinel_intro: {
      id: 'sentinel_intro',
      lines: [{ speaker: 'mochi', text: 'It\'s a guard made of ice guarding... more ice. I respect commitment. I do not respect being blocked from that sandwich.', mood: 'alert' }],
    },
    sentinel_down: {
      id: 'sentinel_down',
      lines: [{ speaker: 'narrator', text: 'The sentinel cracks apart. Its winding key keeps turning in the snow — and, far off, footsteps start toward it. Another will be wound by morning.' }],
    },
    sentinel_rests: {
      id: 'sentinel_rests',
      lines: [{ speaker: 'mochi', text: 'It just wanted someone to tell it the shift was over. Honestly? Relatable.', mood: 'wise' }],
    },
    witness_intro: {
      id: 'witness_intro', cinematic: true, title: 'THE ETERNAL WITNESS',
      lines: [
        { speaker: 'witness', text: 'Hush. Do not move. Every moment that moves is a moment that ends, and every moment that ends is lost.' },
        { speaker: 'witness', text: 'I have watched this one for ten thousand years. I will watch yours too. Kept. Safe. Forever.' },
        { speaker: 'mochi', text: 'That\'s not "safe." That\'s a freezer. Nobody likes the back of the freezer.', mood: 'alert' },
      ],
    },
    witness_fallen: {
      id: 'witness_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Eternal Witness shatters into snow. The glacier does not melt. The woman in the ice is still about to laugh.' },
        { speaker: 'mochi', text: 'He was guarding someone. A lady at a window. We never asked who she was.', mood: 'sad' },
      ],
    },
    witness_remembered: {
      id: 'witness_remembered', cinematic: true, title: 'REAWAKENING',
      lines: [
        { speaker: 'witness', text: 'Kenji. Kenji Okabe. I fixed clocks. Then ECHO hired me to timestamp every memory in the city — and I wrote "forever" on all of them.' },
        { speaker: 'witness', text: 'Hana laughed at something I said, at the kitchen window, at 4:47. The next week she was gone. I stopped every clock I owned. I came into the Veil to keep that minute from ever ending.' },
        { speaker: 'witness', text: 'But a moment you will not let end is not a memory. It is a cage. She would have laughed at me for that, too.' },
        { speaker: 'narrator', text: 'The glacier sighs. Somewhere in Kasumi-9, in the shadow of the Spire, an old man wakes up at a workbench, and every clock in his shop ticks at once.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_time' }],
    },
    first_thaw: {
      id: 'first_thaw',
      lines: [
        { speaker: 'narrator', text: 'Where the Glacier of Hours stood, meltwater runs in thin bright streams. The moments in the ice are finishing, one by one — a cup lands, a wave ends, a candle goes out softly.' },
        { speaker: 'isolde', text: 'The first thaw. My grandmother told me about it. I thought she was making it up so I would sleep.' },
        { speaker: 'mochi', text: 'The sandwich is free. Nobody look at me. I\'m not going to do anything about the sandwich.', mood: 'hungry' },
      ],
      effects: [{ type: 'flag', key: 'isolde_saw_thaw', value: true }],
    },
    timekeeper_meeting: {
      id: 'timekeeper_meeting', cinematic: true, title: 'The Clock-Repair Stall',
      lines: [
        { speaker: 'narrator', text: 'A folding table that was not here yesterday, under the Spire\'s loading docks. An elderly man in a cardigan bends over a pocket watch with a jeweller\'s loupe. Behind him, a hundred clocks are ticking, all slightly out of time.' },
        { speaker: 'timekeeper', text: 'Ah — no, no appointments. I don\'t keep a calendar. Calendars tell you what is going to end. ...Okabe. Kenji. I fix things that tick. I think I used to do something else.' },
        { speaker: 'timekeeper', text: 'I keep dreaming of a window, and someone about to laugh. I wake up before she does. Every time. Would you know why?' },
        { speaker: 'mochi', text: 'He smells like oil and cold tea. Same as the footprints. ...He seems nicer when he\'s not a glacier.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'met_timekeeper', value: true }, { type: 'relationship', character: 'timekeeper', deltas: { understanding: 2, trust: 1 }, memory: 'He fixes watches for free if you promise to let them run down someday.' }, { type: 'quest', id: 'q_timekeeper', step: 'met' }],
    },
    timekeeper_again: {
      id: 'timekeeper_again',
      lines: [{ speaker: 'timekeeper', text: 'Still the window. Still the laugh I never hear finish. If you ever learn what happened at that window — come and tell an old man. Take your time. I have, apparently, a great deal of it.' }],
    },
    timekeeper_joins: {
      id: 'timekeeper_joins', cinematic: true, title: '4:48',
      lines: [
        { speaker: 'you', text: 'She finished laughing. In the glacier. The ice let her finish.' },
        { speaker: 'timekeeper', text: '...Hana. At the kitchen window. I said something foolish about the toaster, and she laughed. And then it was 4:48, and the kettle boiled, and the day went on. I had forgotten the day went on.' },
        { speaker: 'timekeeper', text: 'ECHO stamped "forever" on every memory in this city because I told them to. I know how the timestamps work. Let me help you teach them how to end.' },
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
      id: 'timekeeper', name: 'The Timekeeper', world: 'kasumi', role: 'Reawakened Eternal Witness. Clock-repairer in the Spire\'s shadow.', color: '#c9a7ff',
      silhouette: 'Stooped and neat, a moth-eaten cardigan, a jeweller\'s loupe on a chain, a pocket watch that ticks a little too loudly', romanceOpen: true,
      weights: { trust: 1.1, attachment: 0.8, understanding: 1.5, compatibility: 0.7 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Will not be hurried or scheduled. Grieving still, and will say so. Needs honesty about endings. Can remain a dear friend.', inSlice: true,
      bio: 'Kenji Okabe fixed clocks, then timestamped every memory in Kasumi-9 "forever" for ECHO, then became the Eternal Witness to keep one minute from ending. Now he repairs watches under the Spire, refuses to own a calendar, and lets his clocks run down.',
      combat: {
        title: 'Horologist', element: 'aether', model: 'npc:timekeeper',
        passive: { text: 'Steady hands: +1 Aether power and +1 starting Resonance.', stats: { power: { aether: 1 }, resonance: 1 } },
        ability: { name: 'A Borrowed Minute', text: 'Delay the enemy\'s intent and gain 6 Block.', cooldown: 3, line: 'Wait. Not yet — just one more minute.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 6 }] },
        combo: { element: 'frost', name: 'Frozen Second', text: 'After a Frost card: freeze a charging attack mid-swing and draw 1.', effects: [{ kind: 'interrupt', tags: ['charging'] }, { kind: 'draw', amount: 1 }] },
        bond: { stage: 'trust', text: 'Trust: A Borrowed Minute also grants 1 Resonance.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['okabe_minute'],
      },
    },
    isolde: {
      id: 'isolde', name: 'Isolde', world: 'veil', role: 'Winter Keeper', color: '#9fe0ff',
      silhouette: 'Pale and tall, a crown of icicles, a long white coat with a lantern of aurora-light at the hip', romanceOpen: true,
      weights: { trust: 1.2, attachment: 1.1, understanding: 1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Formal and careful at first; hates being called cold. Will not be rushed past grief for her people. Fascinated by warm things — food, hands, Mochi.', inSlice: true,
      bio: 'The last of the Winter Keepers, who kept the snow until the spring could carry it. The Witness stopped the spring. Now the snow is moving again, and so is she.',
      combat: {
        title: 'Aurora Warden', element: 'radiance', model: 'npc:isolde',
        passive: { text: 'The aurora answers her: +2 Radiance power.', stats: { power: { radiance: 2 } } },
        ability: { name: 'Northern Lantern', text: 'Deal 6 Radiance damage and Expose.', cooldown: 2, line: 'Look. There it is — in the light, it cannot hide.', effects: [{ kind: 'damage', amount: 6, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        combo: { element: 'ember', name: 'Spring Thaw', text: 'After an Ember card: the ice gives way — 10 damage and gain 4 Block.', effects: [{ kind: 'damage', amount: 10 }, { kind: 'block', amount: 4 }] },
        bond: { stage: 'trust', text: 'Trust: Northern Lantern also reveals its next 2 intents.', effects: [{ kind: 'reveal', turns: 2 }] },
        cards: ['isolde_aurora'],
      },
    },
  },
  cards: {
    okabe_minute: {
      id: 'okabe_minute', name: 'A Minute More', element: 'aether', discipline: 'memory', cost: 1, rarity: 'rare', companion: 'timekeeper',
      origin: 'Kenji Okabe\'s workbench, the first morning his clocks ran again', memory: 'A pocket watch, ticking. Running down, and allowed to.', personality: 'Patient. Gentle. A little stubborn.',
      faces: {
        kasumi: { text: 'Gain 7 Block. Draw 1. Gain 1 Resonance.', effects: [{ kind: 'block', amount: 7 }, { kind: 'draw', amount: 1 }, { kind: 'resonance', amount: 1 }] },
        veil: { text: 'Delay its intent. Deal 6 Aether damage.', effects: [{ kind: 'delay' }, { kind: 'damage', amount: 6, element: 'aether' }] },
      },
    },
    isolde_aurora: {
      id: 'isolde_aurora', name: 'Winter Keeper\'s Lantern', element: 'radiance', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'isolde',
      origin: 'The lantern the Winter Keepers carried to light the spring home', memory: 'Aurora-light in a glass, kept only until it was needed.', personality: 'Cool. Clear. Secretly warm.',
      faces: {
        kasumi: { text: 'Deal 5 Radiance damage. Reveal its next 2 intents. Gain 4 Block.', effects: [{ kind: 'damage', amount: 5, element: 'radiance' }, { kind: 'reveal', turns: 2 }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 8 Radiance damage. Expose.', effects: [{ kind: 'damage', amount: 8, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    witness_last_tick: {
      id: 'witness_last_tick', name: 'The Moment Ends', element: 'aether', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'timekeeper',
      origin: 'The Eternal Witness\'s last vigil, given up freely', memory: 'A laugh at a kitchen window, finished at last. 4:48.', personality: 'Vast. Still. Finally at peace.',
      faces: {
        kasumi: { text: 'Draw 2. Gain 2 Resonance. Gain 8 Block.', effects: [{ kind: 'draw', amount: 2 }, { kind: 'resonance', amount: 2 }, { kind: 'block', amount: 8 }] },
        veil: { text: 'Delay its intent. Deal 12 Aether damage. Preserve.', effects: [{ kind: 'delay' }, { kind: 'damage', amount: 12, element: 'aether' }, { kind: 'preserve' }] },
      },
    },
  },
  items: {
    glacier_mantle: { id: 'glacier_mantle', name: 'Glacier Mantle', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 9, startBlock: 2 }, description: 'A cloak of blue ice that never drips. Warm on the inside, somehow.' },
    icicle_rapier: { id: 'icicle_rapier', name: 'Icicle Rapier', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { frost: 2, aether: 1 } }, description: 'A blade frozen at the exact instant it was forged. It is still a little hot in the middle.' },
    hourglass_ring: { id: 'hourglass_ring', name: 'Hourglass Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'rare', base: { power: { aether: 2 } }, description: 'The sand inside never finishes falling. Shake it and it starts over.' },
    unticking_heart: { id: 'unticking_heart', name: 'The Unticking Heart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { aether: 3, frost: 1 }, maxHp: 8 }, description: 'The Eternal Witness\'s signature relic: a pocket watch with no hands, cold as a glacier. It has begun, very quietly, to tick.', living: { tracks: 'element', element: 'aether', label: 'Grows each time you play an Aether card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    stilled_rime: { name: 'Stilled Rime', description: 'Frost that never finished falling. It hangs in the jar.', rarity: 'uncommon' },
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
    { id: 'r_fx_chrono_prism', result: 'chrono_prism', cost: { stilled_rime: 6, memory_dust: 3, lattice_shard: 1 }, requiresFlag: 'eternal_witness_remembered', description: 'Frost that never finished falling, a shard of ECHO\'s lattice, and one second split seven ways.' },
  ],
  puzzles: {
    unticking_clock: {
      id: 'unticking_clock', title: 'The Unticking Clock',
      kasumiView: 'In Kasumi-9 this is a frozen station clock on a pedestal behind the Spire. A brass plaque explains its four chimes: 🌅 "the moment before" · 🔔 "the moment arrives" · 🕯 "the moment ends" · ❄ "the moment kept". Three dials sit under its face.',
      veilView: 'Through the Veil, the clock is set into the glacier, and behind its face one moment is frozen in three layers, oldest first: a woman about to laugh; the laugh arriving; and, where the moment should end, only more ice — the moment, kept.',
      dials: [['❄', '🔔', '🕯', '🌅'], ['❄', '🔔', '🕯', '🌅'], ['❄', '🔔', '🕯', '🌅']],
      solution: [3, 1, 0],
      solvedScene: 'unticking_clock_solved',
    },
  },
  quests: [
    { id: 'q_isolde', title: 'The Last Winter Keeper', kind: 'personal', character: 'isolde', available: { flag: 'met_isolde' },
      steps: [
        { id: 'free', text: 'Free the Frozen Expanse from the Eternal Witness (defeat or Reawaken it)', done: { any: [{ flag: 'eternal_witness_defeated' }, { flag: 'eternal_witness_remembered' }] } },
        { id: 'joined', text: 'Talk to Isolde in the Expanse', done: { flag: 'isolde_joined' } },
        { id: 'thaw', text: 'See the first thaw where the Glacier of Hours stood', done: { flag: 'isolde_saw_thaw' } },
      ] },
    { id: 'q_timekeeper', title: '4:48', kind: 'personal', character: 'timekeeper', available: { flag: 'met_timekeeper' },
      steps: [
        { id: 'moment', text: 'Find out what happened at the window (the Unticking Clock in the Frozen Expanse)', done: { evidence: 'kept_moment' } },
        { id: 'joined', text: 'Tell Kenji the moment was allowed to end', done: { flag: 'timekeeper_joined' } },
      ] },
  ],
};
