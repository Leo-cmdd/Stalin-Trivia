# Higgsfield shot list, AI Era batch of 29 Nov 2026

For the next session, once the Higgsfield connector (`https://mcp.higgsfield.ai/mcp`) is connected on claude.ai.

## Rules
- Before generating anything, read the credit cost Higgsfield shows per clip and tell the owner the total. Generate only after a yes.
- Model: Magi-2 (owner's pick), or the best Higgsfield video model available that day. 5 s clips.
- Size: generate 16:9 for slide frames (cropped to 1080x740) and 4:5 for covers (1080x1350).
- These are illustrations, not real footage. Credit each one on the slide as `Ilustração gerada por IA · Higgsfield`, and add "Vídeos ilustrativos gerados com IA." to the caption. Real official footage stays where it exists.
- No real people's likeness, no company logos, nothing that looks like a real event that did not happen.
- After generating: save to `news/media/`, add `video=dict(src=..., start=0, dur=5)` to the slide in `spec.py` (or `cover.video` for covers), then run `spec.py`, `render.js`, `make_video.py`, publish the new files and update the desk documents.

## Clips (15)

| # | Post · slide | Prompt |
|---|---|---|
| N1 | Nvidia · cover (also recap slide 2) | Slow dolly down a dark data center aisle, rows of server racks with blinking green status lights; one rack's lights switch to red and stop. Cinematic, shallow depth of field, cool blue light. |
| N2 | Nvidia · slide 2 | Container port at dusk in light rain, a gantry crane stops mid-lift above a cargo ship, aerial drone shot, cinematic. |
| N3 | Nvidia · slide 3 | Night drone shot of a Southeast Asian city edge where a huge new data center campus glows, highways streaking with light. |
| N4 | Nvidia · slide 4 | Macro shot of gloved hands sliding a server blade out of a rack, status LEDs reflecting, no faces. |
| H1 | Higgsfield · cover (also recap slide 6) | Vertical microdrama moment: a woman in a red coat turns sharply on a rain-soaked neon street at night, dramatic close-up, soap-opera tension, cinematic lighting. |
| H2 | Higgsfield · slide 2 | Behind the scenes of a film set: a director's monitor shows a dramatic scene, a clapperboard snaps shut in the foreground. |
| H3 | Higgsfield · slide 3 | A huge live-action crew with big lights and cranes fades into a single laptop on a desk generating the same scene, warm light. |
| H4 | Higgsfield · slide 4 | Storyboard pages flip on a desk and each drawing comes alive as an animated scene. |
| E1 | Exoplanets · cover (also recap slide 7) | A small dark planet slowly crosses in front of a bright star and the starlight dims slightly, deep space, realistic. |
| E2 | Exoplanets · slide 2 | Night sky over a backyard telescope, a person seen from behind checks a laptop showing a light curve, stars wheeling overhead. |
| E3 | Exoplanets · slide 4 | A space telescope drifts in orbit with Earth's curve below, solar panels glinting in the sun. |
| S1 | Recap · slide 8 (Shirudo) | Abstract visualization: a glowing cyan shield wraps around a server while streams of code flow past, dark background. |
| R1 | Recap · cover alternative | Fast hook: lightning-quick cuts of a glowing chip, a protein spinning, a planet transit and a city of data centers, energetic, cinematic. |
| C1 | Humor · slide 2 | A phone screen shows a chat app's usage bar draining to empty while a person (hands only) keeps typing faster, comic timing. |
| C2 | Closing slides (all posts) | Slow abstract loop of blue, purple, pink and orange light ribbons on black, seamless loop. |
