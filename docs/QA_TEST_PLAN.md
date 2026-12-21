# QA Test Plan

## How to run
```bash
npm test            # Vitest (125 tests in 19 files): rules, systems, full loop (headless), balance, plain words
npm run build       # type-check + production build
npm run preview &   # serve dist on :4173
npm run e2e         # Playwright: full playthrough on an emulated iPhone 13 with real taps
```

## Automated coverage (125 unit/system tests in 19 files + 1 e2e playthrough)
| Area | Tests | File |
|---|---|---|
| Dreamwalk/Return (`switchReality`): card sides differ, switching costs Energy and changes enemy traits, Warmth healing the Hollow King in the Dream | 3 | tests/combat.test.ts |
| Combos: registry lookup, order independence, side-specific stacking, Grimoire recording | 2 | tests/combat.test.ts |
| Enemy AI: winding up → follow-up, stopping moves, Timing weakness makes it Dizzy, phase change, healing, Pause | 4 | tests/combat.test.ts |
| Victory, Energy limits, no Breakthrough without its Clues | 3 | tests/combat.test.ts |
| Four weaknesses: Obvious confirm, Secret hidden without a Clue, Secret with a Clue, full Breakthrough + make peace, beatable without hidden weaknesses, profile completeness | 6 | tests/weakness.test.ts |
| Mochi: Loyal Guardian once per battle, no HP and stays after defeat, never romanceable, Lucky Sniff Clue and preview, Reality Paws, gauge, locked ability | 6 | tests/mochi.test.ts |
| Finds: determinism, guaranteed materials, boss keepsake drops, no duplicate one-of-a-kinds, make-peace reward, plain-language comparison | 5 | tests/loot_forge.test.ts |
| Forge: protection rules in all 3 modes, upgrades, "Save rare bits" keeps rare materials, "Try new recipes" makes recipes first | 6 | tests/loot_forge.test.ts |
| Save: round trip, corrupt-primary recovery, migrations, interrupted battle resumes | 4 | tests/save.test.ts |
| Progression: side-specific evolution, personality types, levels; relationships: stages without romance, friendship-only cap | 5 | tests/progression.test.ts |
| **Full loop headless**: explore → Clue → mini-game → battle → Finds → story → Dream → the other world changes → make peace with the boss → waking up → persistence | 1 | tests/loop.test.ts |
| Skipping mini-games and ignoring Clues never blocks progress; a beaten boss can be challenged again | 2 | tests/loop.test.ts |
| Balance: informed vs uninformed vs naive over 20 seeds | 1 | tests/loop.test.ts |
| QA regressions: Timing weakness confirmable on the King, Guardian block persists, phases never go back, goose re-engageable until freed, finished-battle resume | 5 | tests/qa_regressions.test.ts |
| Phase 2: elements, friends in battle, adaptive AI, growing keepsakes, mini-game logic (Put It Together, Line It Up, Follow the Trail, Talk It Out), save migration, Whispering Woods balance | 16 | tests/phase2.test.ts |
| Content integrity: every reference in every pack, four weaknesses on every enemy, every Clue has a source, puzzles solvable, quests well formed | 6 | tests/content.test.ts |
| Dream places: balance (informed/uninformed, 10 seeds) + headless walk per place | 2–3 each | tests/realm_*.test.ts |
| Phase 4/5: The Lantern opens and fills up, banter once, relationship variation, quests, warm/cold recruitment, romance only via optional replies, friendship reply ≥ romance reply, bond upgrades, Land of Lost Things gate, full truth walk, ECHO, the Seven Virtues, five endings with Mochi, secret-ending hints, epilogues | 17 | tests/phase45.test.ts |
| Phase 6: Lucky Sniff preview exact on every enemy (incl. phase change), generative music deterministic, settings defaults | 4 | tests/phase6.test.ts |
| **Plain words**: scans all player-visible text in every pack and the core content (names, lines, card text, memory lines inside effects…) for the banned jargon and childish-word lists in `docs/STYLE_GUIDE.md` (v3) | 11 | tests/plainwords.test.ts |
| **Battle hints**: card tags only use weaknesses already found; damage events carry the multiplier | 4 | tests/battle_hints.test.ts |
| **Path map**: every place's map lists each visible stop once, every stop has a way in, a greedy walk always reaches every stop (no lock-outs), ways back at the bottom and the boss at the top | 4 | tests/map.test.ts |
| **E2E browser**: same route through the real UI with taps (waiting out the animated enemy turn), both mini-games played, enemy panel and Journal opened, reload persistence, The Lantern, a render tour of 8 more zones, choosing an ending, accessibility settings, render budget after the zone tour, zero console errors | 1 | e2e/playthrough.mjs |

## Manual checklist (each build)
- [ ] One-finger play: every action reachable by a single tap; no hover-only UI.
- [ ] Long-press a card shows both sides (Awake and Dream) and its memory.
- [ ] Dreamwalk/Return shows the flash transition, changes the place, the enemy's form (goose → ash-sprite; King → shadow in a cardboard crown) and the ambient audio.
- [ ] **Battle screen:** the move bubble reads in plain words ("Will hit you for 12", "Winding up a BIG hit!", "Will block 10", "Stopped! It can't move") and says "A glowing card can stop this!" when one can; counter cards glow green with ✋ STOPS IT, combo cards glow gold with ✨; 💥 GREAT MATCH / 😐 WEAK / 💚 HEALS IT appear only for weaknesses you have found.
- [ ] **Feedback:** damage numbers scale with size and say "GREAT!" or "weak…"; big hits shake the screen and pause briefly; taking damage flashes red; COMBO!/NEW COMBO! banners show; crit, block and turn sounds play.
- [ ] **Enemy turn:** takes about a second, shows the move name, then "Your turn"; cards and buttons ignore taps during it.
- [ ] Battle log shows only the last line; 📜 opens the full log. END TURN pulses when nothing in hand is playable.
- [ ] First battle on a new save: three tips appear, never block a tap, and do not return once finished (`tut_battle`).
- [ ] With **reduced motion** on: no shake, hit-stop or flying card; the enemy turn is near-instant.
- [ ] Mochi visibly reacts (hop, bark, squint-smile) to abilities and dialogue; the collar glows in the Dream.
- [ ] Defeat path: Loyal Guardian triggers, then return to town with the Journal intact.
- [ ] Settings: quality tiers, sound, reduced motion, performance overlay.
- [ ] Rotate to landscape: layout and camera remain usable.
- [ ] Spot-check new text against `docs/STYLE_GUIDE.md` (plain words, short lines).

## Not yet covered
Real-device performance, screen-reader pass, localisation, audio mixing, Android/iOS packaged builds. `CombatEngine.hitHint()` is covered by `tests/battle_hints.test.ts`; the look and feel of the battle screen is checked by the e2e screenshots and by hand. See KNOWN_ISSUES.md.

## QA review log
**Review 1 (independent QA agent):** 5 confirmed defects, all fixed with regression tests.
1. The Spark card's own stop-move effect pre-empted the Timing reaction, so the Hollow King's Timing weakness could never be confirmed.
2. Loyal Guardian's 12 Block was wiped at the start of the next turn.
3. Boss phases could go backwards when healing raised HP.
4. After a normal win against the goose, the sprite Clue, `kr7_flicker` and the Fix-Everything Hammer recipe became permanently missable.
5. A battle saved during the victory banner could not be finished on reload.

## Continuous integration
`.github/workflows/ci.yml` runs on every push and pull request: typecheck → tests → production build → e2e playthrough (Playwright Chromium), and uploads screenshots. First run on GitHub: all green, including the browser playthrough (≈3 min).
