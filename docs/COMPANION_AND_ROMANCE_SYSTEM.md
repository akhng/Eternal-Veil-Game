# Companion and Romance System

## Relationship engine (implemented: `src/systems/relationships.ts`)
- Four **hidden** dimensions: trust, attachment, understanding, compatibility. The UI never shows numbers, only the narrative stage and remembered moments.
- Each character weights the dimensions differently and has their own stage thresholds (`src/data/characters.ts`).
- Stages: Stranger → **Recognition → Trust → Attachment → Unspoken Feelings → Devotion**. Stages never silently regress.
- **Devotion can be platonic.** The `romance` flag is separate and is only set by optional, character-driven story beats. No such beat exists in the slice.
- `romanceOpen: false` characters (Kael, Mochi) can never become romantic (tested).
- Mochi is family and is not driven by this engine at all.

## Hard rules
- No dating mini-games, affection farming, gift loops, jealousy meters or mandatory romantic choices.
- Romance emerges from scenes, gestures and shared adventures (e.g. *"Two coffees, one 'by mistake'"*).
- Any combat power gated behind a relationship must have an equivalent through non-romantic progression.

## Reawakening (implemented for one character)
Resolving a unique Veil boss through its Origin Fracture sets `reawakened_<id>`. A new person then appears in Kasumi-9 (the Café POI). Defeating without resolving does **not** reawaken them, and they do not start loyal: The Gentleman begins at *Recognition*, and you have to earn the rest.

## The Lantern (designed; Phase 4)
An abandoned entertainment complex turned sanctuary: companion lounge, workshop, Resonance chamber, memory archive, training area, observatory, Mochi's play area and private rooms. Characters interact independently (scheduled banter scenes driven by flags and world events). Not yet built.

## Companion combat (designed; Phase 2/4)
Each companion will add a small set of signature cards, a passive, a relationship-based ability and combination attacks with the protagonist's elements. Not yet implemented. The combat engine's effect primitives and the combo registry are built to accept them.
