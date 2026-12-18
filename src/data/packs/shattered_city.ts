import type { ContentPack } from './types';

// =====================================================================================
// THE SHATTERED CITY — third realm of the Veil. Memory as structure: the original
// reality's broken architecture. Streets that fold, stairs to nowhere.
// Element awakened: Void. Unique boss: The Architect → Reawakening: The Systems Engineer.
// Veil sidekick: Kael, Nameless Wanderer (friendship only).
// =====================================================================================
export const SHATTERED_CITY: ContentPack = {
  id: 'shattered_city',
  zones: {
    shattered_city: {
      id: 'shattered_city', world: 'veil', theme: 'shattered_city', mirror: 'synapse_exchange',
      name: 'The Shattered City', subtitle: 'The Veil · Third of the Seven Realms',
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
        { id: 'glitch_sentinel', label: 'Glitch Sentinel', kind: 'encounter', pos: [5, -0.5], encounter: 'sentinel_crossing', repeatable: true },
        { id: 'drafting_hall', label: 'The Drafting Hall', kind: 'boss', pos: [9.5, 0], encounter: 'architect', hiddenWhen: { flag: 'architect_remembered' } },
        { id: 'drafting_rest', label: 'A Platform That Stays', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'architect_remembered' }, scene: 'platform_stays', repeatable: true },
      ],
    },
  },
  poiAdds: {
    synapse_exchange: [
      { id: 'fold_tear', label: 'A Folded Tear', kind: 'portal', pos: [8.5, -3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'city_enter', travel: { world: 'veil', zone: 'shattered_city' }, repeatable: true },
      { id: 'signal_box', label: 'Maintenance Signal Box', kind: 'evidence', pos: [-9, 3.2], requires: { flag: 'hollow_king_defeated' }, scene: 'signal_box', repeatable: true },
      { id: 'maglev_depot', label: 'Maglev Depot', kind: 'npc', pos: [1, -3.2], npc: 'npc:engineer', requires: { flag: 'architect_remembered' }, scene: 'engineer_meeting', sceneAfter: [
        { when: { flag: 'met_engineer' }, scene: 'engineer_again' },
        { when: { all: [{ flag: 'met_engineer' }, { evidence: 'sc_last_train' }, { notFlag: 'engineer_joined' }] }, scene: 'engineer_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    sentinel_crossing: {
      id: 'sentinel_crossing', enemy: 'glitch_sentinel', tier: 'standard', startReality: 'veil',
      minigame: { type: 'resonanceAlign', reward: { evidence: 'sc_folded_streets', combatBuff: 'fold_mapped' }, pitch: 'The street is folding around the sentinel. Align your resonance with the fold and see where it hides its seams? (~20 seconds, optional)' },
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
    fold_mapped: { name: 'Fold Mapped', text: 'You know where the street creases: it starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    keystone_known: { name: 'The Keystone Known', text: 'The Broken Arch showed you what holds his city up: he starts Disrupted (2).', enemyStatus: { status: 'disrupted', stacks: 2 } },
  },
  enemies: {
    glitch_sentinel: {
      id: 'glitch_sentinel', name: 'Glitch Sentinel', title: 'Warden of a Folded Street', realm: 'The Veil — The Shattered City', tier: 'standard', maxHp: 60,
      model: 'creature:glitch_sentinel', affinities: ['void', 'aether'],
      realities: {
        veil: { tags: ['construct', 'folding'], resist: { aether: -0.5 }, description: 'A guard built of folded street maps and maglev rail, standing at a crossing that no longer leads anywhere. Aether rebuilds it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'In Kasumi-9 it is a stuttering ECHO projection of a transit barrier arm, endlessly closing.' },
      },
      phases: [{ id: 'patrol', name: 'Closed Crossing', hpBelow: 1, pattern: ['rail_strike', 'fold_guard', 'rail_strike', 'street_fold'] }],
      intents: {
        rail_strike: { id: 'rail_strike', name: 'Rail Strike', tags: ['attack'], damage: 8, telegraph: 'A length of maglev rail swings down — 8 damage.' },
        fold_guard: { id: 'fold_guard', name: 'Fold Guard', tags: ['defend', 'folding'], block: 8, heal: 5, telegraph: 'The street creases around it — gains 8 Block and heals 5. (Folding)' },
        street_fold: { id: 'street_fold', name: 'Street Fold', tags: ['charging', 'folding'], telegraph: 'The pavement lifts like a page — next turn: Fold Crush (16). (Folding)', followUp: 'fold_crush' },
        fold_crush: { id: 'fold_crush', name: 'Fold Crush', tags: ['attack'], damage: 16, telegraph: 'Fold Crush — 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Its limbs are old maglev rail. Loose power couplings spark at every joint.', description: 'Live rail: Volt overloads it — x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['folding'], description: 'Frost while the street is Folding stiffens the crease: the fold fails and it is Staggered.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['sc_folded_streets'], anomalyText: 'The fire catches on something papery deep inside it...', description: 'Its body is folded street maps of a city that no longer exists: Ember in the Veil burns the map — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['sc_folded_streets', 'sc_keystone'],
        actionName: 'Tell It the Shift Is Over', actionCost: 1, hpBelow: 1,
        description: 'A glitch sentinel is not a soldier. It is a crossing guard the Architect posted on the last night, told to hold the street until he came back. He never came back.',
        resultText: 'The cold stills the folding street. The sentinel lowers its rail arm, very slowly, like someone told they can finally go home.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Stand Down', hpBelow: 1, text: 'The sentinel unfolds into a flat, quiet map of a street corner. Someone has drawn a small house on it, in pencil.' },
      },
      visualClues: ['Limbs of sparking maglev rail', 'Its body is layered paper, creased like a street map'],
      narrativeClues: ['Every sentinel guards a crossing that leads nowhere'],
      discoveryConditions: ['Surface: hit it with Volt', 'Behaviour: Frost while the street folds', 'Primary: learn how the streets fold (Resonance Align, the Stairs to Nowhere, or Mochi)', 'Origin: the folded streets + the keystone of the Broken Arch'],
      combatObservations: [],
      mochiClue: { evidence: 'sc_folded_streets', text: 'Mochi sniffs its leg and sneezes. "Paper. It\'s PAPER. It\'s a map folded up so many times it thinks it\'s a guy."' },
      lootTable: 'glitch_sentinel',
      adaptive: { threshold: 4, mult: 0.75, text: 'It re-folds its plating around what keeps hurting it.' },
    },
    architect: {
      id: 'architect', name: 'The Architect', title: 'Builder of the Shattered City', realm: 'The Veil — The Shattered City', tier: 'boss', maxHp: 148,
      model: 'creature:architect', affinities: ['void', 'aether'],
      realities: {
        veil: { tags: ['construct', 'arcane', 'ancient'], resist: { aether: -0.5 }, description: 'A towering figure of scaffolding and violet light, drawing the city around him as fast as it falls. Aether is his mortar: it rebuilds him here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.7, damageDealtMult: 0.7, description: 'In Kasumi-9 he is a corrupted ECHO hologram of a man in a hi-vis jacket, holding a clipboard: harder to hurt (x0.7), weaker blows (x0.7).' },
      },
      phases: [
        { id: 'blueprint', name: 'The Blueprint', hpBelow: 1, pattern: ['girder_fall', 'scaffold', 'draft_collapse'] },
        { id: 'recursion', name: 'Recursion', hpBelow: 0.55, pattern: ['stair_cascade', 'draft_collapse', 'girder_fall', 'rebuild'], regenPerTurn: 6, enterText: 'He starts the city again from the first brick. And again. And again. Nothing may stay broken. Nothing may stay finished.' },
      ],
      intents: {
        girder_fall: { id: 'girder_fall', name: 'Girder Fall', tags: ['attack'], damage: 12, telegraph: 'A steel girder drops out of the sky — 12 damage.' },
        scaffold: { id: 'scaffold', name: 'Scaffold', tags: ['defend', 'arcane'], block: 14, telegraph: 'Scaffolding snaps up around him — gains 14 Block. (Arcane)' },
        draft_collapse: { id: 'draft_collapse', name: 'Draft the Collapse', tags: ['charging', 'blueprint'], telegraph: 'He sketches a line through the street you stand on — next turn: Demolition (24). (Blueprint)', followUp: 'demolition' },
        demolition: { id: 'demolition', name: 'Demolition', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Demolition — 24 damage.' },
        stair_cascade: { id: 'stair_cascade', name: 'Stair Cascade', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A staircase folds down on you, step by step — 10 damage. (Arcane)' },
        rebuild: { id: 'rebuild', name: 'Rebuild the Platform', tags: ['defend', 'rebuilding'], block: 10, heal: 8, telegraph: 'He rebuilds one small maglev platform, very carefully — gains 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'frost', mult: 1.3, visualClue: 'Hairline cracks run through his load-bearing beams. Frost gathers in them and they groan.', description: 'Cracked beams: Frost splits them — x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['blueprint'], description: 'Volt while he drafts the collapse shorts out the blueprint: the Demolition never comes and he is Staggered.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['sc_keystone', 'kael_map'], anomalyText: 'The emptiness makes him falter, as if he is looking at a lot he forgot to build on...', description: 'He cannot bear an empty space: Void in the Veil shows him a gap he does not have to fill — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'volt', reality: 'kasumi', requiresEvidence: ['maglev_logbook', 'sc_keystone', 'architect_rebuilds'],
        actionName: 'Show Him the Line Still Runs', actionCost: 2, hpBelow: 0.7,
        description: 'The Architect is Itsuki Mori, the Kasumi-9 systems engineer who kept the maglev running. ECHO used his maps of the city to rebuild the Veil\'s broken architecture — and he followed his maps in. He keeps rebuilding because he believes the trains stopped when he left.',
        resultText: 'You send a pulse down the line, and through the hologram, far away, a maglev hums into the station on time. "...It\'s running. Without me. It\'s running."',
        removesResist: ['aether'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Last Train Leave', hpBelow: 0.35, text: 'He sets down his clipboard. The city stops rebuilding itself and simply stands, cracked and finished. A man in a hi-vis jacket boards the last train and sits down for the first time in years.' },
      },
      visualClues: ['Frost gathers in the cracks of his beams', 'He draws a line through the street before his strongest attack', 'In the second phase he always rebuilds one small maglev platform'],
      narrativeClues: ['A maintenance logbook in the Synapse Exchange', 'The keystone of the Broken Arch', 'Kael\'s map of the streets that fold', 'What he keeps rebuilding'],
      discoveryConditions: ['Surface: hit him with Frost', 'Behaviour: Volt while he drafts the collapse', 'Primary: the Broken Arch, or Kael\'s map', 'Origin: the logbook + the keystone + what he rebuilds'],
      combatObservations: [
        { id: 'architect_rebuilds_obs', when: { type: 'intentSeen', intent: 'rebuild' }, evidence: 'architect_rebuilds', text: 'Amid the falling city he stops to rebuild one small maglev platform — bench, timetable, a yellow safety line. Exactly as it was.' },
        { id: 'architect_rebuilds_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'architect_rebuilds', text: 'As the frost slows him, he mutters: "Platform nine. The 23:40. Someone has to keep it running."' },
      ],
      mochiClue: { evidence: 'architect_rebuilds', text: 'Mochi\'s ears go flat. "He keeps building the same tiny train stop. Over and over. Like when I bury the same bone so I know where home is."' },
      lootTable: 'architect',
      reawakening: { characterId: 'engineer', humanIdentity: 'The Systems Engineer' },
      adaptive: { threshold: 5, mult: 0.75, text: 'He reinforces the beams you keep striking.' },
      aspect: 'aspect_structure',
    },
  },
  evidence: {
    sc_folded_streets: {
      id: 'sc_folded_streets', title: 'How the Streets Fold', category: 'environment', world: 'veil', relatesTo: ['glitch_sentinel', 'architect'],
      text: 'The city\'s streets are folded street maps, creased again and again until they stand up. The sentinels are made of the same paper. Fire in the Veil burns the map out from under them.',
      sources: ['Resonance Align before fighting a Glitch Sentinel', 'The Stairs to Nowhere in the Shattered City', 'Mochi\'s Lucky Sniff during a Glitch Sentinel fight'],
    },
    sc_keystone: {
      id: 'sc_keystone', title: 'The Keystone of the Broken Arch', category: 'history', world: 'veil', relatesTo: ['glitch_sentinel', 'architect'],
      text: 'The Broken Arch is the Synapse Exchange footbridge, remembered. Its keystone is carved with a maglev timetable: every structure in this city is built around a station that is no longer there.',
      sources: ['Solve the Broken Arch in the Shattered City'],
    },
    kael_map: {
      id: 'kael_map', title: 'Kael\'s Map of Empty Places', category: 'conversation', world: 'veil', relatesTo: ['architect'],
      text: 'Kael walks the city blindfolded by memorising the gaps, not the buildings. "The Architect can\'t stand an empty lot. Show him nothing, and he stops to stare at it."',
      sources: ['Talk to Kael in the Shattered City'],
    },
    maglev_logbook: {
      id: 'maglev_logbook', title: 'The Maintenance Logbook', category: 'history', world: 'kasumi', relatesTo: ['architect'],
      text: 'A logbook in a Synapse Exchange signal box. Every entry for six years is signed "I. Mori, Systems". The last one, two years ago: "Platform 9 rail fault. ECHO wants my city maps. Back by the 23:40." There are no entries after it.',
      sources: ['The Maintenance Signal Box in the Synapse Exchange'],
    },
    architect_rebuilds: {
      id: 'architect_rebuilds', title: 'What the Architect Rebuilds', category: 'behaviour', world: 'veil', relatesTo: ['architect'],
      text: 'In the middle of the collapse, the Architect always rebuilds the same small maglev platform. He is not building a kingdom. He is keeping one train line running for people who need to get home.',
      sources: ['Watch the Architect rebuild his platform, or Chill him in the Veil', 'Mochi\'s Lucky Sniff during his fight'],
    },
    sc_last_train: {
      id: 'sc_last_train', title: 'The Last Train', category: 'history', world: 'veil', relatesTo: ['architect'],
      text: 'Where the Drafting Hall stood, a single platform remains, finished. The timetable says 23:40. The train came. Someone was on it.',
      sources: ['A Platform That Stays, in the Shattered City (after the Architect remembers)', 'The Architect\'s memory, after his fight'],
    },
  },
  scenes: {
    city_enter: {
      id: 'city_enter', cinematic: true, title: 'The Shattered City',
      lines: [
        { speaker: 'narrator', text: 'Beside the Exchange\'s ticker board, the air has creased like a page. Beyond the fold: a city of stairs that climb into nothing, streets that bend up into walls, towers hanging from the sky by their roofs.' },
        { speaker: 'mochi', text: 'The ground is on the ceiling. The ceiling is ALSO on the ceiling. I need a minute. And a snack. Mostly the snack.', mood: 'alert' },
        { speaker: 'narrator', text: 'Something hollow in you answers the gaps between the buildings — a memory of the one dead zone in Kasumi-9 where no one could find you. It folds into a card. Element awakened: VOID.' },
      ],
      effects: [{ type: 'card', cardId: 'null_pocket', count: 2 }, { type: 'flag', key: 'awakened_void', value: true }],
    },
    signal_box: {
      id: 'signal_box', title: 'A Maintenance Signal Box',
      lines: [
        { speaker: 'narrator', text: 'A grey signal box under the maglev line, padlock rusted open. Inside: a logbook. Six years of neat entries, all signed "I. Mori, Systems".' },
        { speaker: 'narrator', text: 'The last one: "Platform 9 rail fault. ECHO wants my city maps. Back by the 23:40." Nothing after it. Two years of blank pages.' },
        { speaker: 'mochi', text: 'He wrote down every single train. That\'s the kind of person who\'d come back. ...Unless something didn\'t let him.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'maglev_logbook' }],
    },
    kael_meet: {
      id: 'kael_meet', title: 'Kael, Nameless Wanderer',
      lines: [
        { speaker: 'kael', text: 'Mind the step. No — the other step. The one that isn\'t there. ...Good. You learn faster than most.' },
        { speaker: 'you', text: 'You\'re wearing a blindfold.' },
        { speaker: 'kael', text: 'I am. And you\'re carrying a very small, very judgemental dog. We all have our burdens.' },
        { speaker: 'mochi', text: 'Excuse me. I am a MEDIUM-sized dog with a big heart and bigger opinions.', mood: 'smug' },
        { speaker: 'kael', text: 'Noted, medium dog. Listen, both of you. I don\'t map the buildings here — they move. I map the empty lots. The Architect can\'t stand an empty space. Show him nothing, and he stops to stare at it.' },
        { speaker: 'kael', text: 'Name\'s Kael. Or it\'s what I answer to. Close enough.' },
      ],
      effects: [{ type: 'flag', key: 'met_kael', value: true }, { type: 'evidence', id: 'kael_map' }, { type: 'relationship', character: 'kael', deltas: { trust: 1, understanding: 1 }, memory: 'He warned you about the step that wasn\'t there.' }],
    },
    kael_again: {
      id: 'kael_again',
      lines: [
        { speaker: 'kael', text: 'The sentinels guard crossings that go nowhere. The Architect posts them and forgets them. Sound familiar? Being posted somewhere and forgotten?' },
        { speaker: 'kael', text: 'Remember: map the gaps. Nothing is the one thing he can\'t build over.' },
      ],
      effects: [{ type: 'evidence', id: 'kael_map' }],
    },
    kael_joins: {
      id: 'kael_joins', cinematic: true, title: 'A Street That Stays',
      lines: [
        { speaker: 'kael', text: 'Hear that? Nothing\'s moving. First time in... I don\'t know how long. The streets are staying where they are.' },
        { speaker: 'kael', text: 'I\'ve walked this city alone long enough to know every gap in it. Doesn\'t mean I want to keep doing it alone.' },
        { speaker: 'kael', text: 'So. You need someone to watch your back in places that don\'t make sense? I don\'t need eyes for that. I\'m in, kid. Family looks out for family.' },
        { speaker: 'mochi', text: 'Kid? I\'M the kid. ...Fine. We can both be the kid. He has to share his snacks though.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'kael_joined', value: true }, { type: 'recruit', character: 'kael' }, { type: 'relationship', character: 'kael', deltas: { trust: 3, understanding: 2 }, memory: 'He called you family and meant it.' }, { type: 'quest', id: 'q_kael', step: 'joined' }],
    },
    kael_blindfold_scene: {
      id: 'kael_blindfold_scene', cinematic: true, title: 'The Blindfold',
      lines: [
        { speaker: 'you', text: 'The city\'s stopped moving. Do you still need the blindfold?' },
        { speaker: 'kael', text: 'Need? No. ...Here. Look.' },
        { speaker: 'narrator', text: 'He lifts the cloth. His eyes are clear and grey, and for a moment they see every version of this street at once — the one that stood, the one that fell, the one rebuilt a thousand times.' },
        { speaker: 'kael', text: 'That\'s what I see without it. Every street, every way it ever was. Too much to walk through. The blindfold lets me see just one.' },
        { speaker: 'kael', text: 'I\'ll keep it. But I wanted you to see. Family shouldn\'t have one thing they never explain.' },
        { speaker: 'mochi', text: 'I have SEVERAL things I never explain. But that\'s different. I\'m a dog.', mood: 'wise' },
      ],
      effects: [{ type: 'flag', key: 'kael_blindfold', value: true }, { type: 'relationship', character: 'kael', deltas: { trust: 2, understanding: 3 }, memory: 'He lifted the blindfold, once, so you would understand.' }, { type: 'quest', id: 'q_kael', step: 'blindfold' }],
    },
    keystone_again: {
      id: 'keystone_again',
      lines: [{ speaker: 'narrator', text: 'The Broken Arch holds. On its keystone, the carved maglev timetable still reads 23:40.' }],
    },
    keystone_solved: {
      id: 'keystone_solved', title: 'The Broken Arch',
      lines: [
        { speaker: 'narrator', text: 'The dials lock. The arch shudders and its two halves meet in the air, held by a keystone that slides into place.' },
        { speaker: 'narrator', text: 'It is the Synapse Exchange footbridge, remembered. Carved into the keystone: a maglev timetable. Every structure in this city is built around a station that is no longer there.' },
        { speaker: 'mochi', text: 'So the whole city is a train station that forgot it\'s a train station. That\'s the most Kasumi-9 thing I\'ve ever heard.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'sc_keystone' }],
    },
    stairs_nowhere: {
      id: 'stairs_nowhere', title: 'Stairs to Nowhere',
      lines: [
        { speaker: 'narrator', text: 'A staircase climbs nine steps and stops in mid-air. Up close, each step is a street map, folded and folded until it can bear weight.' },
        { speaker: 'narrator', text: 'A glitch sentinel\'s footprints lead away from here, edged in paper ash. The sentinels are made of the same maps.' },
        { speaker: 'mochi', text: 'So they\'re made of paper. And paper doesn\'t like fire. I\'m just saying. I\'m a genius, I\'m just saying.', mood: 'smug' },
      ],
      effects: [{ type: 'evidence', id: 'sc_folded_streets' }],
    },
    sentinel_intro: {
      id: 'sentinel_intro',
      lines: [{ speaker: 'mochi', text: 'It\'s a crossing guard. A really big, really angry crossing guard. Do we have to wait for the little green man?', mood: 'alert' }],
    },
    sentinel_down: {
      id: 'sentinel_down',
      lines: [{ speaker: 'narrator', text: 'The sentinel crumples into folded paper and rail. Somewhere in the Drafting Hall, a pencil draws it again.' }],
    },
    sentinel_relieved: {
      id: 'sentinel_relieved',
      lines: [{ speaker: 'mochi', text: 'It was just waiting for someone to say it could go home. ...I get that one. I really do.', mood: 'wise' }],
    },
    architect_intro: {
      id: 'architect_intro', cinematic: true, title: 'THE ARCHITECT',
      lines: [
        { speaker: 'architect', text: 'Stand clear of the works. Everything here is under construction. Everything here is always under construction.' },
        { speaker: 'architect', text: 'If I stop building, it falls. If it falls, nobody gets home. So I do not stop. I will never stop.' },
        { speaker: 'mochi', text: 'Buddy. You\'ve been on shift for two years. Even I take naps. I take ALL the naps.', mood: 'alert' },
      ],
    },
    architect_fallen: {
      id: 'architect_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Architect\'s scaffolding folds in on itself. The city stops falling — and stops rising. Every street freezes, half-built.' },
        { speaker: 'mochi', text: 'He kept building one little train stop. We never asked who it was for.', mood: 'sad' },
      ],
    },
    architect_remembered_scene: {
      id: 'architect_remembered_scene', cinematic: true, title: 'REAWAKENING',
      lines: [
        { speaker: 'architect', text: 'Mori. Itsuki Mori. Systems. I kept the Kasumi-9 maglev running for six years. Platform 9 had a rail fault the night ECHO asked for my maps.' },
        { speaker: 'architect', text: 'I followed the maps in. I thought — if I stop, the trains stop. People get stranded. So I kept building, and building, and I never let anything be finished.' },
        { speaker: 'architect', text: 'But the line runs. Without me. ...A city is not something you hold up. It is something you let people use.' },
        { speaker: 'narrator', text: 'The city settles, cracked and whole. Somewhere in Kasumi-9, in a maglev depot, a man wakes up with a timetable in his hand.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_structure' }],
    },
    platform_stays: {
      id: 'platform_stays',
      lines: [
        { speaker: 'narrator', text: 'Where the Drafting Hall stood, a single maglev platform remains — finished. The timetable says 23:40. The train came. Someone was on it.' },
        { speaker: 'mochi', text: 'He let it be done. Good. Done is good. Done means dinner.', mood: 'hungry' },
      ],
      effects: [{ type: 'evidence', id: 'sc_last_train' }],
    },
    engineer_meeting: {
      id: 'engineer_meeting', cinematic: true, title: 'The Maglev Depot',
      lines: [
        { speaker: 'narrator', text: 'A maglev depot that was locked yesterday stands open. Inside, a man in a faded hi-vis jacket is re-wiring a signal panel by the light of his goggles.' },
        { speaker: 'engineer', text: 'Careful — live rail. ...Sorry. Itsuki Mori. Systems. I think. My access card expired two years ago, and the depot let me in anyway.' },
        { speaker: 'engineer', text: 'I keep dreaming about a platform. Platform 9, the 23:40. Like I left something there. Like I never saw if the train came.' },
        { speaker: 'mochi', text: 'He smells like ozone and old coffee. Engineers always smell like ozone and old coffee.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_engineer', value: true }, { type: 'relationship', character: 'engineer', deltas: { understanding: 2, trust: 1 }, memory: 'He apologised to you before he apologised to the live rail.' }, { type: 'quest', id: 'q_engineer', step: 'met' }],
    },
    engineer_again: {
      id: 'engineer_again',
      lines: [{ speaker: 'engineer', text: 'Still that platform, every night. If you ever find out whether the 23:40 came — tell me. Please. I need to close the ticket.' }],
    },
    engineer_joins: {
      id: 'engineer_joins', cinematic: true, title: 'The 23:40',
      lines: [
        { speaker: 'you', text: 'The 23:40 came. The platform\'s still there, finished. Someone got on.' },
        { speaker: 'engineer', text: '...It came. It came without me. I remember — I remember building that platform a thousand times, and then I remember letting it stand.' },
        { speaker: 'engineer', text: 'ECHO took my maps of this city and used them to rebuild something that was never supposed to be rebuilt. I know every line it runs on. Let me help you cut them.' },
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
      id: 'engineer', name: 'The Systems Engineer', world: 'kasumi', role: 'Reawakened Architect. Kasumi-9 maglev systems engineer.', color: '#9b6bff',
      silhouette: 'Faded hi-vis jacket, goggles with a violet glow, a timetable folded in one pocket and a multitool in the other', romanceOpen: true,
      weights: { trust: 1.3, attachment: 0.8, understanding: 1.2, compatibility: 0.9 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Needs to be told the truth about systems failing, including his own. Will not be treated as a machine that must keep running. Can remain a close friend.', inSlice: true,
      bio: 'Itsuki Mori kept Kasumi-9\'s maglev running for six years, gave ECHO his city maps, followed them into the Veil and became the Architect. Now he keeps the trains running again — and lets himself clock off.',
      combat: {
        title: 'Rail Warden', element: 'aether', model: 'npc:engineer',
        passive: { text: 'Load-bearing: +1 Aether and +1 Volt power, +3 max HP.', stats: { power: { aether: 1, volt: 1 }, maxHp: 3 } },
        ability: { name: 'Reroute the Line', text: 'Delay the enemy\'s intent and gain 8 Block.', cooldown: 3, line: 'Switching you to the relief track. Hold on.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 8 }] },
        combo: { element: 'volt', name: 'Express Service', text: 'After a Volt card: the maglev runs straight through them — 12 damage and +1 Resonance.', effects: [{ kind: 'damage', amount: 12 }, { kind: 'resonance', amount: 1 }] },
        bond: { stage: 'trust', text: 'Trust: Reroute the Line also draws a card.', effects: [{ kind: 'draw', amount: 1 }] },
        cards: ['relief_track'],
      },
    },
    kael: {
      id: 'kael', name: 'Kael', world: 'veil', role: 'Nameless Wanderer', color: '#9aa7b8',
      silhouette: 'Patchwork cloak stitched from a hundred street banners, a blindfold he never explains', romanceOpen: false,
      weights: { trust: 1, attachment: 0.6, understanding: 1.6, compatibility: 0.8 }, stageThresholds: [1, 10, 24, 40, 60],
      boundaries: 'A friendship-only arc: family loyalty, never romance. Does not like being asked about his name; will tell you about the blindfold when he is ready.', inSlice: true,
      bio: 'A wanderer who has walked the Shattered City for longer than he can say, mapping the gaps between buildings instead of the buildings. He calls you family. He means it.',
      combat: {
        title: 'Blind Pathfinder', element: 'void', model: 'npc:kael',
        passive: { text: 'He walks the gaps: +2 Void power.', stats: { power: { void: 2 } } },
        ability: { name: 'Walk the Fold', text: 'Deal 8 Void damage and apply 1 Exposed.', cooldown: 2, line: 'Step where nothing is. Trust me.', effects: [{ kind: 'damage', amount: 8, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
        combo: { element: 'frost', name: 'Still Street', text: 'After a Frost card: the street stops moving — Stagger a charging enemy and gain 6 Block.', effects: [{ kind: 'interrupt', tags: ['charging'] }, { kind: 'block', amount: 6 }] },
        bond: { stage: 'trust', text: 'Trust: Walk the Fold also grants 1 Resonance.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['patchwork_cloak'],
      },
    },
  },
  cards: {
    relief_track: {
      id: 'relief_track', name: 'Relief Track', element: 'aether', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'engineer',
      origin: 'Itsuki\'s depot switchboard at 23:39', memory: 'One lever, and every train finds another way home.', personality: 'Steady. Quietly proud.',
      faces: {
        kasumi: { text: 'Delay its intent. Gain 6 Block.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 6 }] },
        veil: { text: 'Deal 7 Aether damage. Draw 1.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'draw', amount: 1 }] },
      },
    },
    patchwork_cloak: {
      id: 'patchwork_cloak', name: 'Patchwork Cloak', element: 'void', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'kael',
      origin: 'Kael\'s cloak, stitched from banners of streets that no longer exist', memory: 'Every patch is a place someone used to live.', personality: 'Gruff. Protective.',
      faces: {
        kasumi: { text: 'Gain 7 Block. Disrupt.', effects: [{ kind: 'block', amount: 7 }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        veil: { text: 'Deal 9 Void damage. Exposed 1.', effects: [{ kind: 'damage', amount: 9, element: 'void' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    the_city_stands: {
      id: 'the_city_stands', name: 'The City Stands', element: 'void', discipline: 'memory', cost: 2, rarity: 'legendary', companion: 'engineer',
      origin: 'The Architect\'s last blueprint, given freely', memory: 'A finished platform, a train on time, and a man who finally sat down.', personality: 'Patient. Load-bearing.',
      faces: {
        kasumi: { text: 'Gain 10 Block. Delay its intent. Disrupt.', effects: [{ kind: 'block', amount: 10 }, { kind: 'delay' }, { kind: 'status', status: 'disrupted', stacks: 1, target: 'enemy' }] },
        veil: { text: 'Shatter all Block. Deal 14 Void damage.', effects: [{ kind: 'stripBlock' }, { kind: 'damage', amount: 14, element: 'void' }] },
      },
    },
  },
  items: {
    scaffold_coat: { id: 'scaffold_coat', name: 'Scaffold Coat', slot: 'armour', category: 'equipment', baseRarity: 'uncommon', base: { maxHp: 8, startBlock: 2 }, description: 'A coat with a frame of folding struts sewn into the lining. It stands up on its own.' },
    rebar_knuckles: { id: 'rebar_knuckles', name: 'Rebar Knuckles', slot: 'weapon', category: 'equipment', baseRarity: 'rare', base: { power: { void: 2, volt: 1 } }, description: 'Bent from a girder that fell out of the sky and did not land.' },
    architects_compass: { id: 'architects_compass', name: 'Architect\'s Compass', slot: 'neuralCore', category: 'equipment', baseRarity: 'epic', base: { power: { void: 2, aether: 2 }, resonance: 1 }, description: 'A drafting compass that always points at the nearest empty space.' },
    keystone_heart: { id: 'keystone_heart', name: 'Keystone Heart', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { void: 3 }, maxHp: 8, startBlock: 2 }, description: 'The Architect\'s signature relic: the keystone of his city, carved with a timetable. It holds things up, gently.', living: { tracks: 'element', element: 'void', label: 'Grows each time you play a Void card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    folded_mortar: { name: 'Folded Mortar', description: 'Mortar that remembers being a street map.', rarity: 'uncommon' },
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
    { id: 'r_architects_compass', result: 'architects_compass', cost: { folded_mortar: 6, lattice_shard: 1, memory_dust: 2, neon_scrap: 3 }, requiresFlag: 'architect_remembered', description: 'Mortar from a folded street, a shard of lattice, and the memory of a train that came on time.' },
  ],
  puzzles: {
    keystone_arch: {
      id: 'keystone_arch', title: 'The Broken Arch',
      kasumiView: 'In Kasumi-9 this is the Synapse Exchange footbridge, closed for repairs. A maintenance plaque reads: "SUPPORTS — LEFT PIER: load 3 · KEYSTONE: load 1 · RIGHT PIER: load 2. Reset in order of load, heaviest first." The arch has three dials, but the plaque shows no symbols.',
      veilView: 'Through the Veil, each support of the broken arch is a remembered shape: the left pier is a triangle 🔺, the keystone a circle ⚪, the right pier a wave 〰. There are no numbers here — only shapes.',
      dials: [['🔺', '⬛', '⚪', '〰'], ['🔺', '⬛', '⚪', '〰'], ['🔺', '⬛', '⚪', '〰']],
      solution: [0, 3, 2],
      solvedScene: 'keystone_solved',
    },
  },
  quests: [
    { id: 'q_kael', title: 'The Nameless Wanderer', kind: 'personal', character: 'kael', available: { flag: 'met_kael' },
      steps: [
        { id: 'free', text: 'Stop the Shattered City from falling (defeat or Reawaken the Architect)', done: { any: [{ flag: 'architect_defeated' }, { flag: 'architect_remembered' }] } },
        { id: 'joined', text: 'Talk to Kael in the Shattered City', done: { flag: 'kael_joined' } },
        { id: 'blindfold', text: 'Once the city stands still for good (Reawaken the Architect), ask Kael about the blindfold', done: { flag: 'kael_blindfold' } },
      ] },
    { id: 'q_engineer', title: 'The 23:40', kind: 'personal', character: 'engineer', available: { flag: 'met_engineer' },
      steps: [
        { id: 'train', text: 'Find out whether the 23:40 ever came (the platform where the Drafting Hall stood)', done: { evidence: 'sc_last_train' } },
        { id: 'joined', text: 'Tell Itsuki the last train came', done: { flag: 'engineer_joined' } },
      ] },
  ],
};
