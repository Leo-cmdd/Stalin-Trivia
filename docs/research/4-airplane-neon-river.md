# Task 4 research: Neon River rebuild

_Research only, written 2026-12-04. No game files were changed. Source file: `neon-arcade/river-run.html` (1,938 lines, snapshot `a58fc84`)._

**Assumptions to confirm with the owner**
1. **Steering on the LEFT, FIRE on the RIGHT.** The brief said "right" for both controls. That reads as a typo, and `docs/ROADMAP.md` Task 4 already says "Left thumb steers… right button fires". A left-handed mirror option covers the other case.
2. **Keep the chase camera.** The brief calls it "vertical-scrolling", but the game actually uses a pseudo-3D **chase camera** (the camera sits behind and above the jet and the canyon recedes to a horizon). This spec keeps that view because it is the game's most distinctive asset. Enemy fire is designed around it (see §3.4). Switching to a true top-down view would mean rewriting the renderer.
3. **A road of 30 sectors.** Neon River gets 30 short sectors on its own road, and the 5 current levels become zone 1. Coins, chests and the ad SDK come from Task 3 (`progression.js`). This game only raises events.

---

## 1. Teardown of the current game

**Mechanics as built**
| Area | Now |
|---|---|
| View | Chase cam. River segments are projected in perspective, with neon fog, a sun and mountains. |
| Steering | **Absolute finger mapping**: the finger's x across the middle 80% of the screen sets `S.steer` (-1 to 1). `fToX()` maps that onto *open water only*, so the jet follows the river by itself. A wall-assist push keeps it off the walls. Tilt is an option (gamma ±20°). |
| Speed | The throttle exists (`SPD 85–245`) but the HUD for it is hidden (`#thr{display:none}`). Only the arrow keys can change it, so on touch the speed is fixed. |
| Fire | **Auto-fire is always on**: about 7.7 shots/s (`FIRE_GAP .13`), straight ahead, no ammo. Shots pass through fuel rafts. |
| Fuel | Drains 0.03/s, so a full tank lasts about 33 s. Flying over a "FUEL" raft refills it at 1.7/s. There are 9 rafts in level 1 and 5 in level 5. |
| Survival | 4 lives, a checkpoint gate in the middle, and a "mercy" rule that deletes the enemies ahead of you after 2 crashes. A wall or an enemy kills you in one touch. |
| Enemies | Ship (sometimes patrols), helicopter (sometimes steers toward you from level 3), crossing jet (from level 4, with a red-lane warning). **None of them shoot.** |
| Pickups | Spread (9 s) and Shield (one hit). 1–2 per level. |
| Levels | 5 hand-tuned parameter sets, procedurally generated, **about 33–47 s each**. The level ends at a bridge with only 2–3 HP. |
| Stars | Clear the level; crash at most once; hit at least 50% of the targets. |
| Juice | Particles, rings, popups, screen shake (4 on a kill, 18 on a crash), a white flash, synth sound, vibration, one-time enemy callouts, a progress bar with raft marks. |

**Why it feels lame**
- **No decisions.** Fire is automatic and the jet follows the river by itself, so all the player does is slide left or right. Shooting is free and constant, which turns every kill into a side-effect.
- **No threat.** Enemies only hurt you if you collide with them. With wall-assist, lane mapping and mercy clears, failure is rare, and so is tension.
- **Too short and flat.** Five levels × about 40 s is roughly 3–4 minutes of content. The ramp is gentle and there are no set-pieces: a bridge with 3 HP dies in under half a second of auto-fire.
- **Weak feedback where it counts.** Kills get shake 4 and no hit-stop. Bullet impacts on enemies show no damage, everything dies in one hit, and no sound tells you that you are low on resources.
- **Fixed pacing.** The throttle is invisible on touch, so every run feels the same.
- **Control ergonomics.** The finger drags across the middle of the play area. The fuel bar sits at the bottom, under the thumbs.
- **Originality risk.** The river, fuel depots, bridges, boats, helicopters and jets are the signature set of a famous early-1980s console river shooter. The jets also carry "red star roundels" (line 1355). Rename and restyle these (see §3).

