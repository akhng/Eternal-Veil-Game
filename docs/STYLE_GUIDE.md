# Style Guide and Name Map (everyday re-theme)

Playtest feedback: *"too many cyberpunk terms in both the story and the game mechanics"* and *"the card battle is not engaging"*. The game is re-themed to **simple, everyday life that players recognise**, with a magical dream world on the other side. This file is the single source of truth for names and tone. Every content file follows it.

## The premise in one paragraph
You live in **Kasumi**, an ordinary seaside town: a high street with paper lanterns, a noodle stand, a café, a park, a market square and, downtown, the glass office of the company behind **ECHO**. ECHO is the app everyone has on their phone. It remembers everything for you (birthdays, photos, where you left your keys), so people slowly forget how to remember. Your parent worked at the ECHO company and has been gone for two years. One night your phone buzzes with a message from their old account, and your puppy **Mochi** leads you through a door into **the Dream**: the world where every forgotten memory ends up. Troubles from everyday life take shape there. Help the people trapped in it wake up.

## Tone rules
- **Plain words.** Write it so a 12-year-old gets it on first read. No technical or sci-fi jargon.
- **Short.** Dialogue lines ≤ 20 words where possible; at most ~5 lines for an ordinary scene and ~7 for a big moment. Descriptions ≤ 2 short sentences. Card text ≤ 8 words.
- **Warm and funny.** Keep Mochi's voice: food-obsessed, cheeky, loyal, sometimes wise. Keep the heart of each story beat; just say it simply.
- **Everyday images.** Coffee, rain, laundry, homework, buses, birthdays, lost keys, a grandparent's recipe, a phone that won't stop buzzing.
- The protagonist has **no gender** ("you", "kid", "friend", their name). **Lumi** and **Vesper** use **they/them**.
- Mochi never dies, is never lost and is never romantic. Romance stays optional and implicit.

## Banned words (in any player-visible text)
neon, neural, cyber, synapse, megacity, hologram, drone, firmware, protocol, lattice, mainframe, server, algorithm, upload, download, glitch, android, augment, nanite, circuit, corporate, "Kasumi-9", "Aether Dynamics", "Resonance", "the Veil", "Echo Archive", "Origin Fracture", "Reality Weaving". `tests/plainwords.test.ts` scans all player-visible text for these.

**IDs never change.** Only names, labels and text change: zone/enemy/card/item/flag/evidence/scene ids, conditions, numbers and effects stay exactly the same.

## Places
| id | New name | What it is |
|---|---|---|
| lantern_row | **Lantern Street** | Your street: noodle stand, café, laundromat, lanterns |
| the_lantern | **The Lantern** | An old closed-down cinema behind the noodle stand; your friends' hideout |
| synapse_exchange | **Market Square** | Busy market: stalls, a pawnshop, a big clock, the bus station |
| aether_spire | **Downtown** | Office towers, the ECHO company's glass building, a TV studio |
| kingdom_of_ash | **The Kingdom of Ash** | Dream: a burnt-out storybook castle |
| living_forest | **The Whispering Woods** | Dream: a forest where trees remember |
| shattered_city | **The Upside-Down City** | Dream: streets that fold, stairs to nowhere |
| drowned_kingdom | **The Drowned Palace** | Dream: a palace under a sea of tears |
| astral_dominion | **The Starlit Stage** | Dream: a sky that is also a stage |
| frozen_expanse | **The Frozen Clocktower** | Dream: snow where time has stopped |
| forgotten_realm | **The Land of Lost Things** | Dream: where lost socks, lost names and lost people go |
| (world) kasumi / veil | **Awake / the Dream** | The two sides |

## Mechanics glossary
| Old | New |
|---|---|
| Resonance (card cost / points) | **Energy** (shown as ● pips; never call the volt element "Energy") |
| Reality Weaving, switch reality | **Daydream** (go to the Dream) / **Wake up** (go back) |
| Kasumi face / Veil face of a card | **Awake** side / **Dream** side |
| Evidence | **Clue** |
| Echo Archive | **Notebook** |
| Fourfold Weakness: Surface / Behaviour / Primary / Origin | **Obvious / Timing / Secret / The Real Problem** |
| Origin Fracture action | **Breakthrough** |
| Resolution, "resolve" a boss | **Make peace** (they calm down and wake up) |
| Reawakening | **Waking up**: the boss wakes up as a real person in town |
| Combo, Resonance Codex | **Combo**, **Combo Book** |
| Loot / Adventure / Auto-Forge / Preserve | **Finds** / **Use it** / **Recycle** / **Keep safe** |
| Eternal Forge | **The Fix-It Bench** |
| Identity Matrix, archetype | **Personality**, **personality type** |
| Living Treasure | **Growing keepsake** |
| Primordial aspects | **The Seven Gifts**: hearth=Warmth, growth=Growth, structure=Shelter, sorrow=Tears, truth=Honesty, time=Patience, kinship=Family |
| Mini-games: neuralBreach / mochiDiscovery / echoDeduction / resonanceAlign / shadowPursuit / socialGambit | **Quick Fix** / **Sniff Hunt** / **Put It Together** / **Line It Up** / **Follow the Trail** / **Talk It Out** |
| ECHO, Aether Dynamics | **ECHO** (the app), **the ECHO company** |

