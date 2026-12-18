# Character Bible

Each character has a distinct silhouette, signature colours and personality.

## The Protagonist — "Ren" (default name)
An ordinary young adult from Lantern Row. **Silhouette:** spiky dark hair with one cyan streak, oversized navy jacket with neon-cyan trim, long pink scarf, white sneakers. **Signature colour:** cyan `#3df2ff`. Their parent hid the seventh aspect, Kinship, in the memory that became Mochi. They do not know it yet.

## Mochi — permanent companion (family, never romantic)
A round, cream-and-caramel puppy with floppy ears, a puff tail and a red collar whose tag glows in the Veil. Mochi is the memory of the protagonist's childhood dog, folded together with the seventh primordial aspect, **Kinship**, by their parent (revealed in the Forgotten Realm; this also unlocks Ultimate Cuteness). Fluffy, expressive (blinks, squint-smiles, hops, wags faster when happy), mischievous, food-obsessed, sarcastic, occasionally wise, completely loyal.
- **Abilities:** Lucky Sniff, Puppy Eyes, Cheeky Distraction, Magical Bark, Loyal Guardian, Reality Paws, Ultimate Cuteness (locked until later story).
- **Arc:** Mochi's purpose is not just to protect the protagonist from death but to teach them why life is worth living.
- **Rules (enforced in code and tests):** cannot die, cannot be lost, not targetable, not romanceable, present in every ending.

## KR-7 Warden / the bound wisp
An Aether Dynamics riot drone in white with a red visor, scorched heat-sinks and glowing coolant vents. Seen from the Veil, it is a small, frightened ash-wisp caged in light by ECHO. Freed, it becomes a guide in the Kingdom of Ash.

## The Hollow King → The Gentleman (Reawakening)
- **Veil form:** a towering figure of living ash with ember cracks, a void face with two golden eyes, a hollow golden crown floating above his head, and an ashen sceptre. Once **Auren, Warden of Hearths**, he burns his own memories to keep existing.
- **Human form (Kasumi-9):** **The Gentleman**, proprietor of Café Ember & Thread. Tall, charcoal coat, ember-gold cravat, a faint crown-line scar across his brow. Courteous, embarrassed by his nickname, keeps the window seat free "for no reason". Steals Mochi's coffee. Relationship weights favour *understanding* and *trust*. Romance is possible but never required; he can remain a devoted friend.

## Old Hama
The noodle-stand owner on Lantern Row. Feeds Mochi first ("house rules") and warns you about the drones.

## Kasumi-9 companions (Reawakened identities)
- **Dr. Ivy Sato — The Botanist** (Mother of Roots): ECHO botanist who grew its memory lattice. Mends things when she cannot sleep. Cryo-Gardener (Frost).
- **Itsuki Mori — The Systems Engineer** (The Architect): maglev systems engineer. Rail Warden (Aether).
- **Mirei Tsukishiro — The Heiress** (Drowned Empress): insurance heir who would rather eat instant noodles on the floor. Silent Patron (Blood).
- **Hikari "Lumi" Amane — The Influencer** (The Starborn), they/them: a streamer who learns to turn the camera off. Spotlight Idol (Radiance).
- **Kenji Okabe — The Timekeeper** (Eternal Witness): ECHO's temporal archivist; lets clocks tick again. Horologist (Aether).

## Veil sidekicks
- **Seraphine**, Fallen Oathkeeper (Kingdom of Ash): knelt at her King's door for a century. Stern with the reckless, tender with the small. Oathkeeper (Radiance). Joins warmly if her King was remembered, coldly ("as a witness") if he was only defeated.
- **Elara**, Last Wildspeaker (Living Forest): antler-crown, seeds, obsessed with dumplings. Wildspeaker (Verdance).
- **Kael**, Nameless Wanderer (Shattered City): patchwork cloak and blindfold; calls you family. Friendship only. Blind Pathfinder (Void).
- **Nerissa**, Tidebound Oracle (Drowned Kingdom). Undertow Sight (Void).
- **Orion**, Starless Prince (Astral Dominion). Between the Stars (Aether).
- **Isolde**, Winter Keeper (Frozen Expanse). Aurora Warden (Radiance).
- **Vesper**, The Unwritten (Forgotten Realm), they/them: ECHO's first erased subject, writing themselves back into existence. Unwritten Scribe (Aether).

## ECHO and your parent
- **ECHO Prime**: in Kasumi-9, a cathedral of light speaking with every voice it stored; in the Veil, a child-sized shadow in a storm of pages, terrified of loss.
- **Your parent**: built ECHO, was unwritten by it on purpose, and hid Kinship in Mochi. Heard in a recording, and in person only in the Imperfect Miracle.

## Art status
Characters are currently **procedural toon-shaded models** built in code (`src/render/models/characters.ts`) with per-character idle, walk, hit and cast animations. They are a production stand-in: Phase 6 replaces them with authored glTF models through the same `Model` interface. Dialogue portraits are currently emoji placeholders.
