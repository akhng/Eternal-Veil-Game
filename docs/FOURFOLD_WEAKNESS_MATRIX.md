# Fourfold Weakness Matrix

Code: `src/systems/combat/weakness.ts`, data: `src/data/enemies.ts`, evidence: `src/data/evidence.ts`.

| Layer | How it is found | Effect | Example (KR-7) | Example (Hollow King) |
|---|---|---|---|---|
| **I Surface** | Visual clue shown on sight; *confirmed* by hitting with that element | ×1.3 | Scorched heat-sinks → Ember | Frost never settles on him → Frost |
| **II Behaviour** | Playing the right element *while it does something* | Cancels the intent + Stagger (+25% damage taken) | Frost during Pulse Charge | Volt in the Veil during Crown Kindling |
| **III Primary** (secret) | Evidence (any one listed source) | Without evidence: ×1.15 "anomaly" hint only, stays hidden. With evidence: ×1.6 + Exposed, confirmed | Volt in Kasumi-9 (firmware) | Frost in the Veil (memory-burning) |
| **IV Origin Fracture** | **All** origin evidence → contextual action in the right reality and HP window, consuming an element card | Removes resistances, stops regen, weakens attacks, unlocks **Resolution** and Reawakening | Loosen the Binding → Free the Wisp | Speak His Name → Lay the Crown to Rest |

## Guarantees (tested)
- Primary and Origin layers stay hidden until earned. The Intel panel shows only leads ("Concealed. Investigate its history.", "2/3 pieces of its true story found.").
- Bosses are beatable without any hidden layer (balance test).
- Clues are never permanently missable: every evidence item has at least one repeatable source; evidence is never removed; unresolved bosses can be re-challenged.

## Echo Archive
Stores evidence (observations, conversations, behaviour, environment, history, Mochi's finds) with timestamps, per-enemy knowledge state for every layer, encounter/defeat/resolution counts, anomalies and **player hypotheses** (element chips the player can mark in Enemy Intel). Unresolved leads list where they can be found.

## Enemy profile schema
`name, title, realm, tier, maxHp, affinities, realities{tags, resist, damage mults}, phases{pattern, regen, hp thresholds}, intents, weaknesses[surface, behaviour, primary], origin, visualClues, narrativeClues, discoveryConditions, combatObservations, mochiClue, lootTable, reawakening`. A test verifies that every enemy profile is complete.
