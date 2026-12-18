# Development Roadmap

Legend: ✅ done and tested · ◐ partially done · ☐ not started

## Phase 0 — Assessment and foundation ✅
Repository inspected (empty), engine selected (D-001), architecture, conventions, test and build procedures, risk register (below).

## Phase 1 — Playable vertical slice ✅
One Kasumi-9 district ✅ · one Veil realm ✅ · protagonist ✅ · Mochi ✅ · one enemy (KR-7) ✅ · one boss (Hollow King, 2 phases) ✅ · 3 cards and 3 elements ✅ (+3 evolutions, +1 boss card) · Reality Weaving ✅ · combos ✅ · Fourfold discovery ✅ · mini-games ✅ (2) · combat ✅ · loot reveal ✅ · Adventure/Auto-Forge ✅ · progression ✅ · save/load ✅.

## Phase 2 — Core RPG systems ✅
All 8 elements playable ✅ (5 awakened through the realms, each with a card and an evolution; 20 combos) · card registry ✅ · evolution ✅ · Resonance Codex ✅ · Fourfold Matrix ✅ · enemy AI ✅ (patterns, phases, charging, reactions, **adaptive**) · companion combat ✅ (passive, cooldown ability, signature cards, signature combination, bond upgrade at Trust, personal level) · Mochi abilities ✅ (7/7 incl. Ultimate Cuteness) · equipment ✅ (Gear bag: equip/archive) · loot engine ✅ · Forge ✅ · Identity Matrix ✅ · Living Treasures ✅ · content packs ✅ · Living Forest realm ✅.

## Phase 3 — Dual-world adventure ✅
All **seven Veil realms** ✅ (Kingdom of Ash, Living Forest, Shattered City, Drowned Kingdom, Astral Dominion, Frozen Expanse, Forgotten Realm), each with a themed environment, a standard enemy, a unique boss with all four weakness layers, a Kasumi-9 clue, an environmental puzzle and an optional mini-game · **four Kasumi-9 locations** ✅ (Lantern Row, Synapse Exchange, Aether Dynamics Spire, the Lantern) · all **six mini-game families** ✅ · balance tests per realm (informed and uninformed) ✅ · content built in parallel by four realm agents to one brief, then integrated and reviewed.

## Phase 4 — Companions and relationships ✅
Relationship engine ✅ · Reawakening ✅ (6 of 6: Gentleman, Botanist, Systems Engineer, Heiress, Influencer, Timekeeper) · Veil sidekicks ✅ (7 of 7: Seraphine, Elara, Kael, Nerissa, Orion, Isolde, Vesper) · **The Lantern** ✅ (9 rooms, companions shown as they join, 31 independent interactions) · personal quests ✅ (every companion) · relationship-based variation ✅ · optional, implicit romance through scene replies ✅ (friendship reply always at least as rewarding; tested).

## Phase 5 — Story and cinematics ✅
Main story chain from Lantern Row to the Heart of ECHO ✅ · the parent mystery ✅ · ECHO and ECHO Prime ✅ · Mochi's origin (and Ultimate Cuteness unlock) ✅ · the seven primordial aspects ✅ · five endings incl. the secret Imperfect Miracle ✅ · relationship-aware epilogues ✅ · Mochi present in every ending (tested).

## Phase 6 — Production quality ◐ (code-complete; hardware gates open)
Accessibility settings ✅ (text size, high contrast, colour assist, reduced motion, sound/music) · generative music ✅ · GPU-resource disposal fixed, with a render budget enforced in e2e ✅ · content code-split ✅ · PWA (icons, service worker, offline) ✅ · CI (GitHub Actions: typecheck, tests, build, e2e) ✅ · Capacitor config ✅ · test hooks stripped from production ✅ · QA defect (Lucky Sniff preview) fixed ✅ · docs pass ✅.
Not possible in this environment: authored glTF characters and composed music (need artists), real-device profiling (needs hardware), generating and signing the Android/iOS projects (needs SDKs). See KNOWN_ISSUES.

## Next milestone (recommended)
Human playtests to tune realm difficulty (the bot wins too easily), profiling on real devices, and the art pass (authored glTF characters replacing the procedural ones through the `Model` interface).

## Risk register
| Risk | Impact | Mitigation |
|---|---|---|
| WebView rendering ceiling vs native engines | High | Pure-TS rules core is portable; profile early on real devices; budgets in MOBILE_PERFORMANCE.md |
| Procedural art is not AAA | High | Model interface lets authored glTF drop in; budget art in Phase 6 |
| Balance tuned against a bot | Medium | Human playtests; telemetry hooks in Session |
| Content scale (7 realms, ~20 characters) | High | Strict data-driven content; validation tests per profile |
| Scope creep in romance systems | Medium | Hard rules in COMPANION_AND_ROMANCE_SYSTEM.md, enforced by tests |
| Save corruption on mobile kills | Medium | Checksums, backup slot, migrations, save on pagehide (tested) |
