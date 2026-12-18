# Companion and Romance System

## Relationship engine (implemented: `src/systems/relationships.ts`)
- Four **hidden** dimensions: trust, attachment, understanding, compatibility. The UI never shows numbers, only the narrative stage and remembered moments.
- Each character weights the dimensions differently and has their own stage thresholds (`src/data/characters.ts`).
- Stages: Stranger → **Recognition → Trust → Attachment → Unspoken Feelings → Devotion**. Stages never silently regress.
- **Devotion can be platonic.** The `romance` flag is separate. It is set only by the `romance` story effect, which is offered as one of two **optional replies** at the end of a few Lantern scenes (`SceneDef.choices`). It applies only if the character is `romanceOpen` and the bond has reached *Unspoken Feelings*. Every such scene also offers a friendship reply whose relationship gain is at least as large (tested), and each reply is chosen once.
- `romanceOpen: false` characters (Kael, Mochi) can never become romantic (tested).
- Mochi is family and is not driven by this engine at all.

## Hard rules
- No dating mini-games, affection farming, gift loops, jealousy meters or mandatory romantic choices.
- Romance emerges from scenes, gestures and shared adventures (e.g. *"Two coffees, one 'by mistake'"*).
- Any combat power gated behind a relationship must have an equivalent through non-romantic progression.

## Reawakening (implemented for all six bosses)
Resolving a unique Veil boss through its Origin Fracture sets `reawakened_<id>`. A new person then appears in Kasumi-9 (the Café, the rooftop greenhouse, the maglev depot, a private booth, a green room, a clock stall). Defeating without resolving does **not** reawaken them, and they do not start loyal: The Gentleman begins at *Recognition*, and you have to earn the rest.

## The Lantern (implemented: `src/data/packs/lantern.ts`, `lantern_cast.ts`)
Found behind the noodle stand once the first realm is freed. Nine rooms: companion lounge, Mochi's play area, workshop (opens Gear), memory archive (opens Evidence), Resonance Engine (opens Deck), training area (opens Bestiary), observatory (opens Quests), private rooms (opens Bonds) and the rooftop. Recruited companions appear in the hall and greet you differently as you grow closer.

Independent interactions are data (`LanternBanter`: room, condition, lines, effects, optional replies). Each room plays its first unseen interaction whose condition holds, once, then falls back to its purpose scene. Examples: the Gentleman drinks Mochi's coffee; Seraphine makes Kael climb down off a railing; Elara teaches moss to drink neon; Ivy and Elara compare the two forests; companions talk about what happened while you were in another realm; Seraphine and the Gentleman realise, sparring, that he was her King.

## Companion combat (implemented)
Every companion (13) has a combat title, element, passive, cooldown ability, signature card, signature combination and a bond upgrade that unlocks at *Trust*, a friendship stage. One companion is active at a time; Mochi is always there. Companions cannot be targeted or fall (D-013).

## Personal quests
Every companion has a personal quest in the journal (`QuestDef`). Examples: Elara's first dumpling at Old Hama's stand; Seraphine's rooftop campfire and renewed oath at the Oath Stone; Vesper finishing writing their name on a Lantern door.
