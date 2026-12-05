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
