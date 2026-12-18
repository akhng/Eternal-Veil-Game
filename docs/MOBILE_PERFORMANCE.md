# Mobile Performance

## Implemented
- **Quality tiers** (`src/render/quality.ts`): low / medium / high set pixel-ratio cap (1 / 1.5 / 2), antialias, rain count (250 / 600 / 1200), ember count (120 / 300 / 650), building and prop density.
- **Auto tier** from `hardwareConcurrency`, `deviceMemory` and screen size, then **adaptive downgrade** when the measured average stays below 35 fps over 120 frames.
- **Draw-call discipline:** cached shared materials, instanced lanterns, a single LineSegments for rain, a single Points for embers, blob shadows instead of shadow maps, at most 4 dynamic lights per realm.
- **Battery:** the render loop stops when the tab or app is hidden (`visibilitychange`); the save is flushed at the same time.
- **Bundle:** game code ~141 KB (50 KB gzip) + three.js chunk ~505 KB (127 KB gzip).
- **Diagnostics overlay:** add `?debug` to the URL, or use Settings → Performance overlay. Shows fps, draw calls, triangles, geometries, textures and JS heap.

## Not yet measured on hardware
All measurements so far come from headless Chromium using **SwiftShader (software GL)**, which says nothing about real GPU performance. Real-device profiling (mid-range Android, e.g. Snapdragon 7-series, and iPhone 12-class) is a Phase 6 gate. Targets: 60 fps high / 30 fps stable low, under 250 MB memory, under 3 s to interactive on 4G.

## Measured frame budget (e2e run, Kingdom of Ash after the boss, iPhone 13 viewport)
| Tier | Draw calls | Triangles | Geometries | Textures |
|---|---|---|---|---|
| low | 125 | ~31k | 358 | 14 |
| high | 143 | ~31k | 327 | 28 |

Draw calls are dominated by the many small meshes in the procedural characters and props, and by ink outlines (one extra draw per outlined mesh). Authored, merged glTF characters in Phase 6 should cut this by more than half. Triangle counts are far below mobile limits.

## Known hotspots to watch
- Per-frame CPU updates of rain and ember buffers: move them to vertex-shader animation if profiling flags them.
- Canvas-texture creation at environment build time (one-off, ~20 textures).
- ACES tone mapping costs a little fill rate on low-end GPUs; consider disabling it on the low tier.
