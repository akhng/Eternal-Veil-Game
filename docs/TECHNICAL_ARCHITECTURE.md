# Technical Architecture

## Engine decision (see DECISION_LOG D-001)
**TypeScript + Three.js + Vite**, with **Capacitor** planned for Android/iOS packaging (Phase 6).

The repository was empty, so there was no existing engine to preserve. Unity, Unreal and Godot were evaluated:
- **Unity/Unreal**: the strongest mobile 3D pipelines, but they cannot be built, run or tested in this development environment, so every system would ship unverified.
- **Godot 4**: viable, but its mobile web export and headless testing are weaker for this workflow.
- **Three.js**: real 3D (toon shading, instancing, particles, glTF), runs on every phone browser, wraps into native apps with Capacitor, and lets every system be unit- and e2e-tested here.

**Risk accepted:** a WebView will not match Unity/Unreal's top-end mobile rendering. Mitigation: the game logic is a pure TypeScript core with no rendering dependency. If a native engine becomes necessary, the rules (battle, four weaknesses, Finds, Fix-It Bench, save format, relationships, story) port as a module or a design reference, and only `src/render` and `src/ui` are replaced.

## Layers
```
src/
  core/      types, deterministic RNG, event bus, GameState + versioned save system
  data/      ALL content: elements, cards, combos, enemies, evidence, items, loot, recipes,
             world (zones, POIs, encounters, scenes, quest), mochi, identity, characters,
             minigames (deductions, gambits), puzzles
  data/packs/ one file per Dream place/town district/cast, merged into the registries (ContentPack)
  data/story.ts endings, epilogues, story quests
  systems/   pure rules — combat/{CombatEngine, synergy, weakness}, archive, progression,
             loot, equipment, forge, relationships, narrative, conditions, living, endings,
             minigames/logic
  game/      Session: the single orchestrator of the loop (no DOM) — headless-testable
  render/    Three.js renderer, environments, procedural toon models, quality tiers
  ui/        DOM overlay UI, dialogue, battle screen (UI.ts renderCombat), Finds, journal, mini-games
  audio/     procedural WebAudio beds, generative music (music.ts), SFX
public/      PWA manifest, icons, service worker
tests/       Vitest unit/system/loop/balance tests, plain-words scan (plainwords.test.ts) + a combat bot
e2e/         Playwright playthrough in a phone viewport (real taps)
```
Systems communicate through the `EventBus`. The UI renders from state and calls Session/engine methods; it never mutates rules directly. Battle feedback is driven by events (`damage` now carries `mult`, plus `combo`, `cardPlayed`, `mochi`…); read-only queries such as `CombatEngine.hitHint()` let the UI show hints without touching rules.

Player-facing names live only in `src/data` strings and UI labels; ids, flags and type names (e.g. `veil`, `kasumi`, `resonance`, `switchReality`, `fracture`) keep their original names. See `docs/STYLE_GUIDE.md`.

## Module map (requested → implemented)
Game state ✅ · World/environment ✅ · Player controller ✅ (2D path map, `systems/map.ts`; tap-to-move retired in D-030) · Exploration ✅ · Encounters ✅ · Battle ✅ · Card registry ✅ · Combos (`synergy.ts`) ✅ · Daydream/Wake up (`switchReality`) ✅ · Enemy AI ✅ (data-driven patterns, phases, winding up, reactions) · Four weaknesses (`weakness.ts`) ✅ · Notebook (`archive.ts`) ✅ · Friends (companions: recruit, active friend, friends in battle, levels) ✅ · Relationships ✅ · Waking up ✅ · Mochi ✅ · Finds (`loot.ts`) ✅ · Inventory/Equipment ✅ · Fix-It Bench (`forge.ts`) ✅ · Quests ✅ (main chain + personal + story quests) · The Lantern ✅ (room banter queue) · Endings ✅ · Narrative ✅ · Save/load ✅ · Audio ✅ (procedural SFX + generative music) · Settings ✅ · Diagnostics ◐ (perf overlay `?debug`).

## Persistence
`SaveSystem` stores a checksummed envelope (FNV-1a) in localStorage (Capacitor Preferences later). It keeps a rolling backup of the last good save, recovers from a corrupt primary, migrates versions (v1→v4 implemented and tested), and saves after every meaningful action, on `pagehide` and on `visibilitychange`. The **entire combat state is serialisable**, so a battle interrupted by an app kill resumes exactly.

## Conventions
- Strict TypeScript; no `any` in game logic.
- Content goes in data, never in `if (enemy.id === …)`.
- Rules are pure and deterministic given an RNG state, so tests seed everything.
- UI elements that tests use carry `data-testid`.

## Build and delivery
- `vite build` emits three chunks: engine/UI, `content` (all of `src/data`), and `three`.
- Production builds expose no test hooks; `core/testhooks.ts` enables them only in dev or with `?e2e`.
- The service worker is registered only in production, over http(s), outside Capacitor and outside e2e runs.
- CI: `.github/workflows/ci.yml`.
