import type { ContentPack } from './types';

// =====================================================================================
// THE ASTRAL DOMINION — fifth realm of the Veil. Memory as stars: every star in its sky
// is someone who asked to be remembered, ranked in a court that wants to be seen forever.
// Element awakened: Radiance. Unique boss: the Starborn → Reawakening: The Influencer.
// Veil sidekick: Orion, the Starless Prince.
// =====================================================================================
export const ASTRAL_DOMINION: ContentPack = {
  id: 'astral_dominion',
  zones: {
    astral_dominion: {
      id: 'astral_dominion', world: 'veil', theme: 'astral_dominion', mirror: 'aether_spire',
      name: 'The Astral Dominion', subtitle: 'The Veil · Fifth of the Seven Realms',
      spawn: [-10, 0], bounds: [-13, 13, -5, 5],
      pois: [
        { id: 'astral_return', label: 'The Way Down', kind: 'portal', pos: [-12, -3], travel: { world: 'kasumi', zone: 'aether_spire' }, repeatable: true },
        { id: 'orion', label: 'Orion', kind: 'npc', pos: [-6, 3], npc: 'npc:orion', scene: 'orion_meet', sceneAfter: [
          { when: { flag: 'met_orion' }, scene: 'orion_again' },
          { when: { all: [{ any: [{ flag: 'starborn_defeated' }, { flag: 'starborn_remembered' }] }, { notFlag: 'orion_joined' }] }, scene: 'orion_joins' },
        ], repeatable: true },
        { id: 'star_orrery', label: 'The Star Orrery', kind: 'puzzle', pos: [-2, -3.2], puzzle: 'star_orrery', scene: 'star_orrery_again', repeatable: true },
        { id: 'dim_star', label: 'The Dim Star', kind: 'discovery', pos: [2.5, 3.2], scene: 'dim_star_found', repeatable: true },
        { id: 'star_moth', label: 'Star Moth', kind: 'encounter', pos: [5, -0.5], encounter: 'star_moth_swarm', repeatable: true },
        { id: 'starlit_throne', label: 'The Starlit Throne', kind: 'boss', pos: [9.5, 0], encounter: 'the_starborn', hiddenWhen: { flag: 'starborn_remembered' } },
        { id: 'new_constellation', label: 'A New Constellation', kind: 'evidence', pos: [9.5, 0], requires: { flag: 'starborn_remembered' }, scene: 'new_constellation', repeatable: true },
      ],
    },
  },
  poiAdds: {
    aether_spire: [
      { id: 'astral_skylight', label: 'The Open Skylight', kind: 'portal', pos: [6, -3.2], scene: 'astral_enter', travel: { world: 'veil', zone: 'astral_dominion' }, repeatable: true },
      { id: 'stream_shrine', label: 'Fan Shrine: LUMI★', kind: 'evidence', pos: [-2, -3.2], scene: 'stream_shrine', repeatable: true },
      { id: 'green_room', label: 'Studio Green Room', kind: 'npc', pos: [2, 3.2], npc: 'npc:influencer', requires: { flag: 'starborn_remembered' }, scene: 'influencer_meeting', sceneAfter: [
        { when: { flag: 'met_influencer' }, scene: 'influencer_again' },
        { when: { all: [{ flag: 'met_influencer' }, { evidence: 'dimming_star' }, { notFlag: 'influencer_joined' }] }, scene: 'influencer_joins' },
      ], repeatable: true },
    ],
  },
  encounters: {
    star_moth_swarm: {
      id: 'star_moth_swarm', enemy: 'star_moth', tier: 'standard', startReality: 'veil',
      minigame: { type: 'echoDeduction', reward: { evidence: 'moth_signal', combatBuff: 'moth_lured' }, pitch: 'The moths circle in a pattern. Work out what they are flying toward before they dive at you? (~20 seconds, optional)' },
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
    moth_lured: { name: 'Lured', text: 'You know what it is flying toward: it starts Exposed (2).', enemyStatus: { status: 'exposed', stacks: 2 } },
    court_ranked: { name: 'The Court, Ranked', text: 'The Star Orrery showed you her place in the sky: you start with 10 Block.', playerBlock: 10 },
  },
  enemies: {
    star_moth: {
      id: 'star_moth', name: 'Star Moth', title: 'Courtier of the Brightest Light', realm: 'The Veil — The Astral Dominion', tier: 'standard', maxHp: 58,
      model: 'creature:star_moth', affinities: ['radiance'],
      realities: {
        veil: { tags: ['beast', 'swarm', 'radiant'], resist: { radiance: -0.5 }, description: 'A moth the size of a kite, its wings dusted with powdered starlight. It drinks light: Radiance heals it here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.8, damageDealtMult: 0.8, description: 'In Kasumi-9 it is a glitching ECHO projection of a camera drone with paper wings, still filming something no one can see.' },
      },
      phases: [{ id: 'orbit', name: 'Orbit', hpBelow: 1, pattern: ['dust_dive', 'moonward_flutter', 'dust_dive', 'flare_wings'] }],
      intents: {
        dust_dive: { id: 'dust_dive', name: 'Dust Dive', tags: ['attack'], damage: 8, telegraph: 'It folds its wings and drops — 8 damage.' },
        moonward_flutter: { id: 'moonward_flutter', name: 'Moonward Flutter', tags: ['defend', 'drawn'], block: 8, heal: 6, telegraph: 'It turns toward the brightest star and basks — gains 8 Block and heals 6. (Drawn)' },
        flare_wings: { id: 'flare_wings', name: 'Flare Wings', tags: ['charging', 'flaring'], telegraph: 'Its wings blaze white — next turn: Starburst (16). (Flaring)', followUp: 'starburst_dust' },
        starburst_dust: { id: 'starburst_dust', name: 'Starburst', tags: ['attack'], damage: 16, telegraph: 'Starburst — 16 damage.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'ember', mult: 1.3, visualClue: 'Its wings are paper-thin dust, and it veers toward every flame it sees.', description: 'A moth to the flame: Ember deals x1.3.' },
        { layer: 'behaviour', element: 'volt', mult: 1, reactsToTags: ['flaring'], description: 'Volt while its wings flare scrambles the glow: the Starburst never comes and it is Staggered.' },
        { layer: 'primary', element: 'void', reality: 'veil', mult: 1.6, requiresEvidence: ['moth_signal'], anomalyText: 'In the dark it hesitates, turning in circles, looking for something to follow...', description: 'It navigates by the Starborn\'s light: Void in the Veil puts out its guide star — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'frost', reality: 'veil', requiresEvidence: ['moth_signal', 'dimming_star'],
        actionName: 'Show It the Night', actionCost: 1, hpBelow: 1,
        description: 'A star moth is not a beast. It is a viewer who never looked away — a fan of the brightest star who watched so long they became part of her light.',
        resultText: 'The cold dims its wings. For the first time it notices the dark between the stars, and how quiet it is there. It stops circling.',
        enemyDamageMult: 0.3,
        enablesResolution: { actionName: 'Let It Rest in the Dark', hpBelow: 1, text: 'The moth folds its wings and drifts down into the night, a single soft speck of light. Somewhere, a screen in Kasumi-9 finally goes to sleep.' },
      },
      visualClues: ['Paper-thin wings that veer toward flame', 'Every moth turns to face the throne when it flares'],
      narrativeClues: ['The moths hum like a stream left playing in an empty room'],
      discoveryConditions: ['Surface: hit it with Ember', 'Behaviour: Volt while its wings flare', 'Primary: learn what it follows (Echo Deduction, Orion, or Mochi)', 'Origin: what it follows + the Dim Star'],
      combatObservations: [],
      mochiClue: { evidence: 'moth_signal', text: 'Mochi\'s ears swivel. "It\'s HUMMING. Like a phone in someone\'s pocket. And it keeps looking at the big shiny throne, like a dog at the treat cupboard. I would know."' },
      lootTable: 'star_moth',
      adaptive: { threshold: 4, mult: 0.75, text: 'It learns the shape of your light and flutters around it.' },
    },
    the_starborn: {
      id: 'the_starborn', name: 'The Starborn', title: 'Brightest of the Astral Court', realm: 'The Veil — The Astral Dominion', tier: 'boss', maxHp: 148,
      model: 'creature:the_starborn', affinities: ['radiance', 'aether'],
      realities: {
        veil: { tags: ['arcane', 'celestial', 'radiant'], resist: { radiance: -0.5 }, description: 'A figure made of a living star, a crown of blazing light, a train of a thousand orbiting admirers. She feeds on being seen: Radiance heals her here.' },
        kasumi: { tags: ['echo', 'hologram'], resist: {}, damageTakenMult: 0.75, damageDealtMult: 0.75, description: 'In Kasumi-9 she is a corrupted ECHO hologram of a streamer frozen mid-wave, chat scrolling forever beside her: harder to hurt (x0.75), weaker blows (x0.75).' },
      },
      phases: [
        { id: 'broadcast', name: 'The Broadcast', hpBelow: 1, pattern: ['solar_flare', 'adoring_orbit', 'spotlight'] },
        { id: 'eternal_stream', name: 'The Eternal Stream', hpBelow: 0.55, pattern: ['starfall', 'spotlight', 'solar_flare', 'encore'], regenPerTurn: 6, enterText: 'Every star in the court turns toward her. "Don\'t look away. DON\'T LOOK AWAY."' },
      ],
      intents: {
        solar_flare: { id: 'solar_flare', name: 'Solar Flare', tags: ['attack'], damage: 12, telegraph: 'Her corona lashes out — 12 damage.' },
        adoring_orbit: { id: 'adoring_orbit', name: 'Adoring Orbit', tags: ['defend', 'arcane'], block: 14, telegraph: 'Her admirers close ranks around her — gains 14 Block. (Arcane)' },
        spotlight: { id: 'spotlight', name: 'Spotlight', tags: ['charging', 'spotlight'], telegraph: 'Every light in the sky swings onto her — next turn: Supernova (24). (Spotlight)', followUp: 'supernova' },
        supernova: { id: 'supernova', name: 'Supernova', tags: ['attack', 'ultimate'], damage: 24, telegraph: 'Supernova — 24 damage.' },
        starfall: { id: 'starfall', name: 'Starfall', tags: ['attack', 'arcane'], damage: 10, telegraph: 'She flicks lesser stars down at you — 10 damage. (Arcane)' },
        encore: { id: 'encore', name: 'Encore', tags: ['defend', 'encore'], block: 10, heal: 8, telegraph: 'She clutches at the light, begging it to stay — gains 10 Block, heals 8.' },
      },
      weaknesses: [
        { layer: 'surface', element: 'volt', mult: 1.3, visualClue: 'Her crown is a ring of studio lights wired together. They spark and stutter whenever the air crackles.', description: 'Wired crown: Volt deals x1.3.' },
        { layer: 'behaviour', element: 'frost', mult: 1, reactsToTags: ['spotlight'], description: 'Frost while she gathers the spotlight dims the lights: the Supernova never comes and she is Staggered.' },
        { layer: 'primary', element: 'ember', reality: 'veil', mult: 1.6, requiresEvidence: ['constellation_chart', 'orion_testimony'], anomalyText: 'The fire makes her flicker — like a star remembering it was always meant to burn out...', description: 'A star is meant to burn and then set: Ember in the Veil lets her burn as a star should — x1.6 and Exposed.' },
      ],
      origin: {
        element: 'radiance', reality: 'veil', requiresEvidence: ['lumi_last_stream', 'constellation_chart', 'starborn_fear'],
        actionName: 'See Her, Off-Camera', actionCost: 2, hpBelow: 0.7,
        description: 'The Starborn is Hikari Amane — LUMI — Kasumi-9\'s brightest stream personality, who signed ECHO\'s Eternal Stream contract so the broadcast would never end. She holds the whole sky still because she believes that the moment no one is watching, she will stop existing.',
        resultText: 'You turn the light on her — not the spotlight, just the truth: a tired person who has not blinked in two years. "...You\'re still looking. Even now. Even like this?"',
        removesResist: ['radiance'], stopsRegen: true, enemyDamageMult: 0.5,
        enablesResolution: { actionName: 'Let the Stream End', hpBelow: 0.35, text: 'She lowers her crown. The court\'s lights turn, one by one, back toward the sky. The broadcast ends — and she is still there, smaller, quieter, real.' },
      },
      visualClues: ['A crown of wired studio lights that spark near Volt', 'Every light in the sky swings onto her before her strongest attack', 'She never stands in shadow, not even for a moment'],
      narrativeClues: ['A fan shrine in the Aether Spire', 'The Star Orrery\'s ranking of the court', 'Orion\'s account of the star that never set'],
      discoveryConditions: ['Surface: hit her with Volt', 'Behaviour: Frost while she gathers the spotlight', 'Primary: the Star Orrery, or Orion', 'Origin: the fan shrine + the Orrery + what she is afraid of'],
      combatObservations: [
        { id: 'starborn_fear_obs', when: { type: 'intentSeen', intent: 'encore' }, evidence: 'starborn_fear', text: 'She clutches at the fading light with both hands. "Wait — don\'t go — I can do another one, I can do ANOTHER one —"' },
        { id: 'starborn_fear_obs2', when: { type: 'statusInReality', status: 'chill', reality: 'veil' }, evidence: 'starborn_fear', text: 'As the frost dims her glow, she whispers: "If the light goes out, will anyone still know I was here?"' },
      ],
      mochiClue: { evidence: 'starborn_fear', text: 'Mochi tilts their head. "She\'s not showing off. She smells like someone at a party who\'s scared to go home alone. That\'s a sad smell. Worse than wet-dog. And I would know."' },
      lootTable: 'the_starborn',
      reawakening: { characterId: 'influencer', humanIdentity: 'The Influencer' },
      adaptive: { threshold: 5, mult: 0.75, text: 'The court shifts its orbit to shield her from what keeps hurting her.' },
      aspect: 'aspect_truth',
    },
  },
  evidence: {
    moth_signal: {
      id: 'moth_signal', title: 'What the Moths Follow', category: 'environment', world: 'veil', relatesTo: ['star_moth', 'the_starborn'],
      text: 'Every star moth hums with the same faint broadcast and turns to face the Starlit Throne when it flares. They are not hunting you: they are following her light. Put it out with Void and they lose their way.',
      sources: ['Echo Deduction before fighting a Star Moth', 'Ask Orion about the moths (after meeting him)', 'Mochi\'s Lucky Sniff during a Star Moth fight'],
    },
    dimming_star: {
      id: 'dimming_star', title: 'The Star That Set', category: 'history', world: 'veil', relatesTo: ['star_moth', 'the_starborn'],
      text: 'At the edge of the court burns one dim, gentle star. It was allowed to set long ago — and the court still points to it and tells its story. Being remembered does not require being watched.',
      sources: ['The Dim Star in the Astral Dominion'],
    },
    constellation_chart: {
      id: 'constellation_chart', title: 'The Court, Ranked', category: 'history', world: 'veil', relatesTo: ['the_starborn'],
      text: 'Read through both worlds, the Star Orrery is a ranking. The brightest star at the crown has not set in a thousand nights — the court\'s own law says every star must, in turn. She is a star refusing to burn out.',
      sources: ['Solve the Star Orrery in the Astral Dominion', 'A memory left by the Starborn when she is defeated'],
    },
    orion_testimony: {
      id: 'orion_testimony', title: 'The Prince Without a Star', category: 'conversation', world: 'veil', relatesTo: ['the_starborn'],
      text: 'Orion: "Every star here was someone who asked to be remembered. Stars rise, burn, and set — that is the whole song. She rose and never set. Fire reminds a star what it is for."',
      sources: ['Talk to Orion in the Astral Dominion'],
    },
    lumi_last_stream: {
      id: 'lumi_last_stream', title: 'LUMI★ — The Eternal Stream', category: 'history', world: 'kasumi', relatesTo: ['the_starborn'],
      text: 'A fan shrine in the Aether Spire: LUMI (Hikari Amane), #1 stream nine years running, signed ECHO\'s "Eternal Stream" contract and went offline mid-broadcast two years ago. The stream never stopped. Its title: "DON\'T LOOK AWAY ♡".',
      sources: ['The fan shrine in the Aether Spire lobby'],
    },
    starborn_fear: {
      id: 'starborn_fear', title: 'What the Starborn Fears', category: 'behaviour', world: 'veil', relatesTo: ['the_starborn'],
      text: 'The Starborn is not vain. When the light fades she begs it to stay. She is terrified that the moment no one is watching, she will be forgotten — that she will stop being real.',
      sources: ['Watch the Starborn\'s Encore, or Chill her in the Veil', 'Mochi\'s Lucky Sniff during her fight'],
    },
  },
  scenes: {
    astral_enter: {
      id: 'astral_enter', cinematic: true, title: 'The Astral Dominion',
      lines: [
        { speaker: 'narrator', text: 'At the top of the Aether Spire a skylight stands open, though no one has opened it. Beyond it there is no city — only a sky so full of stars that it hums.' },
        { speaker: 'narrator', text: 'Every star is a face. Every constellation is a crowd. And all of them, every single one, are turned toward a throne of light.' },
        { speaker: 'mochi', text: 'It\'s like the night market, but for the sky. ...Do stars have snacks? Asking for me. I\'m the one asking.', mood: 'happy' },
        { speaker: 'narrator', text: 'Something in you answers the light — a broken billboard on Lantern Row that only ever showed the time, the one sign that never lied. It unfolds into a card. Element awakened: RADIANCE.' },
      ],
      effects: [{ type: 'card', cardId: 'truthlight', count: 2 }, { type: 'flag', key: 'awakened_radiance', value: true }],
    },
    stream_shrine: {
      id: 'stream_shrine', title: 'Fan Shrine: LUMI★',
      lines: [
        { speaker: 'narrator', text: 'In a corner of the Spire lobby, fans have built a shrine: paper stars, glow-sticks, a cracked tablet still playing a stream. "LUMI★ — DON\'T LOOK AWAY ♡ — DAY 731."' },
        { speaker: 'narrator', text: 'A laminated card: "Hikari Amane, #1 for nine years. Signed the ECHO Eternal Stream contract. Went offline mid-broadcast. The stream never stopped." On screen, the same wave loops, over and over.' },
        { speaker: 'mochi', text: 'Seven hundred and thirty-one days of the same wave. That\'s not a stream. That\'s a scratched record. Somebody should hug that person.', mood: 'sad' },
      ],
      effects: [{ type: 'evidence', id: 'lumi_last_stream' }],
    },
    orion_meet: {
      id: 'orion_meet', title: 'Orion, the Starless Prince',
      lines: [
        { speaker: 'orion', text: 'Oh! You can SEE me? Wonderful. Nobody here does. I was born on a night with no star, so as far as the court is concerned, I\'m a gap in the sky with opinions.' },
        { speaker: 'you', text: 'Who are you?' },
        { speaker: 'orion', text: 'Orion. Prince of the Astral Court, technically. Every star here was someone who asked to be remembered. They rise, they burn, they set — that is the whole song.' },
        { speaker: 'orion', text: 'Then SHE rose. The Starborn. She never set. She pulls every light toward her and the sky has not turned in a thousand nights. Fire, I think. Fire reminds a star what it is for.' },
        { speaker: 'mochi', text: 'He\'s invisible to everyone and still this chatty. I respect it. Also I can smell crumbs in his cape.', mood: 'smug' },
      ],
      effects: [{ type: 'flag', key: 'met_orion', value: true }, { type: 'evidence', id: 'orion_testimony' }, { type: 'relationship', character: 'orion', deltas: { trust: 1, understanding: 1 }, memory: 'You were the first person in a thousand nights to look straight at him.' }],
    },
    orion_again: {
      id: 'orion_again',
      lines: [
        { speaker: 'orion', text: 'The moths? Her most devoted fans. They hum like something left playing in an empty room, and they follow her glow wherever it goes. Take the glow away and they are lost.' },
        { speaker: 'orion', text: 'And remember: stars rise, burn and set. She has forgotten the last part.' },
      ],
      effects: [{ type: 'evidence', id: 'orion_testimony' }, { type: 'evidence', id: 'moth_signal' }],
    },
    orion_joins: {
      id: 'orion_joins', cinematic: true, title: 'The Sky Turns',
      lines: [
        { speaker: 'orion', text: 'Look — the sky is turning. Slowly. Like a wheel no one has oiled in a thousand years. I always wondered what it sounded like.' },
        { speaker: 'orion', text: 'The court never saw me, so it never needed me. But you did. So — I am coming with you. A prince without a star should at least see the world that made all these lights.' },
        { speaker: 'mochi', text: 'Great. Another one who needs snacks. Fine. FINE. He can have the crumbs he already has.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'orion_joined', value: true }, { type: 'recruit', character: 'orion' }, { type: 'relationship', character: 'orion', deltas: { trust: 3, attachment: 2 }, memory: 'He left a sky that never saw him to walk beside someone who did.' }, { type: 'quest', id: 'q_orion', step: 'joined' }],
    },
    star_orrery_again: {
      id: 'star_orrery_again',
      lines: [{ speaker: 'narrator', text: 'The Star Orrery turns slowly now. The brightest star still sits at the crown, and at the far edge, the empty place where a star once set.' }],
    },
    star_orrery_solved: {
      id: 'star_orrery_solved', title: 'The Star Orrery',
      lines: [
        { speaker: 'narrator', text: 'The dials lock. The orrery\'s rings swing open into a map of the whole court: every star in its rank, every rank in its turn.' },
        { speaker: 'narrator', text: 'The court\'s law is carved around the rim: EACH LIGHT RISES, EACH LIGHT BURNS, EACH LIGHT SETS. Beside the crown, a counter has not changed in a thousand nights.' },
        { speaker: 'mochi', text: 'So everyone takes turns being the brightest, except one person hogging the spotlight. I know that energy. I\'m that energy at dinner.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'constellation_chart' }],
    },
    dim_star_found: {
      id: 'dim_star_found', title: 'The Dim Star',
      lines: [
        { speaker: 'narrator', text: 'At the very edge of the court, far from the throne, one star glows low and amber. It set long ago. It is still here.' },
        { speaker: 'narrator', text: 'A little plaque of light hangs beneath it, rewritten by many hands: "She sang at the harbour every night. We still tell people about her."' },
        { speaker: 'mochi', text: 'Nobody\'s looking at it and it\'s still glowing. ...That\'s the nicest thing in this whole sky.', mood: 'wise' },
      ],
      effects: [{ type: 'evidence', id: 'dimming_star' }],
    },
    star_moth_intro: {
      id: 'star_moth_intro',
      lines: [{ speaker: 'mochi', text: 'A moth as big as a kite. I have chased many moths. I have caught zero moths. Today we change history.', mood: 'alert' }],
    },
    star_moth_down: {
      id: 'star_moth_down',
      lines: [{ speaker: 'narrator', text: 'The moth crumples into a drift of glittering dust — and the dust rises, slowly, back toward the throne. More will gather.' }],
    },
    star_moth_rests: {
      id: 'star_moth_rests',
      lines: [{ speaker: 'mochi', text: 'It just needed someone to turn the screen off. Bedtime is underrated. I nap nineteen hours a day and I\'m thriving.', mood: 'wise' }],
    },
    starborn_intro: {
      id: 'starborn_intro', cinematic: true, title: 'THE STARBORN',
      lines: [
        { speaker: 'starborn', text: 'Oh — new viewers! Hi, hi, HI! Welcome to the stream! Don\'t forget to watch. Don\'t ever forget to watch.' },
        { speaker: 'starborn', text: 'Every light in this sky looks at me. As long as they look, I\'m real. So nobody looks away. Nobody EVER looks away.' },
        { speaker: 'mochi', text: 'I look away from things all the time. Squirrels. Sandwiches. I\'m very real. Ask anyone.', mood: 'alert' },
      ],
    },
    starborn_fallen: {
      id: 'starborn_fallen', cinematic: true,
      lines: [
        { speaker: 'narrator', text: 'The Starborn\'s light gutters and collapses into the throne. The court\'s lights hang in the sky, confused, still turned toward an empty seat.' },
        { speaker: 'mochi', text: 'She kept saying "don\'t look away." We looked away. I don\'t feel good about it.', mood: 'sad' },
      ],
    },
    starborn_remembered_scene: {
      id: 'starborn_remembered_scene', cinematic: true, title: 'REAWAKENING',
      lines: [
        { speaker: 'starborn', text: 'Hikari. My name is Hikari Amane. People called me LUMI. ECHO told me: sign here, and the stream never has to end. You never have to be forgotten.' },
        { speaker: 'starborn', text: 'So I never stopped. I couldn\'t blink. I couldn\'t sleep. I forgot what I looked like when the camera was off — I forgot there WAS a me when the camera was off.' },
        { speaker: 'starborn', text: '...But you saw me anyway. Just me. That\'s — that\'s enough. I think I can set now.' },
        { speaker: 'narrator', text: 'The sky begins to turn. Somewhere in the Aether Spire, in a dark green room, someone wakes up to a phone at one percent battery and silence.' },
      ],
      effects: [{ type: 'aspect', id: 'aspect_truth' }],
    },
    new_constellation: {
      id: 'new_constellation', title: 'A New Constellation',
      lines: [
        { speaker: 'narrator', text: 'Where the Starlit Throne stood, the stars have rearranged themselves into something new: a small figure, waving goodbye.' },
        { speaker: 'orion', text: 'They made her a constellation. Not the brightest — just one that people will point at and say, "she was here." ...I think I will name a star after her. Mine. The one I never had.' },
        { speaker: 'mochi', text: 'Name one after me. Make it shaped like a sausage. That\'s all I ask.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'orion_named_star', value: true }, { type: 'relationship', character: 'orion', deltas: { understanding: 2 }, memory: 'He named his first star after someone who learned to set.' }, { type: 'quest', id: 'q_orion', step: 'named' }],
    },
    influencer_meeting: {
      id: 'influencer_meeting', cinematic: true, title: 'The Green Room',
      lines: [
        { speaker: 'narrator', text: 'A studio green room that was not on this floor yesterday. The ring light is off. Someone in a sequinned jacket sits in the dark, staring at a phone at one percent.' },
        { speaker: 'influencer', text: 'Oh! Hi! Sorry. Hi, everyone — I mean. Just you? Is the camera — no camera. Okay. Okay. That\'s fine. That\'s totally fine.' },
        { speaker: 'influencer', text: 'I\'m Hikari. Lumi. I used to be — I don\'t know what I am when no one\'s watching. I keep waiting to just... fade out. Like a stream ending.' },
        { speaker: 'mochi', text: 'You\'re not fading. You smell like hairspray and panic. Very solid smells.', mood: 'happy' },
      ],
      effects: [{ type: 'flag', key: 'met_influencer', value: true }, { type: 'relationship', character: 'influencer', deltas: { understanding: 2, trust: 1 }, memory: 'The first thing they asked was whether the camera was on.' }, { type: 'quest', id: 'q_influencer', step: 'met' }],
    },
    influencer_again: {
      id: 'influencer_again',
      lines: [{ speaker: 'influencer', text: 'I keep checking my follower count. It\'s frozen. Everything stopped when I did. If you find out how a person stops being watched and STAYS real... tell me. Please.' }],
    },
    influencer_joins: {
      id: 'influencer_joins', cinematic: true, title: 'The Star That Set',
      lines: [
        { speaker: 'you', text: 'There\'s a star at the edge of the Dominion. It set a long time ago. Nobody watches it — and people still tell its story.' },
        { speaker: 'influencer', text: '...So you can stop. You can stop, and still be remembered. Nobody ever told me that. Nobody ever told me that was ALLOWED.' },
        { speaker: 'influencer', text: 'ECHO sold me forever. I want to know who else they sold it to. Let me come with you — and, um, no filming. Just... me.' },
      ],
      effects: [{ type: 'flag', key: 'influencer_joined', value: true }, { type: 'recruit', character: 'influencer' }, { type: 'relationship', character: 'influencer', deltas: { trust: 3, understanding: 3 }, memory: 'You told them about the star that set and was still loved.' }, { type: 'quest', id: 'q_influencer', step: 'joined' }],
    },
  },
  speakers: {
    orion: { name: 'Orion', color: '#9fb4ff', portrait: '🌌' },
    starborn: { name: 'The Starborn', color: '#fff2a8', portrait: '🌟' },
    influencer: { name: 'Hikari "Lumi" Amane', color: '#ffb8e8', portrait: '📸' },
  },
  characters: {
    influencer: {
      id: 'influencer', name: 'The Influencer', world: 'kasumi', role: 'Reawakened Starborn. Former #1 stream personality.', color: '#ffb8e8',
      silhouette: 'Sequinned bomber jacket, ring-light halo clipped to one shoulder, a phone always in hand and always at one percent', romanceOpen: true,
      weights: { trust: 1.3, attachment: 1.1, understanding: 1.2, compatibility: 0.7 }, stageThresholds: [1, 10, 22, 36, 52],
      boundaries: 'Needs to be seen off-camera, not performed for. Will not be filmed or turned into content. Can remain a close friend.', inSlice: true,
      bio: 'Hikari Amane was LUMI, Kasumi-9\'s brightest stream for nine years, until ECHO\'s Eternal Stream contract turned them into the Starborn. Now they are learning what they are when nobody is watching.',
      combat: {
        title: 'Spotlight Idol', element: 'radiance', model: 'npc:influencer',
        passive: { text: 'Always on: +2 Radiance power.', stats: { power: { radiance: 2 } } },
        ability: { name: 'Go Live', text: 'Reveal the next 2 enemy intents and apply 2 Exposed.', cooldown: 3, line: 'Hi everyone! ...Okay, just you. That\'s enough. Let\'s go!', effects: [{ kind: 'reveal', turns: 2 }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
        combo: { element: 'volt', name: 'Viral Flash', text: 'After a Volt card: a camera-flash burst — 11 Radiance damage.', effects: [{ kind: 'damage', amount: 11, element: 'radiance' }] },
        bond: { stage: 'trust', text: 'Trust: Go Live also grants 6 Block.', effects: [{ kind: 'block', amount: 6 }] },
        cards: ['lumi_go_live'],
      },
    },
    orion: {
      id: 'orion', name: 'Orion', world: 'veil', role: 'Starless Prince', color: '#9fb4ff',
      silhouette: 'A midnight cape full of empty star-holes, a circlet with no jewel, crumbs in every pocket', romanceOpen: true,
      weights: { trust: 1, attachment: 1.2, understanding: 1.1, compatibility: 0.8 }, stageThresholds: [1, 8, 20, 34, 50],
      boundaries: 'Delighted to be noticed; hurt by being looked through. Dislikes being treated as royalty.', inSlice: true,
      bio: 'A prince of the Astral Court born on a night without a star, invisible to everyone who measures worth in light. He has spent a thousand nights watching a sky that never turned, and is fascinated by everything that changes.',
      combat: {
        title: 'Starless Prince', element: 'aether', model: 'npc:orion',
        passive: { text: 'The dark between stars: +2 Aether and +1 Void power.', stats: { power: { aether: 2, void: 1 } } },
        ability: { name: 'Between the Stars', text: 'Delay the enemy\'s intent and gain 8 Block.', cooldown: 3, line: 'Nobody notices the gap in the sky. That is rather the point.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 8 }] },
        combo: { element: 'radiance', name: 'Eclipse', text: 'After a Radiance card: the light goes out — 12 Aether damage.', effects: [{ kind: 'damage', amount: 12, element: 'aether' }] },
        bond: { stage: 'trust', text: 'Trust: Between the Stars also grants 1 Resonance.', effects: [{ kind: 'resonance', amount: 1 }] },
        cards: ['starless_night'],
      },
    },
  },
  cards: {
    lumi_go_live: {
      id: 'lumi_go_live', name: 'Go Live', element: 'radiance', discipline: 'tech', cost: 1, rarity: 'rare', companion: 'influencer',
      origin: 'Hikari\'s first ever stream, filmed on a cracked phone', memory: 'Three viewers. One of them was their mum.', personality: 'Bright. Nervous. Brave anyway.',
      faces: {
        kasumi: { text: 'Gain 6 Block. Reveal the next 2 intents.', effects: [{ kind: 'block', amount: 6 }, { kind: 'reveal', turns: 2 }] },
        veil: { text: 'Deal 7 Radiance damage. Expose.', effects: [{ kind: 'damage', amount: 7, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 1, target: 'enemy' }] },
      },
    },
    starless_night: {
      id: 'starless_night', name: 'Starless Night', element: 'aether', discipline: 'spirit', cost: 1, rarity: 'rare', companion: 'orion',
      origin: 'The night Orion was born', memory: 'A sky with one gap in it, exactly prince-shaped.', personality: 'Quiet. Amused. Unseen.',
      faces: {
        kasumi: { text: 'Delay the enemy\'s intent. Gain 4 Block.', effects: [{ kind: 'delay' }, { kind: 'block', amount: 4 }] },
        veil: { text: 'Deal 7 Aether damage. Draw 1.', effects: [{ kind: 'damage', amount: 7, element: 'aether' }, { kind: 'draw', amount: 1 }] },
      },
    },
    final_encore: {
      id: 'final_encore', name: 'Final Encore', element: 'radiance', discipline: 'divine', cost: 2, rarity: 'legendary', companion: 'influencer',
      origin: 'The Starborn\'s last broadcast, ended on purpose', memory: 'A wave goodbye, and then the screen going gently dark.', personality: 'Dazzling. Honest. Finally at peace.',
      faces: {
        kasumi: { text: 'Gain 10 Block. Reveal the next 2 intents. Draw 1.', effects: [{ kind: 'block', amount: 10 }, { kind: 'reveal', turns: 2 }, { kind: 'draw', amount: 1 }] },
        veil: { text: 'Deal 12 Radiance damage. Apply 2 Exposed.', effects: [{ kind: 'damage', amount: 12, element: 'radiance' }, { kind: 'status', status: 'exposed', stacks: 2, target: 'enemy' }] },
      },
    },
  },
  items: {
    starglass_visor: { id: 'starglass_visor', name: 'Starglass Visor', slot: 'neuralCore', category: 'equipment', baseRarity: 'uncommon', base: { power: { radiance: 2 } }, description: 'Smoked glass ground from a fallen star. You can look straight at the brightest light through it — and see who is underneath.' },
    orbit_mantle: { id: 'orbit_mantle', name: 'Orbit Mantle', slot: 'armour', category: 'equipment', baseRarity: 'rare', base: { maxHp: 10, startBlock: 1 }, description: 'A courtier\'s cloak stitched with tiny circling lights. They swing between you and anything that wants to hurt you.' },
    constellation_band: { id: 'constellation_band', name: 'Constellation Band', slot: 'resonanceRing', category: 'equipment', baseRarity: 'epic', base: { power: { radiance: 1, aether: 2 } }, description: 'A ring set with seven pinpoints of light. They rearrange themselves into whoever you miss.' },
    last_broadcast: { id: 'last_broadcast', name: 'The Last Broadcast', slot: 'memoryRelic', category: 'relic', baseRarity: 'legendary', unique: true, base: { power: { radiance: 3 }, maxHp: 8 }, description: 'The Starborn\'s signature relic: a cracked phone whose screen shows a single frame — a wave goodbye. It warms when someone tells the truth.', living: { tracks: 'element', element: 'radiance', label: 'Brightens each time you play a Radiance card', perLevel: 6, maxLevel: 5 } },
  },
  materials: {
    stardust_film: { name: 'Stardust Film', description: 'A strip of old film negative, dusted with starlight. Hold it up and you see a crowd that is no longer there.', rarity: 'uncommon' },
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
    { id: 'r_constellation_band', result: 'constellation_band', cost: { stardust_film: 6, memory_dust: 2, heartwood_sap: 2, neon_scrap: 4 }, requiresFlag: 'starborn_remembered', description: 'Starlight from a sky that turns again, sap from a forest that grows again, and scrap from the city that remembers both.' },
  ],
  puzzles: {
    star_orrery: {
      id: 'star_orrery', title: 'The Star Orrery',
      kasumiView: 'In Kasumi-9 this is a dead planetarium kiosk in the Spire lobby, sponsored by ECHO. Its legend survives: ☄ = "Comet: passing guest", ✦ = "Fan Star (purchased, 500 credits)", ★ = "LUMI — #1 stream, nine years running", ☾ = "Moon: house light, not a star". Three dials sit beneath it.',
      veilView: 'Through the Veil the kiosk is the court\'s orrery. Read from the throne outward: first the brightest one, who has not set in a thousand nights; then a light that is no star at all, only a borrowed glow; then one small bought star, holding its place.',
      dials: [['☄', '✦', '★', '☾'], ['☄', '✦', '★', '☾'], ['☄', '✦', '★', '☾']],
      solution: [2, 3, 1],
      solvedScene: 'star_orrery_solved',
    },
  },
  deductions: {
    star_moth_swarm: {
      title: 'The Circling Moths', question: 'Which two observations explain what the star moths are following?',
      clues: ['Every moth turns to face the throne whenever it flares', 'The court\'s nights never end', 'Their dust hums like a stream left playing in an empty room', 'Orion has no star of his own'],
      answer: [0, 2], insight: 'They are not hunting you. They are her audience — following her broadcast light. Put it out and they lose their way.',
    },
  },
  quests: [
    { id: 'q_orion', title: 'The Starless Prince', kind: 'personal', character: 'orion', available: { flag: 'met_orion' },
      steps: [
        { id: 'free', text: 'Free the Astral Dominion from the Starborn (defeat or Reawaken her)', done: { any: [{ flag: 'starborn_defeated' }, { flag: 'starborn_remembered' }] } },
        { id: 'joined', text: 'Talk to Orion in the Dominion', done: { flag: 'orion_joined' } },
        { id: 'named', text: 'Visit the new constellation where the Starlit Throne stood (Reawaken the Starborn)', done: { flag: 'orion_named_star' } },
      ] },
    { id: 'q_influencer', title: 'Off-Camera', kind: 'personal', character: 'influencer', available: { flag: 'met_influencer' },
      steps: [
        { id: 'dim', text: 'Find out how a star can stop being watched and still be remembered (the Dim Star in the Astral Dominion)', done: { evidence: 'dimming_star' } },
        { id: 'joined', text: 'Tell Hikari about the star that set', done: { flag: 'influencer_joined' } },
      ] },
  ],
};
