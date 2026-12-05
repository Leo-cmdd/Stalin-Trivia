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
