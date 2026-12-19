# THE ETERNAL VEIL

*A seaside town that forgot · a dream that remembers.*

A mobile-first RPG about everyday life and the dreams under it: card battles you win by understanding what is really wrong, two sides to every place (Awake and the Dream), friends to help, and your puppy Mochi.

**Status: v1.0.** Four places in town (Lantern Street, Market Square, Downtown and The Lantern), all seven Dream places, 13 friends, the main story and five endings (one secret). Installable as a PWA with offline play. See `docs/DEVELOPMENT_ROADMAP.md` and `docs/KNOWN_ISSUES.md`.

## Run
```bash
npm install
npm run dev        # http://localhost:5173 — open on your phone on the same network
```
Add `?debug` to the URL for the performance overlay.

## Test
```bash
npm test                          # 121 tests in 18 files: rules, systems, content, balance, story, plain words
npm run build && npm run preview & # production build on :4173
npm run e2e                       # browser playthrough with real taps (Playwright; adds ?e2e)
npm run ci                        # typecheck + tests + build (GitHub Actions also runs the e2e)
```
`tests/plainwords.test.ts` scans all player-visible text (including memory lines inside effects) for banned jargon; see `docs/STYLE_GUIDE.md`.

## Layout
`src/data` (all content) · `src/systems` (pure rules) · `src/game/Session.ts` (loop orchestrator) · `src/render` (Three.js) · `src/ui` (DOM UI, mini-games) · `docs/` (design and technical documentation).

## Docs
- `docs/STYLE_GUIDE.md`: **the name map and tone rules** (read first; every content file follows it)
- `docs/GAME_VISION.md`, `docs/GAME_DESIGN_DOCUMENT.md` (design index), `docs/GAMEPLAY_LOOP.md`
- `docs/RESONANCE_ENGINE.md` (the card battle and its UI), `docs/CARD_SYSTEM.md`, `docs/FOURFOLD_WEAKNESS_MATRIX.md` (Clues and the four weaknesses)
- `docs/LOOT_AND_EQUIPMENT.md` (Finds), `docs/ETERNAL_FORGE.md` (the Fix-It Bench)
- `docs/WORLD_AND_LORE.md`, `docs/CHARACTER_BIBLE.md`, `docs/COMPANION_AND_ROMANCE_SYSTEM.md`
- `docs/TECHNICAL_ARCHITECTURE.md`, `docs/MOBILE_PERFORMANCE.md`, `docs/ASSET_PIPELINE.md`
- `docs/QA_TEST_PLAN.md`, `docs/KNOWN_ISSUES.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/DECISION_LOG.md`

## Accessibility
Settings → Accessibility: text size (90–130%), high contrast, colour assist (element names and border patterns on cards). Also reduced motion (turns off screen shake, hit-stop and battle animations), separate sound and music toggles, large touch targets and one-finger play.

## Mobile packaging
See `docs/ASSET_PIPELINE.md` → Native packaging (Capacitor).
