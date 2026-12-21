# Decision Log

**D-001 — Engine: TypeScript + Three.js + Vite (+ Capacitor later).** The repository was empty. Unity and Unreal cannot be built or tested in this development environment, which would mean shipping unverified systems. Three.js gives real 3D on every phone and native packaging via Capacitor. The rules core stays engine-independent so this decision is reversible. *Revisit after real-device profiling in Phase 6.*

**D-002 — Rules are a pure, serialisable core.** All gameplay logic runs headless (Session + systems). Benefits: deterministic tests, a combat bot, balance simulations, and mid-battle save/resume.

**D-003 — Three starter elements: Warmth ☕, Calm 🧊, Spark ⚡ (`ember`, `frost`, `volt`).** They give three distinct pairwise combos, a clear Awake (Spark) vs Dream (Warmth/Calm) contrast, and a natural boss story (a king of fire who fears stillness).

**D-004 — The Secret weakness (`primary`) gives a small bonus before it is understood.** Secret weaknesses must stay hidden until earned, but experimenting should still pay. Accidental hits give ×1.15 (`ANOMALY_MULT`) and a "Huh?" hint. The full ×1.6, Off guard, and the Notebook entry require Clues.

**D-005 — The Breakthrough (origin action, `fracture`) needs ALL its Clues and uses up an element card.** This makes the deepest truth a tactical moment, not just a menu option, and ties the story to the card system.

**D-006 — Defeat is soft.** Loyal Guardian saves you once; full defeat returns you to town with knowledge and card experience kept. This supports "understanding beats grinding".

**D-007 — Spirit and Divine kept as disciplines.** Kept as `discipline` on cards and as advanced affinities of Growth, Joy and Patience, rather than as extra elements.

**D-008 — Mini-games attached to encounters are offered once per encounter until attempted; POI mini-games are repeatable.** This satisfies "max one before combat" and "never permanently missable".

**D-009 — Procedural toon art for the slice.** It avoids shipping placeholder binary assets and keeps the repository small. Each model exposes `animate`/`react`, which authored glTF assets will implement in Phase 6.

**D-010 — Tappable floating labels** *(superseded by D-030: the 2D map replaced the floating labels).* Playtesting (e2e) showed markers could sit under the HUD and become untappable. Labels are now large buttons, clamped below the HUD and de-overlapped every frame.

**D-011 — Combat camera cuts rather than pans.** Smooth easing into combat took seconds on slow GPUs and mis-framed the fight. Cinematic cuts on entering and leaving combat are both more readable and cheaper.

**D-012 — Content packs (Phase 2).** Each Dream place, town district or cast is one file in `src/data/packs/` that is merged into the global registries at load time. Adding a place means adding data, not engine code. `tests/content.test.ts` checks every reference in every pack.

**D-013 — Friends cannot be targeted or fall.** A friend's power is a cooldown ability, a passive, signature cards and a signature combination, not a second health bar. Battles stay readable on a phone, and protecting a friend never becomes a chore. Their relationship upgrade unlocks at *Trust*, a friendship stage, so equivalent power never requires romance.

**D-014 — Adaptive AI blunts, never hard-counters.** An adaptive enemy multiplies an over-used element by about 0.75, announces it ("got used to ☕ Warmth. Mix it up!"), and shows a "🙅 Used to" chip. This rewards varied play without invalidating a build.

**D-015 — Delay works only once per enemy move; Kindness can never knock you out.** These two guards stop the Patience (`aether`) and Kindness (`blood`) mechanics from creating stall loops or self-inflicted defeats.

**D-016 — Scene effects apply once.** A scene's effects (relationships, Clues) apply only the first time it is seen, unless it is marked `repeatEffects` (Mochi's harmless treats). This enforces the "no affection farming" rule in data.

**D-017 — Encounter mini-games stay on offer until they succeed.** This supersedes part of D-008. Still at most one per encounter start, always skippable, never required.

**D-018 — Dream places built by parallel agents to one brief.** Four packs were written at the same time by separate agents, each owning one pack file and one test file, to a shared brief (four weaknesses, an Awake Clue, puzzle, optional mini-game, balance thresholds). Shared files were changed only by the integrator. The content test checks every cross-reference.

