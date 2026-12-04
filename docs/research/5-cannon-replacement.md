# Task 5 research: replacing the cannon game (Shatter Blast)

_Research only, 2026-12-04. No game files were changed. Market figures come from third-party estimators (Sensor Tower, AppMagic, FoxData, Pixalate), and these often disagree. Treat them as rough indicators. Anything marked **(est.)** is my judgement and has no source behind it._

## TL;DR

- **Recommend: (c) the tower of puzzle floors.** The working title is **"Party Hill"**: the lion climbs a hillside of stacked, colourful houses to reach his party at the top, and each house is a floor with a puzzle.
- **Runner-up for a later update: (a) Mahjong.** On market numbers alone it scores highest. Vita Mahjong is a top-3 ad earner in 2026, and levels can be generated, so content is close to free. It fills the hub's genre gap less well, it leaves the mascot little to do, and its audience skews older than the hub's.
- **(d) "mesh fest" is almost certainly *Smash Fest*,** the breakout of July 2026: about 10.2M downloads in a month, up 343%. It is a physics cannon puzzler, **the same genre as Shatter Blast.** If that is what the owner meant, the real problem is how Shatter Blast was executed, not its genre. The owner must confirm.
- **(b) Football flick** is the weakest choice. It would be a third aim-and-shoot game in the hub, and the World Cup 2026 lift has passed.

---

## 1. Why Shatter Blast likely underwhelms

I read the code but did not playtest it. The points below are inferences from the code.

| Problem | Evidence in `neon-arcade/shatter-blast.html` |
|---|---|
| **One level only.** There is no progression or "next level" and nothing to come back for. | The start card says *"Test level · smash every jar"*. `buildLevel()` is a single hard-coded layout (lines ~368–420). The end screen offers only PLAY AGAIN. |
| **The first 10 seconds ask a lot.** | Four dense rule lines before play: 5 materials (glass, wood, ice, stone, TNT), 3 ammo types (Bomb and Split each with their own tap-mid-air rule), ropes and balloons. Top games of this kind teach one thing per level. |
| **Hard to read on a phone.** | A 900×1600 world holds a three-storey tower, two ledges, a rope and balloons. The 8 target jars are small, and stars depend on shots used, which the player cannot see coming. |
| **"Pull back anywhere"** is not discoverable, and it fights the vertical scroll and swipe habits of the other games. | `#hint` text: "Pull back anywhere to aim · release to fire". |
| **No mascot, no meta, no reason to return.** | It has no ties to the roadmap's road, chest or quest layers. |
| **Over-crowded genre.** | Smash Fest and Royal Smash! (a copycat) flooded the genre in mid-2026, so a single test level cannot compete. |

**What can be reused:**
- `vendor/matter-0.19.0.min.js` (81 KB) is worth keeping. A few physics floors in the new game (stack crates, roll a ball by tilting) can use it without extra cost.
- These blocks can be lifted almost as they are: `Snd` (the WebAudio synth with noise buffer and gating), `store` (safe localStorage), the seeded `rng`, `shards`/`sparkle`/`dust` particle FX, the overlay/card/star CSS (`.stars`, `.overlay`, `.btn`), `resize()` and the SVG mute icons.
- Elsewhere in the repo, `river-run.html` already has tilt input (`listenTilt`, `deviceorientation`), and `slip-lines.html` and `morro-bootcamp.html` have `buzz()` haptics. Lift these into a shared `input.js`.
- No art files are reusable. Jars and blocks are all drawn in code.

---

## 2. The candidates

