# Art log: W4-BB (Brick Blitz bosses)

Model gpt-image-2, quality high, 1536x1024, green screen keyed locally (`neon-arcade/brick-blitz/gen-art.sh`).

| call | output | result |
|---|---|---|
| 1 | sheet1: Blobby (orange slime), Batty (purple robot-bat), Shelly (teal turtle-cube) | NOT GENERATED: API returned `insufficient_quota` / `credit_balance_exhausted` (3 attempts) |
| 2 | sheet2: Brick Golem (level 5), Brick King (level 10) | NOT GENERATED: same error |

The game does not depend on the art: `drawBossArt()` draws a procedural brick monster until
`brick-blitz/boss-<blob|bat|turtle|golem|king>.webp` exist and their names are added to `BOSS_ART`
(top of the LEVELS block in `brick-blitz.html`). The flash on hit and the shield bubble work with either.
To finish: add credits, run `neon-arcade/brick-blitz/gen-art.sh`, review the cut-outs, edit `BOSS_ART`.

## 2026-12-11: generated (credits added)
Both sheets made with `gen-art.sh` (2 calls, high). Cut with `tools/keycut.py` (shape-based, so no slivers of the
neighbouring monster and no green de-spill inside the art). All five names are in `BOSS_ART`.
