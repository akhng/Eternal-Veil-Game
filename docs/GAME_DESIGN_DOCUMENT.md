# Game Design Document

This is the index of the design. Each system has its own document; this file summarises how they connect and what is implemented today. **All player-facing names and tone follow `docs/STYLE_GUIDE.md`** (the name map); file names below are kept from before the everyday re-theme.

| System | Doc | Status |
|---|---|---|
| Names, tone, banned words | `STYLE_GUIDE.md` | ✅ Final; enforced by `tests/plainwords.test.ts` |
| Core loop | `GAMEPLAY_LOOP.md` | ✅ Implemented and e2e-tested |
| World & story | `WORLD_AND_LORE.md` | ✅ 4 town places + all 7 Dream places playable |
| Characters | `CHARACTER_BIBLE.md` | ✅ 13 friends (6 who woke up, 7 from the Dream), Mochi, ECHO, your parent |
| Friends & romance | `COMPANION_AND_ROMANCE_SYSTEM.md` | ✅ Relationships, waking up, friends in battle, The Lantern, personal quests, optional romance |
| Card battle and battle UI | `RESONANCE_ENGINE.md` | ✅ Turns, Energy, Daydream/Wake up, combos, Mochi, Breakthrough, move bubble, card tags, hit feedback |
| Cards | `CARD_SYSTEM.md` | ✅ All 8 elements; element, friend and boss cards with evolutions |
| Four weaknesses | `FOURFOLD_WEAKNESS_MATRIX.md` | ✅ Obvious / Timing / Secret / The Real Problem on every enemy (17) |
| Finds & equipment | `LOOT_AND_EQUIPMENT.md` | ✅ Generation, rarity, comparison, one-touch decisions |
| Fix-It Bench | `ETERNAL_FORGE.md` | ✅ 3 modes, protection rules, upgrades, 2 recipes |
| Story & endings | `WORLD_AND_LORE.md` §Endings | ✅ Main story, the Seven Gifts, five endings, epilogues |

## Progression model
- **Level/XP** → max HP. Small and steady; power comes mostly from understanding, cards and gear.
- **Personality** (code: `identity`; traits Know-how, Imagination, Gut Feeling, Memory, Friendship, Willpower): trained by *how* you play. The top two traits form a **personality type** (e.g. The Tinkerer, The Keeper, The Daydreamer), each with a small passive bonus. It re-evaluates continuously, so there is no class lock-in.
- **Card evolution**: each card instance grows after its own usage condition, which can depend on the side (Awake or Dream).
- **Gear**: six slots; the Fix-It Bench upgrades the equipped build automatically.

## Failure model
Defeat is never a dead end. Mochi's **Loyal Guardian** saves you once per battle. If you still fall, you return to town with full HP, and everything you learned stays in the Notebook. Card experience from the attempt is kept.

## Data-driven content
Cards, combos, enemies (with all weak spots, phases and moves), encounters, zones, points of interest, scenes, Clues, Finds tables (`lootTable`), items, recipes, Mochi abilities, personality types and characters all live in `src/data/*`. Adding content means adding data, not code.
