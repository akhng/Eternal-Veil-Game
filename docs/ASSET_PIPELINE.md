# Asset Pipeline

## Today (vertical slice)
- **No binary assets.** Characters, enemies and environments are generated in code (`src/render/models`, `src/render/environments.ts`): toon materials with a 3-step ramp, inverted-hull ink outlines, canvas-generated textures (windows, neon signs, ground fissures, sky gradient), instanced lanterns, and point/line particles.
- Audio is synthesised at runtime (WebAudio).
- Text in signs uses system CJK fonts via canvas.

## Target pipeline (Phase 6)
1. **Characters:** DCC (Blender) → glTF 2.0 (`.glb`) with a skinned rig, 15–25k triangles per hero and 5–10k per NPC, 1–2 materials using the toon ramp and outline shader, shape keys for facial expressions. Loaded through the same `Model` interface (`animate`, `react`), so gameplay code does not change.
2. **Textures:** KTX2/Basis Universal (ETC1S for colour, UASTC for normals); max 1024² on mobile, 2048² on the high tier.
3. **Geometry:** Draco or meshopt compression; LODs for environment kits.
4. **Animation:** glTF clips (idle, walk, cast, hit, victory and per-character signatures) driven by `THREE.AnimationMixer`.
5. **Audio:** composed per-realm beds (OGG/AAC), streamed; SFX as small sprites.
6. **Loading:** per-zone asset bundles with lazy loading; the Veil bundle is preloaded while the player is near a Tear.
7. **Validation:** a CI script to check triangle, texture-size and draw-call budgets per asset.
