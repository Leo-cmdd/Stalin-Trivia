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

## District 1 reboot (2026-12-08): the 100 Floors rule, direction B
The gold lobby felt "Bollywood". District 1 is rebuilt in direction B (calm 70s lobby, orange doors,
cream walls, teal stripe), following `docs/DISCO-TOWER-100FLOORS-INSIGHTS.md`: every floor is about
finding the lift's call button and getting it to work; pressing it opens the doors.

- Scene `retro` in `ELEV` (`party-hill/engine.js`); art in `party-hill/retro/` (lobby, open cab, door
  leaves cropped from the lobby, 9 keyed props).
- One module, `lift` (`party-hill/modules-lift.js`), one variant per floor.
- Screenshot sheet: `docs/concepts/disco-b-floors-1-10.png`.

| # | Floor | Variant | How the button works |
|---|---|---|---|
| 1 | Hello Button | hello | Press it |
| 2 | Behind the Picture | picture | Drag the crooked picture aside |
| 3 | Loose Plate | loose | Shake 3 times; the blank plate falls off |
| 4 | Colour Code | colours | Press the caps in the picture's order: sun, red band, sea |
| 5 | Lights Out | dark | The plate is fake; tap the disco ball, the real button glows on the left wall |
| 6 | Upside Down | upside | Turn the phone over (or FLIP), then press |
| 7 | Hammer Time | hammer | Tap the plant for the hammer, drag it onto the glass, press |
| 8 | Runaway Button | tilt | Tilt to roll the cap out from under the chair, drag it onto the plate, press |
| 9 | Patience, Darling | patience | Pressing sends the lift away; wait 8 s without touching |
| 10 | Party Floor | picture → dark → hammer | Three buttons in a row |

## District 2 reboot (2026-12-09): Roller Rink, direction B
Same camera, elevator and door rect as District 1, new calm colour identity: dusty-rose walls, mustard stripe,
cream-and-mustard boarded dado, maple rink floor with a plum lane line, olive doors, opal globe lamp.
Floors reuse District 1 tricks with the rule hidden, and add an inventory (up to 3 items, top-right tray).

- Scene `rink` in `ELEV` (`party-hill/engine.js`); art in `party-hill/rink/` (lobby, open cab, door leaves
  cropped at the same rect, 13 keyed props). Plain call plates reuse `retro/`.
- New `lift` variants in `party-hill/modules-lift.js`, plus helpers: `inventory()`, `holdPanel()`, `leaves()`.
- Screenshot sheet: `docs/concepts/disco-b-floors-11-20.png`.

| # | Floor | Variant | How the button works |
|---|---|---|---|
| 11 | Token Please | token | The plate has a slot. Tap the skate, pick up the token, drag it into the slot, press |
| 12 | Stuck Doors | jam | Press; the doors jam after an inch. Drag each leaf apart by hand |
| 13 | Hold It | hold | A short press only warms it. Hold it until it glows (1.6 s) |
| 14 | Power Cut | breaker | Pressing trips the breaker while the jukebox plays. Turn the music off, reset the lever, press |
| 15 | Dusty Panel | dust | Four dusty buttons. Rub the dust off; press the shiny one (bottom-left) |
| 16 | Down the Drain | magnet | Cap fell down the grate. Take the wall magnet, fish the cap out, put it on the plate, press |
| 17 | Night Skate | night | Dark rink. Pick up the torch, sweep the beam; the plate is low on the left wall |
| 18 | Change Please | change | Skate gives a coin, change machine turns it into a token, slot it, then hold the button |
| 19 | Heavy Doors | heavy | Doors jam and are too heavy to pull. Tilt left, then right: each leaf slides open and latches |
| 20 | Rink Party | token → breaker → night | Three in a row (the torch finds the plate on the right wall) |

Floors 21–40 still use the old style until their districts are redone the same way.
