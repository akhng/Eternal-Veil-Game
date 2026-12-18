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
