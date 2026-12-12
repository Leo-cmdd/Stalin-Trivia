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

Floors 31–40 still use the old style until their district is redone the same way.

## Wave 4 pass (2026-12-11): full-bleed rooms, easy to read, floors 1–20 reworked
Owner: "100 floors is still super lame, the game levels, and so not intuitive." This pass does the DX brief and
reworks the floors that depended on hidden knowledge. **The tables below replace the District 1 and 2 tables above.**

**Room.** The lobby fills the screen. `retro/lobby-tall.webp` and `rink/lobby-tall.webp` are the 1024x1536 lobbies
extended to 1024x2560 (384 rows of ceiling, 640 of floor), with the original region pixel-identical, so the door rect,
`PH.IMG` and every prop stay valid. The extension was made locally (mirrored, perspective-stretched, softened) because
the image API had no credits left; regenerate it with gpt-image edits later if wanted. The header and Leo's bar float
over the art; the 360x520 stage is fitted between them. Gaps on wide or short screens get a blurred copy of the room.
Floors 21–40 show their painted backdrop full screen.

**Reading the room.**
- Leo's first line on every floor is a hint in his voice. Floor 1: "Find the lift button and press it!", the paw
  points at it, and the win card says "Every floor: find the button and make it work."
- Props are about 1.45x bigger; every tap target gets invisible padding up to 44 CSS px.
- Touchable props get a soft periodic sheen, draggable ones wiggle once, and pick-ups glow.
- Every tap answers: a ripple on empty wall; a knock and "Find the lift button first" on the closed doors; wrong tries get the
  floor's own tip (1st miss), then a free nudge pulse with a stronger tip (3rd miss).
- Auto-help counts from the last real progress: after 20 s the hint bulb pulses, and after 40 s Leo offers a free nudge (tap him).
- SHAKE, FLIP and TILT controls animate their gesture; the tilt slider is labelled.
- Dark floors keep a dim room; the clue glows.
- The bag (labelled, 3 slots): picked items fly into it; use one by dragging it onto the target, or tap it, then tap the target.
- Payoff on every lobby floor: the 8 dial bulbs over the doors run up, ding, clunk, the doors slide apart onto the lit cab, and the
  room leans in while Leo cheers.

### District 1, Lobby Lounge (one new idea per floor: tap, drag, shake, item, dark, flip, watch, tilt, wait, all)
| # | Floor | Variant | How it works | Fresh-eyes playtest note |
|---|---|---|---|---|
| 1 | Hello Button | hello | Press the plate by the doors | You see doors and one brass plate; Leo says to find the button and the paw points at it. First tap is the plate. Solved in under 5 s. |
| 2 | Behind the Picture | picture | Drag the crooked picture off the button | No plate, and a picture hangs crooked where the plate was. It wiggles after a second, so you try dragging it. A short drag snaps back with "slide it right off". About 10 s. |
| 3 | Loose Plate | loose | Shake 3 times; the blank cover falls off | You tap the crooked cover: it rattles and Leo says "it is loose, shake the phone". The SHAKE button shakes its icon. Each shake tilts the cover more ("Again!"). About 10 s. |
| 4 | Hammer Time | hammer | Take the hammer sticking out of the plant, use it on the glass, press | Glass over the button; a hammer handle pokes out of the pot (Leo mentions it). Tap the plant and the hammer flies into the bag. Drag it, or tap it, then the glass. About 15–20 s. |
| 5 | Lights Out | dark | The plate is a fake. Pull the switch box; the real plate glows on the left wall | You press the plate first: "FAKE!", then the tip points at the switch box above it. The lights go out (the room stays dim, not black) and the real button glows on the left. About 15–20 s. Was a disco-ball tap nobody would guess. |
| 6 | Upside Down | upside | FLIP (or turn the phone over), then press | Picture and plate hang upside down; Leo names the gesture, and the FLIP icon spins. Pressing first gives "Wrong way up!". About 10 s. |
| 7 | Copy the Tune | copy | The three caps blink a tune (red, sea, sun); play it back | New: replaces Colour Code (which needed you to read a sunset top to bottom). The caps blink with tones 1.4 s in, then again every 4.6 s while you wait. A wrong cap replays the tune. About 15 s. |
| 8 | Runaway Button | tilt | Tilt to roll the cap out from under the chair, drag it onto the plate, press | You see a bare plate and a cap peeking from under the egg chair; Leo says to tilt. The slider is labelled, so on desktop you slide it. About 20 s. |
| 9 | Patience, Darling | patience | Don't touch: the dial bulbs light one by one, and at 8 the lift arrives | Leo says to watch the lights above the doors. Most people press the plate first ("Shh... something is coming"), then notice the bulbs filling and that taps reset them. About 15 s. Auto-help is off here. |
| 10 | Party Floor | picture → dark → hammer | Three buttons in a row; Leo names the next trick between steps | Pure review of 2, 5 and 4, with a line between steps. About 45 s. |