### (a) Mahjong solitaire (tile matching)
- **Market:** Strong for ads. Vita Mahjong earned about $89.8M in ad revenue from Jan to May 2026 (#2 behind Block Blast!, ahead of Candy Crush), and Pixalate ranks it #1 on Google Play by ad revenue in Q1 2026. Mahjong solitaire downloads reached 258M in 2025 (+189% YoY), and Vita Mahjong was the #7 most-downloaded game of 2025 (121.9M). IAP revenue in the category fell in 2025, which means it lives almost entirely on ads. Mahjong is also a staple on the Poki and CrazyGames web portals.
- **Audience:** Skews to women 35+ and 55+. Appodeal reports this for the closely related number-match puzzles; I found no exact figure for mahjong. Sessions are long and calm, and D30 retention is very good **(est.)**.
- **Hub fit:** It fills a gap, since the hub has no tile or relax game. But the hub's other games (shooter, run, shoot/don't-shoot) target a younger, action-minded player, so a mahjong player may never open another game.
- **Content cost:** Very low. Use about 30 hand-made layouts (turtle, pyramid, and so on), then deal tiles with a generator that guarantees a solvable deal (deal in reverse). That gives unlimited levels plus a daily deal.
- **Tech:** Easy in DOM or canvas. Generating solvable deals and fitting 144 tiles legibly on a phone are the only real problems. Zoom and layered layouts help.
- **Clone risk:** Low. Mahjong is a public-domain game. Use original tile art (neon/party icons) and avoid the look of Vita Mahjong.
- **Mascot:** Weak fit. The lion can only sit on the side and cheer.

### (b) Football (soccer) flick
- **Market:** The World Cup 2026 lifted soccer games in June and July: Football League 2026 and Soccer Superstar reached the top 10 downloads in July. That spike is over now. Football League 2026 had huge downloads but very small revenue. Arcade games take about 13% of game ad revenue, against 53% for puzzle.
- **Audience:** Mostly male, teens to 30s **(est.)**. Sessions are short and snacky.
- **Hub fit:** Poor. Flick-to-aim duplicates Shatter Blast (which is being dropped) and overlaps with Morro Boot Camp's aiming.
- **Content cost:** Low. Use procedural walls, keepers and wind, plus a 3-star target set.
- **Tech:** Medium. Fake 3D (a ball with scale, a curve from the swipe arc and keeper AI) takes tuning to feel good.
- **Clone risk:** Low. Avoid real clubs, players, kits and FIFA marks.
- **Mascot:** OK. The lion as a showboating striker who celebrates every goal.

### (c) "100 Floors"-style puzzle tower ← recommended
- **Market:** The tricky-puzzle / brain-teaser genre lasts. Brain Test: Tricky Puzzles has 100M+ Play installs (300M+ users per Unity as of 2021), reached #1 in the US, and still ships content in 2026 (World Cup levels). "Who is?" has 50M+ installs. Tuning hints and the difficulty curve improved its retention (Unity case study). **Hint-for-a-rewarded-ad** is the textbook puzzle placement (Unity, CrazyGames). Puzzle takes about 53% of all mobile game ad revenue (Sensor Tower, Feb to Apr 2026).
- **Audience:** Broad. Kids, teens and adults, roughly even by gender **(est.)**. Each floor takes 30–120 s, which fits the hub's 5–10 minute session as a 3–5 floor "stop".
- **Hub fit:** Best of the four. It is the hub's **only thinking/riddle game**, and it uses inputs no other game uses (shake, tilt, rotate, multi-touch). It also gives the lion a real story: he climbs to his own party.
- **Content cost:** Highest. Every floor is designed by hand. 30 days of play at about 3 floors a day is roughly **90 floors**. Mitigation: build reusable mechanic modules with data-driven floors (§4.10), so one module yields 5–10 floors.
- **Tech:** Medium. Use DOM plus a canvas layer. On iOS, `DeviceMotionEvent.requestPermission()` needs a user gesture, and every sensor floor needs a touch fallback (desktop, permission denied, accessibility). The hub already has tilt code.
- **Clone risk:** Medium. The genre is fine to use. The risk is copying specific puzzles from 100 Floors, 100 Doors, Brain Test or DOP. Rule: before shipping, check each floor against those games, and avoid "100", "Floors" and "Doors" in the title.
- **Mascot:** Excellent.

