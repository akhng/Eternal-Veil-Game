# Asset Pipeline

## Today (v1.0)
- **No binary assets.** Characters, enemies and places are generated in code (`src/render/models`, `src/render/environments.ts`): toon materials with a 3-step ramp, inverted-hull ink outlines, canvas-generated textures (windows with warm light, everyday shop signs such as NOODLES, CAFÉ, LAUNDRY and BAKERY, ground cracks, sky gradient), instanced lanterns, and point/line particles.
- **Town look:** low buildings, warm window light and distant hills. Downtown (`aether_spire`) keeps the office towers instead of hills.
- Audio is synthesised at runtime (WebAudio): ambient beds per world, **generative music** (`src/audio/music.ts`, four moods: Awake, the Dream, The Lantern, battle) and SFX, including battle sounds for big hits (`crit`), blocks (`block`) and the start of your turn (`turn`). The composer is deterministic per bar and unit-tested.
- App icons (`public/icon-192.png`, `icon-512.png`) are generated; the PWA manifest and service worker are in `public/`.
- Text on signs uses system fonts (including CJK) via canvas.

## Target pipeline (Phase 6)
1. **Characters:** DCC (Blender) → glTF 2.0 (`.glb`) with a skinned rig, 15–25k triangles per hero and 5–10k per NPC, 1–2 materials using the toon ramp and outline shader, shape keys for facial expressions. Loaded through the same `Model` interface (`animate`, `react`), so gameplay code does not change.
2. **Textures:** KTX2/Basis Universal (ETC1S for colour, UASTC for normals); max 1024² on mobile, 2048² on the high tier.
3. **Geometry:** Draco or meshopt compression; LODs for environment kits.
4. **Animation:** glTF clips (idle, walk, cast, hit, victory and per-character signatures) driven by `THREE.AnimationMixer`.
5. **Audio:** composed beds per Dream place (OGG/AAC), streamed; SFX as small sprites.
6. **Loading:** per-zone asset bundles with lazy loading; the Dream bundle is preloaded while the player is near a door to the Dream.
7. **Validation:** a CI script to check triangle, texture-size and draw-call budgets per asset.

## Native packaging (Capacitor)
`capacitor.config.json` is in the repository (app id `com.eternalveil.game`, web dir `dist`). The native projects are not generated here, because that needs the Android SDK and Xcode. On a build machine:
```bash
npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap add android && npx cap add ios
npm run cap:sync        # build the web app and copy it into both native projects
```
The service worker is not registered inside a native shell. Save data should move to Capacitor Preferences there (KNOWN_ISSUES #11).
