# The Four Weaknesses

(Was "Fourfold Weakness Matrix".) Code: `src/systems/combat/weakness.ts`, data: `src/data/enemies.ts`, Clues: `src/data/evidence.ts`. Every enemy has four weak spots, shown in the 🔍 "What do I know about it?" panel.

| Weak spot (code layer) | How it is found | Effect | Example (Park Warden Goose) | Example (Hollow King) |
|---|---|---|---|---|
| **Obvious** (`surface`) | A visual hint shown on sight; *confirmed* by hitting with that element | ×1.3 | Red-faced and panting → ☕ Warmth | Frost never settles on him → 🧊 Calm |
| **Timing** (`behaviour`) | Playing the right element *while it does a certain move* | Stops the move + Dizzy (+25% damage taken) | 🧊 Calm during Big Breath In | ⚡ Spark in the Dream during Crown Kindling |
| **Secret** (`primary`) | A Clue (any one listed source) | Without the Clue: ×1.15 and a "Huh?" hint only; stays hidden. With it: ×1.6 + Off guard, confirmed | ⚡ Spark while Awake (it is easily startled) | 🧊 Calm in the Dream (he burns his memories) |
| **The Real Problem** (`origin`) | **All** its Clues → a **Breakthrough** button (`fracture`) on the right side, in the right HP window, using up an element card | Removes resistances, stops healing, weakens attacks, unlocks **Make peace** (`resolve`) and waking up | Untie the Costume → Free the Sprite | Speak His Name → Lay the Crown to Rest |

## Guarantees (tested)
- Secret and Real Problem stay hidden until earned. The panel shows only leads ("Hidden. Find out more about its past.", "2/3 pieces of its story found.").
- Battle hints never leak them: `CombatEngine.hitHint()` (💥 GREAT MATCH / 😐 WEAK / 💚 HEALS IT tags) only uses weak spots and resistances the player has already found.
- Bosses are beatable without any hidden weak spot (balance test).
- Clues are never permanently missable: every Clue has at least one repeatable source; Clues are never removed; bosses you only beat can be challenged again.

## Notebook
(Was "Echo Archive"; code: `src/systems/archive.ts`, Journal tab `evidence`.) Stores Clues (things seen, conversations, behaviour, places, history, Mochi's finds) with timestamps, what you know about each enemy's four weak spots, encounter/defeat/make-peace counts, "Huh?" moments and **your guesses** (element chips you can mark in the 🔍 panel). Open leads list where they can be found.

## Enemy profile schema
`name, title, realm, tier, maxHp, affinities, realities{tags, resist, damage mults}, phases{pattern, regen, hp thresholds}, intents, weaknesses[surface, behaviour, primary], origin, visualClues, narrativeClues, discoveryConditions, combatObservations, mochiClue, lootTable, reawakening`. A test verifies that every enemy profile is complete.
