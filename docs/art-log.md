# Art generation log

Model gpt-image-2 via OpenAI Images API. One line per image call.

| call | endpoint | output | size | quality |
|---|---|---|---|---|
| 1 | generations | master (green screen) | 1024x1024 | high |
| 2 | edits | pose_head (green screen, ref master) | 1024x1024 | high |
| 3 | edits | pose_happy (green screen, ref master) | 1024x1024 | high |
| 4 | edits | pose_wow (green screen, ref master) | 1024x1024 | high |
| 5 | edits | pose_point (green screen, ref master) | 1024x1024 | high |
| 6 | edits | pose_sad (green screen, ref master) | 1024x1024 | high |
| 7 | generations | logo  | 1536x1024 | high |
| 8 | generations | th_slip  | 1024x1536 | high |
| 9 | generations | th_brick  | 1024x1536 | high |
| 10 | edits | th_party (ref master) | 1024x1536 | high |
| 11 | generations | th_river  | 1024x1536 | high |
| 12 | edits | icon (ref master) | 1024x1024 | high |
| 13 | generations | hub_bg  | 1024x1536 | high |
| 14 | generations | room_lower  | 1024x1536 | high |
| 15 | generations | room_market  | 1024x1536 | high |
| 16 | generations | room_palm  | 1024x1536 | high |
| 17 | generations | room_summit  | 1024x1536 | high |
| 18 | generations | room_party  | 1024x1536 | high |
| 19 | edits | icon (ref master) | 1024x1024 | high |

Notes: gpt-image-2 rejects background:"transparent", so cut-outs were generated on flat chroma-green and keyed locally. One rejected call (the transparent attempt) produced no image. Total image calls: 19, all quality high.

## Design board

Step 1 of the UI overhaul (`docs/DESIGN.md`, `neon-arcade/ui/board/`). Model gpt-image-2, quality medium, 10 calls.
gpt-image-2 rejects `background:"transparent"`, so cut-outs were made on a flat #00ff00 screen and keyed out locally.

| call | endpoint | output | size | quality | result |
|---|---|---|---|---|---|
| 1 | generations | coin (transparent bg) | 1024x1024 | medium | failed: 400 "Transparent background is not supported for this model" |
| 2 | generations | coin (green screen) | 1024x1024 | medium | `ui/board/img/coin.png` |
| 3 | generations | gem v1, heart cut (green screen) | 1024x1024 | medium | rejected: a heart reads as "lives" |
| 4 | generations | chest (green screen) | 1024x1024 | medium | `ui/board/img/chest.png` |
| 5 | generations | crown level badge (green screen) | 1024x1024 | medium | `ui/board/img/crown.png` |
| 6 | generations | games tab icon (green screen) | 1024x1024 | medium | `ui/board/img/tab-games.png` |
| 7 | generations | gold-framed panel with ribbon (green screen) | 1024x1536 | medium | `ui/board/img/panel.png` |
| 8 | generations | primary gold button skin (green screen) | 1536x1024 | medium | `ui/board/img/btn-gold.png` |
| 9 | generations | gem v2, hexagonal (green screen) | 1024x1024 | medium | `ui/board/img/gem.png` |
| 10 | generations | home scene, disco palace terrace | 1024x1536 | medium | `ui/board/img/bg-home.jpg` |

## Disco rework (white disco outfit, Disco Tower)

Model gpt-image-2, quality high, 16 image calls (budget 35). No `background:"transparent"`; cut-outs generated on flat #00ff00 and keyed/despilled locally (numpy). All results were viewed before use; none regenerated. The master doubles as the `idle` pose (no separate idle edit call).

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits | master (white disco suit, shades over eyes) | 1024x1024 | old leo-idle on green |
| 2 | edits | pose_happy | 1024x1024 | master |
| 3 | edits | pose_sad | 1024x1024 | master |
| 4 | edits | pose_wow | 1024x1024 | master |
| 5 | edits | pose_point | 1024x1024 | master |
| 6 | edits | pose_head | 1024x1024 | master |
| 7 | edits | app icon (head with shades) | 1024x1024 | pose_head |
| 8 | generations | thumb slip-lines (arrows on grid) | 1024x1536 | none |
| 9 | generations | thumb brick-blitz (aim-and-shoot, numbered bricks, no paddle) | 1024x1536 | none |
| 10 | edits | thumb party-hill (Leo + disco tower) | 1024x1536 | master |
| 11 | generations | backdrop lower (Lobby Lounge) | 1024x1536 | none |
| 12 | generations | backdrop market (Roller Rink) | 1024x1536 | none |
| 13 | generations | backdrop palm (Karaoke Club) | 1024x1536 | none |
| 14 | generations | backdrop summit (Sky Lounge) | 1024x1536 | none |
| 15 | generations | backdrop party (rooftop party) | 1024x1536 | none |
| 16 | generations | tower-map | 1024x1536 | none |


## UI kit and venues (Roarcade UI pass)