**Code: keep or rewrite**
| Keep (tidy only) | Rewrite or replace |
|---|---|
| River generation and queries: `genLevel` path, `river()`, `channel()`, `waterSpans()`, `fToX`/`xToF` | Input: pointer **zones** (left steer pad, right FIRE) with multi-touch and capture |
| Projection and renderer: `draw()`, the segment buckets, fog ramps, sky and mountains | HUD: move it to a top bar (fuel, ammo, armor), with the bottom kept for thumbs |
| Effect primitives: `burst`, `ring`, `popup`, `banner`, `flash`, the shake decay | Fire logic: ammo, hold-to-fire, boosts |
| `Snd` WebAudio synth (add sounds for dry-fire, low ammo, incoming fire and armor hits) | Entity system: a data-driven enemy table with `move`/`shoot` behaviours, plus **enemy bullets** |
| Tilt module, `store`, overlays/cards, tutorial and callout framework, the `__rr` bot API (good for automated balance tests) | Level data: a seeded table of 30 sectors in place of `params(l)`. Bridge or boss set-pieces. |
| Draw routines for ship, helicopter, jet, depot and bridge (restyle them) | Scoring, stars and save data. Hooks into `progression.js` and the rewarded ads. |

---

## 2. Research findings (what works on touch)

**Movement control**
- **Relative drag beats absolute.** Shmup players on mobile favour relative movement: the ship moves by however far the finger moved, so the finger never has to cover the ship [1][2][3]. Neon River's lane mapping already works as a 1-D slider, so a *relative* horizontal slider fits it naturally.
- **Floating stick or fixed stick.** A floating base appears where the thumb lands. It is more ergonomic, needs no learning and causes less clutter. A fixed base is more predictable. In both cases, confine it to a region (usually the left half) and use a dead zone [5][6]. Hide the control when it is not touched [5][7].
- Virtual controls underperform physical ones because they give no touch feedback [5][8]. Keep the number of on-screen controls small; "too many concurrent mechanics" is the most common touch-design fault [4]. Directional buttons beat sticks for movement limited to fixed directions [9]. Here steering is 1-D, which favours a **slider**, not a 2-D stick.
- Tilt is accepted as an *option* (the game already has it), but forum players say tilt changes what the game is [1].

**Fire button**
- Reviewers of mobile shmups describe "ship follows finger" with an optional auto-fire as standard [10]. For players with motor difficulties, the Xbox accessibility guidelines ask for auto-fire or one-tap fire, toggles in place of long holds, and controls that are large and well spaced [11][12].
- Target size: at least 44 pt (Apple), at least 1 cm (NN/g), about 9.2–9.6 mm for the thumb, and above 90% accuracy at 12 mm. The comfortable thumb radius is about 27.5–41.3 mm from the grip, and accuracy drops toward the corners [13][14][15][16].

**Ammo and overheat**
- Overheat in practice works as reloading under another name. It encourages waiting, and testers say it "slowed everything down" [17][18]. **Recommendation: use limited ammo with no overheat.** Ammo creates the decision ("is this target worth it?"). Overheat would add only waiting.

**Enemy fire that is readable and fair**
- Fair patterns leave a reachable escape lane, are preceded by a clear tell, and start simple before adding variants [19]. Readable patterns alternate dense moments with breathing room [20][21]. There are references on density and directed (aimed) bullets [22].
- **Deliberate misses are a standard tool.** Shooters are known to make an enemy's first shot miss, or to make whole bursts miss, so that players feel tension without cheap deaths ("Stormtrooper aim") [23][24]. Error should depend on distance, not be a flat percentage [25].

**Juice**
- *Juice it or lose it* (Jonasson & Purho, 2012) and Vlambeer's *The Art of Screenshake* (Nijman) both build feel up layer by layer: hit flash, hit-stop, shake, particles, sound, camera kick [26][27][28]. Hit-stop works best at about 60–120 ms; longer feels like lag [29]. Overdoing it distracts, so scale effects to the event and let players turn shake down [27][30].

**Difficulty and pacing**
- Use a sawtooth curve: tension rises within a set of levels, then eases at the start of the next set. Introduce each mechanic in a low-stakes setting before combining it with others. Follow a very hard level with an easier one [31][32][33]. A drop in retention after a given level means that level is too hard [33].

**Rewarded ads**
- Design ad placements into the core loop from the start. Revives suit action and runner games. Reward multipliers raise lifetime value. Keep ad rewards worth less than the equivalent in-app purchase, keep the ad preloaded so it is ready on tap, and place it where the player naturally wants more [34][35][36][37].

---

## 3. Redesign spec