## Elements (ids unchanged)
| id | Name | Glyph | Everyday idea |
|---|---|---|---|
| ember | **Warmth** | ☕ | hot drinks, sunshine, a hug, cooking |
| frost | **Calm** | 🧊 | deep breaths, cold water, ice packs, quiet patience |
| volt | **Spark** | ⚡ | alarm clocks, coffee, music, a sudden shout, a bright idea |
| verdance | **Growth** | 🌱 | plants, gardens, learning, healing |
| void | **Quiet** | 🌙 | naps, silence, switching off, letting go |
| radiance | **Joy** | ☀️ | laughter, honesty, a bright idea, the truth |
| blood | **Kindness** | ❤️ | helping, sharing, giving something up for someone |
| aether | **Patience** | ⏳ | waiting, counting to ten, "not yet" |

## Statuses
burn → **Heated** (takes damage each turn) · chill → **Chilly** (hits softer) · exposed → **Off guard** (takes extra damage) · staggered → **Dizzy** (loses its move) · disrupted → **Distracted** (its next block/heal fails) · regrowth → **Recovering** (you heal each turn) · preserve → **Pause** (stops it healing)

## Enemies (ids unchanged)
In **Awake** an enemy looks like an everyday nuisance; in **the Dream** you see what it really is.
| id | Name | Awake / Dream |
|---|---|---|
| kr7_warden | **The Park Warden Goose** | A huge angry goose guarding the bins / a scared little ash-sprite stuck inside a goose costume |
| hollow_king | **The Hollow King** | A shadow in a cardboard crown / a king of ash who burns his memories to keep warm |
| memory_broker | **The Pawnbroker** | Buys people's old photos and keepsakes / a shade wearing everyone else's memories |
| thornling | **Bramble Pup** | A stray dog tangled in weeds / a wolf of thorns |
| mother_of_roots | **The Mother of Roots** | — / a giant tree holding the woods still |
| glitch_sentinel | **The Roadworks Golem** | Cones and barriers that keep moving / a golem that folds streets |
| architect | **The Architect** | — / a builder who keeps rebuilding the same lost train station |
| tide_wraith | **Weeping Puddle** | A puddle that never dries / a crying ghost of water |
| drowned_empress | **The Drowned Empress** | — / a queen who flooded her palace so no one would see her cry |
| star_moth | **Spotlight Moth** | A moth that won't leave the porch light / a moth made of stage lights |
| the_starborn | **The Starborn** | — / a star who never wanted the show to end |
| rime_sentinel | **Snowman Sentry** | A snowman that's still there in summer / a frozen guard |
| eternal_witness | **The Clock Watcher** | — / a figure of ice that won't let one moment end |
| echo_shade | **Echo Shadow** | A phone notification that won't go away / someone the app erased |
| echo_prime | **ECHO** | The app's glowing face on every screen / a scared child holding every memory it took |

## People (ids unchanged)
| id | Name | Who |
|---|---|---|
| gentleman | **The Gentleman** | Owner of Café Ember & Thread (was the Hollow King) |
| botanist | **Ivy Sato** | Runs a small plant shop (was the Mother of Roots) |
| engineer | **Itsuki Mori** | Train driver at the station (was the Architect) |
| heiress | **Mirei Tsukishiro** | Lives in the big house on the hill (was the Drowned Empress) |
| influencer | **Lumi** (they/them) | A video streamer (was the Starborn) |
| timekeeper | **Kenji Okabe** | Fixes watches in a tiny shop (was the Clock Watcher) |
| hama | **Old Hama** | Noodle-stand owner |
| seraphine, elara, kael, nerissa, orion, isolde, vesper | (names unchanged) | Dream friends. Keep their stories; say them simply |
| parent | **Your parent** | Worked at the ECHO company |

## Writing card and ability text
- Use the element **glyph or name**: "Deal 6 🌱 damage. Heal 3." or "Deal 6 Growth damage. Heal 3." Never the old names (Ember, Frost, Volt, Void, Verdance, Radiance, Blood, Aether).
- Use the new status names: "Heated 2", "Off guard", "Dizzy", "Recovering 3".
- Keep every number exactly as the effects say: text must match what the card does.
- Card **names** become everyday or cosy: "Hot Cocoa", "Deep Breath", "Alarm Clock", "Big Hug", "Power Nap", "Tell the Truth".
- Card **memory/origin** flavour: one short everyday sentence ("Grandma always made this when it rained.").

## How to work on content files
1. Change only strings the player reads (names, titles, subtitles, labels, lines, descriptions, bios, text, sources, clues, pitches, flavour).
2. Never change ids, keys, flags, conditions, numbers, effects, tags (enemy `tags` are mechanic keys), `theme`, travel targets or speaker ids.
3. Shorten while you rewrite: fewer, shorter dialogue lines. You may delete a dialogue line, but keep any line that carries `effects` and keep at least one line per scene.
4. Run `npx tsc --noEmit` and `npx vitest run tests/plainwords.test.ts -t "<pack id>"` until it passes. Run `npx vitest run` before finishing; if a test asserts old wording, tell the lead instead of editing someone else's file.
