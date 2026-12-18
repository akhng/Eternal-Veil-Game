# Game Design Document

This is the index of the design. Each system has its own document; this file summarises how they connect and what is implemented today.

| System | Doc | Slice status |
|---|---|---|
| Core loop | GAMEPLAY_LOOP.md | ✅ Implemented and e2e-tested |
| World & lore | WORLD_AND_LORE.md | 1 Kasumi-9 district + 1 Veil realm playable; others designed |
| Characters | CHARACTER_BIBLE.md | Protagonist, Mochi, Hollow King/The Gentleman, Old Hama, wisp in game; others designed |
| Companions & romance | COMPANION_AND_ROMANCE_SYSTEM.md | Relationship engine and Reawakening (1 character) implemented; companion combat not yet |
| Resonance Engine | RESONANCE_ENGINE.md | ✅ Implemented: turn structure, Reality Weaving, combos, Mochi, Origin actions |
| Cards | CARD_SYSTEM.md | 3 elements playable, 8 registered; 7 cards incl. 3 evolutions and 1 boss card |
| Fourfold Weakness Matrix | FOURFOLD_WEAKNESS_MATRIX.md | ✅ All four layers, data-driven, on 2 enemies |
| Loot & equipment | LOOT_AND_EQUIPMENT.md | ✅ Generation, rarity, comparison, one-touch decisions |
| Eternal Forge | ETERNAL_FORGE.md | ✅ 3 modes, protection rules, upgrades, 2 recipes |
| Endings | (WORLD_AND_LORE.md §Endings) | Designed; not implemented |

## Progression model
- **Level/XP** → max HP. Small and steady; power comes mostly from understanding, cards and gear.
- **Identity Matrix** (Technology, Arcana, Instinct, Memory, Bond, Will): trained by *how* you play. The top two dimensions form a hybrid archetype, each with a small passive bonus. It re-evaluates continuously, so there is no class lock-in.
- **Card evolution**: each card instance evolves after its own usage condition, which can be reality-specific.
- **Gear**: six slots; the Forge upgrades the equipped build automatically.

## Failure model
Defeat is never a dead end. Mochi's **Loyal Guardian** saves you once per battle. If you still fall, you return to the district with full HP, and everything you learned stays in the Echo Archive. Card experience from the attempt is kept.

## Data-driven content
Cards, combos, enemies (with all weakness layers, phases and intents), encounters, zones, points of interest, scenes, evidence, loot tables, items, recipes, Mochi abilities, archetypes and characters all live in `src/data/*`. Adding content means adding data, not code.