### District 2, Roller Rink (earlier tricks with the rule hidden)
| # | Floor | Variant | How it works | Fresh-eyes playtest note |
|---|---|---|---|---|
| 11 | Token Please | token | Tap the skate, pick up the token, put it in the plate's slot, press | Pressing the plate says it wants paying and points at the slot; the skate is the only other prop. The token glows on the floor. About 15 s. |
| 12 | Stuck Doors | jam | Press; the doors jam an inch open. Drag each door apart | Tapping the doors first gives "Press the button first". After pressing, they jam with a thud and Leo says to grab a door and pull. Dragging feels physical. About 15 s. |
| 13 | Hold It | hold | Press and hold until the plate glows (1.6 s) | Leo's line says HOLD outright. A short press warms the plate visibly, then fades. About 8 s. |
| 14 | Turn It Down | music | The jukebox makes the plate dance and hop away. Stop the music, press | New: replaces Power Cut (music plus a breaker trip was hidden logic). The plate bounces to the beat you hear. A press makes it hop away: "it cannot stop dancing to that music". You tap the jukebox. About 10 s. |
| 15 | Dusty Panel | dust | Rub the dust off, press the shiny worn button | A dusty grey square with four bumps; Leo says rub it. Once clean, one button shines and Leo explains why. About 15 s. |
| 16 | Down the Drain | magnet | Magnet from the wall into the bag, onto the drain; cap into the bag, onto the plate; press | Leo names the magnet and the drain. Two bag uses in a row; each pick-up gets a line. About 30 s. |
| 17 | Night Skate | night | Take the torch, sweep the beam, find the plate low on the left wall, press | Dark but dim, not black; the torch on the floor glints and pulses. The beam follows your finger. About 15–20 s. |
| 18 | Change Please | change | Coin from the skate into the change machine, token into the plate, press | No longer ends in a hold (that was one rule too many). Putting the coin on the plate says "TOKENS... who swaps coins for tokens?", which points at the machine. About 30 s. |
| 19 | Heavy Doors | heavy | Press; the doors jam and are too heavy. Tilt left, then right; each door slides and latches | The jam line names the gesture (tilt left, then right), and the labelled slider appears. About 15 s. |
| 20 | Rink Party | token → music → night | Three buttons in a row | Review of 11, 14 and 17, with a line between steps. About 50 s. |

All 40 floors pass `__PH_TEST.solve()` fast and slow. Screenshots: `docs/concepts/w4-DT-*.png`.

## District 3 reboot (2026-12-12): Karaoke Club, direction B
Same camera, elevator and door rect as Districts 1–2, with its own calm colour identity: soft plum walls, a coral stripe,
quilted cream leather below the stripe, a deep teal carpet with tiny gold stars, glossy deep teal doors and a coral glass
pendant. Each floor brings a new input; the room's TV, cables and lights are the clues.

- Scene `karaoke` in `ELEV` (`party-hill/engine.js`); its door seam is at x 530 (`split: 530`), and the open cab
  reuses `rink/inside.webp`. Art in `party-hill/karaoke/` (lobby, tall lobby, door leaves, 9 keyed props).
- New `lift` variants in `party-hill/modules-lift.js`, plus helpers `svgLayer()` (cables, beams), `cable()` and `karaokeTV()`.
- Screenshot sheet: `docs/concepts/disco-b-floors-21-30.png`.

| # | Floor | Variant | How it works |
|---|---|---|---|
| 21 | Unplugged | plug | The plate's cable ends in a plug on the floor. Drag it into the wall socket, press |
| 22 | Follow the Ball | ball | The karaoke TV's bouncing ball hops over three colours. Press the caps in that order |
| 23 | Applause, Please | applause | Tap CLAP (or the meter) fast enough to fill the draining applause meter, then press |
| 24 | Crank It Up | knob | A press only gives a tiny "ding". Turn the volume knob clockwise to the end, press |
| 25 | Spotlight | spot | Tilt (or the slider) to steer a spot of light onto the eye above the plate; hold it there, press |
| 26 | Duet | duet | Two plates, one each side of the doors. One alone gives up after a beat; press both together |
| 27 | On the Beat | beat | The ball bounces along LA LA LIFT LA; the plate glows and works only when it lands on LIFT |
| 28 | Tangled Cables | cables | Three plugs, one socket. A wrong plug switches on the TV or the spotlight; trace the button's cable |
| 29 | Stage Fright | shy | The spotlight shines on the plate and it ducks from your finger. Tap the lamp to swing it onto the mic, press |
| 30 | Karaoke Party | plug → applause → beat | Three buttons in a row |

All 40 floors pass `__PH_TEST.solve()` fast; 21–30 also pass slow.
