# Style Guide and Name Map (v3: grown-up tone)

Playtest history:
1. *"Too many cyberpunk terms"* → re-themed to an ordinary seaside town and a Dream world (v2).
2. *"The game feels very childish. I want a more adult fantasy style with more description of skills and items that makes sense to the players. Less text and more pictures or symbols."* → **v3 (this file)**.

**v3 keeps the same town, story and characters**, but the tone grows up: serious names, darker and more mythic language, mature dialogue, and **clear, complete descriptions of every skill and item**. **Mochi stays the playful puppy**: the one source of light comic relief, and the only voice allowed to be silly. This file is the single source of truth for names and tone.

## The premise
You live in **Kasumi**, a rain-washed seaside town of paper lanterns, narrow streets and old shrines. Downtown stands the glass tower of the company behind **ECHO**, the app on every phone that remembers for people, until they forget how. Your parent worked there and vanished two years ago. One night their dead account sends you a message, and your puppy **Mochi** leads you through a door into **the Dream**: the realm where every forgotten memory goes. Lost grief and old regrets take shape there as monsters and fallen kings. You free the people trapped inside.

## Tone rules
- **Grown-up, not childish.** Write for adult players: mythic, melancholy, dry wit. No baby talk, no cutesy food or nursery names, no exclamation spam. The world is serious; Mochi is the exception.
- **Clear.** Every skill, item and status says exactly what it does, in full words, with the numbers. A player must never guess.
- **Little text.** The UI shows symbols and numbers; words are for the details view and for dialogue. Dialogue lines ≤ 16 words; ordinary scenes ≤ 4 lines, big moments ≤ 6. Descriptions of places, enemies and clues: 1–2 short sentences.
- **Mochi** (unchanged): food-obsessed, cheeky, loyal, sometimes wise. Never dies, is never lost, is never romantic, is in every ending.
- The protagonist has no gender. **Lumi** and **Vesper** use they/them. Romance stays optional and implicit.

## Banned words (player-visible text)
- Cyberpunk (v2): neon, neural, cyber, synapse, megacity, hologram, drone, firmware, protocol, lattice, mainframe, server, algorithm, upload, download, glitch, android, augment, nanite, circuit, corporate, "Kasumi-9", "Aether Dynamics", "Resonance", "the Veil", "Echo Archive", "Origin Fracture", "Reality Weaving".
- Childish (v3): cocoa, marshmallow, goose, snowman, puddle, nap, hug, daisy, grandpa, grandma, espresso, lunch, sidewalk, "count to ten", daydream, "fix-it", "sniff hunt", "quick fix", "talk it out", "put it together", "line it up", "follow the trail", "weak spot", "the real problem", "make peace", "growing keepsake", "seven gifts".

`tests/plainwords.test.ts` scans all player-visible text for both lists.

**IDs never change.** Only names, labels and text. Zone, enemy, card, item, flag, evidence and scene ids, conditions, numbers and effects stay exactly the same.

## Places (ids unchanged)
| id | Name | What it is |
|---|---|---|
| lantern_row | **Lantern Street** | Your street: noodle stall, café, shrine steps, lanterns in the rain |
| the_lantern | **The Lantern** | A shuttered old cinema behind the noodle stall; your company's hideout |
| synapse_exchange | **Market Square** | Stalls, a pawnshop, the great clock, the bus station |
| aether_spire | **Downtown** | Glass towers, the ECHO company, a broadcast studio |
| kingdom_of_ash | **The Kingdom of Ash** | Dream: a burnt citadel where a king feeds his memories to the fire |
| living_forest | **The Whispering Wood** | Dream: a forest whose trees hold memories |
| shattered_city | **The Folded City** | Dream: streets that fold over themselves |
| drowned_kingdom | **The Drowned Palace** | Dream: a palace under a sea of tears |
| astral_dominion | **The Starlit Stage** | Dream: a night sky that is also a theatre |
| frozen_expanse | **The Frozen Clocktower** | Dream: a tundra where time has stopped |
| forgotten_realm | **The Hollow of Lost Things** | Dream: where lost names and lost people go |
| (world) kasumi / veil | **Awake / the Dream** | The two sides |

## Mechanics glossary
| Code id | v3 name | Symbol |
|---|---|---|
| resonance (card cost) | **Energy** | ◆ pips |
| switchReality | **Dreamwalk** (into the Dream) / **Return** (back to waking) | ☾ / ☀ |
| evidence | **Clue** | eye |
| archive | **Journal** | book |
| weakness layers surface / behaviour / primary / origin | **Weakness / Opening / Hidden Weakness / Root** | |
| fracture | **Breakthrough** | |
| resolve | **Release** (free them from the Dream; they wake as a person in town) | |
| codex / combos | **Grimoire** / **Combos** | |
| loot: adventure / forge / preserve | **Spoils**: **Take** / **Salvage** / **Keep** | |
| forge | **The Forge** | anvil |
| identity, archetype | **Disposition**, **Path** | |
| living treasure | **Awakening relic** (grows stronger as you use it) | |
| aspects | **The Seven Virtues**: hearth=Warmth, growth=Growth, structure=Resolve, sorrow=Grief, truth=Truth, time=Patience, kinship=Kinship | |
| mini-games neuralBreach / mochiDiscovery / echoDeduction / resonanceAlign / shadowPursuit / socialGambit | **Unlock / Mochi's Hunt / Deduce / Attune / Pursuit / Persuade** | |

