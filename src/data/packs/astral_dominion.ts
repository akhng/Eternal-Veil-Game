import type { ContentPack } from './types';

// =====================================================================================
// THE STARLIT STAGE — fifth realm of the Dream. A sky that is also a stage: every star is
// someone who asked to be remembered, all turned toward one star who won't let the show end.
// Element awakened: Light (radiance). Unique boss: the Starborn → wakes up as Lumi (they/them).
// Dream friend: Orion, the prince with no star.
// =====================================================================================
export const ASTRAL_DOMINION: ContentPack = {
  id: 'astral_dominion',
  zones: {
    astral_dominion: {
      id: 'astral_dominion', world: 'veil', theme: 'astral_dominion', mirror: 'aether_spire',
      name: 'The Starlit Stage', subtitle: 'The Dream · A night sky that is also a theatre',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'astral_return', label: 'Return', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'orion', label: 'Orion', kind: 'npc', pos: [-6, 3], npc: 'npc:orion', scene: 'orion_meet', sceneAfter: [
          { when: { flag: 'met_orion' }, scene: 'orion_again' },
          { when: { all: [{ any: [{ flag: 'starborn_defeated' }, { flag: 'starborn_remembered' }] }, { notFlag: 'orion_joined' }] }, scene: 'orion_joins' },
        ], repeatable: true },
        { id: 'star_orrery', label: 'The Orrery', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'star_orrery', scene: 'star_orrery_again', repeatable: true },
        { id: 'dim_star', label: 'The Setting Star', kind: 'discovery', pos: [2.5, 3.2], scene: 'dim_star_found', repeatable: true },
        { id: 'star_moth', label: 'Limelight Moth', kind: 'encounter', pos: [5, -0.5], encounter: 'star_moth_swarm', repeatable: true },
        { id: 'starlit_throne', label: 'Centre Stage', kind: 'boss', pos: [9.5, 0], encounter: 'the_starborn', hiddenWhen: { flag: 'starborn_remembered' } },
        { id: 'new_constellation', label: 'A New Constellation', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'starborn_remembered' }, scene: 'new_constellation', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'astral_skylight', label: 'The Open Skylight', kind: 'portal', pos: [6, -3.2], scene: 'astral_enter', travel: { world: 'veil', zone: 'astral_dominion' }, repeatable: true },
      { id: 'stream_shrine', label: 'Shrine to LUMI★', kind: 'evidence', pos: [-2, -3.2], scene: 'stream_shrine', repeatable: true },
      { id: 'green_room', label: 'The Dressing Room', kind: 'npc', pos: [2, 3.2], npc: 'npc:influencer', requires: { flag: 'starborn_remembered' }, scene: 'influencer_meeting', sceneAfter: [
        { when: { flag: 'met_influencer' }, scene: 'influencer_again' },
        { when: { all: [{ flag: 'met_influencer' }, { evidence: 'dimming_star' }, { notFlag: 'influencer_joined' }] }, scene: 'influencer_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    star_moth_swarm: {
      id: 'star_moth_swarm', enemy: 'star_moth', tier: 'standard', startReality: 'veil',
      minigame: { type: 'echoDeduction', reward: { evidence: 'moth_signal', combatBuff: 'moth_lured' }, pitch: 'Deduce: the moths circle in a pattern. What draws them? (~20 s, optional)' },
      introScene: 'star_moth_intro', victoryScene: 'star_moth_down', resolvedScene: 'star_moth_rests', victoryFlags: ['star_moth_defeated'], resolvedFlags: ['star_moth_defeated', 'star_moth_rested'], repeatable: true,
    },
    the_starborn: {
      id: 'the_starborn', enemy: 'the_starborn', tier: 'boss', startReality: 'veil',
      introScene: 'starborn_intro', victoryScene: 'starborn_fallen', resolvedScene: 'starborn_remembered_scene',
      victoryFlags: ['starborn_defeated'], resolvedFlags: ['starborn_defeated', 'starborn_remembered', 'reawakening_influencer'],
      flagBuffs: [{ flag: 'puzzle_star_orrery', buff: 'court_ranked' }], repeatable: true,
    },
  },
  buffs: {
    moth_lured: { name: 'Lured', text: 'You know what draws it. It starts with 2 Exposed (the next 2 hits that land deal 25% more damage).', enemyStatus: { status: 'exposed', stacks: 2 } },
    court_ranked: { name: 'The Stars in Order', text: 'The Orrery showed you each star\'s place. You start with 10 Block.', playerBlock: 10 },
  },
  enemies: {
    star_moth: {
      id: 'star_moth', name: 'Limelight Moth', title: 'Devotee of the Brightest Light', realm: 'The Dream: The Starlit Stage', tier: 'standard', maxHp: 58,
      model: 'creature:star_moth', affinities: ['radiance'],
      realities: {
        veil: { tags: ['beast', 'swarm', 'radiant'], resist: { radiance: -0.5 }, description: 'A moth the size of a kite, woven from spotlights. It drinks light: Light heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, a moth that will not leave the stage lights: harder to hurt (x0.8), weaker hits (x0.8).' },
      },
      phases: [{ id: 'orbit', name: 'Orbit', hpBelow: 1, pattern: ['dust_dive', 'moonward_flutter', 'dust_dive', 'flare_wings'] }],
      intents: {
        dust_dive: { id: 'dust_dive', name: 'Dive', tags: ['attack'], damage: 8, telegraph: 'It folds its wings and drops: 8 damage.' },
        moonward_flutter: { id: 'moonward_flutter', name: 'Bask', tags: ['defend', 'drawn'], block: 8, heal: 6, telegraph: 'It basks toward the brightest star: 8 Block, heals 6.' },
        flare_wings: { id: 'flare_wings', name: 'Flaring Wings', tags: ['charging', 'flaring'], telegraph: 'Its wings blaze white; next turn, Starburst for 16.', followUp: 'starburst_dust' },
        starburst_dust: { id: 'starburst_dust', name: 'Starburst', tags: ['attack'], damage: 16, telegraph: 'Starburst: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its wings are paper-thin, and it veers toward every flame.', description: 'Weakness: Flame on either side, x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['flaring'], description: 'Opening: Storm on either side while its wings flare (x1) cancels Starburst and leaves it Stunned.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['moth_signal'], anomalyText: 'In the dark it falters, circling, searching for something to follow.', description: 'Hidden Weakness: Shadow in the Dream, x1.6, and it becomes Exposed. Douse the light it follows.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['moth_signal', 'dimming_star'],
        actionName: 'Show It the Night', actionCost: 1, hpBelow: 1,
        description: 'Root: Frost in the Dream. A devotee who watched the brightest star so long they became part of its light.',
        resultText: 'The cold dims its wings. For the first time it notices the quiet dark between stars, and stops circling.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Rest in the Dark', hpBelow: 1, text: 'It folds its wings and drifts into the night. Somewhere in Kasumi, a screen finally sleeps.' },
      },
      visualClues: ['Paper-thin wings that veer toward flame', 'Every moth faces centre stage when it flares'],
      narrativeClues: ['The moths hum like a stream left playing in an empty room'],
      discoveryConditions: ['Weakness: Flame', 'Opening: Storm while its wings flare', 'Hidden Weakness: learn what it follows (Deduce, Orion, or Mochi\'s Hunt)', 'Root: what it follows + the Setting Star'],
      combatObservations: [],
      mochiClue: { evidence: 'moth_signal', text: 'Mochi\'s ears swivel. "It hums like a phone in a pocket. And it stares at the stage like I stare at the treat cupboard."' },
      lootTable: 'star_moth',
      adaptive: { threshold: 4, mult: 0.75, text: 'It learns your light and flutters around it.' },
    },
    the_starborn: {
      id: 'the_starborn', name: 'The Starborn', title: 'The Star Who Would Not Set', realm: 'The Dream: The Starlit Stage', tier: 'boss', maxHp: 148,
      model: 'creature:the_starborn', affinities: ['radiance', 'aether'],
      realities: {
        veil: { tags: ['arcane', 'celestial', 'radiant'], resist: { radiance: -0.5 }, description: 'A living star crowned in blazing light, circled by a thousand devotees. They feed on being seen: Light heals them here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.75, damageDealtMult: 0.75, description: 'Awake, a streamer frozen mid-wave on every screen: harder to hurt (x0.75), weaker hits (x0.75).' },
      },
      phases: [
        { id: 'broadcast', name: 'The Performance', hpBelow: 1, pattern: ['solar_flare', 'adoring_orbit', 'spotlight'] },
        { id: 'eternal_stream', name: 'The Endless Show', hpBelow: 0.55, pattern: ['starfall', 'spotlight', 'solar_flare', 'encore'], regenPerTurn: 6, enterText: 'Every star turns toward them. "Don\'t look away. DON\'T LOOK AWAY."' },
      ],
      intents: {
        solar_flare: { id: 'solar_flare', name: 'Solar Flare', tags: ['attack'], damage: 12, telegraph: 'Their glow lashes out: 12 damage.' },
        adoring_orbit: { id: 'adoring_orbit', name: 'Adoring Orbit', tags: ['defend', 'arcane'], block: 14, telegraph: 'Their devotees crowd close: 14 Block (magic).' },
        spotlight: { id: 'spotlight', name: 'Spotlight', tags: ['charging', 'spotlight'], telegraph: 'Every light swings onto them; next turn, Supernova for 24.', followUp: 'supernova' },
        supernova: { id: 'supernova', name: 'Supernova', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Supernova: 24 damage.' },
        starfall: { id: 'starfall', name: 'Starfall', tags: ['attack', 'arcane'], damage: 10, telegraph: 'A rain of small stars: 10 damage (magic).' },
        encore: { id: 'encore', name: 'Encore', tags: ['defend', 'encore'], block: 10, heal: 8, telegraph: 'They clutch at the fading light: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Their crown is a ring of studio lights taped together. It flickers when the air crackles.', description: 'Weakness: Storm on either side, x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['spotlight'], description: 'Opening: Frost on either side while they gather the spotlight (x1) cancels Supernova and leaves them Stunned.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['constellation_chart', 'orion_testimony'], anomalyText: 'The heat makes them flicker, like a star remembering it is meant to burn out.', description: 'Hidden Weakness: Flame in the Dream, x1.6, and they become Exposed. A star must burn, then set.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['lumi_last_stream', 'constellation_chart', 'starborn_fear'],
        actionName: 'See Them Off-Camera', actionCost: 2, hpBelow: 0.7,
        description: 'Root: Light in the Dream. They are Lumi, Kasumi\'s top streamer, promised by ECHO a stream without end.',
        resultText: 'You show them no spotlight, only the truth: someone who has not blinked in two years. "...You\'re still looking? Even like this?"',
        removesResist: ['radiance'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'End the Show', hpBelow: 0.35, text: 'They lower their crown. The lights return to the sky. The show ends, and they remain: smaller, quieter, real.' },
      },
      visualClues: ['A crown of taped studio lights that sparks near Storm', 'Every light swings onto them before their heaviest blow', 'They never stand in shadow'],
      narrativeClues: ['A shrine of fans Downtown', 'The Orrery\'s order of the stars', 'Orion\'s tale of the star that never set'],
      discoveryConditions: ['Weakness: Storm', 'Opening: Frost while they gather the spotlight', 'Hidden Weakness: the Orrery and Orion', 'Root: the shrine + the Orrery + what they fear'],
      combatObservations: [
        { id: 'starborn_fear_obs', when: { type: 'intentSeen', intent: 'encore' }, evidence: 'starborn_fear', text: 'They clutch at the fading light. "Wait, don\'t go! I can do another one!"' },
        { id: 'starborn_fear_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'starborn_fear', text: 'As the cold dims them, they whisper: "If the light goes out, will anyone know I was here?"' },
      ],
      mochiClue: { evidence: 'starborn_fear', text: 'Mochi tilts an ear. "Not showing off. They smell like someone scared to leave a party alone."' },
      lootTable: 'the_starborn',
      reawakening: { characterId: 'influencer', humanIdentity: 'Lumi' },
      adaptive: { threshold: 5, mult: 0.75, text: 'The devotees shift to shield them from what keeps hurting.' },
      aspect: 'aspect_truth',
    },
  },
  evidence: {
    moth_signal: {
      id: 'moth_signal', title: 'What the Moths Follow', category: 'environment', world: 'veil', relatesTo: ['star_moth', 'the_starborn'],
      text: 'The moths hum one faint tune and face centre stage when it flares. They follow the Starborn\'s light. Shadow douses it.',
      sources: ['Deduce before fighting a Limelight Moth', 'Ask Orion about the moths (after meeting him)', 'Mochi\'s Hunt during a Limelight Moth fight'],
    },
    dimming_star: {
      id: 'dimming_star', title: 'The Star That Set', category: 'history', world: 'veil', relatesTo: ['star_moth', 'the_starborn'],
      text: 'At the sky\'s edge glows one dim star. It set long ago, and its story is still told. Remembrance needs no audience.',
      sources: ['The Setting Star on the Starlit Stage'],
    },
    constellation_chart: {
      id: 'constellation_chart', title: 'The Stars in Order', category: 'history', world: 'veil', relatesTo: ['the_starborn'],
      text: 'The Orrery is a ranking. The highest star has not set in a thousand nights, though every star must take its turn.',
      sources: ['Solve the Orrery on the Starlit Stage', 'A memory left by the Starborn when defeated'],
    },
    orion_testimony: {
      id: 'orion_testimony', title: 'The Prince With No Star', category: 'conversation', world: 'veil', relatesTo: ['the_starborn'],
      text: 'Orion: "Stars rise, burn and set. They rose and never set." Flame reminds a star what it is for.',
      sources: ['Speak with Orion on the Starlit Stage'],
    },
    lumi_last_stream: {
      id: 'lumi_last_stream', title: 'LUMI★: The Endless Stream', category: 'history', world: 'kasumi', relatesTo: ['the_starborn'],
      text: 'LUMI, top streamer nine years running, signed ECHO\'s "Forever Stream" deal and vanished mid-stream two years ago. The stream never stopped.',
      sources: ['The fan shrine in the Downtown lobby'],
    },
    starborn_fear: {
      id: 'starborn_fear', title: 'What the Starborn Fears', category: 'behaviour', world: 'veil', relatesTo: ['the_starborn'],
      text: 'Not vanity. When the light fades, they beg it to stay. They fear that unwatched, they will be forgotten.',
      sources: ['Watch the Starborn\'s Encore, or Chill them in the Dream', 'Mochi\'s Hunt during their fight'],
    },
  },
  scenes: {
    astral_enter: {
      id: 'astral_enter', cinematic: true, title: 'The Starlit Stage',
      lines: [
        { speaker: 'narrator', text: 'Atop the broadcast studio, a skylight stands open onto a sky so full it hums.' },
        { speaker: 'narrator', text: 'Every star is a face in a crowd, all turned toward one blazing stage.' },
        { speaker: 'mochi', text: 'Like the night market, but up. Do stars have snacks? Asking for me.', mood: 'happy' },
        { speaker: 'narrator', text: 'The clock sign on Lantern Street never lied. The memory becomes a card: ☀ LIGHT.' },
      ],
      effects: [{ type: 'card', cardId: 'truthlight', count: 2 }, { type: 'flag', key: 'awakened_radiance', value: true }],
    },
    stream_shrine: {
      id: 'stream_shrine', title: 'Shrine to LUMI★',
      lines: [
        { speaker: 'narrator', text: 'Paper stars ring a cracked tablet. "LUMI★: DON\'T LOOK AWAY ♡. DAY 731." One wave, looping.' },
        { speaker: 'narrator', text: 'A card: "Top streamer nine years. Signed ECHO\'s Forever Stream. Vanished mid-stream."' },
        { speaker: 'mochi', text: 'Seven hundred and thirty-one days of one wave. Somebody let that person sit down.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'lumi_last_stream' }],
    },
    orion_meet: {
      id: 'orion_meet', title: 'Orion, the Prince With No Star',
      lines: [
        { speaker: 'orion', text: 'You can SEE me? No one here does. Born without a star. A gap with opinions.' },
        { speaker: 'orion', text: 'Orion. A prince, technically. Stars here rise, burn and set. That is the whole song.' },
        { speaker: 'orion', text: 'Then the Starborn rose and never set. Flame reminds a star what it is for.' },
        { speaker: 'mochi', text: 'Invisible and still this chatty. Respect. Also, there are crumbs in his cape.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_orion', value: true }, { type: 'evidence', id: 'orion_testimony' }, { type: 'relationship', character: 'orion', deltas: { trust: 1, understanding: 1 }, memory: 'You were the first in a thousand nights to look straight at him.' }],
    },
    orion_again: {
      id: 'orion_again',
      lines: [
        { speaker: 'orion', text: 'The moths? Devotees. They follow that glow. Douse it and they are lost.' },
        { speaker: 'orion', text: 'Rise, burn, set. The Starborn has forgotten the last part.' },
      ],
      effects: [{ type: 'evidence', id: 'orion_testimony' }, { type: 'evidence', id: 'moth_signal' }],
    },
    orion_joins: {
      id: 'orion_joins', cinematic: true, title: 'The Sky Turns',
      lines: [
        { speaker: 'orion', text: 'The sky is turning. Slowly, like an old wheel. I always wondered how it sounded.' },
        { speaker: 'orion', text: 'The sky never saw me. You did. I\'ll come see the world that lit these stars.' },
        { speaker: 'mochi', text: 'Another mouth to feed. FINE. He keeps the crumbs he already has.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'orion_joined', value: true }, { type: 'recruit', character: 'orion' }, { type: 'relationship', character: 'orion', deltas: { trust: 3, attachment: 2 }, memory: 'He left a sky that never saw him to walk beside someone who did.' }, { type: 'quest', id: 'q_orion', step: 'joined' }],
    },
    star_orrery_again: {
      id: 'star_orrery_again',
      lines: [{ speaker: 'narrator', text: 'The Orrery turns slowly now. At its rim, an empty place where a star once set.' }],
    },
    star_orrery_solved: {
      id: 'star_orrery_solved', title: 'The Orrery',
      lines: [
        { speaker: 'narrator', text: 'The dials lock. The Orrery opens into a map of every star, each awaiting its turn.' },
        { speaker: 'narrator', text: 'On the rim: EACH LIGHT RISES, BURNS AND SETS. The highest place never changes.' },
        { speaker: 'mochi', text: 'Everyone takes turns except one star. I know the type. I\'m that at dinner.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'constellation_chart' }],
    },
    dim_star_found: {
      id: 'dim_star_found', title: 'The Setting Star',
      lines: [
        { speaker: 'narrator', text: 'At the sky\'s edge, one amber star glows low. It set long ago. Still here.' },
        { speaker: 'narrator', text: 'A note beneath it: "She sang at the harbour every night. We still speak of her."' },
        { speaker: 'mochi', text: 'Nobody\'s watching it, and it still glows. Best thing in this whole sky.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'dimming_star' }],
    },
    star_moth_intro: {
      id: 'star_moth_intro',
      lines: [{ speaker: 'mochi', text: 'A moth the size of a kite. I\'ve chased many moths. Caught none. Today, history.', mood: 'alert' }],
    },
    star_moth_down: {
      id: 'star_moth_down',
      lines: [{ speaker: 'narrator', text: 'The moth crumbles to glittering dust that drifts back toward the stage. More will come.' }],
    },
    star_moth_rests: {
      id: 'star_moth_rests',
      lines: [{ speaker: 'mochi', text: 'It just needed someone to switch the screen off. I sleep nineteen hours a day. Thriving.', mood: 'wise' }],
    },
    starborn_intro: {
      id: 'starborn_intro', cinematic: true, title: 'THE STARBORN',
      lines: [
        { speaker: 'starborn', text: 'New viewers! Hi, hi, HI! Welcome to the stream! Never stop watching.' },
        { speaker: 'starborn', text: 'Every light here looks at me. While they look, I\'m real. No one looks away.' },
        { speaker: 'mochi', text: 'I look away constantly. Squirrels. Sandwiches. Still very real.', mood: 'alert' },
      ],
    },
    starborn_fallen: {
      id: 'starborn_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Starborn gutters out. The stars hang lost, still facing an empty stage.' },
        { speaker: 'mochi', text: 'They begged us not to look away. We looked away. I don\'t feel good about it.', mood: 'sad' },
      ],
    },
    starborn_remembered_scene: {
      id: 'starborn_remembered_scene', cinematic: true, title: 'WAKING',
      lines: [
        { speaker: 'starborn', text: 'Lumi. I\'m Lumi. ECHO said: sign, and the stream never ends. You\'ll never be forgotten.' },
        { speaker: 'starborn', text: 'So I never stopped. Never slept. Forgot there was a me off-camera.' },
        { speaker: 'starborn', text: '...But you saw me anyway. Just me. That\'s enough. I think I can set now.' },
        { speaker: 'narrator', text: 'The sky begins to turn. Downtown, in a dark dressing room, someone wakes to silence.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_truth' }],
    },
    new_constellation: {
      id: 'new_constellation', title: 'A New Constellation',
      lines: [
        { speaker: 'narrator', text: 'Where the stage stood, the stars have formed a small figure, waving goodbye.' },
        { speaker: 'orion', text: 'Not the brightest. One people will point to: "they were here." My first star is theirs.' },
        { speaker: 'mochi', text: 'Name one after me. Sausage-shaped. That\'s all I ask.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'orion_named_star', value: true }, { type: 'relationship', character: 'orion', deltas: { understanding: 2 }, memory: 'He named his first star after someone who learned to set.' }, { type: 'quest', id: 'q_orion', step: 'named' }],
    },
    influencer_meeting: {
      id: 'influencer_meeting', cinematic: true, title: 'The Dressing Room',
      lines: [
        { speaker: 'narrator', text: 'A dressing room, new since yesterday. Someone in a sequined jacket stares at a dying phone.' },
        { speaker: 'influencer', text: 'Hi, everyone! I mean... just you? No camera? Fine. Totally fine.' },
        { speaker: 'influencer', text: 'I\'m Lumi. I don\'t know who I am unwatched. I keep waiting to fade.' },
        { speaker: 'mochi', text: 'You\'re not fading. You smell like hairspray and panic. Very solid smells.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_influencer', value: true }, { type: 'relationship', character: 'influencer', deltas: { understanding: 2, trust: 1 }, memory: 'The first thing they asked was whether the camera was on.' }, { type: 'quest', id: 'q_influencer', step: 'met' }],
    },
    influencer_again: {
      id: 'influencer_again',
      lines: [{ speaker: 'influencer', text: 'My follower count is frozen. How do you stop being watched and still be real?' }],
    },
    influencer_joins: {
      id: 'influencer_joins', cinematic: true, title: 'The Star That Set',
      lines: [
        { speaker: 'you', text: 'A star at the sky\'s edge set long ago. People still tell its story.' },
        { speaker: 'influencer', text: '...You can stop, and still be remembered? No one told me that was allowed.' },
        { speaker: 'influencer', text: 'ECHO sold me forever. Who else did they sell it to? I\'m coming. No filming.' },
      ],
      effects: [{ type: 'flag', key: 'influencer_joined', value: true }, { type: 'recruit', character: 'influencer' }, { type: 'relationship', character: 'influencer', deltas: { trust: 3, understanding: 3 }, memory: 'You told them of the star that set and was still loved.' }, { type: 'quest', id: 'q_influencer', step: 'joined' }],
    },
  },
  speakers: {
    orion: { name: 'Orion', color: '#9fb4ff', portrait: '🌌' },
    starborn: { name: 'The Starborn', color: '#fff2a8', portrait: '🌟' },
    influencer: { name: 'Lumi', color: '#ffb8e8', portrait: '📸' },
  },
  characters: {
    influencer: {
      id: 'influencer', name: 'Lumi', world: 'kasumi', role: 'Streamer. Once the Starborn.', color: '#ffb8e8',
      silhouette: 'Sequined bomber jacket, a ring light clipped to one shoulder, a phone forever on one percent', romanceOpen: true,
      weights: { trust: 1.3, attachment: 1.1, understanding: 1.2, compatibility: 0.7 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Needs to be seen off-camera, not performed for. Will not be filmed or made content. Can stay a close friend.', inSlice: true,
      bio: 'Kasumi\'s top streamer for nine years, until an ECHO deal kept them broadcasting forever as the Starborn. Now they are learning who they are when no one is watching.',
      combat: {
        title: 'The Spotlight', element: 'radiance', model: 'npc:influencer',
        passive: { text: 'Always On: your Light cards deal 2 more damage.', stats: { power: { radiance: 2 } } },
        ability: { name: 'Go Live', text: 'See its next 2 moves and apply 2 Exposed (the next 2 hits that land deal 25% more damage).', cooldown: 3, line: 'Hi everyone. ...Just you. That\'s enough. Let\'s go.', effects: [{ kind: 'reveal', turns: 2 }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
        combo: { element: 'volt', name: 'Flashbulb', text: 'After you play a Storm card: deal 11 Light damage.', effects: [{ kind: 'damage', amount: 11, element: 'radiance' }] },
        bond: { stage: 'trust', text: 'At Trust: Go Live also gives you 6 Block.', effects: [{ kind: 'block', amount: 6 }] },
        cards: ['lumi_go_live'],
      },
    },
    orion: {
      id: 'orion', name: 'Orion', world: 'veil', role: 'Prince With No Star', color: '#9fb4ff',
      silhouette: 'A midnight cape full of empty star-holes, a crown with no jewel, crumbs in every pocket', romanceOpen: true,
      weights: { trust: 1, attachment: 1.2, understanding: 1.1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Delighted to be noticed; wounded by being ignored. Dislikes being treated as royalty.', inSlice: true,
      bio: 'A prince born on a starless night, so the sky never noticed him. After a thousand nights of a sky that never moved, he loves anything that changes.',
      combat: {
        title: 'Prince With No Star', element: 'aether', model: 'npc:orion',
        passive: { text: 'Between Stars: your ⏳ Time cards deal 2 more damage and Shadow cards 1 more.', stats: { power: { aether: 2, void: 1 } } },
        ability: { name: 'Starless Gap', text: 'Push its current move to next turn and gain 8 Block.', cooldown: 3, line: 'No one notices the gap in the sky. That is rather the point.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 8 }] },
        combo: { element: 'radiance', name: 'Eclipse', text: 'After you play a Light card: deal 12 Time damage.', effects: [{ kind: 'damage', amount: 12, element: 'aether' }] },
        bond: { stage: 'trust', text: 'At Trust: Starless Gap also gives you 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['starless_night'],
      },
    },
  },
  cards: {
    lumi_go_live: {
      id: 'lumi_go_live', name: 'Go Live', element: 'radiance', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'influencer',
      origin: 'Lumi\'s first stream, filmed on a cracked phone.', memory: 'Three viewers. One was their mother.', personality: 'Bright. Nervous. Brave regardless.',
      faces: {
        kasumi: { text: 'Gain 6 Block and see its next 2 moves.', effects: [{ kind: 'block', amount: 6 }, { kind: 'reveal', turns: 2 }] },
        veil: { text: 'Deal 7 Light damage and apply 1 Exposed (the next hit that lands deals 25% more damage).', effects: [{ kind: 'damage', amount: 7, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    starless_night: {
      id: 'starless_night', name: 'Starless Night', element: 'aether', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'orion',
      origin: 'The night Orion was born.', memory: 'A sky with one gap in it, exactly prince-shaped.', personality: 'Quiet. Amused. Unseen.',
      faces: {
        kasumi: { text: 'Push its current move to next turn and gain 4 Block.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 7 Time damage and draw 1 card.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'draw', amount: 1 }] },
      },
    },
    final_encore: {
      id: 'final_encore', name: 'Final Bow', element: 'radiance', discipline: 'divine', cost: 2, rarity: 'legendary', companion: 'influencer',
      origin: 'The Starborn\'s last stream, ended by choice.', memory: 'A wave goodbye, then the screen going gently dark.', personality: 'Dazzling. Honest. At peace.',
      faces: {
        kasumi: { text: 'Gain 10 Block, see its next 2 moves and draw 1 card.', effects: [{ kind: 'block', amount: 10 }, { kind: 'reveal', turns: 2 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 12 Light damage and apply 2 Exposed (the next 2 hits that land deal 25% more damage).', effects: [{ kind: 'damage', amount: 12, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
      },
    },
  },
  items: {
    starglass_visor: { id: 'starglass_visor', name: 'Starglass Visor', slot: 'neuralCore', category: 'equipment', baseRarity: 'uncommon', base: { power: { radiance: 2 } }, description: 'Your Light cards deal 2 more damage. Smoked glass from a fallen star.' },
    orbit_mantle: { id: 'orbit_mantle', name: 'Orbit Mantle', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 10, startBlock: 1 }, description: '+10 max HP. Start each battle with 1 Block. Tiny lights circle it and swing between you and harm.' },
    constellation_band: { id: 'constellation_band', name: 'Constellation Band', slot: 'resonanceRing', category: 'equipment', baseRarity: 'epic', base: { power: { radiance: 1, aether: 2 } }, description: 'Your ⏳ Time cards deal 2 more damage and Light cards 1 more. Its seven lights arrange into whoever you miss.' },
    last_broadcast: { id: 'last_broadcast', name: 'The Last Broadcast', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { radiance: 3 }, maxHp: 8 }, description: 'Your Light cards deal 3 more damage. +8 max HP. Awakening relic: grows stronger as you play Light cards. A cracked phone frozen on a wave goodbye.', living: { tracks: 'element', element: 'radiance', label: 'Grows each time you play a Light card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    stardust_film: { name: 'Stardust Film', description: 'Forge material. Old film dusted with starlight; hold it up to see a crowd long gone.', rarity: 'uncommon' },
  },
  lootTables: {
    star_moth: {
      id: 'star_moth', tier: 'standard', rolls: 2, rollChance: 0.6, guaranteedMeaningful: false,
      materials: [{ material: 'stardust_film', min: 1, max: 3 }, { material: 'neon_scrap', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'starglass_visor', weight: 3 }, { kind: 'item', id: 'orbit_mantle', weight: 2 }, { kind: 'item', id: 'constellation_band', weight: 1 }, { kind: 'card', id: 'truthlight', weight: 2 }],
      rarityWeights: [['common', 35], ['uncommon', 35], ['rare', 22], ['epic', 7], ['legendary', 1]],
    },
    the_starborn: {
      id: 'the_starborn', tier: 'boss', rolls: 2, rollChance: 0.85, guaranteedMeaningful: true,
      materials: [{ material: 'stardust_film', min: 3, max: 5 }, { material: 'memory_dust', min: 1, max: 2 }],
      pool: [{ kind: 'item', id: 'constellation_band', weight: 3 }, { kind: 'item', id: 'orbit_mantle', weight: 3 }, { kind: 'item', id: 'starglass_visor', weight: 2 }],
      signature: [{ kind: 'item', id: 'last_broadcast' }, { kind: 'card', id: 'final_encore' }],
      memory: 'constellation_chart',
      rarityWeights: [['rare', 50], ['epic', 35], ['legendary', 15]],
      resolution: { materials: [{ material: 'memory_dust', amount: 2 }] },
    },
  },
  recipes: [
    { id: 'r_constellation_band', result: 'constellation_band', cost: { stardust_film: 6, memory_dust: 2, heartwood_sap: 2, neon_scrap: 4 }, requiresFlag: 'starborn_remembered', description: 'Starlight from a sky that turns again, sap from a wood that grows again, and scrap from the town that remembers both.' },
  ],
  puzzles: {
    star_orrery: {
      id: 'star_orrery', title: 'The Orrery',
      kasumiView: 'Awake: a broken star-map in the Downtown lobby. ☄ Comet, passing · ✦ Star bought by a fan · ★ LUMI, top streamer · ☾ Moon, a lamp, not a star. Three dials.',
      veilView: 'The Dream, from the stage outward: the brightest, unset a thousand nights; then a light that is no star, only borrowed glow; then one small bought star.',
      dials: [['☄', '✦', '★', '☾'], ['☄', '✦', '★', '☾'], ['☄', '✦', '★', '☾']],
      solution: [2, 3, 1],
      solvedScene: 'star_orrery_solved',
    },
  },
  deductions: {
    star_moth_swarm: {
      title: 'The Circling Moths', question: 'Which two clues explain what the moths follow?',
      clues: ['Every moth faces centre stage when it flares', 'The nights here never end', 'They hum like a stream left playing in an empty room', 'Orion has no star of his own'],
      answer: [0, 2], insight: 'Not hunters. An audience, following the Starborn\'s light. Douse it and they are lost.',
    },
  },
  quests: [
    { id: 'q_orion', title: 'The Prince With No Star', kind: 'personal', character: 'orion', available: { flag: 'met_orion' },
      steps: [
        { id: 'free', text: 'Free the Starlit Stage: defeat or Release the Starborn', done: { any: [{ flag: 'starborn_defeated' }, { flag: 'starborn_remembered' }] } },
        { id: 'joined', text: 'Speak with Orion on the Starlit Stage', done: { flag: 'orion_joined' } },
        { id: 'named', text: 'Visit the new constellation where the stage stood (Release the Starborn)', done: { flag: 'orion_named_star' } },
      ] },
    { id: 'q_influencer', title: 'Off-Camera', kind: 'personal', character: 'influencer', available: { flag: 'met_influencer' },
      steps: [
        { id: 'dim', text: 'Learn how a star can set and still be remembered (the Setting Star)', done: { evidence: 'dimming_star' } },
        { id: 'joined', text: 'Tell Lumi about the star that set', done: { flag: 'influencer_joined' } },
      ] },
  ],
};
