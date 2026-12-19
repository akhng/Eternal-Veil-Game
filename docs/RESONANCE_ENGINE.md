# The Card Battle

(File name kept from before the re-theme.) Rules: `src/systems/combat/CombatEngine.ts` (pure logic, serialisable state, no rendering). Battle screen: `src/ui/UI.ts` (`renderCombat`, `endTurnAnimated`, `tutorialStep`).

## Turn structure
- **Hand** of 5 cards, drawn from a shuffled deck; the discard pile reshuffles when the deck runs out.
- **Energy** (shown as ● pips; code: `resonance`): 3 per turn (more from gear). Cards cost Energy; so do Daydream and Wake up.
- **The enemy's next move** is shown for the current turn. A *winding up* move (`charging` tag) queues a bigger follow-up (e.g. Big Breath In → Mega Honk 15; Crown Kindling → Song of Cinders 26).
- **End turn**: hand discarded → enemy Block fades → Heated ticks → phase healing (unless Paused) → the move happens (Chilly −25%, Distracted −50%, a stopped move does nothing) → phase check → next move → new hand.

## Daydream and Wake up
(Code: `switchReality`; sides `kasumi` = Awake, `veil` = the Dream.) The battle happens both Awake **and** in the Dream. Switching costs 1 ● (Mochi's Reality Paws: free, once per battle).
- **Card sides**: every card does something different on each side (e.g. Alarm Clock: a burst that stops a tech move while Awake; breaks Block and stops a magic move in the Dream).
- **Enemy traits per side**: tags, resistances, damage taken/dealt. The Park Warden Goose has the `cybernetic` tag while Awake but is a scared sprite that resists ⚡ Spark in the Dream. The Hollow King **heals from ☕ Warmth** in the Dream; Awake he is just a shadow in a cardboard crown that takes ×0.7 and deals ×0.7.
- **Weak spots** and **Breakthroughs** can be side-specific. Some things can only be seen on one side (e.g. the goose's true form).

## Combos
Two *different* elements played back to back in a turn trigger every matching combo (`src/data/cards.ts → COMBOS`, indexed by `synergy.ts`). The combo uses up the chain. First finds are written in the **Combo Book** (code: `codex`). Combos can be side-specific and stack with general ones (☕+⚡ in the Dream = Coffee Rush **and** Campfire Songs).

## Mochi in battle
The gauge (max 3) fills by 1 per card played. Abilities are data-driven (`src/data/mochi.ts`). Loyal Guardian is passive. Mochi is never a target and has no HP.

## Breakthrough and making peace
When you hold **all** of an enemy's Real Problem Clues, a **✨ Breakthrough** button appears (code: `fracture`). It says why it is not ready yet (wrong side, HP not low enough, no card of the right element, not enough Energy). Using it uses up a card of that element, removes resistances, stops healing and weakens attacks, and may unlock **Make peace** (`resolve`), which ends the battle kindly, with its own rewards and story.

## The battle screen (Phase 7 overhaul)
Playtesters found the battle "not engaging enough". The screen now explains itself and makes good plays feel good.

- **Move bubble.** A big plain-words bubble with the enemy's next move: "Will hit you for 12" (👊, already reduced by Chilly/Distracted), "Winding up a BIG hit!" (⚡), "Will block 10" (🛡), "Will heal 8" (💚) or "Stopped! It can't move" (😵). The move name and its description sit underneath. If a card in hand can stop the move, the bubble adds "✋ A glowing card can stop this!"; for an unstoppable wind-up it says "🛡 Block up, or find a way to stop it".
- **Cards.** Icon-first: the element glyph, big effect numbers (👊6 🛡5 🔥2 …), a small name and an Energy-cost pip. Tapping a card you can't afford shakes it and says how much ● it needs. Long-press shows both sides.
- **Card tags** (one per card, in this order):
  - 💚 **HEALS IT**: this element heals the enemy on this side.
  - ✋ **STOPS IT**: the card stops the current move (a matching `interrupt`, a Dizzy, a `delay`, or a Timing weak spot you have found). Counter cards **glow green**.
  - ✨ *combo name* (combo already in your Combo Book) or ✨ **COMBO?** (not found yet). Combo cards **glow gold**.
  - 💥 **GREAT MATCH** / 😐 **WEAK**: from the pure `CombatEngine.hitHint(uid)`, which returns `'strong' | 'weak' | 'absorb' | null`. It **only uses weak spots and resistances the player has already found** (confirmed Obvious and Secret weak spots, known resistances, adaptation), so it never gives a hidden weakness away.
- **Feedback.**
  - Floating damage numbers, bigger for bigger hits, in the element's colour, with "GREAT!" (×1.3 or more) or "weak…" (under ×0.95). Damage you take shows as red "-N", or "BLOCKED!".
  - Screen shake at 3 levels (small hit / big or great hit / big *and* great hit); **hit-stop** (a brief freeze) on big or great hits.
  - A flying-card animation when you play a card; **COMBO!** / **NEW COMBO!** banners.
  - New sounds: `crit` (big or great hits), `block` (fully blocked hits), `turn` (your turn starts); plus a red hurt flash when you take damage.
  - **All motion respects reduced motion** (Settings → Accessibility): no shake, hit-stop or flying card, and a near-instant enemy turn.
- **Enemy turn.** Plays out over about one second: your hand leaves the table, the move name appears as a callout ("Mega Honk!"), the move lands, then "Your turn". Card taps, Daydream and End Turn are ignored while it runs.
- **Battle log.** Hidden by default. Only the last line shows; the 📜 button opens the full log ("What happened").
- **End Turn** pulses when you have no playable cards left.
- **First-battle tips.** Three short tips (playing a card and its ● cost; the move bubble and glowing cards; Daydream and END TURN). They point at the relevant part of the screen, never block play, and are not shown again once finished (flag `tut_battle`).
- **Enemy statuses** show as friendly chips: 🔥 Heated, 🧊 Chilly, 🎯 Off guard, 💫 Dizzy, ❓ Distracted, ⏸ Paused, 🌱 Recovering (ids `burn`, `chill`, `exposed`, `staggered`, `disrupted`, `preserved`, `regrowth`), plus "🙅 Used to ☕" for adaptation and "✨ Breakthrough!".
- **Events.** The `damage` event now carries `mult` (the final damage multiplier) so the UI can size numbers and pick "GREAT!" / "weak…": `{ type: 'damage', target, amount, element, mult }`.

## Balance snapshot (seeded simulations, `tests/loop.test.ts`)
| Hollow King, 20 seeds | Win rate | Avg HP left | Avg turns |
|---|---|---|---|
| Informed strategic play | 20/20 | ~90% | ~5 (makes peace) |
| Strategic, no hidden Clues | 20/20 | ~78% | ~10 |
| Naive (plays cards blindly, feeds him ☕ Warmth) | 0/20 | 0% | ~19 |

Understanding is strongly rewarded and the boss is beatable without hidden weak spots. The bot plays near-optimally, so human difficulty is higher than these numbers suggest. Tuning needs human playtests (see KNOWN_ISSUES).
