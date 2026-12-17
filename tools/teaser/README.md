# Roarcade teaser video

Output: `docs/store/video/roarcade-teaser.mp4` (29 s, 1080x1920, 30 fps, original synthesized funk track).

Run everything from a work folder (not the repo), with `na` symlinked to `neon-arcade/` and
`leo-phone.webp` copied from `docs/store/video/`:

1. `node rec.js <clip>` for slip, smash, pinata, brick, river, tower: records real gameplay (Chromium screencast, 60 fps) into `clips/<clip>/`. Play scripts are in `scripts.js`.
2. Build `clips.js` (frame index: `window.CLIPS = {name: [[file, seconds], ...]}`), see the session notes; `python3 sheet.py <clip>` makes a contact sheet to pick moments.
3. `python3 funk.py` writes `funk.wav` (120 bpm, E minor: drums, slap bass, electric piano, sax and horn hits).
4. `node render.js` renders `out/*.jpg` from `comp.html` (timeline: band intro 0-4 s, drop with Leo + logo 4-8, Leo shows the phone 8-10, montage 10-24 (`MONT` list), end card 24-29). `node partial.js A B` re-renders frames A..B.
5. `ffmpeg -framerate 30 -i out/%05d.jpg -i funk.wav -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart roarcade-teaser.mp4`

Art: `docs/store/video/leo-phone.webp` (Leo holding a phone, screen cut out) is 1 gpt-image-2 edit call, medium, from `brand/leo-happy.png` (logged in docs/art-log.md).
Morro Boot Camp is left out, as docs/store/preview-video.md says.
