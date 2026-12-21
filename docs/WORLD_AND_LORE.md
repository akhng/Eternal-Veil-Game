# World and Story

Names, places and tone follow `docs/STYLE_GUIDE.md`.

## The premise
You live in **Kasumi**, an ordinary seaside town: a high street with paper lanterns, a noodle stand, a café, a park, a market square and, downtown, the glass office of the company behind **ECHO**. ECHO is the app everyone has on their phone. It remembers everything for you (birthdays, photos, where you left your keys), so people slowly forget how to remember.

Your parent worked at the ECHO company and has been gone for two years. Everyone believes they died; in truth they let ECHO erase them on purpose, and hid the one thing they could not let ECHO keep, the seventh of the **Seven Virtues** (**Family**), in the memory of a small dog who loved their child. That dog is **Mochi**. One night your phone buzzes with a message from your parent's old account, and Mochi leads you through a door into **the Dream**: the world where every forgotten memory ends up. Troubles from everyday life take shape there. You help the people trapped in it wake up.

The truth is pieced together from your parent's note on the Memory Wall (Lantern Street), ECHO's big promise (Downtown) and a recording at your parent's desk (the Land of Lost Things).

## Awake: the town of Kasumi
(World id `kasumi`.)
- **Lantern Street** (`lantern_row`): your street. Paper lanterns, Old Hama's noodle stand, a café, a laundromat, and the Memory Wall.
- **The Lantern** (`the_lantern`): an old closed-down cinema behind the noodle stand; your friends' hideout. ECHO has no record of it.
- **Market Square** (`synapse_exchange`): a busy market with stalls, a pawnshop, a big clock, a price board and the bus station. The Pawnbroker buys people's old photos and keepsakes. Doors to the Upside-Down City and the Drowned Palace.
- **Downtown** (`aether_spire`): office towers, the ECHO company's glass building and a TV studio. Opens (by tram) after three Dream places are freed. Doors to the Starlit Stage and the Frozen Clocktower, and, once all six are freed, a door nobody remembers into the Land of Lost Things.
- **Look:** everyday shop signs (NOODLES, CAFÉ, LAUNDRY, BAKERY…), warm window light, low buildings and distant hills. Downtown keeps its office towers.

## The Dream: seven places
(World id `veil`.)
| Place (id) | What it is | Boss → wakes up as | Dream friend | Gift |
|---|---|---|---|---|
| **The Kingdom of Ash** (`kingdom_of_ash`) | A burnt-out storybook castle | The Hollow King → The Gentleman | Seraphine | Warmth |
| **The Whispering Woods** (`living_forest`) | A forest where trees remember | The Mother of Roots → Ivy Sato | Elara | Growth |
| **The Upside-Down City** (`shattered_city`) | Streets that fold, stairs to nowhere | The Architect → Itsuki Mori | Kael | Shelter |
| **The Drowned Palace** (`drowned_kingdom`) | A palace under a sea of tears | The Drowned Empress → Mirei Tsukishiro | Nerissa | Tears |
| **The Starlit Stage** (`astral_dominion`) | A sky that is also a stage | The Starborn → Lumi | Orion | Honesty |
| **The Frozen Clocktower** (`frozen_expanse`) | Snow where time has stopped | The Clock Watcher → Kenji Okabe | Isolde | Patience |
| **The Land of Lost Things** (`forgotten_realm`) | Where lost socks, lost names and lost people go | ECHO | Vesper | Family (Mochi) |

Gift ids are unchanged (`hearth`, `growth`, `structure`, `sorrow`, `truth`, `time`, `kinship`).

## How the two worlds affect each other (implemented examples)
- Freeing the ash-sprite stuck inside the Park Warden Goose (Awake) makes it appear in the Kingdom of Ash, where it gives you a lead on the King's Secret weakness.
- Making peace with the Hollow King (the Dream) makes a new café and a new person, **The Gentleman**, appear on Lantern Street (waking up).
- Your parent's note on the Memory Wall is one of the three Clues for the Hollow King's Breakthrough.

## Endings (implemented: `src/data/story.ts`, `src/systems/endings.ts`)
Chosen at **The Last Choice**, after ECHO is beaten or helped to let go. Can be revisited after the credits.
1. **Eternal Order** (fix ECHO): the Dream goes still; nobody loses anything again, because nobody remembers too much. Always available.
2. **Age of Ash** (break ECHO): every lost memory comes home in one night; the Dream burns down to embers and everyone learns to remember again. Always available.
3. **The Last Guardian** (take ECHO's place): you become the bridge between the worlds. Needs 4 Gifts.
4. **Unmaking** (start over): Kasumi and the Dream fold back into the world that came first. Needs the First Morning (`original_reality_seen`).
5. **The Imperfect Miracle** *(secret; sew them back together)*: needs your parent's truth, Mochi's nature, all Seven Virtues, the world that came first and what ECHO has cost. The worlds are sewn back together, imperfectly; ECHO becomes a librarian who lends memories; your parent comes home, remembering you (and mostly the dog). It stays hidden until three of its five discoveries are made, then shows what is missing.

Mochi is alive and with you in every ending (tested). The epilogue gives every friend who joined you a future: a friendship line, a closer line at Attachment or deeper, a romantic line only if you chose a romance, and a "reborn" line for the Unmaking.