### (d) "mesh fest": what it probably is (owner must confirm)
| Likely title | What it is | Evidence |
|---|---|---|
| **Smash Fest** (Flow Games, Turkey; most likely) | Physics cannon puzzler: knock all targets off a platform with limited balls. About 100 levels. | July 2026 breakout: about 10.2M downloads (+343% M/M), and #1 on iOS downloads per FoxData. Removed from Google Play in late July without explanation. A copycat, Royal Smash!, gained 6.35M downloads. Its success is credited to playable ads. |
| Match Factory! | 3D triple-match (sort items into a tray). | Long-running hit. I found no 2026 numbers. |
| "Mash Fest", "Mesh Fest", "Merge Fest" | No game found under these names. | n/a |

**Implication:** if it is Smash Fest, the owner likes the *same genre* as Shatter Blast. The honest options are then (1) give Shatter Blast real content (30+ levels, one mechanic per level, a bigger readable scene), or (2) accept that the genre is crowded with clones in late 2026. Scored below as "Smash-style".

### Comparison (1 = poor, 5 = best)

| Criterion | (a) Mahjong | (b) Football flick | (c) Puzzle tower | (d) Smash-style |
|---|---|---|---|---|
| 2026 market evidence | 5 | 3 | 4 | 5 |
| Ad-monetization and retention fit | 5 | 3 | 5 | 4 |
| Fills the hub's genre gap | 4 | 2 | **5** | 1 |
| Content cost (5 = cheap) | 5 | 4 | **2** | 3 |
| Tech ease in HTML5 | 4 | 3 | 3 | 5 |
| Clone risk (5 = safe) | 4 | 4 | 3 | 2 |
| Mascot and owner enthusiasm | 2 | 3 | **5** | 3 |
| **Total / 35** | **29** | 22 | **27** | 23 |

## 3. Recommendation

**Build (c), the puzzle tower.** Mahjong scores 2 points higher on raw totals. I still pick the tower because it wins on the two criteria that are the hub's strategic goals: playing across several games (it is the one genre gap the hub has) and building the lion brand. Its one weak score, content cost, can be engineered down (§4.10). It is also the game the owner is excited about, which matters for a small team.
**Runner-up: (a) Mahjong**, as game #6 in a later update. It is cheap to build, has unlimited levels and is a proven ad earner. Add it once the hub needs a "relax" mode and an older audience.

---

## 4. Design spec: "Party Hill" (working title)

### 4.1 Core loop
Enter a floor (a house on the hill) → study the scene for 2–5 s → poke, tilt or shake to experiment → solve it and the door swings open → the lion struts through with a pose and a line → stars and coins fly to the counters → **NEXT FLOOR** (one tap) or back to the hub. Every 10 floors comes a **Party Floor** (a boss-style, multi-step puzzle) and a chest.

### 4.2 Controls
- **Tap** is the default. Also **drag**, **swipe**, **long-press**, **multi-touch** (2 fingers), **pinch**, **tilt** (deviceorientation), **shake** (devicemotion) and **flip upside down**. "Wait" (do nothing) is used sparingly.
- Every sensor floor has an on-screen fallback: a tilt slider, a "shake" button that appears after 15 s, and a rotate button. Ask for the iOS motion permission the first time a sensor floor appears, with the lion explaining ("Let me feel the beat, darling!").
- Wrong taps get a light "boop" and a wiggle, with no penalty except to the *Perfect* star.

