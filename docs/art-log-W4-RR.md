# Art log: W4-RR (Neon River)

Model gpt-image-2 via the proxy. **0 images made**: every call came back
`429 credit_balance_exhausted` ("You have no credits remaining"), so no image credits were used.

| call | endpoint | output | size | result |
|---|---|---|---|---|
| 1 | generations | enemy sheet (8 vehicles, 4x2 on #00ff00) | 1536x1024 | failed: 429 no credits |
| 2 | generations | pickup sheet (fuel can, ammo box, repair, coin, 4 shaped boosters) | 1536x1024 | failed: 429 no credits |
| 3 | generations | test call before milestone 3 | 1024x1024 | failed: 429 no credits |

Stand-in: every enemy, pickup, booster badge, land prop and cliff strip is drawn in-engine on canvas (chunky shapes,
dark outlines, one colour per enemy) and pre-rendered once. The game is ready for generated art:
list the key in `ART_FILES` in `river-run.html` and drop `neon-arcade/river-run/<key>.webp` (256x256, same framing),
or `river-run/cliff-<stage>.webp` (512x128, seamless left-right) for a stage's cliff face.
Keys: boat, heli, gun, mine, jet, mortar, ram, fuel, ammo, patch, scrap, rapid, spread, shield, burn,
cliff-canyon, cliff-jungle, cliff-ice, cliff-desert, cliff-volcano.

## Prompts ready to run once credits are back

Enemy sheet: "Game sprite sheet for a bright cartoon mobile arcade shooter. Exactly 8 separate items in a 4 columns x 2
rows grid on a perfectly flat solid pure green (#00ff00) background ... every vehicle seen from a high three-quarter
front view, front toward the viewer: 1 orange-and-white patrol gunboat, 2 red attack helicopter, 3 dark steel shore-gun
bunker with yellow-black hazard stripes, 4 black spiked sea mine with a red light, 5 purple fighter jet from above nose
right, 6 white-and-royal-blue mortar truck, 7 yellow ram speedboat with black tiger stripes and a steel spike, 8 dark
grey airship carrier with purple lights." (none of them green).

Pickup sheet: "... 8 glossy chunky cartoon game icons on #00ff00: lime jerry can (FUEL), olive ammo box overflowing with
golden bullets, white shield with red cross and wrench, gold coin with bolt; boosters each a different outer SHAPE:
yellow ROUND badge with three bullets (rapid fire), purple TRIANGLE with three arrows fanning out (spread shot), cyan
HEXAGON with a bubble dome over a jet (shield), orange DIAMOND with a white-yellow flame (afterburner)."

Cliff strips (one per stage): "Seamless, horizontally tileable 512x128 side view of a river cliff face, cartoon mobile
game style, top edge = <grass | snow | sand | red sandstone | black basalt with glowing lava cracks>, bottom edge = wet
dark rock at the waterline, no sky, no water."

## 2026-12-11: generated (credits added), 4 calls, high
| call | output |
|---|---|
| enemy sheet (7 vehicles, carrier stays in-engine) | boat, heli, gun, mine, jet, mortar, ram |
| pickup sheet (8 icons) | fuel, ammo, patch, scrap (one gold bullet), rapid, spread, shield, burn |
| cliff sheet A (3 strips) | cliff-canyon, cliff-jungle, cliff-ice |
| cliff sheet B (3 strips, granite unused) | cliff-desert, cliff-volcano |
Cut with `tools/keycut.py`; each sprite is fitted into the in-engine sprite's own box in the 256x256 frame (base line
kept for water/ground things). Cliffs: scaled to 128 tall and cross-faded over 96 px so they tile left-right.
All keys are in `ART_FILES`; cliff keys paint over the in-engine cliff texture once loaded.
