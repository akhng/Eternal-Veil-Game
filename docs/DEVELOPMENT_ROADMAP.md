# Development Roadmap

Legend: ✅ done and tested · ◐ partially done · ☐ not started

## Phase 0 — Assessment and foundation ✅
Repository inspected (empty), engine selected (D-001), architecture, conventions, test and build procedures, risk register (below).

## Phase 1 — Playable vertical slice ✅
One town street (Lantern Street) ✅ · one Dream place ✅ · you ✅ · Mochi ✅ · one enemy (the Park Warden Goose) ✅ · one boss (the Hollow King, 2 phases) ✅ · 3 cards and 3 elements ✅ (+3 evolutions, +1 boss card) · Daydream/Wake up (`switchReality`) ✅ · combos ✅ · four-weakness discovery ✅ · mini-games ✅ (2) · battle ✅ · Finds reveal ✅ · Use it/Recycle ✅ · progression ✅ · save/load ✅.

## Phase 2 — Core RPG systems ✅
All 8 elements playable ✅ (5 earned in the Dream, each with a card and an evolution; 20 combos) · card registry ✅ · evolution ✅ · Combo Book ✅ · four weaknesses ✅ · enemy AI ✅ (patterns, phases, winding up, reactions, **adaptive**) · friends in battle ✅ (passive, cooldown ability, signature cards, signature combo, bond upgrade at Trust, personal level) · Mochi abilities ✅ (7/7 incl. Ultimate Cuteness) · equipment ✅ (Gear bag: equip/recycle) · Finds engine ✅ · Fix-It Bench ✅ · Personality ✅ · Growing keepsakes ✅ · content packs ✅ · the Whispering Woods ✅.

## Phase 3 — Two worlds ✅
All **seven Dream places** ✅ (the Kingdom of Ash, the Whispering Woods, the Upside-Down City, the Drowned Palace, the Starlit Stage, the Frozen Clocktower, the Land of Lost Things), each with its own look, a standard enemy, a unique boss with all four weaknesses, an Awake Clue, a puzzle and an optional mini-game · **four town places** ✅ (Lantern Street, Market Square, Downtown, The Lantern) · all **six mini-game families** ✅ (Quick Fix, Sniff Hunt, Put It Together, Line It Up, Follow the Trail, Talk It Out) · balance tests per place (informed and uninformed) ✅ · content built in parallel by four agents to one brief, then integrated and reviewed.

## Phase 4 — Friends and relationships ✅
Relationship engine ✅ · waking up ✅ (6 of 6: the Gentleman, Ivy Sato, Itsuki Mori, Mirei Tsukishiro, Lumi, Kenji Okabe) · Dream friends ✅ (7 of 7: Seraphine, Elara, Kael, Nerissa, Orion, Isolde, Vesper) · **The Lantern** ✅ (9 rooms, friends shown as they join, 31 independent interactions) · personal quests ✅ (every friend) · relationship-based variation ✅ · optional, implicit romance through scene replies ✅ (friendship reply always at least as rewarding; tested).

## Phase 5 — Story and cinematics ✅
Main story from Lantern Street to the Heart of ECHO ✅ · the parent mystery ✅ · ECHO ✅ · Mochi's origin (and Ultimate Cuteness unlock) ✅ · the Seven Gifts ✅ · five endings incl. the secret Imperfect Miracle ✅ · relationship-aware epilogues ✅ · Mochi present in every ending (tested).

## Phase 6 — Production quality ◐ (code-complete; hardware gates open)
Accessibility settings ✅ (text size, high contrast, colour assist, reduced motion, sound/music) · generative music ✅ · GPU-resource disposal fixed, with a render budget enforced in e2e ✅ · content code-split ✅ · PWA (icons, service worker, offline) ✅ · CI (GitHub Actions: typecheck, tests, build, e2e) ✅ · Capacitor config ✅ · test hooks stripped from production ✅ · QA defect (Lucky Sniff preview) fixed ✅ · docs pass ✅.
Not possible in this environment: authored glTF characters and composed music (need artists), real-device profiling (needs hardware), generating and signing the Android/iOS projects (need SDKs). See KNOWN_ISSUES.

