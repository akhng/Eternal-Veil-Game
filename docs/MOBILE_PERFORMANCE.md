# Mobile Performance

## Implemented
- **Quality tiers** (`src/render/quality.ts`): low / medium / high set pixel-ratio cap (1 / 1.5 / 2), antialias, rain count (250 / 600 / 1200), ember count (120 / 300 / 650), building and prop density.
- **Auto tier** from `hardwareConcurrency`, `deviceMemory` and screen size, then **adaptive downgrade** when the measured average stays below 35 fps over 120 frames.
- **Draw-call discipline:** cached shared materials, instanced lanterns, a single LineSegments for rain, a single Points for embers, blob shadows instead of shadow maps, at most 4 dynamic lights per Dream place.
- **Battery:** the render loop stops when the tab or app is hidden (`visibilitychange`); the save is flushed at the same time.
- **Bundle (v1.0, before the Phase 7 battle overhaul):** engine/UI 146 KB (52 KB gzip) + content 309 KB (93 KB gzip) + three.js 506 KB (128 KB gzip). Content is its own chunk, so a content-only update leaves the engine and three.js cached.
- **GPU resource disposal:** leaving a zone or rebuilding markers frees geometries, materials and canvas textures (`disposeObject` in `render/toon.ts`). Cached shared materials are kept. Before this fix, touring every zone grew the scene to ~580 geometries and 80 textures. It now stays at ~100 and ~10–15, and the e2e run fails if the budget is exceeded.
- **Offline:** a service worker (`public/sw.js`) caches the shell and hashed assets. Navigations are network-first, so new builds are picked up immediately.
- **Battle feedback is CSS/DOM only:** floating numbers, screen shake, hit-stop, the flying card and banners are short-lived DOM elements and CSS animations on the battle overlay, removed when they finish. They add no draw calls. With reduced motion on, shake, hit-stop and the flying card are skipped and the enemy turn runs in ~0.25 s instead of ~1 s.
- **Diagnostics overlay:** add `?debug` to the URL, or use Settings → Performance overlay. Shows fps, draw calls, triangles, geometries, textures and JS heap.

## Not yet measured on hardware
All measurements so far come from headless Chromium using **SwiftShader (software GL)**, which says nothing about real GPU performance. Real-device profiling (mid-range Android, e.g. Snapdragon 7-series, and iPhone 12-class) is a Phase 6 gate. Targets: 60 fps high / 30 fps stable low, under 250 MB memory, under 3 s to interactive on 4G.

## Measured frame budget (e2e run, Lantern Street after touring all 11 zones, iPhone 13 viewport)
| Tier | Draw calls | Triangles | Geometries | Textures |
|---|---|---|---|---|
| low | 125 | ~31k | 95 | 10 |
| high | 148 | ~31k | 105 | 14 |

Budget enforced by the e2e run: ≤250 draw calls, ≤120k triangles, ≤250 geometries, ≤60 textures.

Draw calls are dominated by the many small meshes in the procedural characters and props, and by ink outlines (one extra draw per outlined mesh). Authored, merged glTF characters in Phase 6 should cut this by more than half. Triangle counts are far below mobile limits.

## Known hotspots to watch
- Per-frame CPU updates of rain and ember buffers: move them to vertex-shader animation if profiling flags them.
- Canvas-texture creation at environment build time (one-off, ~20 textures).
- ACES tone mapping costs a little fill rate on low-end GPUs; consider disabling it on the low tier.
