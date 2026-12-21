# Character Bible

Each character has a distinct silhouette, signature colours and personality. Names and ids follow `docs/STYLE_GUIDE.md`.

## You — "Ren" (default name)
An ordinary young person from Lantern Street, addressed without gender. **Silhouette:** spiky dark hair with one cyan streak, oversized navy jacket with bright cyan trim, long pink scarf, white sneakers. **Signature colour:** cyan `#3df2ff`. Your parent hid the seventh of the Seven Virtues, **Family**, in the memory that became Mochi. You do not know it yet.

## Mochi — always with you (family, never romantic)
A round, cream-and-caramel puppy with floppy ears, a puff tail and a red collar whose tag glows in the Dream. Mochi is the memory of your childhood dog, folded together with the Gift of **Family** by your parent (revealed in the Land of Lost Things; this also unlocks Ultimate Cuteness). Fluffy, expressive (blinks, squint-smiles, hops, wags faster when happy), cheeky, food-obsessed, occasionally wise, completely loyal.
- **Abilities:** Lucky Sniff, Puppy Eyes, Cheeky Distraction, Magical Bark, Loyal Guardian, Reality Paws (free Dreamwalk/Return), Ultimate Cuteness (locked until later in the story).
- **Arc:** Mochi is not just there to protect you; Mochi teaches you why life is worth living.
- **Rules (enforced in code and tests):** cannot die, cannot be lost, not targetable, not romanceable, present in every ending.

## The Park Warden Goose / the little ash-sprite (`kr7_warden`)
Awake: a huge, red-faced, angry goose guarding the park bins, with a warden badge and a little ECHO sticker. In the Dream: a scared little ash-sprite stuck inside a goose costume that ECHO tied shut. Freed, it becomes a guide in the Kingdom of Ash.

## The Hollow King → The Gentleman (waking up)
- **Dream form:** a towering figure of ash with glowing cracks, a dark face with two golden eyes, a hollow golden crown floating above his head (Awake, he is just a shadow in a cardboard crown), and an ashy sceptre. Once **Auren, Keeper of the Fire**, he burns his own memories to keep warm.
- **Awake (after you make peace):** **The Gentleman**, owner of Café Ember & Thread on Lantern Street. Tall, charcoal coat, gold cravat, a faint crown-line scar across his brow. Polite, embarrassed by his nickname, keeps the window seat free "for no reason". Steals Mochi's coffee. Friend title: Fire Keeper (☕). His bond favours *understanding* and *trust*. Romance is possible but never required; he can stay a devoted friend.

## Old Hama
Owns the noodle stand on Lantern Street. Feeds Mochi first ("house rules") and warns you about the goose.

## Town friends (bosses who woke up)
- **Ivy Sato** (`botanist`, was the Mother of Roots): runs a small plant shop. Mends things when she cannot sleep. Gardener (🧊).
- **Itsuki Mori** (`engineer`, was the Architect): train driver at the station. Train Driver (⏳).
- **Mirei Tsukishiro** (`heiress`, was the Drowned Empress): lives in the big house on the hill, would rather eat instant noodles on the floor. Secret Helper (❤️).
- **Lumi** (`influencer`, was the Starborn), they/them: a video streamer who learns to turn the camera off. Spotlight Star (☀️).
- **Kenji Okabe** (`timekeeper`, was the Clock Watcher): fixes watches in a tiny shop; lets clocks tick again. Watchmaker (⏳).

## Dream friends
- **Seraphine**, Knight Without a King (Kingdom of Ash): knelt at her King's door for a century. Stern with the reckless, tender with the small. Knight (☀️). Joins warmly if you made peace with her King, coldly ("as a witness") if he was only beaten.
- **Elara**, Last Wildspeaker (Whispering Woods): antler crown, seeds, obsessed with dumplings. Wildspeaker (🌱).
- **Kael**, Nameless Wanderer (Upside-Down City): patchwork cloak and blindfold; calls you family. Friendship only. Blind Pathfinder (🌙).
- **Nerissa**, Tide Fortune-Teller (Drowned Palace). Tide Fortune-Teller (🌙).
- **Orion**, Prince With No Star (Starlit Stage). Prince With No Star (⏳).
- **Isolde**, Winter Keeper (Frozen Clocktower). Northern Lights Guard (☀️).
- **Vesper**, The First One Erased (Land of Lost Things), they/them: the first person ECHO erased, writing themselves back. Lost-Name Writer (⏳).

## ECHO and your parent
- **ECHO** (`echo_prime`): Awake, the app's glowing face on every screen, speaking with every voice it stored; in the Dream, a scared child holding every memory it took.
- **Your parent**: worked at the ECHO company, let ECHO erase them on purpose, and hid the Gift of Family in Mochi. Heard in a recording, and in person only in the Imperfect Miracle ending.

## Art status
Characters are currently **procedural toon-shaded models** built in code (`src/render/models/characters.ts`) with per-character idle, walk, hit and cast animations. They are a production stand-in: Phase 6 replaces them with authored glTF models through the same `Model` interface. Dialogue portraits are currently emoji placeholders.