Model gpt-image-2, quality high, 10 image calls (budget 40). No transparent bg: sheets on flat #00ff00, keyed and despilled locally, sliced by connected component to `neon-arcade/ui/kit/*.webp`. All results viewed; none regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | generations | sheet A: coin, gem, crown badge, star, empty star, trophy, lock, gift, flame | 1024x1024 | none |
| 2 | edits | sheet B: 4 chest tiers (wood, silver, gold, royal) | 1024x1024 | sheet A |
| 3 | edits | sheet C: tab icons shop, games, play, road, me | 1024x1024 | sheet A |
| 4 | generations | seamless royal-purple disco-floor lattice tile | 1024x1024 | none |
| 5 | edits | sheet D: gear, calendar, sound, music, haptic, bolt, home, outfit, ad | 1024x1024 | sheet A |
| 6-10 | generations | venue dioramas: garage, rink, nightclub, rooftop, palace (no Leo) | 1536x1024 | none |

## Disco Tower elevator floors (floor 1 template)

Model gpt-image-2, quality high, 3 image calls. Panel on flat #00ff00, keyed/despilled locally. All viewed; none regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits | lobby with centred gold elevator, doors closed, 3 indicator bulbs, empty wall panel right | 1024x1536 | bg/lower.webp |
| 2 | edits | same lobby, doors open, lit disco cab (only the door opening is used: `elev/lobby-inside.webp`) | 1024x1536 | call 1 |
| 3 | generations | brass art-deco call panel with one round button (green screen) → `elev/callpanel.webp` | 1024x1024 | none |

Door halves `elev/lobby-leaf-l/r.webp` are crops of call 1 (opening x 348–676, y 530–1139, seam x 515).

## Disco Tower District 1 reboot (direction B)

Model gpt-image-2, quality high, 3 image calls. Props on flat #00ff00, keyed/despilled locally, sliced on a 3x3 grid. All viewed; none regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits | empty lobby: chair and call plate removed → `retro/lobby.webp` | 1024x1536 | docs/concepts/disco-direction-b.webp |
| 2 | edits | same lobby, doors open on a lit wood cab → `retro/inside.webp` (opening only) | 1024x1536 | call 1 |
| 3 | generations | props sheet: panel, panel-lit, picture, chair, plant, hammer, glass, button, cover | 1024x1024 | none |

Door halves `retro/leaf-l/r.webp` are crops of call 1 (opening x 392–680, y 544–1204, seam x 534).

## Disco Tower District 2 reboot (Roller Rink, direction B)

Model gpt-image-2, quality high, 4 image calls. Props on flat #00ff00, keyed/despilled locally, sliced on a grid. All viewed; none regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits | rink room: dusty rose, mustard stripe, boarded dado, maple floor, olive doors → `rink/lobby.webp` | 1024x1536 | retro/lobby.webp |
| 2 | edits | same room, doors open on a lit wood cab → `rink/inside.webp` (opening only) | 1024x1536 | call 1 |
| 3 | generations | props sheet 3x3: plate, plate-lit (token slot), skate, token, jukebox, breaker, magnet, grate, torch | 1024x1024 | none |
| 4 | generations | props sheet 2x2: lever, change machine, coin, four-button plate | 1024x1024 | none |

Door halves `rink/leaf-l/r.webp` are crops of call 1 at the District 1 rect (x 392–680, y 544–1204, seam x 534); frame edges verified identical.

## Wardrobe manes as pose art (2026-12-09)

Model gpt-image-2, quality high, 8 image calls (edits). Each dance pose (`hub/dance/d1-d4.webp`) was put on flat #00ff00 and edited to swap
only the mane: neon (cyan/pink/violet) and solid gold → `hub/dance/dN-neon.webp`, `dN-gold.webp`, keyed and cropped back to the
original size so they swap 1:1. All viewed; none regenerated. Crown, eyewear and cape stay overlays, anchored per pose in `POSE`
(`hub/hub.js`) over the crown and shades painted into the poses.
Cape (2026-12-09): 4 more edits, the cape added to each pose on #00ff00; only cape-coloured pixels outside the body were kept → `hub/dance/dN-cape.webp`, drawn as a full-size layer behind the body.

## Wardrobe redone as worn art (2026-12-09, owner: "look like he is wearing it")

Model gpt-image-2, quality high, 24 edits on the green-screen poses. All viewed; none regenerated. Every result was checked to stay
within 1 px of the original pose (alignment search over ±6 px).
- 8 edits: Leo wearing the pink Star Shades / the Aviator Goggles in each pose, replacing his painted shades. Only changed pixels in
  the head area are kept → `hub/dance/dN-shades.webp`, `dN-goggles.webp` (full-size layers over the body).
- 4 edits: the Disco Cape draped over both shoulders with gold clasps in each pose → `dN-cape.webp` (behind the body) and
  `dN-cape-front.webp` (shoulder pieces and clasps over the body). These replace the earlier cape calls above.
