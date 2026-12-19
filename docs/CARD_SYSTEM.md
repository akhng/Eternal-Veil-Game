# Card System

Registry: `src/data/cards.ts`. Each card carries **origin, element, discipline, memory, personality, optional friend link, evolution path** and **two sides**: an **Awake** side (`faces.kasumi`) and a **Dream** side (`faces.veil`). Names and text follow `docs/STYLE_GUIDE.md` (card text ≤ 8 words, everyday names, one-sentence memory).

## Cost
Cards cost **Energy** (shown as ● pips; the code field is `resonance`). You get 3 Energy per turn, more from gear.

## Elements
All eight are registered in `src/data/elements.ts` (ids unchanged): ☕ Warmth (`ember`), 🧊 Calm (`frost`), ⚡ Spark (`volt`), 🌙 Quiet (`void`), 🌱 Growth (`verdance`), ☀️ Joy (`radiance`), ❤️ Kindness (`blood`), ⏳ Patience (`aether`). **Warmth, Calm and Spark are in the starter deck**; the others are earned in the Dream. Each element trains a Personality trait.

**Spirit and Divine** are kept as **card disciplines** (`discipline: 'spirit' | 'divine'`) and as *advanced affinities* of Growth, Joy and Patience. Examples: Cocoa with Marshmallows (spirit), Remember My Name (divine).

## Starter and first cards
| Card (id) | Element | Awake side | Dream side | Grows into |
|---|---|---|---|---|
| Hot Cocoa (`neon_cinder`) | ☕ | Deal 6 | Deal 4, Heated 2 | Cocoa with Marshmallows (3 plays *in the Dream*) |
| Deep Breath (`stillwater_ward`) | 🧊 | Block 7, Chilly 1 | Deal 5, Chilly 1, Pause | Cool Head (4 plays) |
| Alarm Clock (`synapse_spike`) | ⚡ | Deal 5 (×2 vs `cybernetic` tag), stop a tech move | Deal 3, break Block, stop a magic move | Double Espresso (4 plays) |
| Remember My Name (`unburnt_name`) | ☕ (divine) | Deal 12, Block 6 | Deal 9, Heated 3, gain 1 ● | (boss card) |

The starter deck has 10 cards (4 / 3 / 3). Dream cards: Sidewalk Daisy → Grandpa's Garden (🌱), Power Nap → Lights Out (🌙), Share Your Lunch → Big Hug (❤️), Tell the Truth → Morning Sunshine (☀️), Old Wristwatch → Count to Ten (⏳), plus Two Cups of Tea (☕, divine).

## Evolution
Each card *instance* tracks its uses per side. After battle, instances that meet their condition grow into their next card. Their history is kept and shown in the Deck tab. Conditions can be side-specific (e.g. "Play this card 3 times in the Dream"), so how you play shapes the deck.

## Effect primitives
`damage (element, vsTag)`, `block`, `heal`, `status (burn, chill, staggered, exposed, preserved, regrowth…)`, `stripBlock`, `interrupt (tags)`, `resonance` (gain Energy), `draw`, `preserve`, `delay`. Cards, combos and abilities are all compositions of these, so new content is data. Status ids map to player names: `burn` Heated, `chill` Chilly, `exposed` Off guard, `staggered` Dizzy, `disrupted` Distracted, `preserved` Pause, `regrowth` Recovering.

## In battle
Cards are drawn icon-first: the element glyph, big effect numbers (👊6 🛡5 🔥…), a small name and an Energy-cost pip. Cards that can stop the enemy's move or set up a combo glow and carry a tag; see `docs/RESONANCE_ENGINE.md`. Long-press shows both sides and the card's memory.

## Combos (Combo Book)
Hot and Cold (☕+🧊), Coffee Rush (☕+⚡), Cold Shower (🧊+⚡), Campfire Songs (☕+⚡, Dream only), Soup for a Friend, Sleep On It, Snooze Button, Honest Friend, Wait It Out, Sunny Garden, Snow Day, Bright Idea, Sunset, Warm Heart, Winter Garden, Let It Go, Sunflowers, Slow Cooker, Spring Thunder (Dream only). Combo ids (e.g. `shattering_nova`, `overclock_flare`) are unchanged.
