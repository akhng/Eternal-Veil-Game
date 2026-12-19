import type { ContentPack } from './types';

// =====================================================================================
// THE UPSIDE-DOWN CITY (id: shattered_city) — third realm of the Dream. Streets that fold,
// stairs to nowhere. Element awakened: Quiet. Boss: The Architect → wakes up as Itsuki Mori,
// train driver. Dream friend: Kael, Nameless Wanderer (friendship only).
// =====================================================================================
export const SHATTERED_CITY: ContentPack = {
  id: 'shattered_city',
  zones: {
    shattered_city: {
      id: 'shattered_city', world: 'veil', theme: 'shattered_city', mirror: 'synapse_exchange',
      name: 'The Upside-Down City', subtitle: 'The Dream · Third of Seven Places',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'city_return', label: 'Way Home', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'synapse_exchange' }, repeatable: true },
        { id: 'kael', label: 'Kael', kind: 'npc', pos: [-7, 3], npc: 'npc:kael', scene: 'kael_meet', sceneAfter: [
          { when: { flag: 'met_kael' }, scene: 'kael_again' },
          { when: { all: [{ any: [{ flag: 'architect_defeated' }, { flag: 'architect_remembered' }] }, { notFlag: 'kael_joined' }] }, scene: 'kael_joins' },
          { when: { all: [{ flag: 'kael_joined' }, { flag: 'architect_remembered' }, { notFlag: 'kael_blindfold' }] }, scene: 'kael_blindfold_scene' },
        ], repeatable: true },
        { id: 'keystone_arch', label: 'The Broken Arch', kind: 'puzzle', pos: [-3, -3.2], puzzle: 'keystone_arch', scene: 'keystone_again', repeatable: true },
        { id: 'stairs_nowhere', label: 'Stairs to Nowhere', kind: 'discovery', pos: [1, 3.2], scene: 'stairs_nowhere', repeatable: true },
        { id: 'glitch_sentinel', label: 'Roadworks Golem', kind: 'encounter', pos: [5, -0.5], encounter: 'sentinel_crossing', repeatable: true },
        { id: 'drafting_hall', label: 'The Builder\'s Yard', kind: 'boss', pos: [9.5, 0], encounter: 'architect', hiddenWhen: { flag: 'architect_remembered' } },
        { id: 'drafting_rest', label: 'A Platform That Stays', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'architect_remembered' }, scene: 'platform_stays', repeatable: true },
      ],
    },
  },
  poiAdds: {
    synapse_exchange: [
      { id: 'fold_tear', label: 'A Folded Door', kind: 'portal', pos: [8.5, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'city_enter', travel: { world: 'veil', zone: 'shattered_city' }, repeatable: true },
      { id: 'signal_box', label: 'Signal Box', kind: 'evidence', pos: [-9, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'signal_box', repeatable: true },
      { id: 'maglev_depot', label: 'Train Depot', kind: 'npc', pos: [1, -3.2], npc: 'npc:engineer', requires: { flag: 'architect_remembered' }, scene: 'engineer_meeting', sceneAfter: [
        { when: { flag: 'met_engineer' }, scene: 'engineer_again' },
        { when: { all: [{ flag: 'met_engineer' }, { evidence: 'sc_last_train' }, { notFlag: 'engineer_joined' }] }, scene: 'engineer_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    sentinel_crossing: {
      id: 'sentinel_crossing', enemy: 'glitch_sentinel', tier: 'standard', startReality: 'veil',
      minigame: { type: 'resonanceAlign', reward: { evidence: 'sc_folded_streets', combatBuff: 'fold_mapped' }, pitch: 'The street is folding around the golem. Line up the folds to find its weak spots? (~20 seconds, optional)' },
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
    fold_mapped: { name: 'Folds Found', text: 'You know where the street folds: it starts Off guard 2.', enemyStatus: { status: 'exposed', stacks: 2 } },
    keystone_known: { name: 'The Keystone Known', text: 'The Broken Arch showed you what holds his city up: he starts Distracted 2.', enemyStatus: { status: 'disrupted', stacks: 2 } },
  },
  enemies: {
    glitch_sentinel: {
      id: 'glitch_sentinel', name: 'The Roadworks Golem', title: 'Guard of a Folded Street', realm: 'The Dream — The Upside-Down City', tier: 'standard', maxHp: 60,
      model: 'creature:glitch_sentinel', affinities: ['void', 'aether'],
      realities: {
        veil: { tags: ['construct', 'folding'], resist: { aether: -0.5 }, description: 'A golem of folded street maps and bent rail, guarding a crossing to nowhere. Patience heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, it\'s road cones and barriers that move when you look away: harder to hurt (x0.8), softer hits (x0.8).' },
      },
      phases: [{ id: 'patrol', name: 'Road Closed', hpBelow: 1, pattern: ['rail_strike', 'fold_guard', 'rail_strike', 'street_fold'] }],
      intents: {
        rail_strike: { id: 'rail_strike', name: 'Rail Strike', tags: ['attack'], damage: 8, telegraph: 'A bent rail swings down: 8 damage.' },
        fold_guard: { id: 'fold_guard', name: 'Fold Guard', tags: ['defend', 'folding'], block: 8, heal: 5, telegraph: 'The street folds around it: 8 Block, heals 5. (Folding)' },
        street_fold: { id: 'street_fold', name: 'Street Fold', tags: ['charging', 'folding'], telegraph: 'The pavement lifts like a page. Next turn: Fold Crush (16). (Folding)', followUp: 'fold_crush' },
        fold_crush: { id: 'fold_crush', name: 'Fold Crush', tags: ['attack'], damage: 16, telegraph: 'Fold Crush: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Its limbs are old train rail. Loose wires spark at every joint.', description: 'Live rail: Spark does x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['folding'], description: 'Calm while the street is Folding stiffens it: the fold fails, and it gets Dizzy.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['sc_folded_streets'], anomalyText: 'The warmth catches on something papery deep inside it...', description: 'It\'s made of old paper maps. In the Dream, Warmth burns the map: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['sc_folded_streets', 'sc_keystone'],
        actionName: 'Tell It the Shift Is Over', actionCost: 1, hpBelow: 1,
        description: 'It isn\'t a soldier. It\'s a crossing guard the Architect left on the last night, told to wait until he came back. He never did.',
        resultText: 'The cold stills the street. The golem slowly lowers its arm, like someone told they can finally go home.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Stand Down', hpBelow: 1, text: 'It unfolds into a flat map of a street corner. Someone drew a little house on it in pencil.' },
      },
      visualClues: ['Limbs of sparking train rail', 'Its body is layered paper, creased like a street map'],
      narrativeClues: ['Every golem guards a crossing that leads nowhere'],
      discoveryConditions: ['Obvious: hit it with Spark', 'Timing: Calm while the street folds', 'Secret: learn how the streets fold (Line It Up, the Stairs to Nowhere, or Mochi)', 'Real Problem: the folded streets + the Broken Arch\'s keystone'],
      combatObservations: [],
      mochiClue: { evidence: 'sc_folded_streets', text: 'Mochi sniffs its leg and sneezes. "PAPER. It\'s a map folded so many times it thinks it\'s a guy."' },
      lootTable: 'glitch_sentinel',
      adaptive: { threshold: 4, mult: 0.75, text: 'It folds thicker against your favourite move.' },
    },
    architect: {
      id: 'architect', name: 'The Architect', title: 'Builder of the Upside-Down City', realm: 'The Dream — The Upside-Down City', tier: 'boss', maxHp: 148,
      model: 'creature:architect', affinities: ['void', 'aether'],
      realities: {
        veil: { tags: ['construct', 'arcane', 'ancient'], resist: { aether: -0.5 }, description: 'A towering builder of scaffolding and purple light, rebuilding the city as fast as it falls. Patience heals him here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'Awake, he\'s a faint shadow of a man in a hi-vis jacket with a clipboard: harder to hurt (x0.7), softer blows (x0.7).' },
      },
      phases: [
        { id: 'blueprint', name: 'The Plan', hpBelow: 1, pattern: ['girder_fall', 'scaffold', 'draft_collapse'] },
        { id: 'recursion', name: 'Again and Again', hpBelow: 0.55, pattern: ['stair_cascade', 'draft_collapse', 'girder_fall', 'rebuild'], regenPerTurn: 6, enterText: 'He starts the city again from the first brick. And again. Nothing may stay broken. Nothing may be finished.' },
      ],
      intents: {
        girder_fall: { id: 'girder_fall', name: 'Falling Beam', tags: ['attack'], damage: 12, telegraph: 'A steel beam drops from the sky: 12 damage.' },
        scaffold: { id: 'scaffold', name: 'Scaffold', tags: ['defend', 'arcane'], block: 14, telegraph: 'Scaffolding snaps up around him: 14 Block. (Magic)' },
        draft_collapse: { id: 'draft_collapse', name: 'Plan the Collapse', tags: ['charging', 'blueprint'], telegraph: 'He draws a line through your street. Next turn: Demolition (24). (Planning)', followUp: 'demolition' },
        demolition: { id: 'demolition', name: 'Demolition', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Demolition: 24 damage.' },
        stair_cascade: { id: 'stair_cascade', name: 'Tumbling Stairs', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A staircase folds down on you: 10 damage. (Magic)' },
        rebuild: { id: 'rebuild', name: 'Rebuild the Platform', tags: ['defend', 'rebuilding'], block: 10, heal: 8, telegraph: 'He carefully rebuilds one small train platform: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Thin cracks run through his beams. Frost gathers in them and they groan.', description: 'Cracked beams: Calm does x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['blueprint'], description: 'Spark while he plans the collapse ruins the plan: no Demolition, and he gets Dizzy.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['sc_keystone', 'kael_map'], anomalyText: 'The emptiness makes him stop, as if staring at a spot he forgot to build on...', description: 'He can\'t stand empty space. In the Dream, Quiet shows him a gap he needn\'t fill: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'volt', reality: 'kasumi', requiresEvidence: ['maglev_logbook', 'sc_keystone', 'architect_rebuilds'],
        actionName: 'Show Him the Trains Still Run', actionCost: 2, hpBelow: 0.7,
        description: 'The Architect is Itsuki Mori, the train driver who kept Kasumi\'s line running. ECHO used his city maps to build this place, and he followed them in. He thinks the trains stopped when he left.',
        resultText: 'You flash a signal down the line. Far away, a train pulls in on time. "...It\'s running. Without me."',
        removesResist: ['aether'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Last Train Leave', hpBelow: 0.35, text: 'He puts down his clipboard. The city stops rebuilding and just stands, cracked and finished. A man in a hi-vis jacket boards the last train and finally sits down.' },
      },
      visualClues: ['Frost gathers in the cracks of his beams', 'He draws a line through the street before his strongest attack', 'Later in the fight he always rebuilds one small train platform'],
      narrativeClues: ['A driver\'s logbook in Market Square', 'The keystone of the Broken Arch', 'Kael\'s map of the streets that fold', 'What he keeps rebuilding'],
      discoveryConditions: ['Obvious: hit him with Calm', 'Timing: Spark while he plans the collapse', 'Secret: the Broken Arch, or Kael\'s map', 'Real Problem: the logbook + the keystone + what he rebuilds'],
      combatObservations: [
        { id: 'architect_rebuilds_obs', when: { type: 'intentSeen', intent: 'rebuild' }, evidence: 'architect_rebuilds', text: 'As the city falls, he stops to rebuild one small train platform: bench, timetable, yellow line. Exactly as it was.' },
        { id: 'architect_rebuilds_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'architect_rebuilds', text: 'As the frost slows him, he mutters: "Platform 9. The 23:40. Someone has to keep it running."' },
      ],
      mochiClue: { evidence: 'architect_rebuilds', text: 'Mochi\'s ears go flat. "He keeps building the same tiny train stop. Like me burying the same bone, so I know where home is."' },
      lootTable: 'architect',
      reawakening: { characterId: 'engineer', humanIdentity: 'Itsuki Mori' },
      adaptive: { threshold: 5, mult: 0.75, text: 'He props up the beams you keep hitting.' },
      aspect: 'aspect_structure',
    },
  },
  evidence: {
    sc_folded_streets: {
      id: 'sc_folded_streets', title: 'How the Streets Fold', category: 'environment', world: 'veil', relatesTo: ['glitch_sentinel', 'architect'],
      text: 'The streets here are paper maps, folded until they stand up. The golems are made of the same paper. Warmth in the Dream burns it.',
      sources: ['Line It Up before fighting a Roadworks Golem', 'The Stairs to Nowhere in the Upside-Down City', 'Mochi\'s Lucky Sniff during a Roadworks Golem fight'],
    },
    sc_keystone: {
      id: 'sc_keystone', title: 'The Keystone of the Broken Arch', category: 'history', world: 'veil', relatesTo: ['glitch_sentinel', 'architect'],
      text: 'The Broken Arch is the Market Square footbridge, remembered. Its keystone has a train timetable carved in it. This whole city is built around a station that\'s gone.',
      sources: ['Solve the Broken Arch in the Upside-Down City'],
    },
    kael_map: {
      id: 'kael_map', title: 'Kael\'s Map of Empty Places', category: 'conversation', world: 'veil', relatesTo: ['architect'],
      text: 'Kael walks the city blindfolded by remembering the gaps, not the buildings. "The Architect can\'t stand an empty space. Show him nothing, and he stops to stare."',
      sources: ['Talk to Kael in the Upside-Down City'],
    },
    maglev_logbook: {
      id: 'maglev_logbook', title: 'The Driver\'s Logbook', category: 'history', world: 'kasumi', relatesTo: ['architect'],
      text: 'A logbook in a Market Square signal box. Six years of entries signed "I. Mori, Driver". The last, two years ago: "Platform 9 fault. ECHO wants my city maps. Back by the 23:40." Then nothing.',
      sources: ['The signal box in Market Square'],
    },
    architect_rebuilds: {
      id: 'architect_rebuilds', title: 'What the Architect Rebuilds', category: 'behaviour', world: 'veil', relatesTo: ['architect'],
      text: 'As the city falls, he always rebuilds the same small train platform. He isn\'t building a kingdom. He\'s keeping one line running so people get home.',
      sources: ['Watch the Architect rebuild his platform, or make him Chilly in the Dream', 'Mochi\'s Lucky Sniff during his fight'],
    },
    sc_last_train: {
      id: 'sc_last_train', title: 'The Last Train', category: 'history', world: 'veil', relatesTo: ['architect'],
      text: 'Where the Builder\'s Yard stood, one finished platform remains. The timetable says 23:40. The train came. Someone was on it.',
      sources: ['A Platform That Stays, in the Upside-Down City (after the Architect wakes up)', 'The Architect\'s memory, after his fight'],
    },
  },
  scenes: {
    city_enter: {
      id: 'city_enter', cinematic: true, title: 'The Upside-Down City',
      lines: [
        { speaker: 'narrator', text: 'Next to the price board, the air has folded like a page. Beyond it: stairs to nowhere, streets bending up into walls.' },
        { speaker: 'mochi', text: 'The ground is on the ceiling. The ceiling is ALSO on the ceiling. I need a snack.', mood: 'alert' },
        { speaker: 'narrator', text: 'You remember the one quiet corner of Kasumi where nobody could find you. It folds into a card. New element: QUIET 🌙.' },
      ],
      effects: [{ type: 'card', cardId: 'null_pocket', count: 2 }, { type: 'flag', key: 'awakened_void', value: true }],
    },
    signal_box: {
      id: 'signal_box', title: 'The Signal Box',
      lines: [
        { speaker: 'narrator', text: 'A grey signal box by the train line, its padlock rusted open. Inside: a logbook. Six years of entries, all signed "I. Mori, Driver".' },
        { speaker: 'narrator', text: 'The last one: "Platform 9 fault. ECHO wants my city maps. Back by the 23:40." Then two years of blank pages.' },
        { speaker: 'mochi', text: 'He wrote down every single train. That kind of person comes back. ...Unless something stopped him.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'maglev_logbook' }],
    },
    kael_meet: {
      id: 'kael_meet', title: 'Kael, Nameless Wanderer',
      lines: [
        { speaker: 'kael', text: 'Mind the step. No, the other step. The one that isn\'t there. ...Good. You learn fast.' },
        { speaker: 'you', text: 'You\'re wearing a blindfold.' },
        { speaker: 'kael', text: 'I am. And you\'re carrying a very small, very judgy dog. We all have our burdens.' },
        { speaker: 'mochi', text: 'Excuse me. I am a MEDIUM dog with a big heart and bigger opinions.', mood: 'smug' },
        { speaker: 'kael', text: 'Noted, medium dog. The buildings here move, so I map the gaps. The Architect can\'t stand an empty space.' },
        { speaker: 'kael', text: 'Name\'s Kael. Or it\'s what I answer to. Close enough.' },
      ],
      effects: [{ type: 'flag', key: 'met_kael', value: true }, { type: 'evidence', id: 'kael_map' }, { type: 'relationship', character: 'kael', deltas: { trust: 1, understanding: 1 }, memory: 'He warned you about the step that wasn\'t there.' }],
    },
    kael_again: {
      id: 'kael_again',
      lines: [
        { speaker: 'kael', text: 'The golems guard crossings to nowhere. The Architect posts them and forgets them. Sound familiar?' },
        { speaker: 'kael', text: 'Remember: map the gaps. Nothing is the one thing he can\'t build over.' },
      ],
      effects: [{ type: 'evidence', id: 'kael_map' }],
    },
    kael_joins: {
      id: 'kael_joins', cinematic: true, title: 'A Street That Stays',
      lines: [
        { speaker: 'kael', text: 'Hear that? Nothing\'s moving. The streets are staying put. First time in... I don\'t know how long.' },
        { speaker: 'kael', text: 'I know every gap in this city. Doesn\'t mean I want to keep walking it alone.' },
        { speaker: 'kael', text: 'Need someone watching your back in places that make no sense? I\'m in, kid. Family looks out for family.' },
        { speaker: 'mochi', text: 'Kid? I\'M the kid. ...Fine. We can both be the kid. He has to share snacks though.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'kael_joined', value: true }, { type: 'recruit', character: 'kael' }, { type: 'relationship', character: 'kael', deltas: { trust: 3, understanding: 2 }, memory: 'He called you family and meant it.' }, { type: 'quest', id: 'q_kael', step: 'joined' }],
    },
    kael_blindfold_scene: {
      id: 'kael_blindfold_scene', cinematic: true, title: 'The Blindfold',
      lines: [
        { speaker: 'you', text: 'The city\'s stopped moving. Do you still need the blindfold?' },
        { speaker: 'kael', text: 'Need? No. ...Here. Look.' },
        { speaker: 'narrator', text: 'He lifts the cloth. His grey eyes see every version of this street at once: standing, fallen, rebuilt a thousand times.' },
        { speaker: 'kael', text: 'That\'s what I see without it. Every way the street ever was. Too much. The blindfold lets me see one.' },
        { speaker: 'kael', text: 'I\'ll keep it. But I wanted you to know. Family shouldn\'t keep secrets like that.' },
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
        { speaker: 'narrator', text: 'The dials lock. The two halves of the arch meet in the air as the keystone slides into place.' },
        { speaker: 'narrator', text: 'It\'s the Market Square footbridge, remembered. Carved in the keystone: a train timetable. This city is built around a lost station.' },
        { speaker: 'mochi', text: 'So the whole city is a train station that forgot it\'s a train station. Very Kasumi.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'sc_keystone' }],
    },
    stairs_nowhere: {
      id: 'stairs_nowhere', title: 'Stairs to Nowhere',
      lines: [
        { speaker: 'narrator', text: 'A staircase climbs nine steps and stops in mid-air. Each step is a street map, folded until it can hold weight.' },
        { speaker: 'narrator', text: 'A golem\'s paper-ash footprints lead away from here. The golems are made of the same maps.' },
        { speaker: 'mochi', text: 'So they\'re paper. And paper hates fire. I\'m just saying. I\'m a genius, just saying.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'sc_folded_streets' }],
    },
    sentinel_intro: {
      id: 'sentinel_intro',
      lines: [{ speaker: 'mochi', text: 'It\'s a really big, really angry pile of road cones. Do we wait for the green man?', mood: 'alert' }],
    },
    sentinel_down: {
      id: 'sentinel_down',
      lines: [{ speaker: 'narrator', text: 'The golem crumples into paper and rail. Somewhere in the Builder\'s Yard, a pencil draws it again.' }],
    },
    sentinel_relieved: {
      id: 'sentinel_relieved',
      lines: [{ speaker: 'mochi', text: 'It was just waiting for someone to say it could go home. ...I get that one.', mood: 'wise' }],
    },
    architect_intro: {
      id: 'architect_intro', cinematic: true, title: 'THE ARCHITECT',
      lines: [
        { speaker: 'architect', text: 'Stand clear. Everything here is under construction. Everything here is ALWAYS under construction.' },
        { speaker: 'architect', text: 'If I stop building, it falls. If it falls, nobody gets home. So I never stop.' },
        { speaker: 'mochi', text: 'Buddy. You\'ve been on shift for two years. Even I take naps. ALL the naps.', mood: 'alert' },
      ],
    },
    architect_fallen: {
      id: 'architect_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Architect\'s scaffolding folds in. The city stops falling, and stops rising. Every street freezes, half-built.' },
        { speaker: 'mochi', text: 'He kept building one little train stop. We never asked who it was for.', mood: 'sad' },
      ],
    },
    architect_remembered_scene: {
      id: 'architect_remembered_scene', cinematic: true, title: 'WAKING UP',
      lines: [
        { speaker: 'architect', text: 'Mori. Itsuki Mori. I drove Kasumi\'s trains for six years. Then ECHO asked for my maps.' },
        { speaker: 'architect', text: 'I followed the maps in. If I stopped, I thought the trains would too. So nothing was ever finished.' },
        { speaker: 'architect', text: 'But the line runs without me. A city isn\'t something you hold up. It\'s something you let people use.' },
        { speaker: 'narrator', text: 'The city settles, cracked but whole. Back in Kasumi, in a train depot, a man wakes up holding a timetable.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_structure' }],
    },
    platform_stays: {
      id: 'platform_stays',
      lines: [
        { speaker: 'narrator', text: 'Where the Builder\'s Yard stood, one finished train platform remains. The timetable says 23:40. The train came. Someone was on it.' },
        { speaker: 'mochi', text: 'He let it be done. Good. Done is good. Done means dinner.', mood: 'hungry' },
      ],
      effects: [{ type: 'evidence', id: 'sc_last_train' }],
    },
    engineer_meeting: {
      id: 'engineer_meeting', cinematic: true, title: 'The Train Depot',
      lines: [
        { speaker: 'narrator', text: 'A train depot that was locked yesterday stands open. Inside, a man in a faded hi-vis jacket is fixing a signal lamp.' },
        { speaker: 'engineer', text: 'Careful, live rail. ...Sorry. Itsuki Mori. Train driver. I think? My pass ran out two years ago.' },
        { speaker: 'engineer', text: 'I keep dreaming about Platform 9, the 23:40. Like I never saw if the train came.' },
        { speaker: 'mochi', text: 'He smells like engine oil and old coffee. Train people always do.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_engineer', value: true }, { type: 'relationship', character: 'engineer', deltas: { understanding: 2, trust: 1 }, memory: 'He apologised to you before he apologised to the live rail.' }, { type: 'quest', id: 'q_engineer', step: 'met' }],
    },
    engineer_again: {
      id: 'engineer_again',
      lines: [{ speaker: 'engineer', text: 'Still that platform, every night. If you find out whether the 23:40 came, tell me. Please.' }],
    },
    engineer_joins: {
      id: 'engineer_joins', cinematic: true, title: 'The 23:40',
      lines: [
        { speaker: 'you', text: 'The 23:40 came. The platform\'s still there, finished. Someone got on.' },
        { speaker: 'engineer', text: '...It came. Without me. I built that platform a thousand times. Then I let it stand.' },
        { speaker: 'engineer', text: 'ECHO took my maps and built something that should never exist. I know every line. Let me help.' },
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
      id: 'engineer', name: 'Itsuki Mori', world: 'kasumi', role: 'Train driver at the station. Was the Architect.', color: '#9b6bff',
      silhouette: 'Faded hi-vis jacket, a driver\'s cap, a timetable in one pocket and a screwdriver in the other', romanceOpen: true,
      weights: { trust: 1.3, attachment: 0.8, understanding: 1.2, compatibility: 0.9 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Wants the truth when things break, even himself. Won\'t be treated like a machine that must keep running. Happy to stay a close friend.', inSlice: true,
      bio: 'Itsuki Mori drove Kasumi\'s trains for six years. He lent ECHO his city maps, followed them into the Dream and became the Architect. Now he drives again, and lets himself clock off.',
      combat: {
        title: 'Train Driver', element: 'aether', model: 'npc:engineer',
        passive: { text: 'Steady hands: +1 ⏳ and +1 ⚡ power, +3 max HP.', stats: { power: { aether: 1, volt: 1 }, maxHp: 3 } },
        ability: { name: 'Switch Tracks', text: 'Delay the enemy\'s move. Gain 8 Block.', cooldown: 3, line: 'Switching you to the other track. Hold on.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 8 }] },
        combo: { element: 'volt', name: 'Express Train', text: 'After a ⚡ card: 12 damage. +1 Energy.', effects: [{ kind: 'damage', amount: 12 }, { kind: 'resonance', amount: 1 }] },
        bond: { stage: 'trust', text: 'Trust: Switch Tracks also draws 1.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['relief_track'],
      },
    },
    kael: {
      id: 'kael', name: 'Kael', world: 'veil', role: 'Nameless Wanderer', color: '#9aa7b8',
      silhouette: 'A patchwork cloak sewn from a hundred street banners, and a blindfold he never explains', romanceOpen: false,
      weights: { trust: 1, attachment: 0.6, understanding: 1.6, compatibility: 0.8 }, stageThresholds: [1, 10, 24, 40, 60],
      boundaries: 'Friendship only: family, never romance. Doesn\'t like questions about his name. Will explain the blindfold when ready.', inSlice: true,
      bio: 'A wanderer who has walked the Upside-Down City longer than he can say, mapping the gaps between buildings. He calls you family. He means it.',
      combat: {
        title: 'Blind Pathfinder', element: 'void', model: 'npc:kael',
        passive: { text: 'He walks the gaps: +2 🌙 power.', stats: { power: { void: 2 } } },
        ability: { name: 'Walk the Fold', text: 'Deal 8 🌙. Off guard 1.', cooldown: 2, line: 'Step where nothing is. Trust me.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        combo: { element: 'frost', name: 'Still Street', text: 'After a 🧊 card: charging enemy gets Dizzy. Gain 6 Block.', effects: [{ kind: 'interrupt', tags: ['charging'] }, { kind: 'block', amount: 6 }] },
        bond: { stage: 'trust', text: 'Trust: Walk the Fold also gives 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['patchwork_cloak'],
      },
    },
  },
  cards: {
    relief_track: {
      id: 'relief_track', name: 'Switch Tracks', element: 'aether', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'engineer',
      origin: 'Itsuki\'s signal lever at 23:39', memory: 'One lever, and every train finds another way home.', personality: 'Steady. Quietly proud.',
      faces: {
        kasumi: { text: 'Delay its move. Gain 6 Block.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 6 }] },
        veil: { text: 'Deal 7 ⏳. Draw 1.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'draw', amount: 1 }] },
      },
    },
    patchwork_cloak: {
      id: 'patchwork_cloak', name: 'Patchwork Cloak', element: 'void', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'kael',
      origin: 'Kael\'s cloak, sewn from banners of lost streets', memory: 'Every patch is a place someone used to live.', personality: 'Gruff. Protective.',
      faces: {
        kasumi: { text: 'Gain 7 Block. Distracted 1.', effects: [{ kind: 'block', amount: 7 }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        veil: { text: 'Deal 9 🌙. Off guard 1.', effects: [{ kind: 'damage', amount: 9, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    the_city_stands: {
      id: 'the_city_stands', name: 'The City Stands', element: 'void', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'engineer',
      origin: 'The Architect\'s last plan, freely given', memory: 'A finished platform, a train on time, and a man who finally sat down.', personality: 'Patient. Steady.',
      faces: {
        kasumi: { text: 'Gain 10 Block. Delay its move. Distracted 1.', effects: [{ kind: 'block', amount: 10 }, { kind: 'delay' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        veil: { text: 'Remove all Block. Deal 14 🌙.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 14, element: 'void' }] },
      },
    },
  },
  items: {
    scaffold_coat: { id: 'scaffold_coat', name: 'Scaffold Coat', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 8, startBlock: 2 }, description: 'A coat with folding poles sewn into the lining. It stands up on its own.' },
    rebar_knuckles: { id: 'rebar_knuckles', name: 'Bent-Bar Knuckles', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { void: 2, volt: 1 } }, description: 'Bent from a beam that fell from the sky and never landed.' },
    architects_compass: { id: 'architects_compass', name: 'Architect\'s Compass', slot: 'neuralCore', category: 'equipment', baseRarity: 'epic', base: { power: { void: 2, aether: 2 }, resonance: 1 }, description: 'A drawing compass that always points to the nearest empty space.' },
    keystone_heart: { id: 'keystone_heart', name: 'Keystone Heart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { void: 3 }, maxHp: 8, startBlock: 2 }, description: 'The Architect\'s keepsake: his city\'s keystone, carved with a timetable. It holds things up, gently.', living: { tracks: 'element', element: 'void', label: 'Grows each time you play a 🌙 card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    folded_mortar: { name: 'Folded Cement', description: 'Cement that remembers being a street map.', rarity: 'uncommon' },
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
    { id: 'r_architects_compass', result: 'architects_compass', cost: { folded_mortar: 6, lattice_shard: 1, memory_dust: 2, neon_scrap: 3 }, requiresFlag: 'architect_remembered', description: 'Cement from a folded street, a bright shard, and the memory of a train that came on time.' },
  ],
  puzzles: {
    keystone_arch: {
      id: 'keystone_arch', title: 'The Broken Arch',
      kasumiView: 'Awake, it\'s the Market Square footbridge, closed for repairs. A sign: "LEFT PILLAR: weight 3 · KEYSTONE: weight 1 · RIGHT PILLAR: weight 2. Reset heaviest first." Three dials, no symbols.',
      veilView: 'In the Dream, each support is a shape: the left pillar a triangle 🔺, the keystone a circle ⚪, the right pillar a wave 〰. No numbers, only shapes.',
      dials: [['🔺', '⬛', '⚪', '〰'], ['🔺', '⬛', '⚪', '〰'], ['🔺', '⬛', '⚪', '〰']],
      solution: [0, 3, 2],
      solvedScene: 'keystone_solved',
    },
  },
  quests: [
    { id: 'q_kael', title: 'The Nameless Wanderer', kind: 'personal', character: 'kael', available: { flag: 'met_kael' },
      steps: [
        { id: 'free', text: 'Stop the Upside-Down City falling (beat the Architect or help him wake up)', done: { any: [{ flag: 'architect_defeated' }, { flag: 'architect_remembered' }] } },
        { id: 'joined', text: 'Talk to Kael in the Upside-Down City', done: { flag: 'kael_joined' } },
        { id: 'blindfold', text: 'Once the city stands still for good (the Architect wakes up), ask Kael about the blindfold', done: { flag: 'kael_blindfold' } },
      ] },
    { id: 'q_engineer', title: 'The 23:40', kind: 'personal', character: 'engineer', available: { flag: 'met_engineer' },
      steps: [
        { id: 'train', text: 'Find out if the 23:40 ever came (the platform where the Builder\'s Yard stood)', done: { evidence: 'sc_last_train' } },
        { id: 'joined', text: 'Tell Itsuki the last train came', done: { flag: 'engineer_joined' } },
      ] },
  ],
};
