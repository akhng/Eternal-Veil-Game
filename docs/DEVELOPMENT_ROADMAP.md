# Development Roadmap

Legend: ✅ done and tested · ◐ partially done · ☐ not started

## Phase 0 — Assessment and foundation ✅
Repository inspected (empty), engine selected (D-001), architecture, conventions, test and build procedures, risk register (below).

## Phase 1 — Playable vertical slice ✅
One Kasumi-9 district ✅ · one Veil realm ✅ · protagonist ✅ · Mochi ✅ · one enemy (KR-7) ✅ · one boss (Hollow King, 2 phases) ✅ · 3 cards and 3 elements ✅ (+3 evolutions, +1 boss card) · Reality Weaving ✅ · combos ✅ · Fourfold discovery ✅ · mini-games ✅ (2) · combat ✅ · loot reveal ✅ · Adventure/Auto-Forge ✅ · progression ✅ · save/load ✅.

## Phase 2 — Core RPG systems ✅
All 8 elements playable ✅ (5 awakened through the realms, each with a card and an evolution; 20 combos) · card registry ✅ · evolution ✅ · Resonance Codex ✅ · Fourfold Matrix ✅ · enemy AI ✅ (patterns, phases, charging, reactions, **adaptive**) · companion combat ✅ (passive, cooldown ability, signature cards, signature combination, bond upgrade at Trust, personal level) · Mochi abilities ✅ (7/7 incl. Ultimate Cuteness) · equipment ✅ (Gear bag: equip/archive) · loot engine ✅ · Forge ✅ · Identity Matrix ✅ · Living Treasures ✅ · content packs ✅ · Living Forest realm ✅.

## Phase 3 — Dual-world adventure ☐
Remaining six Veil realms, more Kasumi-9 districts, the other four mini-game families (Echo Deduction, Resonance Align, Shadow Pursuit, Social Gambit), realm enemies and bosses, environmental puzzles.

## Phase 4 — Companions and relationships ◐
Relationship engine ✅ · Reawakening ✅ (1 of 6) · The Lantern ☐ · Veil sidekick cast ☐ (data stubs for 4) · personal quests ☐ · independent companion interactions ☐.

## Phase 5 — Story and cinematics ☐
Main story, parent mystery, ECHO, Mochi's origins, the seven aspects, five endings.

## Phase 6 — Production quality ☐
Authored glTF characters and animation, VFX, composed music, accessibility, real-device profiling, Capacitor Android/iOS builds, CI.

## Next milestone (recommended)
**Phase 2 completion:** companion combat (The Gentleman as the first playable companion, with 3 signature cards and one combination with Ember), Void and Aether as the next two elements (6 more combos become live), adaptive enemy AI, and a second Veil realm (Living Forest) to prove the content pipeline scales.

## Risk register
| Risk | Impact | Mitigation |
|---|---|---|
| WebView rendering ceiling vs native engines | High | Pure-TS rules core is portable; profile early on real devices; budgets in MOBILE_PERFORMANCE.md |
| Procedural art is not AAA | High | Model interface lets authored glTF drop in; budget art in Phase 6 |
| Balance tuned against a bot | Medium | Human playtests; telemetry hooks in Session |
| Content scale (7 realms, ~20 characters) | High | Strict data-driven content; validation tests per profile |
| Scope creep in romance systems | Medium | Hard rules in COMPANION_AND_ROMANCE_SYSTEM.md, enforced by tests |
| Save corruption on mobile kills | Medium | Checksums, backup slot, migrations, save on pagehide (tested) |
