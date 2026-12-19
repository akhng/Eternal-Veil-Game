# Friends and Romance System

(In code these are "companions": `src/data/characters.ts`, `CompanionDef`.)

## Relationship engine (implemented: `src/systems/relationships.ts`)
- Four **hidden** dimensions: trust, attachment, understanding, compatibility. The UI never shows numbers, only the stage and remembered moments.
- Each character weights the dimensions differently and has their own stage thresholds (`src/data/characters.ts`).
- Stages: Stranger → **Recognition → Trust → Attachment → Unspoken Feelings → Devotion**. Stages never silently go down.
- **Devotion can be platonic.** The `romance` flag is separate. It is set only by the `romance` story effect, which is offered as one of two **optional replies** at the end of a few Lantern scenes (`SceneDef.choices`). It applies only if the character is `romanceOpen` and the bond has reached *Unspoken Feelings*. Every such scene also offers a friendship reply whose relationship gain is at least as large (tested), and each reply is chosen once.
- `romanceOpen: false` characters (Kael, Mochi) can never become romantic (tested).
- Mochi is family and is not driven by this engine at all.

## Hard rules
- No dating mini-games, affection farming, gift loops, jealousy meters or mandatory romantic choices.
- Romance emerges from scenes, gestures and shared adventures (e.g. *"Two coffees, one 'by mistake'"*).
- Any battle power gated behind a relationship must have an equivalent through non-romantic progression.

## Waking up (implemented for all six bosses)
When you **make peace** with a unique Dream boss (after its Breakthrough; code: `resolve`), the game sets `reawakened_<id>` and the boss **wakes up** as a real person in town (the café, a plant shop, the train station, the big house on the hill, a dressing room, a watch shop). Beating a boss without making peace does **not** wake them up, and they do not start loyal: The Gentleman begins at *Recognition*, and you have to earn the rest.

## The Lantern (implemented: `src/data/packs/lantern.ts`, `lantern_cast.ts`)
An old closed-down cinema behind the noodle stand, found once the first Dream place is freed. Nine rooms: Lounge, Mochi's Corner, Fix-It Bench (opens Gear), The Notebook (opens the Notebook of Clues), The Old Projector (opens Deck), Practice Room (opens Enemies), The Glass Dome (opens Quests), Bedrooms (opens Bonds) and the Rooftop. Friends who have joined appear in the hall and greet you differently as you grow closer.

Independent interactions are data (`LanternBanter`: room, condition, lines, effects, optional replies). Each room plays its first unseen interaction whose condition holds, once, then falls back to its purpose scene. Examples: the Gentleman drinks Mochi's coffee; Seraphine makes Kael climb down off a railing; Ivy and Elara compare the two forests; friends talk about what happened while you were in another Dream place; Seraphine and the Gentleman realise, sparring, that he was her King.

## Friends in battle (implemented)
Every friend (13) has a battle title, element, passive, cooldown ability, signature card, signature combo and a bond upgrade that unlocks at *Trust*, a friendship stage. One friend is active at a time; Mochi is always there. Friends cannot be targeted or fall (D-013).

## Personal quests
Every friend has a personal quest in the journal (`QuestDef`). Examples: Elara's first dumpling at Old Hama's stand; Seraphine's rooftop campfire and renewed promise at the Oath Stone; Vesper finishing writing their name on a Lantern door.