**Working names (original).** Use "Neon River" as the game name if Task 1 agrees. Pickups and enemies get new names and looks: fuel = **Charge Buoy**, the bridge = **Gate Dam**, and enemies are drones and machines, not military vehicles with national insignia.

### 3.1 Controls and thumb zones
The reference viewport is 390 × 844 CSS px, portrait, with `#app` max-width 520. Positions are measured from the safe-area insets. 1 CSS px ≈ 0.16 mm.

```
 x=0                                              x=390
 ┌──────────────────────────────────────────────────┐ y=0
 │ [⏸][🔊]  ███ FUEL ███ ▮▮▮ ARMOR   AMMO 42/80  ★ 0 │  top bar, 56 px (HUD only, no inputs except ⏸/🔊)
 │ ──── progress bar: sector ▸ checkpoint ▸ dam ──── │
 │                                                  │
 │                 (play area: river,               │
 │                  enemies, bullets)               │
 │                                                  │
 │                     ▲  jet (y ≈ 74% H)           │
 │──────────────────────────┬───────────────────────│ y ≈ 520 (62% H)
 │  STEER ZONE (left 55%)   │  FIRE ZONE (right 45%) │
 │  floating slider:        │                        │
 │  anchor at touch-down    │        ╭──────╮        │
 │  ◀━━━━━━━●━━━━━━━▶       │        │ FIRE │ 96 px  │
 │  track 160 px wide       │        ╰──────╯        │
 │  (ghost hint at rest:    │   ring = ammo gauge    │
 │   x=40–200, y=H-110)     │   centre: x=W-80,      │
 │                          │           y=H-120      │
 │                          │  [⚡ boost] 60 px at    │
 │                          │   x=W-170, y=H-70      │
 └──────────────────────────┴───────────────────────┘ y=844
```

- **Steer (left thumb). Relative 1-D slider.** Touch anywhere in the left 55% of the screen, below y = 62% of the height, and the anchor appears under the thumb. Then `steer = clamp(steer0 + dx / 80px, -1, 1)`, so 80 px of travel goes from the middle to a bank. Dead zone 4 px. Re-anchor when the thumb overshoots the track end by more than 24 px, so it never "runs out". Draw a translucent 160 px track and a 44 px knob, and show a ghost hint at rest during sectors 1–3. Settings: sensitivity 60/80/110 px, and an **absolute** mode (the current behaviour) for players who prefer it.
- **Throttle** is not on the stick, to keep to one steering control. Speed changes come from the Afterburner boost and from set-pieces.
- **FIRE (right thumb).** A 96 px circle (about 15 mm) centred 80 px from the right edge and 120 px from the bottom. The hit area is a 140 px circle, and the whole right zone under y = 62% also counts as FIRE. **Hold to fire** at 8 shots/s. The outer ring of the button doubles as the ammo gauge. It drains clockwise, turns amber at 25% and red at 10%, and an empty magazine gives a dry-fire "click" plus a haptic tick.
- **Boost button.** A 60 px button that appears only while a boost is stored (see §3.3). Tap to trigger.
- Use pointer events with `setPointerCapture`, and track one pointer per zone so steering and firing work at the same time. Pause and mute sit in the top bar only, away from the thumbs.
- **Tilt** stays as an alternative way to steer. FIRE stays on the right.

### 3.2 HUD (top bar, nothing under the thumbs)
- **FUEL**: a horizontal bar, 40% of the width. It pulses red with an alarm below 25% and glows green while refilling. Charge Buoys show as marks on the progress bar, as they do now.
- **ARMOR**: 3 pips (up to 5 with upgrades). Hits: an enemy bullet costs 1, ramming an enemy costs 2, scraping a wall costs 1 with a bounce back to the channel, and hitting the dam deck is fatal. At 0 armor the jet crashes and the player can revive or restart from the checkpoint. Each hit gives 1.0 s of invulnerability (i-frames) and a red vignette.
- **AMMO**: `42/80`, plus the ring on the FIRE button. Show "LOW AMMO" text once per sector, at 15 rounds.
- **Score and combo**: in the centre, with a ×2/×3/×4 chip that times out.
- Sector name and the stars still to earn appear on the start card and the result card only.

### 3.3 Ammo, fuel, pickups and boosts
**Base economy:** 80 rounds at start and 120 maximum, 1 round per shot. The Gate Dam's HP is set so that a skilled player clears it with about 25 rounds. Fuel drains as now (0.03/s), and the Afterburner drains it twice as fast.

