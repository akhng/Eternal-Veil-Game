# QA Test Plan

## How to run
```bash
npm test            # Vitest: rules, systems, full loop (headless), balance simulations
npm run build       # type-check + production build
npm run preview &   # serve dist on :4173
npm run e2e         # Playwright: full playthrough on an emulated iPhone 13 with real taps
```

## Automated coverage (48 unit/system tests + 1 e2e playthrough)
| Area | Tests | File |
|---|---|---|
| Reality Weaving: card faces differ by reality, switching cost, reality traits, absorption | 3 | tests/combat.test.ts |
| Combos: registry lookup, order independence, reality-specific stacking, Codex recording, chain consumption | 2 | tests/combat.test.ts |
| Enemy AI: charging → follow-up, interrupts, behaviour stagger, phase transition, regen, Preserve | 4 | tests/combat.test.ts |
| Victory, resonance limits, origin action existence | 3 | tests/combat.test.ts |
| Fourfold Matrix: surface confirm, primary hidden without evidence, primary with evidence, origin full sequence + resolution, beatable without hidden layers, profile completeness | 6 | tests/weakness.test.ts |
| Mochi: Loyal Guardian once per battle, no HP and stays after defeat, never romanceable, Lucky Sniff clue and preview, Reality Paws, gauge enforcement, locked ability | 6 | tests/mochi.test.ts |
| Loot: determinism, guaranteed materials, boss signature drops, no duplicate uniques, resolution reward, plain-language comparison | 5 | tests/loot_forge.test.ts |
| Forge: protection rules in all 3 modes, adaptive upgrades, collector keeps rare materials, discovery crafts first | 6 | tests/loot_forge.test.ts |
| Save: round trip, corrupt-primary recovery, migration v1→v3, interrupted battle resumes | 4 | tests/save.test.ts |
| Progression: reality-specific evolution, archetypes, levels; relationships: stages without romance, friendship-only cap | 5 | tests/progression.test.ts |
| **Full loop headless**: explore → evidence → mini-game → battle → loot → story → Veil → cross-world change → boss resolution → Reawakening → persistence | 1 | tests/loop.test.ts |
| Skipping mini-games and ignoring clues never blocks progress; a defeated boss can be re-challenged | 2 | tests/loop.test.ts |
| Balance: informed vs uninformed vs naive over 20 seeds | 1 | tests/loop.test.ts |
| **E2E browser**: same route through the real UI with taps, both mini-games played, Intel and Journal opened, reload persistence, zero console errors | 1 | e2e/playthrough.mjs |

## Manual checklist (each build)
- [ ] One-finger play: every action reachable by a single tap; no hover-only UI.
- [ ] Long-press a card shows both reality faces and its memory.
- [ ] Reality switch shows the flash transition, changes the environment, the enemy form (KR-7 → wisp; King → hologram) and the ambient audio.
- [ ] Mochi visibly reacts (hop, bark, squint-smile) to abilities and dialogue; the collar glows in the Veil.
- [ ] Defeat path: Loyal Guardian triggers, then return to the district with the Archive intact.
- [ ] Settings: quality tiers, sound, reduced motion, performance overlay.
- [ ] Rotate to landscape: layout and camera remain usable.

## Not yet covered
Real-device performance, accessibility (screen reader labels are partial), localisation, audio mixing, Android/iOS packaged builds. See KNOWN_ISSUES.md.
