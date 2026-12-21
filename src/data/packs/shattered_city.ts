import type { ContentPack } from './types';

// =====================================================================================
// THE FOLDED CITY (id: shattered_city) — third realm of the Dream. Streets that fold,
// stairs to nowhere. Element awakened: Shadow. Boss: The Architect → wakes up as Itsuki Mori,
// train driver. Dream friend: Kael, Nameless Wanderer (friendship only).
// =====================================================================================
export const SHATTERED_CITY: ContentPack = {
  id: 'shattered_city',
  zones: {
    shattered_city: {
      id: 'shattered_city', world: 'veil', theme: 'shattered_city', mirror: 'synapse_exchange',
      name: 'The Folded City', subtitle: 'The Dream · Third of Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'city_return', label: 'Return', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'kael', label: 'Kael', kind: 'npc', pos: [-7, 3], npc: 'npc:kael', scene: 'kael_meet', sceneAfter: [
          { when: { flag: 'met_kael' }, scene: 'kael_again' },
          { when: { all: [{ any: [{ flag: 'architect_defeated' }, { flag: 'architect_remembered' }] }, { notFlag: 'kael_joined' }] }, scene: 'kael_joins' },
          { when: { all: [{ flag: 'kael_joined' }, { flag: 'architect_remembered' }, { notFlag: 'kael_blindfold' }] }, scene: 'kael_blindfold_scene' },
        ], repeatable: true },
        { id: 'keystone_arch', label: 'The Broken Arch', kind: 'puzzle', pos: [-3, -3.2], puzzle: 'keystone_arch', scene: 'keystone_again', repeatable: true },
        { id: 'stairs_nowhere', label: 'Stairs to Nowhere', kind: 'discovery', pos: [1, 3.2], scene: 'stairs_nowhere', repeatable: true },
        { id: 'glitch_sentinel', label: 'Barrier Golem', kind: 'encounter', pos: [5, -0.5], encounter: 'sentinel_crossing', repeatable: true },
        { id: 'drafting_hall', label: 'The Builder\'s Yard', kind: 'boss', pos: [9.5, 0], encounter: 'architect', hiddenWhen: { flag: 'architect_remembered' } },
        { id: 'drafting_rest', label: 'The Last Platform', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'architect_remembered' }, scene: 'platform_stays', repeatable: true },
      ],
    },
  },
  poiAdds: {
    synapse_exchange: [
      { id: 'fold_tear', label: 'A Folded Door', kind: 'portal', pos: [8.5, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'city_enter', travel: { world: 'veil', zone: 'shattered_city' }, repeatable: true },
      { id: 'signal_box', label: 'The Signal Box', kind: 'evidence', pos: [-9, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'signal_box', repeatable: true },
      { id: 'maglev_depot', label: 'The Train Depot', kind: 'npc', pos: [1, -3.2], npc: 'npc:engineer', requires: { flag: 'architect_remembered' }, scene: 'engineer_meeting', sceneAfter: [
        { when: { flag: 'met_engineer' }, scene: 'engineer_again' },
        { when: { all: [{ flag: 'met_engineer' }, { evidence: 'sc_last_train' }, { notFlag: 'engineer_joined' }] }, scene: 'engineer_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    sentinel_crossing: {
      id: 'sentinel_crossing', enemy: 'glitch_sentinel', tier: 'standard', startReality: 'veil',
      minigame: { type: 'resonanceAlign', reward: { evidence: 'sc_folded_streets', combatBuff: 'fold_mapped' }, pitch: 'Attune: the street folds around the golem. Align the folds to expose it. (~20 s, optional)' },
      introScene: 'sentinel_intro', victoryScene: 'sentinel_down', resolvedScene: 'sentinel_relieved', victoryFlags: ['glitch_sentinel_defeated'], resolvedFlags: ['glitch_sentinel_defeated', 'glitch_sentinel_relieved'], repeatable: true,
    },
    architect: {
      id: 'architect', enemy: 'architect', tier: 'boss', startReality: 'veil',
      introScene: 'architect_intro', victoryScene: 'architect_fallen', resolvedScene: 'architect_remembered_scene',
      victoryFlags: ['architect_defeated'], resolvedFlags: ['architect_defeated', 'architect_remembered', 'reawakening_engineer'],
      flagBuffs: [{ flag: 'puzzle_keystone_arch', buff: 'keystone_known' }], repeatable: true,
    },
  },
  buffs: {
    fold_mapped: { name: 'Folds Mapped', text: 'It starts with 2 Exposed (your next 2 hits on it deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
    keystone_known: { name: 'The Keystone Known', text: 'He starts with 2 Disrupted (his next 2 blocks, heals or regenerations fail).', enemyStatus: { status: 'disrupted', stacks: 2 } },
  },
  enemies: {
    glitch_sentinel: {
      id: 'glitch_sentinel', name: 'The Barrier Golem', title: 'Warden of a Folded Street', realm: 'The Dream — The Folded City', tier: 'standard', maxHp: 60,
      model: 'creature:glitch_sentinel', affinities: ['void', 'aether'],
      realities: {
        veil: { tags: ['construct', 'folding'], resist: { aether: -0.5 }, description: 'A golem of folded maps and bent rail, guarding a crossing to nowhere. Time damage heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, road barriers that move when no one watches. Takes x0.8 damage and deals x0.8.' },
      },
      phases: [{ id: 'patrol', name: 'Road Closed', hpBelow: 1, pattern: ['rail_strike', 'fold_guard', 'rail_strike', 'street_fold'] }],
      intents: {
        rail_strike: { id: 'rail_strike', name: 'Rail Strike', tags: ['attack'], damage: 8, telegraph: 'A bent rail swings down: 8 damage.' },
        fold_guard: { id: 'fold_guard', name: 'Fold Guard', tags: ['defend', 'folding'], block: 8, heal: 5, telegraph: 'The street folds around it: 8 Block and heals 5. (Folding)' },
        street_fold: { id: 'street_fold', name: 'Street Fold', tags: ['charging', 'folding'], telegraph: 'The street lifts like a page; next turn Fold Crush deals 16. (Folding)', followUp: 'fold_crush' },
        fold_crush: { id: 'fold_crush', name: 'Fold Crush', tags: ['attack'], damage: 16, telegraph: 'Fold Crush: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Limbs of old rail. Loose wires spark at every joint.', description: 'Weakness: Storm deals x1.3 damage, Awake or in the Dream.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['folding'], description: 'Opening: Frost while it is Folding (either side) stiffens the fold and Stuns it (it loses its move).' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['sc_folded_streets'], anomalyText: 'The flame catches on something papery deep inside it.', description: 'Hidden Weakness: it is made of paper maps. In the Dream, Flame deals x1.6 and makes it Exposed.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['sc_folded_streets', 'sc_keystone'],
        actionName: 'End Its Watch', actionCost: 1, hpBelow: 1,
        description: 'Root: no soldier, but a crossing guard the Architect posted on the last night, told to wait. He never returned.',
        resultText: 'The cold stills the street. The golem lowers its arm, like one told at last they may go home.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Stand Down', hpBelow: 1, text: 'It unfolds into a map of one street corner. Someone pencilled a small house on it.' },
      },
      visualClues: ['Limbs of sparking rail', 'A body of layered paper, creased like a street map'],
      narrativeClues: ['Every golem guards a crossing to nowhere'],
      discoveryConditions: ['Weakness: strike with Storm', 'Opening: Frost while the street folds', 'Hidden Weakness: learn how the streets fold (Attune, the Stairs to Nowhere, or Mochi)', 'Root: the folded streets + the Broken Arch\'s keystone'],
      combatObservations: [],
      mochiClue: { evidence: 'sc_folded_streets', text: 'Mochi sniffs its leg and sneezes. "PAPER. A map folded so often it thinks it\'s a guy."' },
      lootTable: 'glitch_sentinel',
      adaptive: { threshold: 4, mult: 0.75, text: 'It folds thicker against your favourite move.' },
    },
    architect: {
      id: 'architect', name: 'The Architect', title: 'Builder of the Folded City', realm: 'The Dream — The Folded City', tier: 'boss', maxHp: 148,
      model: 'creature:architect', affinities: ['void', 'aether'],
      realities: {
        veil: { tags: ['construct', 'arcane', 'ancient'], resist: { aether: -0.5 }, description: 'A towering builder of scaffolding and violet light, rebuilding the city as fast as it falls. Time damage heals him here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, the faint shade of a man in a hi-vis jacket with a clipboard. Takes x0.7 damage and deals x0.7.' },
      },
      phases: [
        { id: 'blueprint', name: 'The Plan', hpBelow: 1, pattern: ['girder_fall', 'scaffold', 'draft_collapse'] },
        { id: 'recursion', name: 'Again and Again', hpBelow: 0.55, pattern: ['stair_cascade', 'draft_collapse', 'girder_fall', 'rebuild'], regenPerTurn: 6, enterText: 'He begins the city again from the first brick. Nothing may stay broken. Nothing may be finished.' },
      ],
      intents: {
        girder_fall: { id: 'girder_fall', name: 'Falling Beam', tags: ['attack'], damage: 12, telegraph: 'A steel beam falls from the sky: 12 damage.' },
        scaffold: { id: 'scaffold', name: 'Scaffold', tags: ['defend', 'arcane'], block: 14, telegraph: 'Scaffolding snaps up around him: 14 Block. (Dream move)' },
        draft_collapse: { id: 'draft_collapse', name: 'Draft the Collapse', tags: ['charging', 'blueprint'], telegraph: 'He strikes a line through your street; next turn Demolition deals 24. (Planning)', followUp: 'demolition' },
        demolition: { id: 'demolition', name: 'Demolition', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Demolition: 24 damage.' },
        stair_cascade: { id: 'stair_cascade', name: 'Tumbling Stairs', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A staircase folds down on you: 10 damage. (Dream move)' },
        rebuild: { id: 'rebuild', name: 'Rebuild the Platform', tags: ['defend', 'rebuilding'], block: 10, heal: 8, telegraph: 'He rebuilds one small platform: 10 Block and heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Thin cracks run through his beams. Frost gathers in them and they groan.', description: 'Weakness: Frost deals x1.3 damage, Awake or in the Dream.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['blueprint'], description: 'Opening: Storm while he is Planning (either side) ruins the plan: no Demolition, and he is Stunned.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['sc_keystone', 'kael_map'], anomalyText: 'The emptiness halts him, as if staring at ground he forgot to build on.', description: 'Hidden Weakness: he cannot abide empty space. In the Dream, Shadow deals x1.6 and makes him Exposed.' },
      ],
      origin: {
        element: 'volt', reality: 'kasumi', requiresEvidence: ['maglev_logbook', 'sc_keystone', 'architect_rebuilds'],
        actionName: 'The Trains Still Run', actionCost: 2, hpBelow: 0.7,
        description: 'Root: he is Itsuki Mori, Kasumi\'s train driver. ECHO built this place from his maps; he followed them in, sure the trains stopped without him.',
        resultText: 'You flash a signal down the line. Far off, a train arrives on time. "It\'s running. Without me."',
        removesResist: ['aether'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Last Train Leave', hpBelow: 0.35, text: 'He sets down the clipboard. The city stands, cracked and finished. A man boards the last train and finally sits down.' },
      },
      visualClues: ['Frost gathers in the cracks of his beams', 'He strikes a line through the street before his strongest attack', 'Late in the fight he always rebuilds one small platform'],
      narrativeClues: ['A driver\'s logbook in Market Square', 'The keystone of the Broken Arch', 'Kael\'s map of empty places', 'What he keeps rebuilding'],
      discoveryConditions: ['Weakness: strike with Frost', 'Opening: Storm while he plans', 'Hidden Weakness: the Broken Arch, or Kael\'s map', 'Root: the logbook + the keystone + what he rebuilds'],
      combatObservations: [
        { id: 'architect_rebuilds_obs', when: { type: 'intentSeen', intent: 'rebuild' }, evidence: 'architect_rebuilds', text: 'As the city falls, he rebuilds one small platform: bench, timetable, yellow line. Exactly as it was.' },
        { id: 'architect_rebuilds_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'architect_rebuilds', text: 'As the frost slows him, he mutters: "Platform 9. The 23:40. Someone has to keep it running."' },
      ],
      mochiClue: { evidence: 'architect_rebuilds', text: 'Mochi\'s ears flatten. "Same tiny train stop, again and again. Like my bone. So he knows where home is."' },
      lootTable: 'architect',
      reawakening: { characterId: 'engineer', humanIdentity: 'Itsuki Mori' },
      adaptive: { threshold: 5, mult: 0.75, text: 'He shores up the beams you keep striking.' },
      aspect: 'aspect_structure',
    },
  },
  evidence: {
    sc_folded_streets: {
      id: 'sc_folded_streets', title: 'How the Streets Fold', category: 'environment', world: 'veil', relatesTo: ['glitch_sentinel', 'architect'],
      text: 'The streets are paper maps folded until they stand. The golems are the same paper. Flame in the Dream burns it.',
      sources: ['Attune before fighting a Barrier Golem', 'The Stairs to Nowhere, the Folded City', 'Mochi, during a fight with a Barrier Golem'],
    },
    sc_keystone: {
      id: 'sc_keystone', title: 'The Keystone of the Broken Arch', category: 'history', world: 'veil', relatesTo: ['glitch_sentinel', 'architect'],
      text: 'The Broken Arch is the Market Square footbridge, remembered. Its keystone bears a timetable. The city circles a vanished station.',
      sources: ['Solve the Broken Arch in the Folded City'],
    },
    kael_map: {
      id: 'kael_map', title: 'Kael\'s Map of Empty Places', category: 'conversation', world: 'veil', relatesTo: ['architect'],
      text: 'Kael walks blindfolded by the gaps, not the buildings. "Show the Architect nothing, and he stops to stare."',
      sources: ['Speak with Kael in the Folded City'],
    },
    maglev_logbook: {
      id: 'maglev_logbook', title: 'The Driver\'s Logbook', category: 'history', world: 'kasumi', relatesTo: ['architect'],
      text: 'Six years signed "I. Mori, Driver". The last, two years ago: "Platform 9 fault. ECHO wants my maps. Back by the 23:40."',
      sources: ['The signal box, Market Square'],
    },
    architect_rebuilds: {
      id: 'architect_rebuilds', title: 'What the Architect Rebuilds', category: 'behaviour', world: 'veil', relatesTo: ['architect'],
      text: 'As the city falls, he rebuilds the same small platform. Not a kingdom: one line kept running so people get home.',
      sources: ['Watch him rebuild his platform, or Chill him in the Dream', 'Mochi, during his fight'],
    },
    sc_last_train: {
      id: 'sc_last_train', title: 'The Last Train', category: 'history', world: 'veil', relatesTo: ['architect'],
      text: 'Where the Builder\'s Yard stood, one finished platform remains. 23:40. The train came. Someone was on it.',
      sources: ['The Last Platform, the Folded City (after the Architect is Released)', 'The Architect\'s memory, after his fight'],
    },
  },
  scenes: {
    city_enter: {
      id: 'city_enter', cinematic: true, title: 'The Folded City',
      lines: [
        { speaker: 'narrator', text: 'Beside the price board, the air folds like a page. Beyond: stairs to nowhere.' },
        { speaker: 'mochi', text: 'The ground is on the ceiling. So is the ceiling. I need a snack.', mood: 'alert' },
        { speaker: 'narrator', text: 'Your old hiding place folds into a card. Element awakened: SHADOW 🌙.' },
      ],
      effects: [{ type: 'card', cardId: 'null_pocket', count: 2 }, { type: 'flag', key: 'awakened_void', value: true }],
    },
    signal_box: {
      id: 'signal_box', title: 'The Signal Box',
      lines: [
        { speaker: 'narrator', text: 'A signal box, padlock rusted open. A logbook: six years, signed "I. Mori, Driver".' },
        { speaker: 'narrator', text: 'Last entry: "Platform 9 fault. ECHO wants my maps. Back by the 23:40." Then nothing.' },
        { speaker: 'mochi', text: 'He logged every single train. People like that come back. Unless something stops them.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'maglev_logbook' }],
    },
    kael_meet: {
      id: 'kael_meet', title: 'Kael, Nameless Wanderer',
      lines: [
        { speaker: 'kael', text: 'Mind the step. The other one. The one that isn\'t there. Good. You learn fast.' },
        { speaker: 'you', text: 'You\'re wearing a blindfold.' },
        { speaker: 'kael', text: 'And you carry a small, judgemental dog. We all have our burdens.' },
        { speaker: 'mochi', text: 'Excuse me. I am a MEDIUM dog with a big heart and bigger opinions.', mood: 'smug' },
        { speaker: 'kael', text: 'I\'m Kael. The buildings move, so I map the gaps. The Architect hates empty space.' },
      ],
      effects: [{ type: 'flag', key: 'met_kael', value: true }, { type: 'evidence', id: 'kael_map' }, { type: 'relationship', character: 'kael', deltas: { trust: 1, understanding: 1 }, memory: 'He warned you of the step that wasn\'t there.' }],
    },
    kael_again: {
      id: 'kael_again',
      lines: [
        { speaker: 'kael', text: 'The golems guard crossings to nowhere. Posted and forgotten. Sound familiar?' },
        { speaker: 'kael', text: 'Map the gaps. Nothing is the one thing he cannot build over.' },
      ],
      effects: [{ type: 'evidence', id: 'kael_map' }],
    },
    kael_joins: {
      id: 'kael_joins', cinematic: true, title: 'A Street That Stays',
      lines: [
        { speaker: 'kael', text: 'Hear that? Nothing moves. The streets stay put. First time in longer than I can say.' },
        { speaker: 'kael', text: 'I know every gap in this city. Doesn\'t mean I want to walk it alone.' },
        { speaker: 'kael', text: 'You\'ll need someone at your back where nothing makes sense. I\'m in. Family looks after family.' },
        { speaker: 'mochi', text: 'Family? Fine. But he shares snacks. That\'s the rule.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'kael_joined', value: true }, { type: 'recruit', character: 'kael' }, { type: 'relationship', character: 'kael', deltas: { trust: 3, understanding: 2 }, memory: 'He called you family and meant it.' }, { type: 'quest', id: 'q_kael', step: 'joined' }],
    },
    kael_blindfold_scene: {
      id: 'kael_blindfold_scene', cinematic: true, title: 'The Blindfold',
      lines: [
        { speaker: 'you', text: 'The city has stopped moving. Do you still need the blindfold?' },
        { speaker: 'kael', text: 'Need? No. Here. Look.' },
        { speaker: 'narrator', text: 'He lifts the cloth. His grey eyes see every version of the street at once.' },
        { speaker: 'kael', text: 'Every way the street ever was. Too much. The blindfold lets me see one.' },
        { speaker: 'kael', text: 'I\'ll keep it. But family shouldn\'t keep secrets like that.' },
        { speaker: 'mochi', text: 'I have SEVERAL things I never explain. But that\'s different. I\'m a dog.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'kael_blindfold', value: true }, { type: 'relationship', character: 'kael', deltas: { trust: 2, understanding: 3 }, memory: 'He lifted the blindfold, once, so you would understand.' }, { type: 'quest', id: 'q_kael', step: 'blindfold' }],
    },
    keystone_again: {
      id: 'keystone_again',
      lines: [{ speaker: 'narrator', text: 'The Broken Arch holds. The timetable on its keystone still reads 23:40.' }],
    },
    keystone_solved: {
      id: 'keystone_solved', title: 'The Broken Arch',
      lines: [
        { speaker: 'narrator', text: 'The dials lock. The arch\'s halves meet in mid-air as the keystone slides home.' },
        { speaker: 'narrator', text: 'The Market Square footbridge, remembered. Its keystone bears a timetable. The city circles a lost station.' },
        { speaker: 'mochi', text: 'A whole city that forgot it\'s a train station. Very Kasumi.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'sc_keystone' }],
    },
    stairs_nowhere: {
      id: 'stairs_nowhere', title: 'Stairs to Nowhere',
      lines: [
        { speaker: 'narrator', text: 'Nine steps climb into empty air. Each is a street map, folded until it bears weight.' },
        { speaker: 'narrator', text: 'Ashen footprints lead away. The golems are made of the same maps.' },
        { speaker: 'mochi', text: 'So they\'re paper. And paper hates fire. I\'m a genius, just saying.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'sc_folded_streets' }],
    },
    sentinel_intro: {
      id: 'sentinel_intro',
      lines: [{ speaker: 'mochi', text: 'A very big, very angry pile of road barriers. Do we wait for the green man?', mood: 'alert' }],
    },
    sentinel_down: {
      id: 'sentinel_down',
      lines: [{ speaker: 'narrator', text: 'The golem crumples into paper and rail. In the Builder\'s Yard, a pencil draws it again.' }],
    },
    sentinel_relieved: {
      id: 'sentinel_relieved',
      lines: [{ speaker: 'mochi', text: 'It was waiting for someone to say it could go home. I get that one.', mood: 'wise' }],
    },
    architect_intro: {
      id: 'architect_intro', cinematic: true, title: 'THE ARCHITECT',
      lines: [
        { speaker: 'architect', text: 'Stand clear. Everything here is under construction. Always.' },
        { speaker: 'architect', text: 'If I stop, it falls. If it falls, no one gets home. So I never stop.' },
        { speaker: 'mochi', text: 'Mate. You\'ve been on shift for two years. Even I lie down sometimes.', mood: 'alert' },
      ],
    },
    architect_fallen: {
      id: 'architect_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'His scaffolding folds in. The city stops falling, and stops rising. Every street freezes, half-built.' },
        { speaker: 'mochi', text: 'He kept building one little train stop. We never asked who it was for.', mood: 'sad' },
      ],
    },
    architect_remembered_scene: {
      id: 'architect_remembered_scene', cinematic: true, title: 'RELEASED',
      lines: [
        { speaker: 'architect', text: 'Mori. Itsuki Mori. I drove Kasumi\'s trains six years. Then ECHO asked for my maps.' },
        { speaker: 'architect', text: 'I followed them in. If I stopped, I thought the trains would too.' },
        { speaker: 'architect', text: 'But the line runs without me. A city is not held up. It is lived in.' },
        { speaker: 'narrator', text: 'The city settles, cracked but whole. In a Kasumi depot, a man wakes holding a timetable.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_structure' }],
    },
    platform_stays: {
      id: 'platform_stays',
      lines: [
        { speaker: 'narrator', text: 'One finished platform remains. The timetable reads 23:40. The train came. Someone was on it.' },
        { speaker: 'mochi', text: 'He let it be done. Good. Done is good. Done means dinner.', mood: 'hungry' },
      ],
      effects: [{ type: 'evidence', id: 'sc_last_train' }],
    },
    engineer_meeting: {
      id: 'engineer_meeting', cinematic: true, title: 'The Train Depot',
      lines: [
        { speaker: 'narrator', text: 'The depot stands open. A man in a faded hi-vis jacket mends a signal lamp.' },
        { speaker: 'engineer', text: 'Careful, live rail. Sorry. Itsuki Mori. Driver, I think. My pass expired two years ago.' },
        { speaker: 'engineer', text: 'I keep dreaming of Platform 9, the 23:40. I never saw if it came.' },
        { speaker: 'mochi', text: 'He smells like engine oil and old coffee. Train people always do.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_engineer', value: true }, { type: 'relationship', character: 'engineer', deltas: { understanding: 2, trust: 1 }, memory: 'He apologised to you before he apologised to the live rail.' }, { type: 'quest', id: 'q_engineer', step: 'met' }],
    },
    engineer_again: {
      id: 'engineer_again',
      lines: [{ speaker: 'engineer', text: 'That platform, every night. If you learn whether the 23:40 came, tell me.' }],
    },
    engineer_joins: {
      id: 'engineer_joins', cinematic: true, title: 'The 23:40',
      lines: [
        { speaker: 'you', text: 'The 23:40 came. The platform stands, finished. Someone got on.' },
        { speaker: 'engineer', text: 'It came. Without me. I built that platform a thousand times. Then I let it stand.' },
        { speaker: 'engineer', text: 'ECHO built this from my maps. It should not exist. Let me help end it.' },
      ],
      effects: [{ type: 'flag', key: 'engineer_joined', value: true }, { type: 'recruit', character: 'engineer' }, { type: 'relationship', character: 'engineer', deltas: { trust: 3, understanding: 3 }, memory: 'You told him the last train came.' }, { type: 'quest', id: 'q_engineer', step: 'joined' }],
    },
  },
  speakers: {
    kael: { name: 'Kael', color: '#9aa7b8', portrait: '🧣' },
    architect: { name: 'The Architect', color: '#b48cff', portrait: '🏛️' },
    engineer: { name: 'Itsuki Mori', color: '#9b6bff', portrait: '🛠️' },
  },
  characters: {
    engineer: {
      id: 'engineer', name: 'Itsuki Mori', world: 'kasumi', role: 'Train driver. Once the Architect.', color: '#9b6bff',
      silhouette: 'Faded hi-vis jacket, driver\'s cap, a timetable in one pocket and a screwdriver in the other', romanceOpen: true,
      weights: { trust: 1.3, attachment: 0.8, understanding: 1.2, compatibility: 0.9 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Wants the truth when things break, himself included. Refuses to be a machine that must keep running. Content to remain a close friend.', inSlice: true,
      bio: 'Itsuki drove Kasumi\'s trains for six years. He lent ECHO his maps, followed them into the Dream and became the Architect. Now he drives again, and clocks off.',
      combat: {
        title: 'Train Driver', element: 'aether', model: 'npc:engineer',
        passive: { text: 'Steady Hands: +1 Time power, +1 Storm power and +3 max HP.', stats: { power: { aether: 1, volt: 1 }, maxHp: 3 } },
        ability: { name: 'Points Change', text: 'Delay the enemy\'s move (push it back one turn) and gain 8 Block.', cooldown: 3, line: 'Switching you to the other line. Hold on.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 8 }] },
        combo: { element: 'volt', name: 'Express', text: 'After you play a Storm card: deal 12 damage and gain 1 Energy.', effects: [{ kind: 'damage', amount: 12 }, { kind: 'resonance', amount: 1 }] },
        bond: { stage: 'trust', text: 'At Trust: Points Change also draws 1 card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['relief_track'],
      },
    },
    kael: {
      id: 'kael', name: 'Kael', world: 'veil', role: 'Nameless Wanderer', color: '#9aa7b8',
      silhouette: 'A patchwork cloak of a hundred street banners, and a blindfold he never explains', romanceOpen: false,
      weights: { trust: 1, attachment: 0.6, understanding: 1.6, compatibility: 0.8 }, stageThresholds: [1, 10, 24, 40, 60],
      boundaries: 'Friendship only: family, never romance. Dislikes questions about his name. Will explain the blindfold when ready.', inSlice: true,
      bio: 'A wanderer who has walked the Folded City longer than he can say, mapping the gaps between buildings. He calls you family, and means it.',
      combat: {
        title: 'Blind Pathfinder', element: 'void', model: 'npc:kael',
        passive: { text: 'Gap Walker: +2 Shadow power.', stats: { power: { void: 2 } } },
        ability: { name: 'Fold Step', text: 'Deal 8 Shadow damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', cooldown: 2, line: 'Step where nothing is. Trust me.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        combo: { element: 'frost', name: 'Still Street', text: 'After you play a Frost card: cancel the enemy\'s move if it is winding up, and gain 6 Block.', effects: [{ kind: 'interrupt', tags: ['charging'] }, { kind: 'block', amount: 6 }] },
        bond: { stage: 'trust', text: 'At Trust: Fold Step also grants 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['patchwork_cloak'],
      },
    },
  },
  cards: {
    relief_track: {
      id: 'relief_track', name: 'Points Lever', element: 'aether', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'engineer',
      origin: 'Itsuki\'s signal lever at 23:39', memory: 'One lever, and every train finds another way home.', personality: 'Steady. Quietly proud.',
      faces: {
        kasumi: { text: 'Delay its move (push it back one turn) and gain 6 Block.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 6 }] },
        veil: { text: 'Deal 7 Time damage and draw 1 card.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'draw', amount: 1 }] },
      },
    },
    patchwork_cloak: {
      id: 'patchwork_cloak', name: 'Patchwork Cloak', element: 'void', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'kael',
      origin: 'Kael\'s cloak, sewn from banners of lost streets', memory: 'Every patch is a place someone used to live.', personality: 'Gruff. Protective.',
      faces: {
        kasumi: { text: 'Gain 7 Block and apply 1 Disrupted (its next block, heal or regeneration fails).', effects: [{ kind: 'block', amount: 7 }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        veil: { text: 'Deal 9 Shadow damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', effects: [{ kind: 'damage', amount: 9, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    the_city_stands: {
      id: 'the_city_stands', name: 'The City Stands', element: 'void', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'engineer',
      origin: 'The Architect\'s last plan, freely given', memory: 'A finished platform, a train on time, a man who finally sat down.', personality: 'Patient. Steady.',
      faces: {
        kasumi: { text: 'Gain 10 Block, delay its move (push it back one turn) and apply 1 Disrupted (its next block, heal or regeneration fails).', effects: [{ kind: 'block', amount: 10 }, { kind: 'delay' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        veil: { text: 'Remove all of its Block, then deal 14 Shadow damage.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 14, element: 'void' }] },
      },
    },
  },
  items: {
    scaffold_coat: { id: 'scaffold_coat', name: 'Scaffold Coat', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 8, startBlock: 2 }, description: '+8 max HP; start each battle with 2 Block. Folding poles in the lining; it stands on its own.' },
    rebar_knuckles: { id: 'rebar_knuckles', name: 'Rebar Knuckles', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { void: 2, volt: 1 } }, description: '+2 Shadow power and +1 Storm power. Bent from a beam that fell and never landed.' },
    architects_compass: { id: 'architects_compass', name: 'Architect\'s Compass', slot: 'neuralCore', category: 'equipment', baseRarity: 'epic', base: { power: { void: 2, aether: 2 }, resonance: 1 }, description: '+2 Shadow power, +2 Time power and +1 Energy. It always points to the nearest empty space.' },
    keystone_heart: { id: 'keystone_heart', name: 'Keystone Heart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { void: 3 }, maxHp: 8, startBlock: 2 }, description: '+3 Shadow power, +8 max HP; start each battle with 2 Block. Awakening relic: grows stronger as you play Shadow cards. The keystone, carved with a timetable.', living: { tracks: 'element', element: 'void', label: 'Grows each time you play a Shadow card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    folded_mortar: { name: 'Folded Mortar', description: 'Forge material. Mortar that remembers being a street map.', rarity: 'uncommon' },
  },
  lootTables: {
    glitch_sentinel: {
      id: 'glitch_sentinel', tier: 'standard', rolls: 2, rollChance: 0.6, guaranteedMeaningful: false,
      materials: [{ material: 'folded_mortar', min: 1, max: 3 }, { material: 'neon_scrap', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'scaffold_coat', weight: 3 }, { kind: 'item', id: 'rebar_knuckles', weight: 2 }, { kind: 'card', id: 'null_pocket', weight: 2 }],
      rarityWeights: [['common', 35], ['uncommon', 35], ['rare', 22], ['epic', 7], ['legendary', 1]],
    },
    architect: {
      id: 'architect', tier: 'boss', rolls: 2, rollChance: 0.85, guaranteedMeaningful: true,
      materials: [{ material: 'folded_mortar', min: 3, max: 5 }, { material: 'memory_dust', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'rebar_knuckles', weight: 3 }, { kind: 'item', id: 'scaffold_coat', weight: 2 }, { kind: 'item', id: 'architects_compass', weight: 1 }],
      signature: [{ kind: 'item', id: 'keystone_heart' }, { kind: 'card', id: 'the_city_stands' }],
      memory: 'sc_last_train',
      rarityWeights: [['rare', 50], ['epic', 35], ['legendary', 15]],
      resolution: { materials: [{ material: 'memory_dust', amount: 2 }] },
    },
  },
  recipes: [
    { id: 'r_architects_compass', result: 'architects_compass', cost: { folded_mortar: 6, lattice_shard: 1, memory_dust: 2, neon_scrap: 3 }, requiresFlag: 'architect_remembered', description: 'Mortar from a folded street, a bright shard, and the memory of a train that came on time.' },
  ],
  puzzles: {
    keystone_arch: {
      id: 'keystone_arch', title: 'The Broken Arch',
      kasumiView: 'Awake: the Market Square footbridge, closed. A sign: "LEFT PILLAR 3 · KEYSTONE 1 · RIGHT PILLAR 2. Heaviest first." Three blank dials.',
      veilView: 'In the Dream, each support is a shape: left pillar 🔺, keystone ⚪, right pillar 〰. No numbers.',
      dials: [['🔺', '⬛', '⚪', '〰'], ['🔺', '⬛', '⚪', '〰'], ['🔺', '⬛', '⚪', '〰']],
      solution: [0, 3, 2],
      solvedScene: 'keystone_solved',
    },
  },
  quests: [
    { id: 'q_kael', title: 'The Nameless Wanderer', kind: 'personal', character: 'kael', available: { flag: 'met_kael' },
      steps: [
        { id: 'free', text: 'Stop the Folded City falling (defeat or Release the Architect)', done: { any: [{ flag: 'architect_defeated' }, { flag: 'architect_remembered' }] } },
        { id: 'joined', text: 'Speak with Kael in the Folded City', done: { flag: 'kael_joined' } },
        { id: 'blindfold', text: 'Once the city stands still (the Architect Released), ask Kael about the blindfold', done: { flag: 'kael_blindfold' } },
      ] },
    { id: 'q_engineer', title: 'The 23:40', kind: 'personal', character: 'engineer', available: { flag: 'met_engineer' },
      steps: [
        { id: 'train', text: 'Learn whether the 23:40 came (the platform where the Builder\'s Yard stood)', done: { evidence: 'sc_last_train' } },
        { id: 'joined', text: 'Tell Itsuki the last train came', done: { flag: 'engineer_joined' } },
      ] },
  ],
};