- 12 edits: the Party Crown worn on each pose × each mane (orange, neon, gold), the small painted crown and disco ball removed →
  `dN-crown.webp`, `dN-neon-crown.webp`, `dN-gold-crown.webp` (whole-body art).
The shop icons (`ui/kit/it-*.webp`) are no longer drawn on Leo.

## Smash Fiesta (workstream SF)

Model gpt-image-2, quality high, 7 image calls. Props on flat #00ff00, keyed/despilled locally (numpy), sliced on a 3x3 grid. All viewed; none regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits | ball sheet 3x3: beach ball, cannonball, split cluster, mini ball, firework, disco ball, 3 snow chunks → `smash-fest/ball-*.webp`, `chunk1-3.webp` | 1024x1024 | smash-fest/ball.webp (style) |
| 2 | generations | donkey piñata → `smash-fest/pinata.webp` | 1024x1024 | none |
| 3 | edits | fx sheet 3x3: coin face, coin edge, twinkle, 2 smoke puffs, muzzle flash, confetti, ice shard, wood splinter → `smash-fest/*.webp` | 1024x1024 | ui/kit/coin.webp |
| 4 | edits | same piñata, battered with holes and coins peeking out → `smash-fest/pinata-cracked.webp` | 1024x1024 | call 2 |
| 5 | edits | logo SMASH FIESTA → `hub/thumbs/logo-smash-fest.webp` | 1536x1024 | old logo |
| 6 | generations | tileable painted plank texture → `smash-fest/plank.webp` | 1024x1024 | none |
| 7 | edits | backdrop with papel picado bunting and lanterns → `smash-fest/bg-fiesta.webp` | 1024x1536 | smash-fest/bg.webp |

The piñata's three break pieces are polygon cuts of call 2 made at runtime.

## Disco Tower District 3 (Karaoke Club, direction B, 2026-12-12)

Model gpt-image-2, quality **medium**, 4 image calls (budget 6). All viewed; none regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits | karaoke room: plum walls, coral stripe, quilted cream dado, teal star carpet, teal doors → `karaoke/lobby.webp` | 1024x1536 | retro/lobby.webp |
| 2 | edits | ceiling outpaint → top 384 rows of `karaoke/lobby-tall.webp` | 1024x1536 | call 1 |
| 3 | edits | carpet outpaint → bottom 640 rows of `karaoke/lobby-tall.webp` | 1024x1536 | call 1 |
| 4 | generations | props sheet 3x3 on #00ff00: plate, plate-lit, socket, plug, TV, volume knob, mic, spotlight, light sensor | 1024x1024 | none |

Door frame edges checked against `retro/lobby.webp` (columns 377/692/708, rows 503/529/1212 identical); the seam moved
to x 530, so the leaves are cropped there and the scene sets `split: 530`. The open cab reuses `rink/inside.webp`.
Props cut with `tools/keycut.py`.

## Home lobby band (2026-12-16)

Model gpt-image-2, quality **medium**, 1 image call. Viewed; not regenerated.

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | generations | 4 disco band musicians on #00ff00 (hippo drums, flamingo bass, raccoon keytar, zebra sax) → `hub/band/{drums,bass,keys,sax}.webp` | 1536x1024 | none |

Cut by hand-set regions (the drum cymbal touches the flamingo), keyed with `tools/keycut.py`'s `key()`, scaled 50%,
stray specks dropped. Same scale for all four; `placeLeo()` in hub.js places them at the back of the dance floor.

## Home lobby layout reference (2026-12-16)

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 2 | edits (full transparent mask) | the live lobby without UI repainted as one concert scene, band on the floor, stage smoke → `docs/art/lobby-reference.webp` | 1024x1536 | screenshot of the lobby |

Used only as a placement guide (it redrew Leo off-model, so none of it ships). What it set: band at about 0.6 of
Leo's height in a half circle on the floor's back half, Leo in front, haze around the band's feet, dark crowd in front.
Note: the edits endpoint wants an RGBA image and mask; a mask without alpha is refused (no charge).

## Teaser video: Leo with phone (2026-12-17)

| call | endpoint | output | size | ref |
|---|---|---|---|---|
| 1 | edits (full transparent mask) | Leo holding a phone toward the viewer, screen #00ff00 on #ff00ff → keyed to `docs/store/video/leo-phone.webp` (screen box 187,451-395,875) | 1024x1536 | brand/leo-happy.png |

## Teaser v2 scenes (2026-12-17)

gpt-image-2, medium, 4 edits calls, each with the stage / band / Leo art as references. Viewed; not regenerated.

| call | output | refs |
|---|---|---|
| 1 | wide concert shot, band + Leo pointing, crowd → `docs/store/video/scenes/s1-wide.webp` | stage, band sheet, d1 |
| 2 | hippo drums + flamingo bass close-up → `s2-rhythm.webp` | band sheet, stage |
| 3 | raccoon keytar + zebra sax close-up → `s3-melody.webp` | band sheet, stage |
| 4 | Leo pushing a green-screen phone at the camera → `s4-phone-key.webp` (screen keyed out) | leo-happy, stage |
