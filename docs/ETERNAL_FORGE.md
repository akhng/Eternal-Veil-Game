# The Fix-It Bench

(Was "Eternal Forge"; code: `src/systems/forge.ts`, state `forge`.) It runs **automatically** after every Finds reveal; there is no crafting screen.

## Modes (Journal → Gear & Fix-It)
1. **Upgrade my gear** (`adaptive`, default): recycle eligible items, upgrade equipped gear (up to +4), then make recipes.
2. **Try new recipes** (`discovery`): recycle, make new recipes first, then upgrade.
3. **Save rare bits** (`collector`): recycle only Common/Uncommon, never spend rare materials (Memory Dust, Cage Pieces).

## Protection rules (tested in every mode)
An item is used up **only if** it was set aside to **Recycle** **and** is not protected. Protected means any of:
- Marked **Keep safe** by the player
- One of a kind (boss and friend keepsakes)
- Mythic or Eternal rarity
- Currently equipped

## Recipes
- **Mochi's Promise**: 4 Odds and Ends (`neon_scrap`) + 1 Memory Dust (`memory_dust`).
- **Fix-Everything Hammer** (`voidbreaker`): 1 Cage Piece (`lattice_shard`) + 2 Memory Dust + 6 Odds and Ends; requires `wisp_freed`.

Made gear auto-equips into an empty slot. Every action is written to the Bench log (shown as toasts and in the Journal).