**D-019 — Romance is a reply, not a system.** A few Lantern scenes end with two optional replies. One may set `romance` (only for characters open to it, at Unspoken Feelings or deeper); the other is a friendship reply with an equal or larger relationship gain. There is no affection meter or dating loop, and friend power unlocks at Trust.

**D-020 — The Lantern is a queue of data, not a script.** Each room plays its first unseen interaction whose condition holds. New friends add interactions by adding data, so the hideout fills up as the cast grows.

**D-021 — Making peace is never required to progress.** Main-quest steps that ask you to help a boss remember also complete when you move on to the next Dream place. The door to the Land of Lost Things needs six *defeats*, not six peaces. Only the secret ending asks for every truth.

**D-022 — Mochi is the seventh Gift, and is never spent.** The Gift of Family (`kinship`) lives in Mochi. The Imperfect Miracle *shares* it; no ending removes or sacrifices Mochi, and a test checks that every ending and epilogue includes Mochi.

**D-023 — The protagonist is addressed without gender.** Friends call the protagonist "kid", "family" or by name, never "brother" or "sister".

**D-024 — Generative music instead of loops.** With no audio files, a deterministic per-bar composer (mood → key, scale, progression, tempo) gives music that does not loop audibly and can be unit-tested. Authored music can replace it through the same `Audio` API.

**D-025 — Text scaling uses CSS zoom on text containers only.** Zooming the floating POI labels would scale their projected positions as well, so labels keep their size and the sheets, dialogue, toasts and objective scale instead.

**D-026 — Test hooks are opt-in at runtime.** End-to-end tests run against the real production build with `?e2e`, rather than a special test build. A normal production page load exposes nothing.

**D-027 — The service worker is network-first for pages.** A stale `index.html` after a deploy would load old chunks. Pages are network-first; hashed assets are cache-first.

**D-028 — Everyday re-theme, enforced by a test.** Playtesters said there were "too many cyberpunk terms in both the story and the game mechanics". The game now takes place in an ordinary seaside town and a magical Dream, with plain player-facing names for every mechanic. `docs/STYLE_GUIDE.md` is the single source of truth for names and tone. Ids, flags and numbers never changed, so saves and tests stay valid. `tests/plainwords.test.ts` fails if banned jargon appears in any player-visible text.

**D-031 — Grown-up tone and tarot emblems.** The third playtest said the game "feels very childish" and the map had "too much text". We kept the story and the modern town but rewrote every name, skill, item and line in a grown-up fantasy voice (STYLE_GUIDE v3: Dreamwalk/Return, Journal, Grimoire, the Forge, Spoils, Weakness/Opening/Hidden Weakness/Root, Release, the Seven Virtues). Skill and item text now states exactly what happens, with numbers and a short note on each status, and it matches the effects. All emoji in the interface were replaced by one hand-drawn vector emblem set (`src/ui/emblems.ts`) shown inside small tarot-card frames: map stops, card elements, effect numbers, enemy moves, statuses, loot slots, portraits and buttons. Text moved behind a hold: holding a card shows it as a large tarot card with both sides, every status rule and its memory. Mochi stays a playful puppy. Rejected: emoji (render differently on every phone and read as childish); a darker grimdark rewrite (would break the story's warmth).

**D-030 — Pick your path on a 2D map.** Playtesters found walking between 3D waypoints confusing and could not tell what the goal was. Each place is now a branching map built automatically from its existing stops (no content rewrite): stops were authored left to right along the old street, so that order becomes bottom to top. Ways back (portals to places no further from home, found by a breadth-first search over portals) sit at the bottom; people, clues and sniffing spots come before fights and puzzles; the boss and exits sit at the top. A stop opens once a stop below it on a line has been visited, or once nothing below it is left, so no clue can be missed and no path can lock you out. Exits and the last choice are gated by the story only; the Lantern is home, so every room is always open. Rejected: random runs (would break the authored story and clue guarantees).

**D-029 — The battle explains itself.** Playtesters said the card battle was "not engaging enough". The battle screen now leads with a plain-words move bubble, icon-first cards with tags, strong hit feedback and a short enemy turn (see `docs/RESONANCE_ENGINE.md`). Hit hints (`CombatEngine.hitHint()`) only use weaknesses the player has already found, so the UI never gives away a hidden weakness. The full log is hidden behind 📜, and the first-battle tips never block play.