## Elements (ids unchanged)
| id | Name | Glyph | Idea |
|---|---|---|---|
| ember | **Flame** | 🔥 | fire, anger, passion |
| frost | **Frost** | ❄ | stillness, control, cold resolve |
| volt | **Storm** | ⚡ | lightning, speed, shock |
| verdance | **Wild** | 🌿 | growth, healing, roots |
| void | **Shadow** | 🌙 | silence, absence, forgetting |
| radiance | **Light** | ☀ | truth, revelation |
| blood | **Blood** | 🩸 | sacrifice, vitality, bonds |
| aether | **Time** | ⏳ | delay, foresight, memory |

## Statuses (code id → name: what it does)
- burn → **Burning**: takes N damage at the start of its turn, then N goes down by 1.
- chill → **Chilled**: its next attack deals 25% less damage.
- exposed → **Exposed**: the next hit that lands deals 25% more damage.
- staggered → **Stunned**: it loses its current move.
- disrupted → **Disrupted**: its next block, heal or regeneration fails.
- preserved → **Sealed**: it cannot regenerate.
- regrowth → **Regenerating**: you heal N at the start of your turn, then N goes down by 1.

## Enemies (ids unchanged)
| id | Name | Awake / Dream |
|---|---|---|
| kr7_warden | **The Iron Warden** | A rusted park-gate statue that walks at night / an ash-sprite chained inside it |
| hollow_king | **The Hollow King** | A shadow in a broken crown / a king who burns his memories to stay warm |
| memory_broker | **The Pawnbroker** | Buys people's keepsakes cheap / a shade wearing stolen memories |
| thornling | **Thornhound** | A stray tangled in brambles / a wolf of thorns |
| mother_of_roots | **The Mother of Roots** | — / a great tree holding the wood still |
| glitch_sentinel | **The Barrier Golem** | Barriers that move when no one watches / a golem that folds streets |
| architect | **The Architect** | — / a builder who rebuilds the same lost station forever |
| tide_wraith | **The Weeping Tide** | Water that never drains / a drowned, grieving wraith |
| drowned_empress | **The Drowned Empress** | — / a queen who flooded her palace so no one would see her weep |
| star_moth | **Limelight Moth** | A moth that will not leave the stage lights / a moth made of spotlights |
| the_starborn | **The Starborn** | — / a star who never let the show end |
| rime_sentinel | **Rime Sentinel** | A frost figure that never melts / a frozen guard |
| eternal_witness | **The Eternal Witness** | — / an ice figure that will not let one moment end |
| echo_shade | **Echo Shade** | A notification that will not go away / someone the app erased |
| echo_prime | **ECHO** | The app's face on every screen / a frightened child holding every memory it took |

## People (ids unchanged)
gentleman **The Gentleman** (café owner) · botanist **Ivy Sato** (plant shop) · engineer **Itsuki Mori** (train driver) · heiress **Mirei Tsukishiro** (the house on the hill) · influencer **Lumi** (streamer, they/them) · timekeeper **Kenji Okabe** (watch repairer) · hama **Old Hama** (noodle stall). Dream companions (Seraphine, Elara, Kael, Nerissa, Orion, Isolde, Vesper) keep their names. Your parent worked at the ECHO company.

## Writing skills (cards, companion abilities, Mochi abilities)
- **Name:** one or two grown-up words. Fantasy or martial, never cosy: *Searing Brand*, *Still Water*, *Thunderclap*, *Bloodprice*, *Dawn Verdict*, *Hour Fold*.
- **Face text = the full description**, shown when the player inspects the card. One or two plain sentences, every number spelled out, every status explained the first time, e.g. *"Deal 6 Flame damage and apply 2 Burning (it takes 2 damage at the start of its turn, then 1)."* It must match the effects exactly. Write each side (Awake / Dream) from that side's own effects.
- **memory / origin:** one short, adult line of flavour.

## Writing items
- **Name:** grown-up object names: *Iron Ladle*, *Oilskin Coat*, *Signal Whistle*, *Mourning Ring*.
- **description:** first what it does in full words (stats, numbers, when it triggers), then at most one short flavour sentence.

## How to work on content files
1. Change only strings the player reads (names, titles, subtitles, labels, lines, descriptions, bios, text, sources, clues, pitches, flavour, relationship memory lines).
2. Never change ids, keys, flags, conditions, numbers, effects, enemy `tags`, `theme`, travel targets or speaker ids.
3. Shorten while you rewrite. You may delete a dialogue line, but keep any line that carries `effects`, and keep at least one line per scene.
4. Run `npx tsc --noEmit` and `npx vitest run tests/plainwords.test.ts -t "<pack id>"` until it passes, then `npx vitest run`. If a test asserts old wording, report it instead of editing tests.
