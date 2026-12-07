# Disco Tower vs 100 Floors: what to take from the real game

Sources: what is known of *100 Floors* (2012) and its walkthrough listings. The walkthrough sites
could not be opened from the build environment (blocked hosts), so this rests on the game's general
structure, not a floor-by-floor replay.

## How 100 Floors works
1. **One room, one elevator, one question.** Every floor is a straight-on view of an elevator. The
   whole screen asks one thing: how do these doors open?
2. **The room is the puzzle.** Nearly every object on screen matters. There's almost no decoration
   that isn't a clue or a tool. When you've tried the obvious, you start testing the room's rules.
3. **The phone is a controller.** Tilt, shake, turn the phone over, swipe, pinch, rub, wait. The
   "aha" often comes from doing something physical to the device.
4. **A small inventory.** Pick an item up in one spot and use it in another (hammer on a glass case,
   key into a panel). Up to three items at a time.
5. **Quiet, plain art.** Simple, clean rendering in a muted, consistent palette. Plain metal doors, plain
   walls, a few props. You read the room in one second.
6. **Floors look alike on purpose.** Changes from floor to floor are small (a lamp, a panel, a
   sign), so a new object is itself the hint. (One player comment complains that floors look too
   similar. The fix is a clear change per floor, not more ornament.)
7. **Difficulty comes from lateral thinking, not bigger boards.** Floor 1 is "press the button that
   matches the picture"; later floors hide the rule, not add more pieces.

## What's wrong with ours now ("Bollywood")
- Gold everywhere: gold elevator, gold consoles, gold frames, chandeliers, disco balls, bulbs, red
  carpets. When everything shines, nothing is the clue.
- Every district paints a new, busy palace, but the puzzle is a flat toy widget on top of it. Room and
  puzzle don't belong together.
- Many floors are mini-games on a board (lights, pipes, mazes) rather than "how do I open this door?".

## Direction for the reboot (start with floors 1-10)
- **One calm lobby, a strong colour identity, almost empty.** Two candidates in
  `docs/concepts/disco-direction-compare.png` (left: current; middle: A, modern mint; right: B,
  restrained 70s disco).
- **The doors are the puzzle surface.** Swipe them apart, knock on them, drag items onto them.
- **Each floor changes the room slightly** (a new lamp, a sign, a vase, the lights going out), and that
  change is the clue.
- **Physical input first:** shake, tilt, flip, wait, pinch, rub, with on-screen fallbacks.
- **Inventory of up to 3 items** for floors that need a key from one place used in another.
- **Leo stays the personality** (lines, poses, reacting to the doors), not the decoration.
- Board mini-games (pipes, mazes, lights) move to later districts as a variety layer, not the core.

## Draft plan: floors 1-10 in the new style
| # | Floor | What the player does |
|---|---|---|
| 1 | Hello Doors | The doors are just stuck: swipe them apart with two fingers |
| 2 | Call Button | Press the call button 3 times; the floor dial turns to 2 and the doors open |
| 3 | Colour Code | A picture on the wall shows 3 colours; press the matching buttons on the panel in order |
| 4 | Shake It | The key sits on top of the elevator frame; shake the phone to drop it, drag it to the lock |
| 5 | Lights Out | Room goes dark; the light switch glows; the code is painted in glow paint on the wall |
| 6 | Upside Down | The floor number above the doors reads wrong; turn the phone over |
| 7 | Hammer Time | A hammer sits in a glass case; take it (inventory), break the case under the panel |
| 8 | Tilt | A marble on a shelf: tilt so it rolls into the hole that releases the doors |
| 9 | Patience | Do nothing for 10 seconds; touching anything resets the clock |
| 10 | Party Floor | The doors open onto the disco: combine three earlier tricks in one room |
