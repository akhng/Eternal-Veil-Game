import type { ContentPack } from './types';

// =====================================================================================
// THE STARLIT STAGE — fifth realm of the Dream. A sky that is also a stage: every star is
// someone who asked to be remembered, all turned toward one star who won't let the show end.
// Element awakened: Joy (radiance). Unique boss: the Starborn → wakes up as Lumi (they/them).
// Dream friend: Orion, the prince with no star.
// =====================================================================================
export const ASTRAL_DOMINION: ContentPack = {
  id: 'astral_dominion',
  zones: {
    astral_dominion: {
      id: 'astral_dominion', world: 'veil', theme: 'astral_dominion', mirror: 'aether_spire',
      name: 'The Starlit Stage', subtitle: 'The Dream · A sky that is also a stage',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'astral_return', label: 'The Way Down', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'orion', label: 'Orion', kind: 'npc', pos: [-6, 3], npc: 'npc:orion', scene: 'orion_meet', sceneAfter: [
          { when: { flag: 'met_orion' }, scene: 'orion_again' },
          { when: { all: [{ any: [{ flag: 'starborn_defeated' }, { flag: 'starborn_remembered' }] }, { notFlag: 'orion_joined' }] }, scene: 'orion_joins' },
        ], repeatable: true },
        { id: 'star_orrery', label: 'The Star Wheel', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'star_orrery', scene: 'star_orrery_again', repeatable: true },
        { id: 'dim_star', label: 'The Dim Star', kind: 'discovery', pos: [2.5, 3.2], scene: 'dim_star_found', repeatable: true },
        { id: 'star_moth', label: 'Spotlight Moth', kind: 'encounter', pos: [5, -0.5], encounter: 'star_moth_swarm', repeatable: true },
        { id: 'starlit_throne', label: 'Centre Stage', kind: 'boss', pos: [9.5, 0], encounter: 'the_starborn', hiddenWhen: { flag: 'starborn_remembered' } },
        { id: 'new_constellation', label: 'A New Constellation', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'starborn_remembered' }, scene: 'new_constellation', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'astral_skylight', label: 'The Open Skylight', kind: 'portal', pos: [6, -3.2], scene: 'astral_enter', travel: { world: 'veil', zone: 'astral_dominion' }, repeatable: true },
      { id: 'stream_shrine', label: 'Fan Wall: LUMI★', kind: 'evidence', pos: [-2, -3.2], scene: 'stream_shrine', repeatable: true },
      { id: 'green_room', label: 'TV Studio Dressing Room', kind: 'npc', pos: [2, 3.2], npc: 'npc:influencer', requires: { flag: 'starborn_remembered' }, scene: 'influencer_meeting', sceneAfter: [
        { when: { flag: 'met_influencer' }, scene: 'influencer_again' },
        { when: { all: [{ flag: 'met_influencer' }, { evidence: 'dimming_star' }, { notFlag: 'influencer_joined' }] }, scene: 'influencer_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    star_moth_swarm: {
      id: 'star_moth_swarm', enemy: 'star_moth', tier: 'standard', startReality: 'veil',
      minigame: { type: 'echoDeduction', reward: { evidence: 'moth_signal', combatBuff: 'moth_lured' }, pitch: 'The moths circle in a pattern. Work out what they\'re flying toward? (~20 seconds, optional)' },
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
    moth_lured: { name: 'Lured', text: 'You know what it\'s flying toward. It starts Off guard (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    court_ranked: { name: 'The Stars in Order', text: 'The Star Wheel showed you their place in the sky. You start with 10 Block.', playerBlock: 10 },
  },
  enemies: {
    star_moth: {
      id: 'star_moth', name: 'Spotlight Moth', title: 'Biggest Fan of the Brightest Light', realm: 'The Dream: The Starlit Stage', tier: 'standard', maxHp: 58,
      model: 'creature:star_moth', affinities: ['radiance'],
      realities: {
        veil: { tags: ['beast', 'swarm', 'radiant'], resist: { radiance: -0.5 }, description: 'A moth as big as a kite, made of stage lights. It drinks light: ☀️ Joy heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'Awake, it\'s a moth that won\'t leave the porch light, however late it gets.' },
      },
      phases: [{ id: 'orbit', name: 'Circling', hpBelow: 1, pattern: ['dust_dive', 'moonward_flutter', 'dust_dive', 'flare_wings'] }],
      intents: {
        dust_dive: { id: 'dust_dive', name: 'Dive', tags: ['attack'], damage: 8, telegraph: 'It folds its wings and drops: 8 damage.' },
        moonward_flutter: { id: 'moonward_flutter', name: 'Bask', tags: ['defend', 'drawn'], block: 8, heal: 6, telegraph: 'It turns to the brightest star and basks: 8 Block, heals 6. (Drawn)' },
        flare_wings: { id: 'flare_wings', name: 'Bright Wings', tags: ['charging', 'flaring'], telegraph: 'Its wings blaze white. Next turn: Starburst (16). (Glowing)', followUp: 'starburst_dust' },
        starburst_dust: { id: 'starburst_dust', name: 'Starburst', tags: ['attack'], damage: 16, telegraph: 'Starburst: 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its wings are paper-thin, and it veers toward every flame it sees.', description: 'A moth to a flame: ☕ Warmth deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['flaring'], description: '⚡ Spark while its wings glow scrambles the light: no Starburst, and it gets Dizzy.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['moth_signal'], anomalyText: 'In the dark it hesitates, circling, looking for something to follow...', description: 'It follows the Starborn\'s light. 🌙 Quiet in the Dream puts that light out: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['moth_signal', 'dimming_star'],
        actionName: 'Show It the Night', actionCost: 1, hpBelow: 1,
        description: 'The moth isn\'t a beast. It\'s a fan who watched the brightest star so long they became part of the light.',
        resultText: 'The cool dims its wings. For the first time it notices the quiet dark between stars. It stops circling.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Rest in the Dark', hpBelow: 1, text: 'It folds its wings and drifts into the night. Somewhere in Kasumi, a screen finally goes to sleep.' },
      },
      visualClues: ['Paper-thin wings that veer toward flame', 'Every moth faces centre stage when it glows'],
      narrativeClues: ['The moths hum like a video left playing in an empty room'],
      discoveryConditions: ['Obvious: hit it with ☕ Warmth', 'Timing: ⚡ Spark while its wings glow', 'Secret: find out what it follows (Put It Together, Orion, or Mochi)', 'The Real Problem: what it follows + the Dim Star'],
      combatObservations: [],
      mochiClue: { evidence: 'moth_signal', text: 'Mochi\'s ears swivel. "It\'s HUMMING, like a phone in a pocket. And it stares at centre stage like I stare at the treat cupboard."' },
      lootTable: 'star_moth',
      adaptive: { threshold: 4, mult: 0.75, text: 'It learns your light and flutters around it.' },
    },
    the_starborn: {
      id: 'the_starborn', name: 'The Starborn', title: 'The Star Who Won\'t Leave the Stage', realm: 'The Dream: The Starlit Stage', tier: 'boss', maxHp: 148,
      model: 'creature:the_starborn', affinities: ['radiance', 'aether'],
      realities: {
        veil: { tags: ['arcane', 'celestial', 'radiant'], resist: { radiance: -0.5 }, description: 'A living star with a crown of blazing light and a thousand fans circling. They feed on being seen: ☀️ Joy heals them here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.75, damageDealtMult: 0.75, description: 'Awake, they\'re a streamer frozen mid-wave on every screen, chat scrolling forever: harder to hurt (x0.75), weaker hits (x0.75).' },
      },
      phases: [
        { id: 'broadcast', name: 'The Show', hpBelow: 1, pattern: ['solar_flare', 'adoring_orbit', 'spotlight'] },
        { id: 'eternal_stream', name: 'The Show That Never Ends', hpBelow: 0.55, pattern: ['starfall', 'spotlight', 'solar_flare', 'encore'], regenPerTurn: 6, enterText: 'Every star turns toward them. "Don\'t look away. DON\'T LOOK AWAY."' },
      ],
      intents: {
        solar_flare: { id: 'solar_flare', name: 'Flare', tags: ['attack'], damage: 12, telegraph: 'Their glow lashes out: 12 damage.' },
        adoring_orbit: { id: 'adoring_orbit', name: 'Fan Circle', tags: ['defend', 'arcane'], block: 14, telegraph: 'Their fans crowd round them: 14 Block. (Magic)' },
        spotlight: { id: 'spotlight', name: 'Spotlight', tags: ['charging', 'spotlight'], telegraph: 'Every light swings onto them. Next turn: Supernova (24). (Spotlight)', followUp: 'supernova' },
        supernova: { id: 'supernova', name: 'Supernova', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Supernova: 24 damage.' },
        starfall: { id: 'starfall', name: 'Starfall', tags: ['attack', 'arcane'], damage: 10, telegraph: 'They flick little stars at you: 10 damage. (Magic)' },
        encore: { id: 'encore', name: 'Encore', tags: ['defend', 'encore'], block: 10, heal: 8, telegraph: 'They grab at the light, begging it to stay: 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Their crown is a ring of studio lights taped together. They flicker when the air crackles.', description: 'Taped-up light crown: ⚡ Spark deals x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['spotlight'], description: '🧊 Calm while they gather the spotlight dims the lights: no Supernova, and they get Dizzy.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['constellation_chart', 'orion_testimony'], anomalyText: 'The heat makes them flicker, like a star remembering it\'s meant to burn out...', description: 'A star should burn, then set. ☕ Warmth in the Dream lets them burn like a star: x1.6 and Off guard.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['lumi_last_stream', 'constellation_chart', 'starborn_fear'],
        actionName: 'See Them, Off-Camera', actionCost: 2, hpBelow: 0.7,
        description: 'The Starborn is Lumi, Kasumi\'s top video streamer. ECHO promised their stream would never end. They think if no one watches, they\'ll stop existing.',
        resultText: 'You show them the truth, not a spotlight: a tired person who hasn\'t blinked in two years. "...You\'re still looking? Even like this?"',
        removesResist: ['radiance'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'End the Show', hpBelow: 0.35, text: 'They lower their crown. The lights turn back to the sky. The show ends, and they\'re still there: smaller, quieter, real.' },
      },
      visualClues: ['A crown of taped-up studio lights that spark near ⚡ Spark', 'Every light swings onto them before their biggest hit', 'They never stand in shadow, not even for a moment'],
      narrativeClues: ['A fan wall Downtown', 'The Star Wheel\'s order of the stars', 'Orion\'s story of the star that never set'],
      discoveryConditions: ['Obvious: hit them with ⚡ Spark', 'Timing: 🧊 Calm while they gather the spotlight', 'Secret: the Star Wheel, or Orion', 'The Real Problem: the fan wall + the Star Wheel + what they fear'],
      combatObservations: [
        { id: 'starborn_fear_obs', when: { type: 'intentSeen', intent: 'encore' }, evidence: 'starborn_fear', text: 'They grab at the fading light. "Wait, don\'t go! I can do another one! I can do ANOTHER one!"' },
        { id: 'starborn_fear_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'starborn_fear', text: 'As the cool dims their glow, they whisper: "If the light goes out, will anyone know I was here?"' },
      ],
      mochiClue: { evidence: 'starborn_fear', text: 'Mochi tilts their head. "Not showing off. They smell like someone scared to leave a party alone. Worse than wet-dog."' },
      lootTable: 'the_starborn',
      reawakening: { characterId: 'influencer', humanIdentity: 'Lumi' },
      adaptive: { threshold: 5, mult: 0.75, text: 'The fans shift to shield them from what keeps hurting.' },
      aspect: 'aspect_truth',
    },
  },
  evidence: {
    moth_signal: {
      id: 'moth_signal', title: 'What the Moths Follow', category: 'environment', world: 'veil', relatesTo: ['star_moth', 'the_starborn'],
      text: 'The moths all hum the same faint tune and face centre stage when it glows. They follow the Starborn\'s light. 🌙 Quiet puts it out.',
      sources: ['Put It Together before fighting a Spotlight Moth', 'Ask Orion about the moths (after meeting him)', 'Mochi\'s Sniff during a Spotlight Moth fight'],
    },
    dimming_star: {
      id: 'dimming_star', title: 'The Star That Set', category: 'history', world: 'veil', relatesTo: ['star_moth', 'the_starborn'],
      text: 'At the edge of the sky glows one dim, gentle star. It set long ago, and people still tell its story. Being remembered doesn\'t need being watched.',
      sources: ['The Dim Star on the Starlit Stage'],
    },
    constellation_chart: {
      id: 'constellation_chart', title: 'The Stars in Order', category: 'history', world: 'veil', relatesTo: ['the_starborn'],
      text: 'The Star Wheel is a ranking. The top star hasn\'t set in a thousand nights, though the rule says every star must take a turn.',
      sources: ['Solve the Star Wheel on the Starlit Stage', 'A memory left by the Starborn when beaten'],
    },
    orion_testimony: {
      id: 'orion_testimony', title: 'The Prince With No Star', category: 'conversation', world: 'veil', relatesTo: ['the_starborn'],
      text: 'Orion: "Stars rise, burn and set. That\'s the whole song. They rose and never set. Warmth reminds a star what it\'s for."',
      sources: ['Talk to Orion on the Starlit Stage'],
    },
    lumi_last_stream: {
      id: 'lumi_last_stream', title: 'LUMI★: The Endless Stream', category: 'history', world: 'kasumi', relatesTo: ['the_starborn'],
      text: 'A fan wall Downtown: LUMI, top streamer nine years running, signed an ECHO "Forever Stream" deal and vanished mid-stream two years ago. The stream never stopped.',
      sources: ['The fan wall in the Downtown lobby'],
    },
    starborn_fear: {
      id: 'starborn_fear', title: 'What the Starborn Fears', category: 'behaviour', world: 'veil', relatesTo: ['the_starborn'],
      text: 'The Starborn isn\'t vain. When the light fades, they beg it to stay. They\'re scared that if no one watches, they\'ll be forgotten.',
      sources: ['Watch the Starborn\'s Encore, or make them Chilly in the Dream', 'Mochi\'s Sniff during their fight'],
    },
  },
  scenes: {
    astral_enter: {
      id: 'astral_enter', cinematic: true, title: 'The Starlit Stage',
      lines: [
        { speaker: 'narrator', text: 'At the top of the TV studio, a skylight stands open. Beyond it, a sky so full of stars it hums.' },
        { speaker: 'narrator', text: 'Every star is a face in a crowd. And every one is turned toward a single bright stage.' },
        { speaker: 'mochi', text: 'It\'s like the night market, but in the sky. ...Do stars have snacks? Asking for me.', mood: 'happy' },
        { speaker: 'narrator', text: 'You remember the clock sign on Lantern Street, the one sign that never lied. It becomes a card: ☀️ JOY.' },
      ],
      effects: [{ type: 'card', cardId: 'truthlight', count: 2 }, { type: 'flag', key: 'awakened_radiance', value: true }],
    },
    stream_shrine: {
      id: 'stream_shrine', title: 'Fan Wall: LUMI★',
      lines: [
        { speaker: 'narrator', text: 'Fans have stuck paper stars around a cracked tablet. "LUMI★: DON\'T LOOK AWAY ♡. DAY 731."' },
        { speaker: 'narrator', text: 'A card reads: "Top streamer nine years. Signed ECHO\'s Forever Stream deal. Vanished mid-stream." The same wave loops.' },
        { speaker: 'mochi', text: 'Seven hundred and thirty-one days of the same wave. Somebody should hug that person.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'lumi_last_stream' }],
    },
    orion_meet: {
      id: 'orion_meet', title: 'Orion, the Prince With No Star',
      lines: [
        { speaker: 'orion', text: 'Oh! You can SEE me? Nobody here does. I was born with no star. I\'m a gap with opinions.' },
        { speaker: 'you', text: 'Who are you?' },
        { speaker: 'orion', text: 'Orion. A prince, technically. Every star here asked to be remembered. They rise, burn, and set. That\'s the whole song.' },
        { speaker: 'orion', text: 'Then the Starborn rose, and never set. The sky stopped turning. Warmth reminds a star what it\'s for.' },
        { speaker: 'mochi', text: 'Invisible to everyone and still this chatty. I respect it. Also, there are crumbs in his cape.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_orion', value: true }, { type: 'evidence', id: 'orion_testimony' }, { type: 'relationship', character: 'orion', deltas: { trust: 1, understanding: 1 }, memory: 'You were the first in a thousand nights to look straight at him.' }],
    },
    orion_again: {
      id: 'orion_again',
      lines: [
        { speaker: 'orion', text: 'The moths? Their biggest fans. They follow that glow everywhere. Take the glow away and they\'re lost.' },
        { speaker: 'orion', text: 'And remember: stars rise, burn and set. They\'ve forgotten the last part.' },
      ],
      effects: [{ type: 'evidence', id: 'orion_testimony' }, { type: 'evidence', id: 'moth_signal' }],
    },
    orion_joins: {
      id: 'orion_joins', cinematic: true, title: 'The Sky Turns',
      lines: [
        { speaker: 'orion', text: 'Look, the sky is turning! Slowly, like a squeaky old wheel. I always wondered how it sounded.' },
        { speaker: 'orion', text: 'The sky never saw me. You did. So I\'m coming, to see the world that made these lights.' },
        { speaker: 'mochi', text: 'Great. Another mouth to feed. FINE. He can keep the crumbs he already has.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'orion_joined', value: true }, { type: 'recruit', character: 'orion' }, { type: 'relationship', character: 'orion', deltas: { trust: 3, attachment: 2 }, memory: 'He left a sky that never saw him to walk beside someone who did.' }, { type: 'quest', id: 'q_orion', step: 'joined' }],
    },
    star_orrery_again: {
      id: 'star_orrery_again',
      lines: [{ speaker: 'narrator', text: 'The Star Wheel turns slowly now. At its edge sits the empty spot where a star once set.' }],
    },
    star_orrery_solved: {
      id: 'star_orrery_solved', title: 'The Star Wheel',
      lines: [
        { speaker: 'narrator', text: 'The dials click. The wheel opens into a map of every star, each in its place, each waiting its turn.' },
        { speaker: 'narrator', text: 'Around the rim: EACH LIGHT RISES, BURNS AND SETS. The top spot hasn\'t changed in a thousand nights.' },
        { speaker: 'mochi', text: 'Everyone takes turns, except one star hogging the spotlight. I know that feeling. I\'m that at dinner.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'constellation_chart' }],
    },
    dim_star_found: {
      id: 'dim_star_found', title: 'The Dim Star',
      lines: [
        { speaker: 'narrator', text: 'At the very edge of the sky, one star glows low and amber. It set long ago. It\'s still here.' },
        { speaker: 'narrator', text: 'A little note hangs beneath it: "She sang at the harbour every night. We still tell people about her."' },
        { speaker: 'mochi', text: 'Nobody\'s watching it, and it\'s still glowing. That\'s the nicest thing in this whole sky.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'dimming_star' }],
    },
    star_moth_intro: {
      id: 'star_moth_intro',
      lines: [{ speaker: 'mochi', text: 'A moth as big as a kite. I\'ve chased many moths. Caught zero. Today we make history.', mood: 'alert' }],
    },
    star_moth_down: {
      id: 'star_moth_down',
      lines: [{ speaker: 'narrator', text: 'The moth crumbles into glittering dust, which drifts back toward the stage. More will come.' }],
    },
    star_moth_rests: {
      id: 'star_moth_rests',
      lines: [{ speaker: 'mochi', text: 'It just needed someone to switch the screen off. I nap nineteen hours a day and I\'m thriving.', mood: 'wise' }],
    },
    starborn_intro: {
      id: 'starborn_intro', cinematic: true, title: 'THE STARBORN',
      lines: [
        { speaker: 'starborn', text: 'Oh, new viewers! Hi, hi, HI! Welcome to the stream! Don\'t ever forget to watch.' },
        { speaker: 'starborn', text: 'Every light here looks at me. As long as they look, I\'m real. So nobody EVER looks away.' },
        { speaker: 'mochi', text: 'I look away all the time. Squirrels. Sandwiches. I\'m very real. Ask anyone.', mood: 'alert' },
      ],
    },
    starborn_fallen: {
      id: 'starborn_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Starborn\'s light sputters out. The stars hang there, confused, still facing an empty stage.' },
        { speaker: 'mochi', text: 'They kept saying "don\'t look away." We looked away. I don\'t feel good about it.', mood: 'sad' },
      ],
    },
    starborn_remembered_scene: {
      id: 'starborn_remembered_scene', cinematic: true, title: 'WAKING UP',
      lines: [
        { speaker: 'starborn', text: 'Lumi. I\'m Lumi. ECHO said: sign here, and the stream never ends. You\'ll never be forgotten.' },
        { speaker: 'starborn', text: 'So I never stopped. Never slept. I forgot there WAS a me when the camera was off.' },
        { speaker: 'starborn', text: '...But you saw me anyway. Just me. That\'s enough. I think I can set now.' },
        { speaker: 'narrator', text: 'The sky starts to turn. Downtown, in a dark dressing room, someone wakes to quiet.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_truth' }],
    },
    new_constellation: {
      id: 'new_constellation', title: 'A New Constellation',
      lines: [
        { speaker: 'narrator', text: 'Where the stage stood, the stars have made a new shape: a small figure, waving goodbye.' },
        { speaker: 'orion', text: 'Not the brightest. Just one people will point at: "they were here." I\'ll name my first star after them.' },
        { speaker: 'mochi', text: 'Name one after me. Shaped like a sausage. That\'s all I ask.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'orion_named_star', value: true }, { type: 'relationship', character: 'orion', deltas: { understanding: 2 }, memory: 'He named his first star after someone who learned to set.' }, { type: 'quest', id: 'q_orion', step: 'named' }],
    },
    influencer_meeting: {
      id: 'influencer_meeting', cinematic: true, title: 'The Dressing Room',
      lines: [
        { speaker: 'narrator', text: 'A dressing room that wasn\'t here yesterday. Someone in a sparkly jacket stares at a phone on one percent.' },
        { speaker: 'influencer', text: 'Oh! Hi, everyone! I mean... just you? No camera? Okay. That\'s fine. Totally fine.' },
        { speaker: 'influencer', text: 'I\'m Lumi. I don\'t know who I am when no one\'s watching. I keep waiting to fade out.' },
        { speaker: 'mochi', text: 'You\'re not fading. You smell like hairspray and panic. Very solid smells.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_influencer', value: true }, { type: 'relationship', character: 'influencer', deltas: { understanding: 2, trust: 1 }, memory: 'The first thing they asked was whether the camera was on.' }, { type: 'quest', id: 'q_influencer', step: 'met' }],
    },
    influencer_again: {
      id: 'influencer_again',
      lines: [{ speaker: 'influencer', text: 'My follower count is frozen. How do you stop being watched and STILL be real? Tell me. Please.' }],
    },
    influencer_joins: {
      id: 'influencer_joins', cinematic: true, title: 'The Star That Set',
      lines: [
        { speaker: 'you', text: 'There\'s a star at the edge of the sky. It set long ago, and people still tell its story.' },
        { speaker: 'influencer', text: '...So you can stop, and still be remembered? Nobody ever told me that was ALLOWED.' },
        { speaker: 'influencer', text: 'ECHO sold me forever. Who else did they sell it to? Can I come? No filming. Just me.' },
      ],
      effects: [{ type: 'flag', key: 'influencer_joined', value: true }, { type: 'recruit', character: 'influencer' }, { type: 'relationship', character: 'influencer', deltas: { trust: 3, understanding: 3 }, memory: 'You told them about the star that set and was still loved.' }, { type: 'quest', id: 'q_influencer', step: 'joined' }],
    },
  },
  speakers: {
    orion: { name: 'Orion', color: '#9fb4ff', portrait: '🌌' },
    starborn: { name: 'The Starborn', color: '#fff2a8', portrait: '🌟' },
    influencer: { name: 'Lumi', color: '#ffb8e8', portrait: '📸' },
  },
  characters: {
    influencer: {
      id: 'influencer', name: 'Lumi', world: 'kasumi', role: 'Video streamer. Was the Starborn.', color: '#ffb8e8',
      silhouette: 'Sparkly bomber jacket, a ring light clipped to one shoulder, a phone always on one percent', romanceOpen: true,
      weights: { trust: 1.3, attachment: 1.1, understanding: 1.2, compatibility: 0.7 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Needs to be seen off-camera, not performed for. Won\'t be filmed or turned into a video. Can stay a close friend.', inSlice: true,
      bio: 'Lumi was Kasumi\'s top video streamer for nine years, until an ECHO deal kept them streaming forever as the Starborn. Now they\'re learning who they are when nobody is watching.',
      combat: {
        title: 'Spotlight Star', element: 'radiance', model: 'npc:influencer',
        passive: { text: 'Always on: +2 ☀️ power.', stats: { power: { radiance: 2 } } },
        ability: { name: 'Go Live', text: 'See 2 moves ahead. Off guard 2.', cooldown: 3, line: 'Hi everyone! ...Okay, just you. That\'s enough. Let\'s go!', effects: [{ kind: 'reveal', turns: 2 }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
        combo: { element: 'volt', name: 'Camera Flash', text: 'After a ⚡ card: deal 11 ☀️.', effects: [{ kind: 'damage', amount: 11, element: 'radiance' }] },
        bond: { stage: 'trust', text: 'Trust: Go Live also gives 6 Block.', effects: [{ kind: 'block', amount: 6 }] },
        cards: ['lumi_go_live'],
      },
    },
    orion: {
      id: 'orion', name: 'Orion', world: 'veil', role: 'Prince With No Star', color: '#9fb4ff',
      silhouette: 'A midnight cape full of empty star-holes, a crown with no jewel, crumbs in every pocket', romanceOpen: true,
      weights: { trust: 1, attachment: 1.2, understanding: 1.1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Delighted to be noticed; hurt by being ignored. Dislikes being treated like royalty.', inSlice: true,
      bio: 'A prince born on a night with no star, so nobody in the sky ever noticed him. After a thousand nights of a sky that never moved, he loves anything that changes.',
      combat: {
        title: 'Prince With No Star', element: 'aether', model: 'npc:orion',
        passive: { text: 'The dark between stars: +2 ⏳ and +1 🌙 power.', stats: { power: { aether: 2, void: 1 } } },
        ability: { name: 'Between the Stars', text: 'Delay its move. Gain 8 Block.', cooldown: 3, line: 'Nobody notices the gap in the sky. That\'s rather the point.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 8 }] },
        combo: { element: 'radiance', name: 'Eclipse', text: 'After a ☀️ card: deal 12 ⏳.', effects: [{ kind: 'damage', amount: 12, element: 'aether' }] },
        bond: { stage: 'trust', text: 'Trust: Between the Stars also gives 1 Energy.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['starless_night'],
      },
    },
  },
  cards: {
    lumi_go_live: {
      id: 'lumi_go_live', name: 'Go Live', element: 'radiance', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'influencer',
      origin: 'Lumi\'s very first stream, filmed on a cracked phone.', memory: 'Three viewers. One was their mum.', personality: 'Bright. Nervous. Brave anyway.',
      faces: {
        kasumi: { text: 'Gain 6 Block. See 2 moves ahead.', effects: [{ kind: 'block', amount: 6 }, { kind: 'reveal', turns: 2 }] },
        veil: { text: 'Deal 7 ☀️. Off guard 1.', effects: [{ kind: 'damage', amount: 7, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    starless_night: {
      id: 'starless_night', name: 'Starless Night', element: 'aether', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'orion',
      origin: 'The night Orion was born.', memory: 'A sky with one gap in it, exactly prince-shaped.', personality: 'Quiet. Amused. Unseen.',
      faces: {
        kasumi: { text: 'Delay its move. Gain 4 Block.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 7 ⏳. Draw 1.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'draw', amount: 1 }] },
      },
    },
    final_encore: {
      id: 'final_encore', name: 'Last Wave Goodbye', element: 'radiance', discipline: 'divine', cost: 2, rarity: 'legendary', companion: 'influencer',
      origin: 'The Starborn\'s last stream, ended on purpose.', memory: 'A wave goodbye, then the screen gently going dark.', personality: 'Dazzling. Honest. At peace.',
      faces: {
        kasumi: { text: 'Gain 10 Block. See 2 moves ahead. Draw 1.', effects: [{ kind: 'block', amount: 10 }, { kind: 'reveal', turns: 2 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 12 ☀️. Off guard 2.', effects: [{ kind: 'damage', amount: 12, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
      },
    },
  },
  items: {
    starglass_visor: { id: 'starglass_visor', name: 'Star-Glass Shades', slot: 'neuralCore', category: 'equipment', baseRarity: 'uncommon', base: { power: { radiance: 2 } }, description: 'Smoky glass from a fallen star. Look at the brightest light and see who\'s underneath.' },
    orbit_mantle: { id: 'orbit_mantle', name: 'Fairy-Light Cloak', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 10, startBlock: 1 }, description: 'Stitched with tiny circling lights. They swing between you and harm.' },
    constellation_band: { id: 'constellation_band', name: 'Star Ring', slot: 'resonanceRing', category: 'equipment', baseRarity: 'epic', base: { power: { radiance: 1, aether: 2 } }, description: 'Seven tiny lights that rearrange into whoever you miss.' },
    last_broadcast: { id: 'last_broadcast', name: 'The Last Stream', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { radiance: 3 }, maxHp: 8 }, description: 'A cracked phone frozen on one frame: a wave goodbye. It warms when someone tells the truth.', living: { tracks: 'element', element: 'radiance', label: 'Brightens each time you play a ☀️ card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    stardust_film: { name: 'Stardust Film', description: 'Old camera film dusted with starlight. Hold it up to see a crowd that\'s gone.', rarity: 'uncommon' },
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
    { id: 'r_constellation_band', result: 'constellation_band', cost: { stardust_film: 6, memory_dust: 2, heartwood_sap: 2, neon_scrap: 4 }, requiresFlag: 'starborn_remembered', description: 'Starlight from a sky that turns again, sap from woods that grow again, and scrap from the town that remembers both.' },
  ],
  puzzles: {
    star_orrery: {
      id: 'star_orrery', title: 'The Star Wheel',
      kasumiView: 'Awake, it\'s a broken star-map machine in the Downtown lobby. Its key reads: ☄ = "Comet: just passing", ✦ = "Fan Star: bought by a fan", ★ = "LUMI: top streamer", ☾ = "Moon: a lamp, not a star". Three dials sit below.',
      veilView: 'In the Dream it\'s the Star Wheel. From the stage outward: first the brightest, who hasn\'t set in a thousand nights; then a light that\'s no star, only borrowed glow; then one small bought star.',
      dials: [['☄', '✦', '★', '☾'], ['☄', '✦', '★', '☾'], ['☄', '✦', '★', '☾']],
      solution: [2, 3, 1],
      solvedScene: 'star_orrery_solved',
    },
  },
  deductions: {
    star_moth_swarm: {
      title: 'The Circling Moths', question: 'Which two clues explain what the moths follow?',
      clues: ['Every moth faces centre stage when it glows', 'The nights here never end', 'They hum like a video left playing in an empty room', 'Orion has no star of his own'],
      answer: [0, 2], insight: 'They\'re not hunting you. They\'re the audience, following the Starborn\'s light. Put it out and they\'re lost.',
    },
  },
  quests: [
    { id: 'q_orion', title: 'The Prince With No Star', kind: 'personal', character: 'orion', available: { flag: 'met_orion' },
      steps: [
        { id: 'free', text: 'Free the Starlit Stage from the Starborn (beat them or make peace)', done: { any: [{ flag: 'starborn_defeated' }, { flag: 'starborn_remembered' }] } },
        { id: 'joined', text: 'Talk to Orion on the Starlit Stage', done: { flag: 'orion_joined' } },
        { id: 'named', text: 'Visit the new constellation where the stage stood (make peace with the Starborn)', done: { flag: 'orion_named_star' } },
      ] },
    { id: 'q_influencer', title: 'Off-Camera', kind: 'personal', character: 'influencer', available: { flag: 'met_influencer' },
      steps: [
        { id: 'dim', text: 'Find out how a star can stop being watched and still be remembered (the Dim Star)', done: { evidence: 'dimming_star' } },
        { id: 'joined', text: 'Tell Lumi about the star that set', done: { flag: 'influencer_joined' } },
      ] },
  ],
};