## Phase 7 — Playtest response ✅
Feedback: *"too many cyberpunk terms in both the story and the game mechanics"* and *"the card battle is not engaging enough"*.
- **Everyday re-theme** ✅ (D-028): an ordinary seaside town and a magical Dream; every name, mechanic label and line rewritten in plain words to `docs/STYLE_GUIDE.md`; title-screen tagline "A seaside town that forgot · a dream that remembers"; town visuals with everyday shop signs, warm window light, low buildings and distant hills (Downtown keeps its office towers); `tests/plainwords.test.ts` guards it.
- **Battle overhaul** ✅ (D-029): plain-words move bubble with a "can stop it" hint, icon-first cards, card tags (✋ STOPS IT, ✨ combo, 💥 GREAT MATCH, 😐 WEAK, 💚 HEALS IT) from the pure `CombatEngine.hitHint()`, floating damage numbers, 3-level screen shake, hit-stop, flying cards, COMBO!/NEW COMBO! banners, new sounds, an enemy turn that plays out over about a second, a hidden battle log (📜), a pulsing End Turn, three non-blocking first-battle tips (`tut_battle`) and friendly status chips. Details in `docs/RESONANCE_ENGINE.md`.
- **2D path map** ✅ (D-030): second playtest said walking between 3D waypoints was confusing and the goal unclear. Exploration is now a Slay-the-Spire-style branching map per place (`src/systems/map.ts`, drawn by `UI.renderMap()`): entrance and ways back at the bottom, calm stops then challenges in rows, the boss and new places at the top, lines showing where each stop leads, a star on a good next stop, a lock on stops you can't reach yet, and a compass goal line. The 3D place stays as a dimmed backdrop; battles stay 3D. `tests/map.test.ts` checks every place's map can always be finished.
- **Grown-up tone and tarot emblems** ✅ (D-031): third playtest said the game felt childish and the map was too wordy. Every name, skill, item and line is rewritten to `docs/STYLE_GUIDE.md` v3, with skill and item descriptions that state exact numbers and explain each status. Emoji are replaced by a vector emblem set in tarot-card frames (`src/ui/emblems.ts`): map stops are small tarot cards with a 1–3 word name, the goal is a compass line, battle cards show element emblem + symbol numbers, enemy moves show an emblem card and a big number, statuses are emblem chips (tap for the rule). Hold any card to see it as a large tarot card with full rules. New palette (dark lacquer and gilt) and serif type. `tests/plainwords.test.ts` now also bans childish words.

## Next milestone (recommended)
Human playtests of the new battle screen and difficulty (the bot wins too easily), profiling on real devices, and the art pass (authored glTF characters replacing the procedural ones through the `Model` interface).

## Risk register
| Risk | Impact | Mitigation |
|---|---|---|
| WebView rendering ceiling vs native engines | High | Pure-TS rules core is portable; profile early on real devices; budgets in MOBILE_PERFORMANCE.md |
| Procedural art is not AAA | High | Model interface lets authored glTF drop in; budget art in Phase 6 |
| Balance tuned against a bot | Medium | Human playtests; telemetry hooks in Session |
| Content scale (7 Dream places, ~20 characters) | High | Strict data-driven content; validation tests per profile |
| Jargon creeping back into text | Medium | `docs/STYLE_GUIDE.md`; `tests/plainwords.test.ts` scans all player-visible text |
| Scope creep in romance systems | Medium | Hard rules in COMPANION_AND_ROMANCE_SYSTEM.md, enforced by tests |
| Save corruption on mobile kills | Medium | Checksums, backup slot, migrations, save on pagehide (tested) |
