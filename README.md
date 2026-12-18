# THE ETERNAL VEIL

A mobile-first cyberpunk fantasy RPG: strategic card combat across two overlapping realities, layered enemy weaknesses, companions, and Mochi.

**Status: v1.0.** Four Kasumi-9 locations, all seven Veil realms, 13 companions, the Lantern sanctuary, the main story and five endings (one secret). Installable as a PWA with offline play. See `docs/DEVELOPMENT_ROADMAP.md` and `docs/KNOWN_ISSUES.md`.

## Run
```bash
npm install
npm run dev        # http://localhost:5173 — open on your phone on the same network
```
Add `?debug` to the URL for the performance overlay.

## Test
```bash
npm test                          # 106 rule/system/content/balance/story tests
npm run build && npm run preview & # production build on :4173
npm run e2e                       # browser playthrough with real taps (Playwright; adds ?e2e)
npm run ci                        # typecheck + tests + build (GitHub Actions also runs the e2e)
```

## Layout
`src/data` (all content) · `src/systems` (pure rules) · `src/game/Session.ts` (loop orchestrator) · `src/render` (Three.js) · `src/ui` (DOM UI, mini-games) · `docs/` (design and technical documentation).

## Accessibility
Settings → Accessibility: text size (90–130%), high contrast, colour assist (element names and border patterns on cards). Also reduced motion, separate sound and music toggles, large touch targets and one-finger play.

## Mobile packaging
See `docs/ASSET_PIPELINE.md` → Native packaging (Capacitor).
