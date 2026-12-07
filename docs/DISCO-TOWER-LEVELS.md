# Disco Tower: level design

## Why the floors change
The puzzle props were flat vector shapes laid over a painted room (a beige card for a doorbell, a small
blue rectangle for the exit). They didn't belong to the room, and the exit, the goal of every floor,
was the smallest thing on screen.

## The floor template (built on floor 1)
1. **The exit is the elevator.** A big gold elevator stands in the centre of every room. Solving the
   floor slides its doors apart onto the lit cab. That is the reward moment, every floor.
2. **The puzzle lives in the room.** Clues and controls are things that belong there: call buttons,
   the floor-indicator bulbs, pictures on the wall, plants, lamps. Each one is generated art, not a
   widget.
3. **One idea per floor in District 1.** One input, readable in 3 seconds, solvable in 10 to 30.
4. **Each district has its own lobby art** (Lobby Lounge, Roller Rink, Karaoke Club, Sky Lounge) with
   its own elevator. The engine maps image pixels to the stage (`PH.IMG`), so props are placed by
   pointing at the painting.

Engine: a floor opts in with `elevator: '<scene>'` (see `ELEV` in `party-hill/engine.js`).
Floors without it keep the old door until they are redone.

## District 1, Lobby Lounge: plan
| # | Floor | Puzzle in the room | New art |
|---|---|---|---|
| 1 | Call the Lift ✅ | The bulbs above the doors blink a rhythm; tap the call button to match | lobby + elevator, call panel |
| 2 | Bead Curtain | Brush a bead curtain beside the lift aside to find the 3-digit code; enter it on a brass keypad | curtain, keypad |
| 3 | Laundry Line | Shirts on a line hint at the order; press the matching cab buttons | shirts, cab buttons |
| 4 | Rooftop Tank | Tilt the phone to pour a water tank into the thirsty vine by the lift | tank, vine |
| 5 | Mirror, Mirror | Drag the gold mirror to Leo; the doors open once he likes his look | mirror |
| 6 | Mango Tree | Shake the phone; a mango holds the lift key | potted mango tree, key |
| 7 | Two-Button Lift | Hold both call buttons at once | 2 call panels |
| 8 | Balloon Lift | Hold to fill a balloon into the green zone; it lifts the key to the indicator | balloon |
| 9 | Patience, Darling | Do nothing; the lift arrives on its own | indicator needle |
| 10 | Rooftop DJ Party | Copy the light pattern on the DJ deck, then shake for confetti | party lobby + DJ deck |

Rule for every new floor: reuse the district's lobby, and change only the props and the clue.
