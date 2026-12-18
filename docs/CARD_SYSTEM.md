# Card System

Registry: `src/data/cards.ts`. Each card carries **origin, element, discipline, memory, personality, optional companion link, evolution path** and a **face per reality**.

## Elements
All eight are registered in `src/data/elements.ts`: Ember, Frost, Void, Verdance, Radiance, Blood, Volt, Aether. **Ember, Frost and Volt are playable in the slice.** Each element trains an Identity Matrix dimension.

**Legacy Spirit and Divine** are kept as **card disciplines** (`discipline: 'spirit' | 'divine'`) and as *advanced affinities* of Verdance, Radiance and Aether. They are not discarded. Examples: Veil-Kindled Cinder (spirit), The Unburnt Name (divine).

## Cards in the slice
| Card | Element | Kasumi-9 face | Veil face | Evolves to |
|---|---|---|---|---|
| Neon Cinder | Ember | 6 dmg | 4 dmg + 2 Burn | Veil-Kindled Cinder (3 plays *in the Veil*) |
| Stillwater Ward | Frost | 7 Block + Chill | 5 dmg + Chill + Preserve | Glacial Memory (4 plays) |
| Synapse Spike | Volt | 5 dmg (×2 vs Cybernetic) + interrupt Tech | 3 dmg + strip Block + interrupt Arcane | Neural Lance (4 plays) |
| The Unburnt Name | Ember (divine) | 12 dmg + 6 Block | 9 dmg + 3 Burn + 1 Resonance | (boss card) |

The starter deck has 10 cards (4 / 3 / 3).

## Evolution
Each card *instance* tracks its uses per reality. After battle, instances that meet their condition evolve. Their history is kept and shown in the Deck tab. Conditions can be reality-specific, so behaviour shapes the deck.

## Effect primitives
`damage (element, vsTag)`, `block`, `heal`, `status (burn, chill, staggered, exposed, preserved…)`, `stripBlock`, `interrupt (tags)`, `resonance`, `draw`, `preserve`. Cards, combos and abilities are all compositions of these, so new content is data.

## Combos registered
Shattering Nova (Ember+Frost), Overclock Flare (Ember+Volt), Cryo Lattice (Frost+Volt), Ghostfire Lattice (Ember+Volt, Veil only). Also registered for future elements: Living Sacrifice, Reality Collapse, Temporal Overload, Sacrificial Revelation, Temporal Rift.
