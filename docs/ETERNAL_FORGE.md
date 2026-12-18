# Eternal Forge

Code: `src/systems/forge.ts`. It runs **automatically** after every loot reveal; there is no crafting screen.

## Modes (Journal → Gear & Forge)
1. **Adaptive** (default): salvage eligible items, upgrade equipped gear (up to +4), then craft recipes.
2. **Discovery**: salvage, craft new recipes first, then upgrade.
3. **Collector**: salvage only Common/Uncommon, never spend rare materials (Memory Dust, Lattice Shards).

## Protection rules (tested in every mode)
An item is consumed **only if** it is archived to the Forge **and** not protected. Protected means any of:
- Preserved by the player
- Unique (boss and companion treasures)
- Mythic or Eternal rarity
- Currently equipped

## Recipes (slice)
- **Mochi's Promise**: 4 Neon Scrap + 1 Memory Dust.
- **Voidbreaker**: 1 Lattice Shard + 2 Memory Dust + 6 Neon Scrap; requires `wisp_freed`.

Crafted gear auto-equips into an empty slot. Every action is written to the Forge log (shown as toasts and in the Journal).
