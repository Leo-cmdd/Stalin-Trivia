# Disco Tower vs 100 Floors: what to take from the real game

Sources: what is known of *100 Floors* (2012) and its walkthrough listings. The walkthrough sites
could not be opened from the build environment (blocked hosts), so this rests on the game's general
structure, not a floor-by-floor replay.

## How 100 Floors works
0. **The goal is always the lift button.** (From the user, who knows the game.) Every floor is about
   finding the call button, uncovering it, or getting it to work. Pressing it opens the doors.
   The core loop never changes; only the way to reach the button does.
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
Every floor ends the same way: press the lift button, the dial turns, the doors open. The puzzle is
always "where is the button, and how do I get it to work?"

| # | Floor | Where the button is / how to reach it |
|---|---|---|
| 1 | Hello Button | The button is right there: press it (teaches the goal) |
| 2 | Behind the Picture | No button. Drag the picture on the wall aside: it's behind it |
| 3 | Dead Button | Pressing does nothing. Shake the phone: the loose cover falls off and the wires connect |
| 4 | Colour Code | Three buttons; the wall picture's colours say which order |
| 5 | Lights Out | The lights go out; the real button glows in the dark on the other wall |
| 6 | Upside Down | The panel is mounted upside down; turn the phone over to press the right one |
| 7 | Hammer Time | The button is behind glass. Take the hammer from the plant pot (inventory), break the glass |
| 8 | Tilt | The button is on a ball that fell under the chair; tilt to roll it out, drag it into the panel |
| 9 | Patience | Pressing it makes the lift go away. Wait 10 seconds without touching anything |
| 10 | Party Floor | Three buttons hidden around the room, each needing an earlier trick |

## Mockups (direction B)
`docs/concepts/disco-b-floors-1-2-7.png`: floor 1 (button in plain sight), floor 2 (crooked picture hides it), floor 7 (button behind glass, hammer in the plant pot). 3 image calls, edits of direction B. Future mockups go on one thumbnail sheet per call to save credits.
