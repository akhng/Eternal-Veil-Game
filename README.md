# THE ETERNAL VEIL

A mobile-first cyberpunk fantasy RPG: strategic card combat across two overlapping realities, layered enemy weaknesses, companions, and Mochi.

**Status: playable vertical slice** (Lantern Row in Kasumi-9 → the Kingdom of Ash in the Veil → the Hollow King → Reawakening). See `docs/DEVELOPMENT_ROADMAP.md`.

## Run
```bash
npm install
npm run dev        # http://localhost:5173 — open on your phone on the same network
```
Add `?debug` to the URL for the performance overlay.

## Test
```bash
npm test                          # 53 rule/system/loop/balance/regression tests
npm run build && npm run preview & # production build on :4173
npm run e2e                       # full browser playthrough with real taps (Playwright)
```

## Layout
`src/data` (all content) · `src/systems` (pure rules) · `src/game/Session.ts` (loop orchestrator) · `src/render` (Three.js) · `src/ui` (DOM UI, mini-games) · `docs/` (design and technical documentation).