| Pickup | Effect | Spawn |
|---|---|---|
| **Charge Buoy** (fly over) | Refuels at 1.7/s, as now | 6 per sector in zone 1, down to 3 per sector in zone 6. Placed on a timer so a buoy is always reachable within 25 s of full fuel. |
| **Ammo crate** (fly through) | +30 rounds | 3–4 per sector, placed in the risky channel more often |
| **Ammo scrap** (dropped by a kill) | +3 rounds | 35% of kills. Kills on the first shot drop it 100% of the time, which rewards accuracy. |
| **Armor patch** | +1 armor pip | 1 per sector. A second one spawns if armor ≤ 1. |
| **Pity crate** | +40 rounds | Guaranteed 6 s before the dam whenever ammo is below the dam's HP. **Prevents soft-locks.** |
| Boost: **Rapid** | 14 shots/s, and shots cost no ammo for 6 s | about 1 per sector (weighted random) |
| Boost: **Spread** | 3-way volley for 10 s, 1 round per volley | about 1 per sector |
| Boost: **Shield** | Absorbs one hit or wall scrape, then pops with a big ring | 0.7 per sector |
| Boost: **Afterburner** | 1.6× speed for 4 s. Immune to bullets, rams small enemies for points, burns 2× fuel. | 0.5 per sector, from zone 2 |

Boosts are **stored** in one slot and fired with the ⚡ button, so the player decides when to use them. Picking up a second boost replaces the first. In sectors 1–2 boosts trigger automatically on pickup. Each pickup type has its own shape and colour (a crate, a cross, a diamond, a chevron) so it can be read without colour.

### 3.4 Enemy fire rules (global "bad aim")
- **No leading.** Enemies aim at the player's *current* x, then add a random error `±E°` (per enemy, below). The **first shot of every enemy misses on purpose**: it is offset by at least the hitbox plus 3 units.
- **Visible windup.** Before every shot the enemy shows a **0.5 s charge glow**. Its muzzle flares in a uniform colour (hot magenta) and a short sound plays.
- **Readable at chase-cam scale.** Enemy bullets are big glowing orbs, at least 10 px on screen, with a ground shadow on the water so the player can read their lane. They move slowly enough that **at least 1.1 s passes from appearing to reaching the jet** (bullet speed is about 40–70 units/s against a player speed of 140 or more).
- **Caps.** At most 3 enemy bullets on screen in zone 1, rising to 8 in zone 6. No fire in the first 2 s of a sector, after a respawn, or while a callout is showing. Enemies fire only when 120–480 units ahead, and never from behind the jet.
- **Global error scaling.** Aim error widens by 30% when the player has 1 armor pip left, an invisible mercy rule. An assist setting adds another 50%.

### 3.5 Enemy roster (8 types, zones they appear in)
| Enemy | Movement | Shooting | Aim error | Cooldown | Points |
|---|---|---|---|---|---|
| **Skiff** (zone 1+) | Drifts, sometimes patrols bank to bank | Never in zone 1. From zone 2: 1 orb. | ±20° | 3.5 s | 30 |
| **Hover drone** (1+, replaces the helicopter) | Sine strafe; 15% of turns steer gently toward the player | 1 orb | ±25° | 2.8 s | 60 |
| **Bank turret** (2+) | Fixed on the canyon rim; rotates with a visible barrel | 3-round burst, 0.15 s apart. The whole burst aims where the player *was* at the start of the windup. | ±12° each | 4.0 s | 80, 2 HP |
| **Mine buoy** (2+) | Static, bobs in place | None. Explodes in a radius of 8 when shot; can chain to other mines. | — | — | 20 |
| **Dart** (3+, replaces the crossing jet) | Crosses the river after the red-lane warning (as now) | Drops 2 slow mines along its path | — | once | 100 |
| **Lobber** (4+) | Crawls along the rim | Mortar shell; a **landing ring** shows on the water 1.2 s before impact, at the player's x ± 10 units | ring offset ±10 u | 5.0 s | 90, 2 HP |
| **Skimmer** (4+) | Rushes toward the jet from ahead. Locks onto a lane 1.0 s before the dash (shown by a lane flash) and keeps it. | None (it rams) | — | — | 70 |
| **Carrier** (5+, mini-boss) | Hovers at a set distance ahead, side to side | Launches 2 drones, plus a slow 5-orb fan with gaps that are always wide enough to fly through | fan, fixed gaps | 6.0 s | 400, 12 HP |