### 4.3 20 example floors (original)
| # | Floor | Scene and goal | Solution / input |
|---|---|---|---|
| 1 | **Doorbell** | The door has 3 neon dots that blink in a rhythm. | Tap the door in the same rhythm. (Teaches tap.) |
| 2 | **Bead curtain** | A beaded curtain covers the wall. | Swipe it aside to find the 3-digit code painted behind it, then enter it on the keypad. (Teaches swipe.) |
| 3 | **Rooftop tank** | The blue water tank on the roof sits above a dry potted vine. | Tilt the phone to pour. The vine grows into a ladder to the next floor. (Teaches tilt.) |
| 4 | **Mango tree** | The key is somewhere in a tree full of mangoes. | Shake the phone. Mangoes fall and the one that clinks holds the key. (Teaches shake.) |
| 5 | **Mirror, mirror** | The vain lion refuses to enter until he looks fabulous. | Drag a hand mirror in front of him. He poses and the door opens. (Mascot gag.) |
| 6 | **Laundry line** | Shirts on a washing line, and a lock with 4 coloured buttons. | Press the buttons in the order of the shirt colours, left to right. |
| 7 | **Tangled wires** | The door buzzer is dead and the wires on the power pole are knotted. | Drag the wire ends so the lines stop crossing. The buzzer lights. |
| 8 | **Upside-down poster** | A poster of a band shows nonsense numbers. | Flip the phone upside down: "6198" reads as the real code. (Teaches flip.) |
| 9 | **Two-button lift** | A lift has buttons at opposite corners of the screen. | Hold both at once (two thumbs). (Teaches multi-touch.) |
| 10 | **PARTY FLOOR: the DJ booth** | The DJ plays a 4-pad light sequence. | Repeat it 3 times, each longer, then do a shake for "the drop". (Multi-step boss.) |
| 11 | **Balloon lift** | The key is tied to a flat balloon. | Long-press the pump. Release while the balloon is in the green zone: too little and it won't float, too much and it pops and resets. |
| 12 | **Tiny label** | A soda bottle with an unreadable label. | Pinch to zoom: the fine print says "open me upside down". Tap the cap. (Teaches pinch.) |
| 13 | **Rooftop cat** | A fat cat sleeps on the doormat with the key under it. | Drag a fish from the fridge into view. The cat walks off. |
| 14 | **Crate stack** (matter.js) | A window is too high to reach. | Drag 3 physics crates into a stable stack and the lion climbs. A bad stack topples. |
| 15 | **Stair maze** (matter.js) | A marble at the top of a zig-zag staircase. | Tilt to roll it into the cup, avoiding the gaps. |
| 16 | **Clock party** | The invitation on the floor says the party starts "when the moon is highest". | Drag the clock hands to 12:00. Night falls and the neon sign lights the door. |
| 17 | **Hide the sun** | It is daytime, so the glow-paint arrow on the wall can't be seen. | Drag the sun down behind the hill. The arrow glows and points to a loose brick. |
| 18 | **Selfie time** | Three guests blink and frown at random. | Tap the camera at the moment all three smile. (Timing.) |
| 19 | **Patience, darling** | The sign says "The King arrives fashionably late". | Don't touch anything for 8 seconds. Any tap resets the timer. (Lateral thinking.) |
| 20 | **PARTY FLOOR: the Rooftop Bash** | Four stations. | Pour the punch (tilt), pop the confetti (multi-tap), find the hidden crown (pinch), then pose with the lion for a group selfie (timing). |

Puzzles are **language-free** (icons, numbers, colours) so the game ships worldwide without translation.

### 4.4 Difficulty curve
- **Floors 1–9:** One step and one input each, with every new input taught in a teaching floor. Target median solve time under 30 s, and more than 90% solve without a hint.
- **Floors 11–29:** Two steps, remixing known inputs plus one "trick" per district. Target 45–75 s and 70–85% solved without a hint.
- **Floors 31+:** Three steps, red herrings and lateral-thinking floors. Target 60–120 s and 60–75% solved without a hint.
- **Party Floors (every 10th):** A difficulty spike, then an easy breather floor right after.
- **Tuning:** Log time-to-solve, hint use and quits for every floor. If a floor drops below 50% solved without a hint, or above 8% quit, rework it. Unico raised Brain Test's retention by tuning exactly these two levers.

### 4.5 Hints and rewarded ads
1. **Hint 1: nudge** (free). The lion glances or points at the relevant object. You get one free nudge per floor, or pay with 1 💡 bulb (bulbs come from stars and daily quests).
2. **Hint 2: clue** (rewarded ad, or 2 💡). A short icon-only clue, e.g. a tilted-phone icon over the tank.
3. **Hint 3: solve** (rewarded ad). Plays the solution as a ghost hand. The floor still counts, but only for 1★.
- **Proactive offer:** After 60 s with no progress, the lion yawns with a 💡 bubble. He never interrupts, and the bubble does nothing until tapped.
- **Interstitials:** Never inside a floor. At most one every 4 floors, and only after floor 10 and at least 3 minutes of play, in line with the roadmap's rule against showing ads early.
- **Other rewarded placements:** Double the floor coins, open a district chest now, and re-play yesterday's daily floor.

