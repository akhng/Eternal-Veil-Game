# Finds and Equipment

(Was "Loot"; code: `src/systems/loot.ts`, `src/systems/equipment.ts`; data: `src/data/items.ts`.)

## Categories
Equipment, cards, keepsakes (`relic`), friend keepsakes (`companionTreasure`) and Fix-It Bench materials are all implemented. Rarities: Common → Uncommon → Rare → Epic → Legendary → Mythic → Eternal. Rarity scales stats but **does not decide usefulness**: the comparison shows the effect on *your current build*.

## Victory rewards
- **Standard** (Park Warden Goose): guaranteed materials + 2 chance rolls. Making peace adds a Cage Piece + Memory Dust.
- **Boss** (Hollow King): guaranteed materials, a one-of-a-kind keepsake (*Paper Crown*, `crown_unburnt`), a unique card (*Remember My Name*), a boss memory, and a guaranteed useful roll. One-of-a-kind items are never duplicated on a rematch; they turn into Memory Dust.
- **Luck**: Mochi's Lucky Sniff improves roll chance and rarity.
- Generation is seeded and deterministic (tested).

## One-touch decisions
Every item and card gets **Use it** (`adventure`: equip it / add it to the deck) or **Recycle** (`forge`: set it aside for the Fix-It Bench), plus an optional **Keep safe** toggle (`preserve`). One-of-a-kind, Mythic and Eternal items are kept safe automatically. The comparison is written in plain language: "+2 Spark damage per card · −1 Warmth damage per card — Upgrade over Wooden Spoon." "Recycle the rest & continue" recycles anything undecided; there are no confirmation screens.

## Slots
Tool (`weapon`), Coat (`armour`), Pocket Gadget (`neuralCore`), Keepsake (`memoryRelic`), Ring (`resonanceRing`), Friendship Token (`companionBond`).

## Special and growing keepsakes
- *Fix-Everything Hammer* (`voidbreaker`, Mythic tool): made at the Bench only after freeing the sprite.
- **Growing keepsakes** (code: `living` metadata, `src/systems/living.ts`) level up as you play: *Mochi's Promise* (each time Mochi helps), *Kitchen Egg Timer* (`chrono_prism`, each ⏳ Patience card), *Sunrise Photo* (`memory_of_dawn`, each Daydream or Wake up), *The Second Cup* (each time a friend fights beside you). Some also change when you learn a story truth.
