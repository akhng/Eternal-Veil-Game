# Known Issues and Technical Risks

## Defects / limitations (slice)
1. **Balance tuned against a bot.** A near-optimal bot wins against the boss with ~78–90% HP left; humans will find it harder, but it may still be too easy for experienced players. Needs human playtests.
2. **Performance has not been measured on real devices.** All numbers come from SwiftShader in headless Chromium (fps meaningless). Draw-call and triangle counts are reported by the e2e run.
3. **Character art is procedural.** Readable and charming, but not AAA. Dialogue portraits are emoji placeholders.
4. ~~Living Treasures do not grow~~ — fixed in Phase 2 (`systems/living.ts`).
5. ~~Ultimate Cuteness not implemented~~ — implemented in Phase 2. It unlocks with the story flag `mochi_ultimate` (Phase 5) or at level 6.
6. Content not yet built is tracked in the roadmap. Kurogane Undercity and the Floating Gardens remain designed only.
7. **Audio is procedural synthesis.** No composed music or voice.
8. **Accessibility**: large touch targets, reduced-motion and aria-labels on cards exist; there is no screen-reader pass, no colour-blind palette for elements and no text scaling setting yet.
9. **Landscape/desktop**: playable, with less polish than portrait.
10. **Packaging**: no Capacitor project yet; it runs as a web app and is installable via the manifest. Android/iOS builds are Phase 6.
11. **Save storage** uses localStorage; it should move to Capacitor Preferences/Filesystem on native to avoid WebView storage eviction.
12. **Mochi Discovery / Neural Breach** expose their answer on `window` for automated tests. Strip this in production builds.

13. **From the QA review:**
    - Fixed in Phase 2: Exposed is now spent only by a hit that lands; a failed encounter mini-game is offered again; replaced gear can be archived from the new Gear bag.
    - Still open: Lucky Sniff's preview ignores an imminent phase change.
14. **Companions use procedural "person" models.** Their battle animations are a generic cast/hop, not character-specific choreography.

15. **Realm balance is on the easy side.** Every realm boss is beaten by the bot 10/10 informed and uninformed at level 4, ending around 80–90% HP. The starter deck has no Void, Aether, Blood or Radiance cards, so several Origin Fractures are only reachable once you have collected realm cards. Needs human tuning.
16. **Render resources after zone changes.** In the e2e zone tour, geometry and texture counts rise after visiting every theme (419 → ~580 geometries). The renderer keeps only two environments loaded; the remaining growth needs a disposal audit (Phase 6).
17. **Ending cinematics are dialogue scenes.** There are no bespoke ending set pieces yet.
18. **Bundle size.** The game bundle is ~450 KB (143 KB gzip) plus Three.js; content is not yet code-split per realm.

## Technical risks
See the risk register in DEVELOPMENT_ROADMAP.md.
