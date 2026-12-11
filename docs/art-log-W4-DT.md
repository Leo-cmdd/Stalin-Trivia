# Art log, W4-DT (Disco Tower)

Image calls: 4 attempted, 0 produced. gpt-image-2 `edits` (1024x1536, masked outpaint of the ceiling and the floor of
`retro/lobby.webp` and `rink/lobby.webp`) all returned `insufficient_quota` / `credit_balance_exhausted`.

Made locally instead, no image calls:
| output | how | source |
|---|---|---|
| `party-hill/retro/lobby-tall.webp` (1024x2560) | original 1024x1536 at y=384, untouched; 384 rows of ceiling and 640 of floor mirrored from the edge rows, stretched for perspective, darkened slightly and softened with a growing blur | `retro/lobby.webp` |
| `party-hill/rink/lobby-tall.webp` (1024x2560) | same | `rink/lobby.webp` |

No new props this pass: the reworked floors reuse the existing `retro/` and `rink/` art (the rink breaker box is the
floor 5 light switch). When credits are back, the two tall lobbies can be regenerated as real outpaints with the same
geometry (keep the original region at y=384).
