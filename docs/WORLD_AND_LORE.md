# World and Lore

## The premise
The Veil is the original memory structure of existence. It was shattered when the **First Light** failed. That collapse was caused by a technology that tried to preserve memory by consuming it. Aether Dynamics' **ECHO** neural network, built to simulate and preserve human memories, has accidentally reconnected to the Veil and is rebuilding that same technology.

The protagonist's parent built ECHO to hold the world's memory together against the **Unmaking**. Aether Dynamics taught it to take instead. The parent sold their own memories to ECHO until they were *unwritten* (everyone believes they died two years ago), and hid the one thing they could not let ECHO keep in the space they left: the seventh primordial aspect, **Kinship**, folded into the memory of a small dog who loved their child. That dog is **Mochi**. The truth is pieced together from the memorial wall (Lantern Row), ECHO's mission statement (the Spire) and a recording in the Unwritten Study (Forgotten Realm).

## Kasumi-9 — "The City That Never Remembers"
A Japanese-inspired neon megacity. AI runs the infrastructure; memory is a currency. People sell memories for rent and buy other people's to feel something.
- **Lantern Row**: an undercity market district of paper lanterns, vending machines, rain, and the Memorial Wall for people who sold every memory they had.
- **The Lantern**: an abandoned entertainment complex under the Row, the companions' secret sanctuary. ECHO has no record of it.
- **The Synapse Exchange**: the memory trading floor. Memory Brokers, pawn booths, the ticker that crashed the day ECHO went live. Tears to the Shattered City and the Drowned Kingdom.
- **The Aether Dynamics Spire**: ECHO's home. Opens after three realms are freed. Tears to the Astral Dominion and the Frozen Expanse, and, once all six realms are freed, a door nobody remembers into the Forgotten Realm.
- Designed, not built: Kurogane Undercity, the Floating Gardens.

## The Veil — the Seven Realms
| Realm | Identity | Boss → Reawakened | Sidekick | Aspect |
|---|---|---|---|---|
| **Kingdom of Ash** | A kingdom that burned its memories to stay warm | Hollow King → The Gentleman | Seraphine | Hearth |
| **Living Forest** | Memory as growth; trees that remember | Mother of Roots → The Botanist | Elara | Growth |
| **Shattered City** | The original reality's broken architecture | The Architect → The Systems Engineer | Kael | Structure |
| **Drowned Kingdom** | Grief kept underwater | Drowned Empress → The Heiress | Nerissa | Sorrow |
| **Astral Dominion** | Memories as stars | The Starborn → The Influencer | Orion | Truth |
| **Frozen Expanse** | Preservation taken too far | Eternal Witness → The Timekeeper | Isolde | Time |
| **Forgotten Realm** | Everything ECHO erased | ECHO Prime | Vesper | Kinship (Mochi) |

## How the worlds affect each other (implemented examples)
- Freeing the wisp bound inside KR-7 (Kasumi-9) makes it appear in the Kingdom of Ash, where it gives you a primary-weakness lead.
- Resolving the Hollow King (the Veil) makes a new café and a new person, **The Gentleman**, appear on Lantern Row (Reawakening).
- Your parent's note in Kasumi-9 is one of the three pieces of the Hollow King's Origin Fracture.

## Endings (implemented: `src/data/story.ts`, `src/systems/endings.ts`)
Chosen at the Last Memory Protocol, after ECHO Prime is defeated or helped to let go. Can be revisited after the credits.
1. **Eternal Order**: ECHO is restored; the worlds are safe and still, and people are allowed to forget. Always available.
2. **Age of Ash**: every stolen memory returns at once; the Veil burns to embers and both worlds rebuild. Always available.
3. **The Last Guardian**: the protagonist takes ECHO's place between the worlds. Needs 4 aspects.
4. **Unmaking**: both worlds fold back into the original reality and begin again. Needs the First Dawn (original reality).
5. **The Imperfect Miracle** *(secret)*: needs the parent's truth, Mochi's nature, all seven aspects, the original reality and the cost of ECHO. The worlds grow back together, imperfectly; ECHO becomes a librarian who lends memories; your parent comes home, remembering you (and mostly the dog). It stays hidden until three of its five discoveries are made, then shows what is missing.

Mochi is alive and with the protagonist in every ending (tested). The epilogue gives every recruited companion a future: a friendship line, a closer line at Attachment or deeper, a romantic line only if the player chose a romance, and a "reborn" line for the Unmaking.
