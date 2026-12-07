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

## Disco Tower district lobbies (floors 10–100)

Model gpt-image-2, quality high, 10 image calls, all `edits` of the floor-1 lobby (call 1 above) so the gold elevator keeps its place and size. All viewed; none regenerated.

| call | output | notes |
|---|---|---|
| 1 | `bg/rink-elev.webp` Roller Rink | opening matches the lobby |
| 2 | `bg/karaoke-elev.webp` Karaoke Club | matches |
| 3 | `bg/sky-elev.webp` Sky Lounge (night skyline) | matches |
| 4 | `bg/pool-elev.webp` Pool Party | elevator drifted: opening x 400–716, y 515–1126, seam 557 |
| 5 | `bg/arcade-elev.webp` Neon Arcade | matches |
| 6 | `bg/cinema-elev.webp` Velvet Cinema | matches |
| 7 | `bg/ballroom-elev.webp` Golden Ballroom | matches |
| 8 | `bg/runway-elev.webp` Fashion Runway | drifted: opening x 352–686, y 504–1112, seam 523 |
| 9 | `bg/penthouse-elev.webp` Royal Penthouse | matches |
| 10 | `bg/party-elev.webp` rooftop party (every 10th floor) | matches |

Door halves `elev/<scene>-leaf-l/r.webp` are crops of each scene at its measured opening; every scene reuses `elev/lobby-inside.webp` for the lit cab.
