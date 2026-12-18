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

## Version 2 (OpenAI scenes + announcer): `docs/store/video/roarcade-teaser-v2.mp4`

32 s. OpenAI's video endpoint (Sora) answered 404 on this key and no Sora model is listed, so the scenes are
gpt-image-2 stills (`docs/store/video/scenes/`, made with `v2/gen.sh` from the real stage, band and Leo art)
animated with camera moves, beat pulses, light beams, sparks and confetti in `v2/comp2.html`. Real gameplay is
keyed into Leo's phone (screen centre 759,841 in the 1024x1536 source, 5.2 deg tilt) and fills the 12-26 s montage.
Voice: OpenAI gpt-4o-mini-tts (voice "ash", disco-MC instructions), 4 lines, ducked over the music.
Music: `v2/funk2.py` (swung 120 bpm: drums, filtered slap bass, wah guitar, Rhodes, horn section, reverb, kick pump),
then `v2/master.py` mixes in the voice. Render: same `render.js` with comp2.html and DUR 32.

## Version 3: `docs/store/video/roarcade-teaser-v3.mp4`

v2 with the user's own AI video clip (`docs/store/video/scenes/user-ai-concert-clip.mp4`, 10 s, 720x1280, 24 fps)
cut in: 0-3 s lights up (clip 0-3), 6-8 s drop (clip 3-5), 8-10 s (clip 6.5-8.5, skipping the back-turned moment
at 5.5), 26-29 s end card (clip 7-10), then the arms-up last frame held to the end. Compositor: `v2/comp3.html`
(extract the clip with `ffmpeg -i clip.mp4 -vf scale=1080:1920 -q:v 2 uclip/%04d.jpg`). The clip's own audio is
replaced by the v2 track.

## v4 (docs/store/video/roarcade-teaser-v4.mp4, 33.2 s)
- Character footage: Higgsfield Cinema Studio 4.0, 480p 9:16 with the s1 stage scene and the s4 Leo-phone image as references
  (`scenes/higgsfield-cs20-480p.mp4`, 20 s, $4.11; `scenes/higgsfield-cs4-480p.mp4`, 4 s, $0.82).
- `v4/phone.py` keys the real Piñata Party capture into Leo's green phone screen and punch-zooms into it.
- `v4/build.sh` cuts AI shots + the v1 real-gameplay montage + v1 end card, and lays the user's Suno track
  (`scenes/suno-brass-party-hook.mp3`, 120 BPM) from 4.3 s so its brass hook lands on the 10.0 s cut into gameplay.
- `v4/funk4.py` + `master4.py`: fallback synthesized continuous disco-funk track (not used in the final mux).
- End card: `v4/endcard.js` renders a text-free still of the v1 end card (animated by Higgsfield Cinema Studio,
  6 s 480p static-shot, $1.23 -> `scenes/higgsfield-endcard-480p.mp4`) plus the crisp logo/tagline/COMING SOON/confetti
  layer as transparent PNGs; `v4/endmix.sh` lays the layer over the AI clip and rebuilds the teaser.
