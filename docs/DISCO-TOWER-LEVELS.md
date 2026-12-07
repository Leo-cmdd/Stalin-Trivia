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

Engine: a floor opts in with `elevator: '<scene>'` (see `ELEV` in `party-hill/engine.js`). All 100
floors use it now; the old door only remains as a fallback.

## Layout zones in an elevator scene (stage is 360 x 520)
- Elevator: x 122–238, y 176–390. Nothing covers it except a board console.
- Walls: left x 0–115, right x 245–360. Clues, pictures, keypads, call panels, plants.
- Floor strip: y 400–520. Buttons, jars, bricks, cushions, the cat.
- Board puzzles (wires, marble maze, window lights, pipes, DJ pads) sit on a brass console
  (`ctx.console`) in front of the lift's lower doors.
- `ctx.liftBulbs()` returns the scene's indicator bulbs; any solved floor lights them gold.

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

## The tower: 10 districts, 100 floors
| Floors | District | Scene | Party floor |
|---|---|---|---|
| 1–10 | Lobby Lounge | `lobby` | 10 |
| 11–20 | Roller Rink | `rink` | 20 |
| 21–30 | Karaoke Club | `karaoke` | 30 |
| 31–40 | Sky Lounge | `sky` | 40 |
| 41–50 | Pool Party | `pool` | 50 |
| 51–60 | Neon Arcade | `arcade` | 60 |
| 61–70 | Velvet Cinema | `cinema` | 70 |
| 71–80 | Golden Ballroom | `ballroom` | 80 |
| 81–90 | Fashion Runway | `runway` | 90 |
| 91–100 | Royal Penthouse | `penthouse` | 100 (5 steps) |

Every 10th floor is a party in the `party` rooftop scene and chains 3 to 5 puzzles. Later districts use
bigger boards (4x4 lights, 6x4 pipes, 8-plug wires, 7x7 marble mazes with holes), stricter rhythms
and longer waits. Pipe and maze layouts come from a generator that checks each one is solvable, and
every floor is auto-solved in the browser before a release.
