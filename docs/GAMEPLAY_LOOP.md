# Gameplay Loop

```
Map ─────► Find Clues ─► (optional mini-game, max one) ─► Card battle
   ▲        (Notebook)                                    │ Daydream / Wake up, combos,
   │                                                      │ Mochi, Breakthrough
   └── Story / the other world changes ◄── Fix-It Bench ◄── Finds (Use it / Recycle / Keep safe)
```

## How you get around: the path map (D-030)
Each place is a branching 2D map, read bottom to top, like Slay the Spire:
```
        🚪 New place      👑 Boss          ← the goal is at the top
             \            /
        ⚠ Fight ────── 🧩 Puzzle          ← challenges
          |      \    /      |
     🔍 Clue   💬 Talk   🐾 Sniff         ← calm stops
           \      |      /
↩ Way back      🏁 Way in
```
- Tap a stop to go there; it plays straight away (talk, clue, mini-game, fight, puzzle, scene).
- A stop opens once you have visited a stop below it on a line (🔒 until then). If nothing below it is left, it opens anyway, so you can never be locked out.
- ⭐ marks a good next stop; 🐶 shows where you are; ✓ marks one-time stops you've done.
- The 🎯 Goal banner at the top always says what to do next.
- Exits to new places and the way back are always open once the story allows them. In the Lantern (home) every room is open.

## Act I route (≈10–15 minutes)
1. **Intro.** Your phone buzzes: a message from your parent's old ECHO account.
2. **Lantern Street (Awake).** Old Hama's noodles (a Mochi treat, and a warning). The Memory Wall (your parent's note: *a Hollow King Clue*). A Soggy Notebook (*Clues about the goose*).
3. **The Park Warden Goose.** Optional **Quick Fix** mini-game (`neuralBreach`, ≈10–15 s). Success gives a Clue and a battle bonus (*Caught Napping*: the goose starts Off guard). Skipping is always allowed.
4. **Battle.** Beat the goose, or Daydream, see what it really is (a little ash-sprite stuck in a costume) and **Untie the Costume → Free the Sprite**.
5. **Finds** → Use it (equip / add to deck) / Recycle / Keep safe. The Fix-It Bench runs automatically.
6. **A Door to the Dream** opens → **the Kingdom of Ash**.
7. **The other world changes.** If you freed the sprite, it waits in the Dream with advice about the King (*a Secret-weakness lead*).
8. **Ash Statue** (*Secret-weakness Clue*). **Ashy Courtyard**: optional, repeatable **Sniff Hunt** (`mochiDiscovery`, *the King's real name*).
9. **The Hollow King** (boss, 2 phases). Beat him, or speak his name (**Breakthrough**) and **Lay the Crown to Rest** (**make peace**).
10. **Waking up.** Back on Lantern Street, a new café has appeared. The Gentleman makes two coffees "by mistake". Relationship stage: *Recognition*.

## The full game (v1.0)
1. **Act I: Lantern Street → the Kingdom of Ash** (the route above).
2. **The Lantern.** Mochi finds an old closed-down cinema behind the noodle stand. It fills up as friends join you.
3. **Act II: the Dream places.** The Whispering Woods open from Lantern Street. The bus goes to Market Square (the Upside-Down City, the Drowned Palace). After three places are freed, the tram goes Downtown (the Starlit Stage, the Frozen Clocktower). Every place follows the same loop: an Awake Clue, an optional mini-game, a puzzle, a standard enemy, a boss you can beat or make peace with (waking up and one of the Seven Gifts), and a Dream friend to meet.
4. **Act III: the Land of Lost Things.** After all six places are freed (beating the bosses is enough): the Shelf of Lost Names, Vesper, your parent's desk, the First Morning, Mochi's origin, and ECHO.
5. **The Last Choice.** Choose one of five endings, then the epilogue. The world stays open afterwards, and you can come back to choose again.

## Rules that keep the loop continuous
- Every stop is one tap away on the path map; locked stops say how to open them.
- Mini-games are optional, 5–30 s, one per encounter at most, and never block progress.
- Clues are never permanently missable: Clue spots can be revisited, the courtyard dig is repeatable, Mochi's Lucky Sniff also finds each enemy's hidden Clue, and a boss you only beat can be challenged again.
- The objective line in the HUD always states the next meaningful action.
