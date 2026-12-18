# Loot and Equipment — the Eternal Treasure Engine

Code: `src/systems/loot.ts`, `src/systems/equipment.ts`; data: `src/data/items.ts`.

## Categories
Equipment, Resonance Cards, Memory Relics, Companion Treasures and Forge Materials are all implemented. Rarities: Common → Uncommon → Rare → Epic → Legendary → Mythic → Eternal. Rarity scales stats but **does not decide usefulness**: the comparison shows the effect on *your current build*.

## Victory rewards
- **Standard** (KR-7): guaranteed materials + 2 chance rolls. A Resolution adds a Lattice Shard + Memory Dust.
- **Boss** (Hollow King): guaranteed materials, signature relic (*Crown of Unburnt Names*, unique), unique card (*The Unburnt Name*), boss memory, and a guaranteed meaningful roll. Uniques are never duplicated on rematch; they convert into Memory Dust.
- **Luck**: Mochi's Lucky Sniff improves roll chance and rarity.
- Generation is seeded and deterministic (tested).

## One-touch decisions
Every item and card gets **Adventure** (equip it / add it to the deck) or **Auto-Forge** (archive it), plus an optional **Preserve** toggle. Unique, Mythic and Eternal items are protected automatically. The comparison is written in plain language: "+2 Volt damage per card · −1 Ember damage per card — Upgrade over Street Knuckles." "Continue" auto-forges anything undecided; there are no confirmation screens.

## Slots
Weapon, Armour, Neural Core, Memory Relic, Resonance Ring, Companion Bond.

## Transformative and Living treasures
- *Voidbreaker* (Mythic weapon): forged only after freeing the wisp.
- *Mochi's Promise* (companion treasure): has `living` metadata. **Growth over time is not implemented yet** (KNOWN_ISSUES).
- *Chrono Prism* and *Memory of Dawn*: designed, not in data yet.
