# Known Issues and Technical Risks

## Defects / limitations (slice)
1. **Balance tuned against a bot.** A near-optimal bot wins against the boss with ~78–90% HP left; humans will find it harder, but it may still be too easy for experienced players. Needs human playtests.
2. **Performance has not been measured on real devices.** All numbers come from SwiftShader in headless Chromium (fps meaningless). Draw-call and triangle counts are reported by the e2e run.
3. **Character art is procedural.** Readable and charming, but not AAA. Dialogue portraits are emoji placeholders.
4. ~~Living Treasures do not grow~~ — fixed in Phase 2 (`systems/living.ts`).
5. ~~Ultimate Cuteness not implemented~~ — implemented in Phase 2. It unlocks with the story flag `mochi_ultimate` (Phase 5) or at level 6.
6. Content not yet built is tracked in the roadmap. Kurogane Undercity and the Floating Gardens remain designed only.
7. **Audio is procedural synthesis.** Generative music and SFX; no composed score or voice acting.
8. **Accessibility**: text size, high contrast, colour assist, reduced motion and separate music/sound toggles are implemented. There has been no screen-reader pass yet; the 3D scene has no audio description.
9. **Landscape/desktop**: playable, with less polish than portrait.
10. **Packaging**: installable PWA with offline play. `capacitor.config.json` is ready, but the native Android/iOS projects have not been generated or signed (that needs the SDKs; see ASSET_PIPELINE.md).
11. **Save storage** uses localStorage; it should move to Capacitor Preferences/Filesystem on native to avoid WebView storage eviction.
12. ~~Test hooks on `window` in production~~: fixed. Hooks exist only in dev builds or with `?e2e` (`core/testhooks.ts`). They are absent in a normal production load (checked).

13. **From the QA review:**
    - Fixed in Phase 2: Exposed is now spent only by a hit that lands; a failed encounter mini-game is offered again; replaced gear can be archived from the new Gear bag.
    - Fixed in Phase 6: Lucky Sniff's preview now accounts for a phase change at the turn boundary and for delayed intents (`tests/phase6.test.ts` checks every enemy).
14. **Companions use procedural "person" models.** Their battle animations are a generic cast/hop, not character-specific choreography.

15. **Realm balance is on the easy side.** Every realm boss is beaten by the bot 10/10 informed and uninformed at level 4, ending around 80–90% HP. The starter deck has no Void, Aether, Blood or Radiance cards, so several Origin Fractures are only reachable once you have collected realm cards. Needs human tuning.
16. ~~Render resources after zone changes~~: fixed in Phase 6 (materials and textures are now disposed; the e2e run enforces a budget).
17. **Ending cinematics are dialogue scenes.** There are no bespoke ending set pieces yet.
18. **Bundle size.** Engine 52 KB gzip + content 93 KB gzip + three.js 128 KB gzip. Content is one chunk; per-realm lazy loading is possible but has not been done.

## Technical risks
See the risk register in DEVELOPMENT_ROADMAP.md.

## Not verified in this environment
- The GitHub Actions workflow is written but has not run here (it will run on the next push). The same steps pass locally.
- The service worker was checked in headless Chromium (registration, offline reload), not on iOS Safari.