Enemies with more than 1 HP flash white for each hit and show cracks or sparks (the dam's crack drawing can be reused).

### 3.6 Level road: 30 sectors
- **6 zones × 5 sectors.** Each sector lasts **60–100 s**. The last sector of each zone (5, 10, 15 and so on) is a **set-piece**. Two or three sectors per hub session gives the 5–10 minute target.
- **Sawtooth.** Difficulty rises within a zone. Sector 1 of each zone eases off and introduces **one** new thing with a callout.

| Zone | Sectors | New thing | Set-piece (every 5th) |
|---|---|---|---|
| 1 Sunset Run | 1–5 | Steering, FIRE, ammo, fuel; skiffs and drones (shooting starts in sector 3) | **Gate Dam**: 12 HP, with 2 skiffs as escorts |
| 2 Narrow Pass | 6–10 | Bank turrets, mines, armor patches | **Twin Dam**: two dams 300 u apart, with fuel between them |
| 3 Split Channels | 11–15 | Islands, Darts, the stored boost slot | **Lock Gate**: three shutters to shoot in order while the channel narrows |
| 4 Rim Country | 16–20 | Lobbers, Skimmers | **Carrier** mini-boss (90 s): survive and shoot down its drone bays |
| 5 Storm Neon | 21–25 | Afterburner, reduced visibility (fog bands) | **Dam with turrets**: destroy 2 rim turrets to drop the dam's shield, then the dam |
| 6 Core | 26–30 | Mixed waves | **Final boss "Warden"**: 3 phases (turret fans → drone swarm → a core that takes Afterburner rams) |

- Each sector is generated from a fixed seed, so the same sector looks the same every time and stars are fair. There is one checkpoint at 50% (two in boss sectors).
- **Stars** (shown on the result card, as the current "why" list does): ★ clear the sector; ★ finish with at least 2 armor pips left; ★ destroy at least 60% of the enemies **or** finish with at least 25% ammo (the player chooses the style). Stars unlock the next zone (for example, 10 stars for zone 2) and feed the road rewards in `progression.js`.

### 3.7 Scoring
- Points per kill come from the table, × the zone multiplier (1 + 0.2 × (zone − 1)), × the **combo** (a kill within 2.0 s of the last one adds +1, up to ×4).
- Sector bonuses: dam or boss destroyed (1,000 + 250 per zone); **accuracy bonus** = hits ÷ shots × 500; **no-damage** +500; **fuel-thrifty** (never below 25%) +200; leftover ammo × 2.
- Remove the distance score trickle (it rewards nothing).

### 3.8 Rewarded-ad hooks (raise events; the hub decides)
| Hook | When | Reward | Cap |
|---|---|---|---|
| **Revive** | Armor reaches 0 (or fuel runs out) | Continue on the spot with full armor, 50% fuel, +30 ammo and 2 s of invulnerability | Once per sector attempt |
| **Pre-sector supply** | On the start card of set-piece sectors | Start with a Shield plus 120 ammo | Once per sector per day |
| **Refill** | Ammo below 10 with no crate in the next 15 s (rare, because of the pity crate) | +40 ammo | Once per sector |
| **Double coins** | On the result card | Coins ×2 | Hub-wide cap (Task 3) |

- No ads in sectors 1–3 or in the first session. No interstitials during a run.
- The game file calls `window.Hub?.rewarded(type)`, which returns a Promise that resolves to true or false. If the hub API is missing, there is no ad fill, or Remove-ads is owned, the rule is: with Remove-ads the reward is given free once per sector; otherwise the offer is hidden.

### 3.9 Accessibility and options
- **Left-handed swap**: mirrors the zones (FIRE on the left, steering on the right). Stored per device.
- **Auto-fire assist** (off by default; suggested on the first fail of sector 1): fires at 6 shots/s whenever an enemy or the dam is in the jet's lane within 450 units and ammo is above 0. It **still spends ammo**. Stars stay available.
- **Hold or toggle fire.** Toggle means tap once to start firing and tap again to stop.
- Steering: relative (default), absolute (as now), or tilt. Sensitivity has 3 steps.
- **Screen shake** 100/50/0%, a **reduce-flashes** setting (no white flash, softer hit-stop), and a haptics toggle.
- **Aim-error assist** (+50% enemy error) as an "easy" setting.
- Every threat is coded by **shape as well as colour**. Enemy orbs are magenta with a dark ring; pickups use distinct icons.
- Button scale 100/120%. All targets are at least 60 px (about 10 mm).

### 3.10 Juice checklist (cheap, high impact)
- Hit-stop of 50 ms on a kill and 90 ms on a dam or boss break. Shake: kill 5, turret 7, armor hit 9, dam 16. Shake is scaled by the setting.
- A muzzle flash plus a 2 px camera kick per shot. Shell sparks on hits. A white flash on a damaged enemy. A popup score that shows the combo colour.
- The ammo ring animates on refill. Fuel shows a "glug" sound and a green pulse. Low ammo sounds a soft tick every 5 shots.
- Incoming fire gets a short rising tone during the windup, so the player can play by ear.

---

## 4. Implementation plan

**Order of work** (each step is a playable build that is published only after re-reading the artifact, per the roadmap rules)
1. **Input and HUD** (1 session): add the pointer zones (steer slider and FIRE), the left-handed mirror and the top-bar HUD. Remove auto-fire and leave fire behind the button. Playtest: does holding FIRE feel good?
2. **Economy** (1 session): ammo and the ring, ammo crates, scrap drops, the pity crate, armor pips (replacing lives and mercy) and wall-scrape damage.
3. **Enemy bullets** (1–2 sessions): an enemy-bullet pool, windup telegraphs, the bad-aim rules and caps, i-frames. Retrofit Skiff, Drone and Turret first.
4. **Boosts and juice** (1 session): the stored boost slot, Rapid, Spread, Shield, Afterburner, hit-stop and the feedback pass.
5. **Data-driven sectors** (1–2 sessions): a seeded table of 30 sectors, the zone ramps, the remaining enemies (Mine, Dart, Lobber, Skimmer), the new stars and scoring, and migrating `rr_prog` to the road.
6. **Set-pieces** (2 sessions): the dam variants, the Carrier, the Warden.
7. **Hooks and options** (1 session): the `progression.js` events, the `Hub.rewarded` hooks and fallbacks, the options panel.
8. **Balance** (ongoing): extend the `__rr.bot` API so a scripted bot plays every sector and logs ammo and fuel margins and the hits taken. Then run a human playtest on a low-end Android phone and an iPhone.

**Risks**
- **Reading bullets in the chase cam.** Orbs coming toward the camera shrink toward the horizon. Mitigate with shadows, a minimum size, the windup and slow speed. If testers still can't read them, move enemy fire to lobbed or lane-marked attacks only.
- **Ammo soft-locks or frustration.** The pity crate, scrap drops and the dam HP budget are the fixes. Log the minimum ammo per sector in the bot runs.
- **Thumb occlusion and false touches.** The controls sit in the bottom 38% while the jet is at about 74% of the height, so the left thumb could hide hazards near the banks. Keep the slider's ghost below y = 80% and test on small phones (e.g. 360 × 640).
- **Performance.** More entities, bullets and particles on low-end Android. Pool every object, cap particles (there is already a cap of 420) and keep DPR capped at 2.
- **The single file grows past about 3,000 lines.** Keep sections clearly marked; splitting into modules can wait until the Capacitor wrap.
- **Originality and brand safety.** Rename and restyle the classic river-shooter set and drop the national insignia. Check the names against Task 1.
- **Dependencies.** Progression and ads come from Task 3. Build against a stub `Hub` object so this task does not stall.

---

## Sources
1. Shmups forum, "Best shmup control for iOS / Touch Screens?": https://shmups.system11.org/viewtopic.php?p=964261
2. Shmups forum, "Salvaging Mobile Shmups": https://shmups.system11.org/viewtopic.php?p=1513110
3. Libretro forum, "Is it possible for true touch controls to be implemented?": https://forums.libretro.com/t/is-it-possile-for-true-touch-controls-to-be-implemented/12011
4. Mobile Free to Play, "Touch Control Design: Less (Control) is More": https://mobilefreetoplay.com/?p=125
5. Cursa, "Touch Controls for Mobile Games: Input Patterns and Feedback": https://cursa.app/en/page/touch-controls-for-mobile-games-input-patterns-and-feedback
6. Construct, "Touch Stick Controllers": https://www.construct.net/fr/tutorials/touch-stick-controllers-241
7. Apple HIG, "Game controls": https://developer.apple.com/design/human-interface-guidelines/game-controls
8. Teather & MacKenzie et al., virtual vs physical controls (EC 2017): https://www.csit.carleton.ca/~rteather/pdfs/ec2017.pdf
9. York University, HCII 2022 study on touch navigation controls: https://www.yorku.ca/mack/hcii2022a.html
10. TouchArcade on Sky Force Reloaded (control options): https://toucharcade.com/games/sky-force-reloaded ; Windows Central review: https://www.windowscentral.com/review-skyforce-reloaded
11. Xbox Accessibility Guideline 107 (Input): https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107
12. Game Accessibility Guidelines (basic): https://gameaccessibilityguidelines.com/basic/
13. Smashing Magazine, "Finger-Friendly Design: Ideal Mobile Touchscreen Target Sizes": https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/
14. Nielsen Norman Group, "Touch Target Size": https://www.nngroup.com/articles/touch-target-size/
15. Microsoft Research, "Target Size Study for One-Handed Thumb Use": https://www.microsoft.com/en-us/research/?p=155150
16. arXiv 2110.08753, "Understanding Players' Interaction Patterns with Mobile Game App UI": https://arxiv.org/pdf/2110.08753
17. Shardpunk devlog, "Designing weapon overload mechanics": https://bryqu.itch.io/shardpunk/devlog/98734/devlog-50-designing-weapon-overload-mechanics
18. TV Tropes, "Overheating": https://tvtropes.org/pmwiki/pmwiki.php/Main/Overheating
19. Seeles, "Design Projectile Patterns for an Original Bullet-Hell Roguelike": https://www.seeles.ai/resources/blogs/how-to-build-projectile-patterns-for-an-original-game-inspired-by-enter-the-gungeon-with-ai
20. Bugnet, "How to make a bullet hell": https://bugnet.io/blog/how-to-make-a-bullet-hell
21. Boghog's bullet hell shmup 101 (shmups.wiki): https://shmups.wiki/library/Boghog's_bullet_hell_shmup_101
22. Sparen, Danmaku Design Studio: https://sparen.github.io/ph3tutorials/danmakudesign.html
23. PC Gamer, "Enemies in Spec Ops: The Line never actually throw grenades, and other game design secrets": https://www.pcgamer.com/enemies-in-spec-ops-the-line-never-actually-throw-grenades-and-other-game-design-secrets
24. Game Developer, "Intelligent Mistakes: How to Incorporate Stupidity Into Your AI Code": https://www.gamedeveloper.com/programming/intelligent-mistakes-how-to-incorporate-stupidity-into-your-ai-code
25. Shamus Young, "AI Follies: Targeting": https://www.shamusyoung.com/twentysidedtale/?p=4113
26. Wikipedia, "Game feel" (links to *Juice it or lose it*): https://en.wikipedia.org/wiki/Game_feel
27. Game Developer, "Vlambeer co-founder shares advice on building better action games": https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
28. DK Liao, "The Art of Screenshake" recreation, effects breakdown: https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects
29. DEV Community, "Godot 4 screen shake and hit stop": https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh
30. Game Developer, "6 mistakes that'll drain the juice out of your game": https://gamedeveloper.com/design/6-mistakes-that-ll-drain-the-juice-out-of-your-game
31. ABA Games, "Rising Difficulty Curve": https://abagames.github.io/joys-of-small-game-development-en/difficulty/curve.html
32. Game Developer, "The player's progress: designing levels for mobile puzzle games": https://gamedeveloper.com/design/the-player-s-progress-designing-levels-for-mobile-puzzle-games
33. Game Developer, "Difficulty curves: how to get the right balance": https://www.gamedeveloper.com/design/difficulty-curves-how-to-get-the-right-balance-
34. Unity, "The fundamentals of rewarded video ad placements": https://unity.com/blog/the-fundamentals-of-rewarded-video-ad-placements
35. Pangle, "Best Practices for Rewarded Video Ad Placement in Mobile Games": https://pangleglobal.com/resource/27805
36. AppLovin MAX, "Tips for using rewarded videos more effectively": https://support.applovin.com/en/max/best-practices/tips-for-using-rewarded-videos-more-effectively
37. Unity Ads docs, "Rewarded ads best practices": https://docs.unity3d.com/Packages/com.unity.ads@3.5/manual/MonetizationResourcesBestPracticesAds.html

_Note: during this research, direct page fetches were blocked by the session's network allowlist (gamedeveloper.com, yorku.ca). Claims rest on search-result summaries of these pages; vendor blogs and forums are directional, not authoritative._
