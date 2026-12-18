# Decision Log

**D-001 — Engine: TypeScript + Three.js + Vite (+ Capacitor later).** The repository was empty. Unity and Unreal cannot be built or tested in this development environment, which would mean shipping unverified systems. Three.js gives real 3D on every phone and native packaging via Capacitor. The rules core stays engine-independent so this decision is reversible. *Revisit after real-device profiling in Phase 6.*

**D-002 — Rules are a pure, serialisable core.** All gameplay logic runs headless (Session + systems). Benefits: deterministic tests, a combat bot, balance simulations, and mid-battle save/resume.

**D-003 — Three slice elements: Ember, Frost, Volt.** They give three distinct pairwise combos, a clear Kasumi-9 (Volt) vs Veil (Ember/Frost) contrast, and a natural boss story (a king of fire who fears stillness).

**D-004 — The primary weakness gives a small "anomaly" bonus before it is understood.** The spec says primary weaknesses must stay hidden until earned, but should also reward experimentation. Accidental hits give ×1.15 and a cryptic hint. The full ×1.6, Exposed, and the Archive reveal require evidence.

**D-005 — The Origin action needs ALL evidence and consumes an element card.** This makes the deepest truth a tactical moment, not just a menu option, and ties the story to the card system.

**D-006 — Defeat is soft.** Loyal Guardian saves you once; full defeat returns you to the district with knowledge and card experience kept. This supports "understanding beats grinding".

**D-007 — Spirit and Divine kept as disciplines.** Preserved as `discipline` on cards and as advanced affinities of Verdance, Radiance and Aether, rather than as extra elements.

**D-008 — Mini-games attached to encounters are offered once per encounter until attempted; POI mini-games are repeatable.** This satisfies "max one before combat" and "never permanently missable".

**D-009 — Procedural toon art for the slice.** It avoids shipping placeholder binary assets and keeps the repository small. Each model exposes `animate`/`react`, which authored glTF assets will implement in Phase 6.

**D-010 — Tappable floating labels.** Playtesting (e2e) showed markers could sit under the HUD and become untappable. Labels are now large buttons, clamped below the HUD and de-overlapped every frame.

**D-011 — Combat camera cuts rather than pans.** Smooth easing into combat took seconds on slow GPUs and mis-framed the fight. Cinematic cuts on entering and leaving combat are both more readable and cheaper.

**D-012 — Content packs (Phase 2).** Each realm, district or cast is one file in `src/data/packs/` that is merged into the global registries at load time. Adding a realm means adding data, not engine code. `tests/content.test.ts` checks every reference in every pack.

**D-013 — Companions cannot be targeted or fall.** A companion's power is a cooldown ability, a passive, signature cards and a signature combination, not a second health bar. Battles stay readable on a phone, and protecting a companion never becomes a chore. Their relationship upgrade unlocks at *Trust*, a friendship stage, so equivalent power never requires romance.

**D-014 — Adaptive AI blunts, never hard-counters.** An adaptive enemy multiplies an over-used element by about 0.75, announces it, and shows an "adapted" chip. This rewards varied play without invalidating a build.

**D-015 — Delay works only once per intent; Blood can never kill you.** These two guards stop the Aether and Blood mechanics from creating stall loops or self-inflicted defeats.

**D-016 — Scene effects apply once.** A scene's effects (relationships, evidence) apply only the first time it is seen, unless it is marked `repeatEffects` (Mochi's harmless treats). This enforces the "no affection farming" rule in data.

**D-017 — Encounter mini-games stay on offer until they succeed.** This supersedes part of D-008. Still at most one per encounter start, always skippable, never required.

**D-018 — Realms built by parallel agents to one brief.** Four realm packs were written at the same time by separate agents, each owning one pack file and one test file, to a shared brief (four weakness layers, Kasumi clue, puzzle, optional mini-game, balance thresholds). Shared files were changed only by the integrator. The content test checks every cross-reference.

**D-019 — Romance is a reply, not a system.** A few Lantern scenes end with two optional replies. One may set `romance` (only for characters open to it, at Unspoken Feelings or deeper); the other is a friendship reply with an equal or larger relationship gain. There is no affection meter or dating loop, and companion power unlocks at Trust.

**D-020 — The Lantern is a queue of data, not a script.** Each room plays its first unseen interaction whose condition holds. New companions add interactions by adding data, so the hideout fills up as the cast grows.

**D-021 — Remembering is never required to progress.** Main-quest steps that ask you to help a boss remember also complete when you move on to the next realm. The six realm doors need six *defeats*, not resolutions. Only the secret ending asks for every truth.

**D-022 — Mochi is the seventh aspect, and is never spent.** The Kinship aspect lives in Mochi. The Imperfect Miracle *shares* it; no ending removes or sacrifices Mochi, and a test checks that every ending and epilogue includes Mochi.

**D-023 — The protagonist is addressed without gender.** Companions call the protagonist "kid", "family" or by name, never "brother" or "sister".

**D-024 — Generative music instead of loops.** With no audio files, a deterministic per-bar composer (mood → key, scale, progression, tempo) gives music that does not loop audibly and can be unit-tested. Authored music can replace it through the same `Audio` API.

**D-025 — Text scaling uses CSS zoom on text containers only.** Zooming the floating POI labels would scale their projected positions as well, so labels keep their size and the sheets, dialogue, toasts and objective scale instead.

**D-026 — Test hooks are opt-in at runtime.** End-to-end tests run against the real production build with `?e2e`, rather than a special test build. A normal production page load exposes nothing.

**D-027 — The service worker is network-first for pages.** A stale `index.html` after a deploy would load old chunks. Pages are network-first; hashed assets are cache-first.
