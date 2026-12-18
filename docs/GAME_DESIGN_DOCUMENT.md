# Game Design Document

This is the index of the design. Each system has its own document; this file summarises how they connect and what is implemented today.

| System | Doc | Slice status |
|---|---|---|
| Core loop | GAMEPLAY_LOOP.md | ✅ Implemented and e2e-tested |
| World & lore | WORLD_AND_LORE.md | ✅ 4 Kasumi-9 locations + all 7 Veil realms playable |
| Characters | CHARACTER_BIBLE.md | ✅ 13 companions (6 Reawakened, 7 Veil sidekicks), Mochi, ECHO, the parent |
| Companions & romance | COMPANION_AND_ROMANCE_SYSTEM.md | ✅ Relationships, Reawakening, companion combat, the Lantern, personal quests, optional romance |
| Resonance Engine | RESONANCE_ENGINE.md | ✅ Implemented: turn structure, Reality Weaving, combos, Mochi, Origin actions |
| Cards | CARD_SYSTEM.md | ✅ All 8 elements; element, companion and boss cards with evolutions |
| Fourfold Weakness Matrix | FOURFOLD_WEAKNESS_MATRIX.md | ✅ All four layers on every enemy (17) |
| Loot & equipment | LOOT_AND_EQUIPMENT.md | ✅ Generation, rarity, comparison, one-touch decisions |
| Eternal Forge | ETERNAL_FORGE.md | ✅ 3 modes, protection rules, upgrades, 2 recipes |
| Story & endings | WORLD_AND_LORE.md §Endings | ✅ Main chain, seven aspects, five endings, epilogues |

## Progression model
- **Level/XP** → max HP. Small and steady; power comes mostly from understanding, cards and gear.
- **Identity Matrix** (Technology, Arcana, Instinct, Memory, Bond, Will): trained by *how* you play. The top two dimensions form a hybrid archetype, each with a small passive bonus. It re-evaluates continuously, so there is no class lock-in.
- **Card evolution**: each card instance evolves after its own usage condition, which can be reality-specific.
- **Gear**: six slots; the Forge upgrades the equipped build automatically.

## Failure model
Defeat is never a dead end. Mochi's **Loyal Guardian** saves you once per battle. If you still fall, you return to the district with full HP, and everything you learned stays in the Echo Archive. Card experience from the attempt is kept.

## Data-driven content
Cards, combos, enemies (with all weakness layers, phases and intents), encounters, zones, points of interest, scenes, evidence, loot tables, items, recipes, Mochi abilities, archetypes and characters all live in `src/data/*`. Adding content means adding data, not code.
