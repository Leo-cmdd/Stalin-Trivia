# Neon River: wave 4 notes (W4-RR)

## Control schemes compared

Testers said: two hands (slider on the left, FIRE on the right) is not intuitive, one hand would be better. The owner likes
the gameplay, so every scheme keeps the same flight, ammo and fuel rules. I built three one-hand schemes into the game and
ran them against each other with the same steering bot on levels 3, 8, 13, 18 and 23. The bot steers like a good player
(lines up with the next enemy or pickup, dodges orbs and mines), so only the firing changes.

| Scheme | How you play | Accuracy | Shots per level | Ran out of ammo | Damage taken (5 levels) |
|---|---|---|---|---|---|
| **(a) Drag anywhere + auto-fire** (new default, "ONE HAND") | One thumb drags anywhere to steer. The jet fires (6/s) whenever an enemy, dam or boss is in its lane, 1 bullet per shot | **38–61 %** | 41–96 | never | **10** |
| (b) Drag + second finger / quick tap ("ONE HAND, 2ND FINGER") | Drag to steer; a quick tap fires a short burst; holding a second finger fires | 32–44 % | 57–123 | never | 18 |
| Old two-hand, held fire ("TWO HANDS") | Left thumb slider, right thumb holds FIRE (8/s) | 8–14 % with fire held down, as testers tend to | 128–250 | every level | 35 |
| (c) Tilt + touch to fire ("TILT") | Tilt the phone to steer, touch and hold anywhere to fire | not run by the bot (needs a real gyro); same firing as two-hand | | | |

What I found:
- **(a) is the best default.** It is the only scheme where one thumb does everything, it lands the most shots, and ammo
  still matters: auto-fire costs a bullet per shot and only fires when something is in your lane, so steering *is*
  aiming. Players who run dry are the ones who spray, and auto-fire never sprays. Boosts trigger the moment you fly
  through them (no extra button).
- (b) works, but a tap and a drag are easy to confuse with one thumb, and tapping lands fewer hits than (a). It stays as an
  option for players who want to choose when to shoot.
- (c) frees the thumb but needs the phone held level, recentring, and a sensor permission on iPhone. Kept as an option.
- Two hands stays in Options and in the pause card ("Controls: ONE HAND / TWO HANDS / TILT"), with all its old settings
  (slide or touch steering, hold or toggle fire, auto-fire assist, fire left/right, button size).

Reproduce: `node sim.js auto|burst|spray 3 8 13 18 23` (scratch script in the session; it sets `window.__rr.bot` and
reads `S.stats`).