### 4.6 Progression road
- **Stars per floor:** ★ solved, ★★ no Hint 2 or 3, ★★★ also **Perfect** (no wrong taps and under par time). Par times are kept generous.
- **Districts of 10 floors** form the Party Hill road. Each district opens with a new street of houses and a palette shift. Star milestones (10/20/30 stars) unlock a chest, a lion outfit or a new emote. Districts open by finishing floors, not by stars, so nobody gets stuck. Stars gate the cosmetics only.
- **Daily Floor:** One remixed floor a day, built from existing modules with new parameters, which costs little to make. It keeps a streak and feeds the hub's daily quests (e.g. "Solve the Daily Floor + 3★ in Slip Lines").
- **Account XP** goes to the hub "Crown", as the roadmap describes.

### 4.7 The lion mascot
- He is the player character and the reason to climb: "MY party, at the TOP, and you're carrying me there."
- His vanity is the joke. He refuses doors until he's admired (Floor 5), poses after every solve and sulks on fails.
- **Hint giver.** His gestures are the nudges, so ads feel like his help, not a punishment.
- Party Floors are his scenes, and each district ends with a new outfit for him.
- Each floor gets one reaction line or emote; keep them icon-based so no translation is needed.

### 4.8 Art style (matches `morro-assets/hill.webp`)
- **Take from the reference:** saturated stacked houses in pink, yellow, teal and terracotta brick, blue rooftop water tanks, power-pole wires, palms, banana leaves and warm golden-hour light. Use it literally as the world: **the hill is the tower** and each house is a floor.
- **Each floor scene:** One house front or room, seen straight on, with 3–6 interactive objects. Interactive objects get a thin bright outline and a soft idle bob. The background is slightly desaturated so the objects pop.
- **The road screen:** A vertical scroll up the painted hill. Lit windows mark solved floors, the lion's token sits on the current house, and the summit shows a party glow.
- **Readability rules:** Every target is at least 64 px on screen, and no meaning depends on colour alone (colour plus shape on locks). One focal object per beat.
- **Neon tie-in:** Night and Party Floors switch to neon signage over the same houses. This bridges to the hub's neon UI.
- **Production:** Paint one hill backdrop per district, at 1080×1920 in WebP. Draw props as an atlas of about 20 props per district. Draw neon FX and particles in code (reuse Shatter Blast's FX).

### 4.9 MVP scope
- **Launch: 40 floors** (4 districts, 4 Party Floors), plus the Daily Floor system. That is about 2 weeks of play at 3 floors a day. Then **+10 floors a week** to pass 90 floors around day 35.
- **12 mechanic modules at launch:** tapSequence, swipeReveal, tiltPour, shake, flip, multiHold, dragTo, untangle, longPressGauge, pinchZoom, physicsStack/tiltMaze (matter.js), waitIdle. Add a codeLock dial and a timing module in the next update.
- **Estimated build effort:** About 3–4 weeks for 1 developer for the engine and modules **(est.)**, then about 0.5 day per floor including art props.

### 4.10 Content pipeline (data-driven floors)
Each floor is a JSON file. Code supplies modules, and data composes them. There is a debug editor at `?edit`: drag objects, set params, export JSON.

```json
{
  "id": "d1-f03", "district": 1, "title": "Rooftop Tank",
  "bg": "d1_house_teal", "par": 25,
  "objects": [
    { "id": "tank",  "sprite": "water_tank", "x": 0.5, "y": 0.18 },
    { "id": "vine",  "sprite": "pot_vine",   "x": 0.5, "y": 0.78, "state": "dry" },
    { "id": "door",  "sprite": "door_blue",  "x": 0.8, "y": 0.70, "state": "locked" }
  ],
  "steps": [
    { "module": "tiltPour", "source": "tank", "target": "vine",
      "angle": 35, "fill": 2.5, "fallback": "slider",
      "onDone": [ { "set": "vine.state", "to": "ladder" }, { "unlock": "door" } ] }
  ],
  "hints": [ { "point": "tank" }, { "icon": "tilt_phone" }, { "solve": "auto" } ],
  "lion": { "enter": "strut", "win": "pose_flex" }
}
```
- Coordinates are 0–1 relative to the scene, so floors fit any aspect ratio.
- Steps run in order; `onDone` actions change object state and unlock things.
- The **Daily Floor** is a stored template plus a seeded parameter roll (code digits, colours, angles), using the existing seeded `rng`.
- **QA checklist per floor:** solvable with every fallback input, solvable in portrait on a 360 px-wide screen, language-free, and checked for originality against 100 Floors, 100 Doors, Brain Test and DOP.

---

## Sources
- Smash Fest: July 2026 breakout, downloads, Google Play removal, Royal Smash! copycat: https://www.pocketgamer.biz/july-2026-mobile-game-charts/ · https://foxdata.com/en/blogs/global-mobile-game-rankings-july-2026-top-15-downloads-revenue/ · https://mobidictum.com/block-out-arrow-puzzle-lead-downloads/ · https://www.gamigion.com/?p=35102 (search snippet only; the host was blocked from this session)
- Smash Fest gameplay: https://playgama.com/game/smash-fest · https://www.bluestacks.com/apps/puzzle/smash-fest-on-pc.html · https://huntscreens.com/products/smash-fest
- Puzzle at 53% of game ad revenue, and ad-revenue leaders (Block Blast!, Vita Mahjong, Candy Crush): https://gamedevreports.substack.com/p/sensor-tower-mobile-game-ad-monetization · https://www.applixir.com/blog/the-block-blast-playbook-what-127m-in-ad-revenue-actually-bought/ · https://gameworldobserver.com/2026/07/06/in-2025-mobile-game-advertising-revenue-exceeded-12-billion-analytics · https://sensortower.com/blog/gaming-deep-dive-ad-monetization-report
- Vita Mahjong is #1 on Google Play by ad revenue in Q1 2026: https://www.pixalate.com/blog/pixalates-q1-2026-top-mobile-apps-by-ad-revenue
- Mahjong 2025 downloads (258M, +189%) and Vita Mahjong at #7: https://www.pocketgamer.biz/the-most-downloaded-mobile-games-of-2025 · https://gameworldobserver.com/?p=29151
- Puzzle audience (women 35+): https://appodeal.com/blog/who-will-play-your-games-in-2026/
- 2026 market context and puzzle revenue: https://www.pocketgamer.biz/h1-2026-genre-analysis-strategy-stumbles-rpgs-fall-and-puzzle-revenue-ramps-up/ · https://sensortower.com/blog/top-10-worldwide-mobile-games-by-revenue-and-downloads-in-may-2026 · https://tech-insider.org/mobile-game-revenue-decline-2026/
- Brain Test (tricky puzzles): https://apps.apple.com/us/app/-/id1486214495 · https://apkpure.net/brain-test-tricky-puzzles/com.unicostudio.braintest/amp · https://unity.com/resources/unico-brain-test-tricky-puzzles · https://unity.com/en/resources/unico-unity-consultancy · https://grand-screen.com/collection/brain-logic-puzzle-games/
- Rewarded hints in puzzle games: https://unity.com/blog/top-5-rewarded-video-placements-to-boost-puzzle-game-revenue · https://docs.crazygames.com/resources/monetizing-puzzle/
- Football and World Cup 2026 effect: https://www.gamerefinery.com/mobile-game-market-review-june-2026/ · https://appmagic.rocks/blog/fifa-effect-on-mobile-apps · https://www.gamedeveloper.com/press-release/fifa-heroes-is-the-game-of-the-summer
- Web portals (puzzle and hypercasual dominate; mahjong is a staple): https://www.pocketgamer.biz/report-hypercasual-and-puzzle-games-dominate-the-browser-gaming-space/ · https://www.crazygames.com/t/mahjong · https://tech-insider.org/crazygames-vs-poki-vs-coolmath-games-2026/
- Match Factory! (listing only): https://apps.apple.com/ly/ipad/room/6689512682

_Network note: appmagic.rocks and gamigion.com could not be fetched from this session. Figures from them come from search snippets only._
