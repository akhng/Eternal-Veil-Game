# Character Bible

Each character has a distinct silhouette, signature colours and personality.

## The Protagonist — "Ren" (default name)
An ordinary young adult from Lantern Row. **Silhouette:** spiky dark hair with one cyan streak, oversized navy jacket with neon-cyan trim, long pink scarf, white sneakers. **Signature colour:** cyan `#3df2ff`. Carries a fragment of the First Consciousness. They do not know it yet.

## Mochi — permanent companion (family, never romantic)
A round, cream-and-caramel puppy with floppy ears, a puff tail and a red collar whose tag hides an **ancient guardian imprint** that glows in the Veil. Fluffy, expressive (blinks, squint-smiles, hops, wags faster when happy), mischievous, food-obsessed, sarcastic, occasionally wise, completely loyal.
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

## Kasumi-9 companions and Reawakened identities (designed)
The Botanist (Mother of Roots), The Systems Engineer (The Architect), The Heiress (Drowned Empress), The Influencer (The Starborn), The Timekeeper (Eternal Witness).

## Veil sidekicks (designed; data stubs in `src/data/characters.ts`)
- **Seraphine**, Fallen Oathkeeper: a broken halo-blade and a white-gold gauntlet. Oaths first.
- **Elara**, Last Wildspeaker: an antler-crown of living branches, pockets full of seeds. Fascinated by Kasumi-9 food.
- **Kael**, Nameless Wanderer: a patchwork cloak and a blindfold he never explains. A friendship-only arc.
- **Nerissa** (Tidebound Oracle), **Orion** (Starless Prince), **Isolde** (Winter Keeper), **Vesper** (The Unwritten): designed, not yet in data.

## Art status
Characters are currently **procedural toon-shaded models** built in code (`src/render/models/characters.ts`) with per-character idle, walk, hit and cast animations. They are a production stand-in: Phase 6 replaces them with authored glTF models through the same `Model` interface. Dialogue portraits are currently emoji placeholders.
