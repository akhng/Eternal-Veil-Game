# Resonance Engine (combat)

Code: `src/systems/combat/CombatEngine.ts` (pure logic, serialisable state, no rendering).

## Turn structure
- **Hand** of 5 cards, drawn from a shuffled deck; the discard pile reshuffles when the deck runs out.
- **Resonance**: 3 per turn (more from gear). Cards cost Resonance; so does switching reality.
- **Enemy intent** is telegraphed for the current turn. *Charging* intents queue a follow-up attack (e.g. Pulse Charge → Pulse Cannon 15; Crown Kindling → Requiem of Cinders 26).
- **End turn**: hand discarded → enemy block fades → Burn ticks → phase regeneration (unless Preserved) → intent resolves (Chill −25%, Distraction −50%, cancelled intents do nothing) → phase check → next intent → new hand.

## Reality Weaving
The battlefield exists in Kasumi-9 **and** the Veil. Switching costs 1 Resonance (Mochi's Reality Paws: free, once per battle).
- **Card faces**: every card has a different effect per reality (e.g. Synapse Spike: anti-cybernetic burst and tech interrupt in Kasumi-9; block-stripping arcane interrupt in the Veil).
- **Enemy traits per reality**: tags, resistances, damage taken/dealt. KR-7 is *cybernetic* in Kasumi-9 but a *bound spirit* resisting Volt in the Veil. The Hollow King **absorbs Ember** in the Veil, but in Kasumi-9 is a hologram that takes ×0.7 and deals ×0.7.
- **Weakness layers** and **Origin actions** can be reality-specific.
- **Observations** can only be made in one reality (e.g. KR-7's true form).

## Synergy (combos)
Two *different* elements played back to back in a turn trigger every matching entry in the combo registry (`src/data/cards.ts → COMBOS`, indexed by `synergy.ts`). The combo consumes the chain. First discoveries are recorded in the **Resonance Codex**. Entries may be reality-specific and stack with generic ones (Ember+Volt in the Veil = Overclock Flare **and** Ghostfire Lattice). Cards in hand that would trigger a combo show *"resonates…"* (undiscovered) or the combo's name (discovered).

## Mochi in combat
The gauge (max 3) fills by 1 per card played. Abilities are data-driven (`src/data/mochi.ts`). Loyal Guardian is passive. Mochi is never a target and has no HP.

## Origin actions
When the player holds **all** of an enemy's origin evidence, a contextual button appears. It shows why it is not ready yet (wrong reality, HP threshold, missing element card, Resonance). Using it consumes a card of the required element, applies the fracture (resistances removed, regeneration stopped, damage reduced), and may unlock a **Resolution** that ends the battle peacefully, with its own rewards and story.

## Balance snapshot (seeded simulations, `tests/loop.test.ts`)
| Hollow King, 20 seeds | Win rate | Avg HP left | Avg turns |
|---|---|---|---|
| Informed strategic play | 20/20 | ~90% | ~5 (resolves) |
| Strategic, no hidden clues | 20/20 | ~78% | ~10 |
| Naive (plays cards blindly, feeds him Ember) | 0/20 | 0% | ~19 |

Understanding is strongly rewarded and the boss is beatable without hidden weaknesses. The bot plays near-optimally, so human difficulty is higher than these numbers suggest. Tuning needs human playtests (see KNOWN_ISSUES).
