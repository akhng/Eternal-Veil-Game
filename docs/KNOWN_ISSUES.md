# Known Issues and Technical Risks

## Defects / limitations (slice)
1. **Balance tuned against a bot.** A near-optimal bot wins against the boss with ~78–90% HP left; humans will find it harder, but it may still be too easy for experienced players. Needs human playtests.
2. **Performance has not been measured on real devices.** All numbers come from SwiftShader in headless Chromium (fps meaningless). Draw-call and triangle counts are reported by the e2e run.
3. **Character art is procedural.** Readable and charming, but not AAA. Dialogue portraits are emoji placeholders.
4. **Living Treasures do not grow yet.** `Mochi's Promise` has `living` metadata, but no growth logic.
5. **Ultimate Cuteness** is listed and clearly marked *locked* (unlock level 6). Its effect is not implemented.
6. **Companion combat, The Lantern, five more Reawakenings, the other six realms, four mini-game families, endings**: not implemented (see roadmap). The data stubs for Seraphine, Elara and Kael are not reachable in play.
7. **Audio is procedural synthesis.** No composed music or voice.
8. **Accessibility**: large touch targets, reduced-motion and aria-labels on cards exist; there is no screen-reader pass, no colour-blind palette for elements and no text scaling setting yet.
9. **Landscape/desktop**: playable, with less polish than portrait.
10. **Packaging**: no Capacitor project yet; it runs as a web app and is installable via the manifest. Android/iOS builds are Phase 6.
11. **Save storage** uses localStorage; it should move to Capacitor Preferences/Filesystem on native to avoid WebView storage eviction.
12. **Mochi Discovery / Neural Breach** expose their answer on `window` for automated tests. Strip this in production builds.

13. **Minor, from QA review (open):** Exposed is consumed even when Block soaks the whole hit. Lucky Sniff's preview ignores an imminent phase change. A failed encounter mini-game is not offered again (its clue has other sources). Gear replaced via "Adventure: Equip" stays in the inventory unarchived, and the Forge never touches it.

## Technical risks
See the risk register in DEVELOPMENT_ROADMAP.md.
