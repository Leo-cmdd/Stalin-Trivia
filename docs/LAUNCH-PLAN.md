# Roarcade: launch plan, one session per workstream

_Written 2026-12-09. The coordinating chat starts these sessions; each one reads this file first._

## Rules for every session
1. Read `docs/ROADMAP.md`, `docs/CONTRACT.md`, `docs/DESIGN-CONSISTENCY.md` and this file first. Don't redo research.
2. Start from `main`. Work on your own branch (the one you were given). Touch only the files your workstream lists;
   if you must touch a shared file (`hub/hub.js`, `progression.js`, `index.html`), keep the change small.
3. Art comes from OpenAI image generation only (`gpt-image-2` via the proxy, `Authorization: Bearer sk-dummy`;
   props on #00ff00, keyed locally). No hand-drawn SVG or emoji. Log every image call in `docs/art-log.md`.
   Batch props on one sheet per call to save credits.
4. Test with Playwright on `file://` URLs at 390x844 (a local web server is not allowed in these sessions).
   `party-hill.html?floor=N` plus `window.__PH_TEST.solve()` auto-solves Disco Tower floors.
5. When done: `git fetch origin main && git merge origin/main`, re-test (including `node tools/test-release.js`),
   and push your own branch only. The coordinating session merges it into `main` and runs
   `tools/deploy-pages.sh` to update https://leo-cmdd.github.io/Stalin-Trivia/roarcade/ .
6. End with a commit, a short summary, and screenshots in `docs/concepts/`.
7. Never commit secrets or keystores. Owner-only items (accounts, payments, legal names) go in
   "Needs the owner" in your summary; use test IDs and placeholders until then.

## Workstreams

| ID | Branch | Model | Scope (files) | Status |
|---|---|---|---|---|
| D2 | `claude/disco-district-2` | Opus | Disco Tower floors 11–20 | merged 2026-12-09 |
| R1 | `claude/release-tech` | Sonnet, high | PWA offline, Capacitor app, ads, consent, analytics, Remove Ads, release build | merged 2026-12-09 |
| G1 | `claude/games-polish` | Sonnet, medium | Smash Fest levels, sound and haptics; Brick Blitz haptics; drop Shatter Blast | merged |
| S1 | `claude/store-kit` | Sonnet, medium | Privacy policy, listings, ASO, Data Safety, ratings, screenshots | merged 2026-12-11 |
| H1 | `claude/hidden-object` | Opus | New hidden-object game, painted scenes | wave 3 |
| D3 | `claude/awesome-cori-fq397d` | Opus | Disco Tower floors 21–30 (Karaoke Club) | done 2026-12-12 |
| D4–D10 | `claude/disco-district-N` | Opus | Disco Tower floors 31–100, one district each | next |

### D2: Disco Tower District 2 (floors 11–20)
- Follow `docs/DISCO-TOWER-100FLOORS-INSIGHTS.md` and the District 1 reboot in `docs/DISCO-TOWER-LEVELS.md`:
  every floor is about finding the lift button and making it work; pressing it opens the doors.
- Direction B (calm 70s). District 2 gets its own room: same camera, elevator and size as
  `party-hill/retro/lobby.webp`, but a different calm colour identity and floor (e.g. a roller-rink corridor).
  Make it as an edit of `retro/lobby.webp` so the door rect stays the same; crop its door leaves.
- Extend `party-hill/modules-lift.js` with new variants. Floors may combine earlier tricks; difficulty grows
  by hiding the rule, not adding pieces. Add a small inventory (up to 3 items) if a floor needs it.
- Replace the old floors 11–20 in `party-hill/floors.js`. All 10 must pass `__PH_TEST.solve()` fast and slow.
- Branch `claude/eloquent-euler-9cyyap` holds a rejected gold 100-floor version: puzzle ideas only, not its art.
- Update the floor table in `docs/DISCO-TOWER-LEVELS.md`.

### R1: Release tech (Task 7)
- `sw.js` service worker + manifest check: full offline play after first load. Cache-bust by version.
- Capacitor 8 project in `app/` that wraps `neon-arcade/` for Android and iOS (build scripts, no keystore).
- Ads: an AdMob adapter (rewarded + capped interstitials) that plugs into `progression.js`'s adapter hook,
  Google test ad unit IDs only; the web build keeps the placeholder.
- Consent: Google UMP (GDPR) and Apple ATT prompt, before any ad request.
- Analytics: Firebase Analytics events (session_start, run_end, level, ad shown, purchase) behind one module,
  no personal data. Placeholder config.
- Remove Ads in-app purchase ($2.99–4.99) via a store plugin; sets `noAds` in progression.
- Release build script that strips debug switches (`NA.debug`, `?floor=`, `__PH_TEST`, `dev/`) and sets a
  strict Content-Security-Policy. Codemagic (or GitHub Actions) config for the iOS build.
- Write `docs/RELEASE.md`: how to build, what the owner must fill in (AdMob IDs, Firebase files, bundle id).

### G1: Games polish (Task 6 leftovers)
- Smash Fest (`smash-fest.html`, `smash-fest/`): levels 2–10 to the same standard as level 1 (one stand
  per level, growing challenge), WebAudio sound and `NA.haptic` on hits; per-level road reporting.
- Brick Blitz: haptics on hits and game over, through `NA.haptic`.
- Remove `shatter-blast.html` (check nothing links to it).
- Sweep every game for leftover cyan neon borders, emoji and ghost buttons (HANDOFF item 8).

### S1: Store kit (Task 8)
- `neon-arcade/privacy.html` (privacy policy matching what R1 collects) and `support.html`.
- `docs/store/`: Google Play and App Store listing text, short and long description, ASO keywords,
  content-rating questionnaire answers, Data Safety form answers, Apple privacy labels.
- 6–8 store screenshots per platform at the required sizes, from the real game (Playwright), with
  generated caption frames; a 30 s preview-video shot list.
- Tester recruitment post for the Play closed test (12 testers × 14 days).

### H1: Hidden-object game
- New game in the June's Journey style: painted scenes, find-the-list items, tap to find, hint, timer, stars.
- Start with 5 scenes, per-game road, `NA.reportRun`, shared result card, tutorial entry.
- Add it to the hub `GAMES` list with a generated thumbnail and logo.

## Needs the owner (no session can do these)
- Trademark and domain check for "Roarcade" (a ROARcade arcade exists in Winston-Salem, NC).
- Morro Boot Camp: keep realistic guns, or cartoon/paintball reskin?
- Google Play ($25) and Apple ($99/yr) developer accounts; AdMob and Firebase projects.
- 12 testers for the Play closed test.

### SF: Smash Fiesta (owner feedback, 2026-12-09) — built on `claude/smash-fiesta`, ready to merge
Branch `claude/smash-fiesta`, Opus, high effort. Files: `smash-fest.html`, `smash-fest/`, plus the name in the hub.
The owner played the live build (frames: `docs/concepts/smash-fiesta-feedback-frames.png`, 8 fps across one shot)
and said the gameplay "doesn't feel there yet" and is "still physically not there".
- **Rename** Smash Fest → **Smash Fiesta** everywhere the player sees it (hub card, logo, start card, tutorial,
  result card, store docs). Keep the save id `smash-fest` so progress isn't lost. Regenerate the logo.
- **Firing must read and feel good.** In the recording the ball is tiny and is at the wall almost at once; you
  can't see it leave the cannon. Wanted: drag to aim with a dotted trajectory preview, release to fire, cannon
  recoil, muzzle puff, a small camera kick, a bigger ball on a visible arc (about 0.5–0.8 s of flight).
- **Impacts with weight.** Blocks should take the hit and topple in chains, not slide out one at a time.
  Stacks rest perfectly still until hit, then collapse convincingly. Add hit-stop and debris. Tune cannon-es:
  fixed timestep with substeps, sleeping, friction and restitution per material, mass ratios, and no
  tunnelling for fast balls.
- **Ball types per level**, each introduced on its own level:
  - beach ball: light and bouncy
  - cannonball: heavy
  - **snowball: shatters into smaller chunks on impact, which keep flying and knock more over**
  - and more of your own (e.g. split shot, sticky, bowling ball).
- **Piñata bonus level** (a recurring bonus, e.g. every 5th level): a piñata swings on a rope; shoot it until
  it cracks open and gold coins rain down; collected coins go to progression. Short and generous.
- Generated art for the new balls, the piñata and the coins. Show the owner a frame sheet of one shot per ball type.

### DX: Disco Tower full-screen and easy to understand (owner feedback, 2026-12-09)
Branch `claude/disco-dx`, Opus, high effort. Files: `party-hill.html`, `party-hill/` (engine, modules, floors, art).
The owner played Disco Tower and said it is "not easy or intuitive", and that the room picture must not sit inside a frame:
**full background, with only the header and the bottom menu covering it.** D3+ waits for this, because it changes the template.

**A. Full-bleed room**
- The room art fills the whole screen; the header (back, floor title, hint bulb) and the bottom bar (Leo, speech bubble, controls)
  are overlays on top of it. No frame, border or rounded box around the room.
- Phones are taller than the 2:3 lobby art, so outpaint each district lobby taller (gpt-image edits with a mask: extend the ceiling
  up and the floor down, about 1024x2240 in total) and keep the original 1024x1536 region pixel-identical, so the door rect, `PH.IMG`
  coordinates and every prop stay valid. Do the closed lobby and keep the open cab and door leaves in step.
- Fit the 360x520 puzzle stage across the screen width, centred in the space between header and bottom bar; the tall backdrop covers the
  rest. On wide screens (tablets), fill the sides with a blurred, darkened copy. Floors 21–40 (old style): their backdrop covers the
  screen the same way.
- Nothing you need to touch may sit under the header or bottom bar. Check 375x667, 390x844, 430x932 and 768x1024 with screenshots.

**B. Easy to understand (100 Floors feel: you always know the goal, and the room tells you what to try)**
- Teach the one rule on floor 1: Leo says "Find the lift button and press it!", the paw points at it, and after the doors open:
  "Every floor: find the button and make it work."
- Make interactive props bigger (roughly 1.4–1.6x now); every tap target at least 44 CSS px, with invisible padding where the art is small.
- Signal what can be touched: a soft periodic shine on interactive props, a one-time wiggle on draggable ones, a glow on pick-ups.
- Every tap gets feedback: a small ripple on empty wall; tapping the closed doors makes Leo say "Find the button first!"; wrong tries
  get lines that point at the idea, escalating (1st: words, 3rd: a free nudge pulse).
- Auto-help: after 20 s with no progress the hint bulb pulses; after 40 s Leo offers the free nudge.
- Motion floors: the SHAKE / FLIP / TILT controls show an animated gesture icon and Leo names the gesture.
- Dark floors (5, 17): never pure black. Keep a dim silhouette of the room, and make the clue clearly glow.
- Inventory: label the tray, fly a picked-up item into it, and allow both tap-item-then-target and drag.
- Leo's first line on each floor is a real hint about that floor (still in his voice), not only a joke.
- Difficulty: most players should solve floors 1–10 without hints in under 30 s each. For every floor 1–20, write a fresh-eyes
  playtest note in `docs/DISCO-TOWER-LEVELS.md`: what the player sees, what they try first, and whether that leads to the answer.
  Simplify or reorder floors that rely on hidden knowledge.
- All 40 floors must still pass `__PH_TEST.solve()` fast and slow; keep `tools/test-release.js` passing.
- Deliver phone screenshots of floors 1–20 (full-bleed) in `docs/concepts/`.

---

## Wave 4: game-by-game pass (owner feedback, 2026-12-11)

_Coordinator: session on `claude/affectionate-ride-7kt0az`. UI/UX of the hub comes after this wave._
Goal: when the owner next opens https://leo-cmdd.github.io/Stalin-Trivia/roarcade/ on the phone, every game below
plays better. Five sessions run in parallel, one per game, each touching only its own game's files.

**Extra rules for wave 4** (on top of the rules at the top of this file)
- Log art in `docs/art-log-<ID>.md` (your own file, not the shared `art-log.md`) so parallel merges don't collide.
- Image budget: at most ~12 image calls per session; batch props on sheets.
- Commit and push your branch after every working milestone (at least every hour of work), so nothing is lost if
  the session stops on a usage limit. Each pushed commit must leave the game playable.
- Shared files (`hub/hub.js`, `progression.js`, `index.html`): only a one-line change if unavoidable.
- Don't read whole large files again and again; grep and read ranges. Don't run long screenshot loops: one
  check per change, at 390x844.
- Finish with: merge `origin/main`, `node tools/test-release.js`, push, a 2–4 line summary at the top of your
  section in this file ("Done: ..."), and phone screenshots in `docs/concepts/w4-<ID>-*.png`.

| ID | Game | Branch | Model | Files |
|---|---|---|---|---|
| W4-DT | Disco Tower ("100 floors") | `claude/w4-disco-tower` | Opus | `party-hill.html`, `party-hill/` |
| W4-SF | Smash Fiesta | `claude/w4-smash-fiesta` | Opus | `smash-fest.html`, `smash-fest/` |
| W4-RR | Neon River (airplane) | `claude/w4-neon-river` | Opus | `river-run.html` (+ new `river-run/` art folder) |
| W4-BB | Brick Blitz | `claude/w4-brick-blitz` | Sonnet | `brick-blitz.html` (+ new `brick-blitz/` art folder) |
| W4-MB | Morro Boot Camp | `claude/w4-morro` | Sonnet | `morro-bootcamp.html`, `morro-assets/` |

### W4-DT: Disco Tower — fun, readable floors and full-screen rooms
**Done (2026-12-11, `claude/w4-disco-tower`):** Rooms are full-bleed: the lobbies are extended locally to 1024x2560 with the original region pixel-identical, and the header and Leo bar float over the art. The whole DX list is in: bigger props, 44 px targets, sheen/wiggle/glow, ripples and a door-knock line, escalating tips with a free nudge, auto-help at 20 s and 40 s, gesture icons, a dim (not black) dark mode, a labelled bag with fly-in and tap-to-use, a hint from Leo on every floor, and a win payoff (dial bulbs, ding, doors, camera lean).
Floors 1–20 reworked: new Copy the Tune (7) and Turn It Down (14); Lights Out uses a wall switch; Patience lights the dial bulbs; Change Please lost its extra hold step. Fresh-eyes notes are in `DISCO-TOWER-LEVELS.md`, and all 40 floors pass solve() fast and slow.
**Art (2026-12-11):** credits added; the tall lobbies are now real outpaints (see `art-log-W4-DT.md`). Screenshots: `docs/concepts/w4-DT-*.png`.

Owner: "100 floors is still super lame, the game levels, and so not intuitive."
- Do the whole **DX** brief above (full-bleed room, easy to understand). It was never started.
- Then make the floors *fun*, not just solvable: each floor needs one clear "aha" the room shows you, a satisfying
  payoff (the button lights, clunk, doors slide, Leo reacts), and variety across a district (touch, drag, tilt,
  shake, wait, observe, combine). Rework or replace any floor 1–20 that is a chore or depends on hidden knowledge;
  you may reorder. 100 Floors-style ideas welcome (count something in the room, rotate a dial to a picture's time,
  slide tiles, light switches in order, a cat that moves when tapped, etc.), using generated art in the district's style.
- Priority: floors 1–10 excellent first (commit), then 11–20. Floors 21–40 just get the full-bleed backdrop.
- Keep every floor passing `__PH_TEST.solve()` fast and slow. Fresh-eyes playtest note per floor in `docs/DISCO-TOWER-LEVELS.md`.

### W4-SF: Smash Fiesta — physics first, fewer balls
**Done (2026-12-11, `claude/w4-smash-fiesta`):** three balls only (Fiesta Ball default, Cannonball, Snowball); beach/split/disco/firework/mini removed from play, levels and art.
Physics: found cannon-es capping friction per step as an impulse (≈240× too sticky at 240 Hz, so stands soaked up hits); now Coulomb-bounded per contact, plus local wake (stacks sleep until touched), G 28, mass ratios, 0.5 s flight, ¾ camera so depth topples read.
Levels 1–15 rebuilt for three balls (piñata on 5/10/15) with a goal line and star pace on the board; stars = shots vs par (par set from a bot run).
Frames: `docs/concepts/w4-SF-frames-*.jpg` (before/after per ball); phone shots `w4-SF-1..5-*.png`. No image calls.
Owner: "not there yet on the physics"; "I wouldn't add so many ball types: one default and two additional types."
- Ball types: **default ball**, **cannonball** (heavy, punches through), **snowball** (shatters into chunks that keep
  knocking things over). Remove beach, split, disco, firework and mini from play, the level table and art loading
  (delete their unused art). Re-balance levels 1–10 around these three; the piñata bonus stays.
- Physics feel is the main job: stacks stand perfectly still until hit; hits transfer momentum so towers topple in
  chains (not blocks sliding out one by one); believable mass ratios, friction, restitution per material; no jitter,
  no tunnelling, no floaty slow-motion. Fixed step with substeps, sleeping, sensible damping. Visible ball arc
  0.5–0.8 s, hit-stop, debris, camera kick. Compare frame sheets before/after for one shot per ball type.
- Make levels read as a challenge: a clear goal per level (knock all targets off / topple the tower) with stars by
  shots used.

### W4-RR: Neon River (airplane) — readable enemies, clear boosters, one-hand option, river stages
**Done (2026-12-11, `claude/w4-neon-river`):** enemies are now 7 distinct sprites (patrol boat, helicopter, shore gun, sea mine,
fighter jet, mortar truck, ram boat) with a "NEW ENEMY" card the first time each appears; fuel (green jerry can + strip), ammo
(gold bullets) and 4 boosters (yellow circle / purple triangle / cyan hexagon / orange diamond) each have a label, a first-time
card, a pickup flash and a draining HUD chip. Default control is ONE HAND (drag anywhere + auto-fire); 2nd-finger, tilt and
two-hands stay in Options and the pause card (comparison in `docs/NEON-RIVER-W4.md`). 30 levels = 6 stages (Red Canyon,
Jungle Gorge, Ice Fjord, Desert Mesa, Neon Night = the old look, Volcano Core) with blue water, textured cliffs and a
"Stage clear" card. **Needs the owner:** OpenAI image credits are empty (429), so all art is in-engine for now; drop-in
slots and prompts are in `docs/art-log-W4-RR.md`. Screens: `docs/concepts/w4-RR-*.png`.
Owner heard: enemies aren't recognisable, boosters still aren't clear, two-hand control isn't intuitive (one hand
would be better) — but likes the current gameplay. Wants better options checked, and a new look.
- **Enemies**: each type gets a distinct, readable silhouette and colour (e.g. patrol boat, helicopter, jet, shore
  gun/tank, fuel-stealing balloon) with generated top-down art; a short "NEW: Helicopter — shoots back" card the first
  time each appears.
- **Boosters**: one shape+colour+icon per booster, a label when it spawns the first time, a pickup flash with its
  name, and a HUD chip with a draining timer while active. Fuel and ammo pickups must be unmistakable.
- **Controls**: keep the gameplay. Prototype one-hand schemes and pick the best default, keeping two-hand as an
  option in the pause card. Candidates: (a) drag anywhere to steer + auto-fire while an enemy is ahead in your lane
  (ammo still limited); (b) drag to steer, second-finger/quick tap to fire; (c) tilt to steer + tap to fire.
  Recommendation to test first: (a). Write the comparison in your summary.
- **Look**: blue water river with cliffs/banks on both sides, a different design per stage (e.g. canyon, jungle,
  ice, desert, city canal), stages made of levels with a "Stage clear" moment. Generated tileable bank/cliff strips.
  Keep the current design as one of the stages if it fits.

### W4-BB: Brick Blitz — levels, bosses, level complete
**Done (2026-12-11):** 10 levels (12 to 30 waves, then a boss; levels 5 and 10 are MEGA bosses) with boss intro banner, health bar, shield cycles, minion spawns, stomps, hit flash and defeat explosion; LEVEL COMPLETE card (1–3 stars by time left, coins/XP via `NA.reportRun` with `level`), fail card, level select, saved progress ("CONTINUE · LEVEL N"). Boss art is NOT generated: the image API returned `credit_balance_exhausted`, so bosses are drawn procedurally for now; run `neon-arcade/brick-blitz/gen-art.sh` once credits exist and add the names to `BOSS_ART` (see `docs/art-log-W4-BB.md`). One-line shared change: `progression.js` brick-blitz `type` 'score' to 'puzzle' so per-level stars count. Screenshots: `docs/concepts/w4-BB-*.png`.

Owner: "super, but missing a kind of a boss, then level completed stuff."
- Keep the feel. Turn the endless run into **levels**: each level is a set number of rows/waves, then a **boss**
  (e.g. a big multi-hit brick creature with a health bar that moves, shields itself, or spawns bricks), then a
  **LEVEL COMPLETE** card (stars, coins, next level) through the shared result card / `NA.reportRun`.
- 10 levels with growing challenge, a boss every level (bigger boss every 5th). Save progress per level; a level
  select or "continue from level N". Generated art for 2–3 bosses, boss intro banner, hit flashes, defeat explosion.

### W4-MB: Morro Boot Camp — depth worth more, better feel
Done: far targets now stay up longer (dwell x1/1.3/1.7/2.2 by row) and pay more (score x1/1.5/2/3 by row; a top-row
bullseye is 500+), with a MID/FAR/TOP tag in the score pop. Added hit-stop, in-drill difficulty ramp (faster targets, denser
spawns as the clock runs down), a per-drill accuracy bonus and a Far-hill hits stat. Art and weapons untouched. Screenshots: `docs/concepts/w4-MB-*.png`.
Owner: "the ones at the far top should stay more time and be worth more points, for example, and any other
improvements you can make."
- Targets further away (top rows / higher tiers) stay up longer and score more (e.g. near 100, mid 200, far 300+),
  with the value shown in a score pop at the hit point.
- Other improvements: combo/streak multiplier, headshot or bullseye bonus, clearer hit feedback (hit-stop, flash,
  sound), a short reload/ammo readability pass, end-of-round accuracy and best-score stats, rounds that ramp
  difficulty. Keep the current art style and weapons as they are (don't change the guns question).

---

## Wave 5: UI/UX pass (2026-12-11)

_Coordinator: `claude/affectionate-ride-7kt0az`. The owner is play-testing the games and handling image credits;
this wave is UI/UX only. Before: `docs/concepts/w5-hub-before.png` (home, games, road, shop, me at 390x844)._

**Image budget (from now on, every session):** the OpenAI image API may be out of credits. Try once; if it answers
429, don't block: reuse existing kit art (`ui/kit/`), save the prompt and a fixed drop-in path in
`docs/art-log-<ID>.md`. When it works: `quality: "medium"` by default (high only for a hero image), props on
sheets, at most 6 calls per session, and log every call, including failed and rejected ones.

| ID | Scope | Branch | Model | Files owned |
|---|---|---|---|---|
| W5-HUB | The hub (home, games, road, shop, me, onboarding) | `claude/w5-hub` | Opus | `index.html`, `hub/`, `lobby.js` |
| W5-GAME | In-game UI shared by all 6 games | `claude/w5-game-ui` | Opus | `ui/` (ui.js, ui.css, tutorial.js, kit), the overlay/HUD parts of each game file |

W5-HUB must not edit `ui/`; if it needs a kit change, write it under "Needs W5-GAME" in its section and the
coordinator passes it on. W5-GAME must not edit `hub/` or `index.html`. Both follow `docs/DESIGN-CONSISTENCY.md`
(the Royal Disco material, colour roles, Lilita type) and the open items of `docs/HANDOFF.md`.
Test at 375x667, 390x844, 430x932 and 768x1024. Use `index.html?noftue` to skip onboarding, `?ftue` to force it.

### W5-HUB: the hub
**Done (2026-12-11, `claude/w5-hub`):** The top bar fits at 375. The XP number now sits inside the bar, and big balances shorten (4.2K under 400 px). The selected nav tab widens, turns gold, lifts its icon and shows its label. On Home, PLAY shows the game it starts (thumbnail, name, "Continue · Level N" or the quest) and launches that game. A labelled Games button sits next to it. The rails are four labelled buttons (Quests, Crown N unlock | Gift, Chests); the Daily button moved to the Games tab. Leo's bubble now floats above his mane. The Games tab shows all 6 games in a 3x2 grid of cards: logo, level and stars or best score, road bar, NEW / Quest / Last played badges, and a locked "Crown N" state. A small jukebox sits in the header.
Road: each step is a reward tile hanging off a climbing gold path. Claimed steps are green with a check, the next step glows gold with "NEXT · N stars to go" and Leo beside it, and locked steps are dim with a lock. A zone banner marks the start of each zone. Onboarding: 3 coach marks over the real hub (PLAY card, Crown bar, Games tab). Skip lands on Home, and "Let's play" starts the game on the PLAY card. Shop/Me: one SOON style (lock badge and grey price), sentence-case headers, and per-game progress in Me.
Motion: tabs slide in from the side you came from, the tab icon pops, cards stagger in, and coins, gems and XP count up with a glow on the chip. After a game you land back on the tab you left, and the rewards play there; a new chest earned while off Home shows a toast.
Calls: `DEVELOPER` stays uppercase because `tools/build-release.js` strips that section by its exact text, so it never ships. The old jukebox carousel and its CSS are gone. No image calls. Screens: `docs/concepts/w5-HUB-before.png`, `w5-HUB-after.png` (390), `w5-HUB-375.png`, `w5-HUB-430-768.png`, `w5-HUB-tour.png`.
**Needs W5-GAME:** nothing blocking. Nice to have: `ui.css` `.u-tab.on .lb` could carry the lifted-icon style, so games that use the nav match the hub (the hub overrides it under `#tabbar`).

Seen at 390x844 (before shot):
- The top bar overflows: the gear is cut off on the right and "0/40" XP is tiny. It must fit at 375 px.
- Bottom nav: the selected tab shows no label; per the rules it widens, turns gold and shows its label.
- Home: "PLAY NOW" doesn't say which game it starts; show the game (thumb + name + "Continue level N").
  The left column of round buttons (trophy, calendar, locked dial) reads as clutter: fewer, labelled, consistent.
  Leo's speech bubble must not cover his mane.
- Games tab: the jukebox shows one game at a time behind arrows, so 6 games are hard to discover. Keep the
  jukebox charm but make all games visible at a glance (e.g. a 2-column card grid or a swipe row with
  peeking neighbours and dots), each card with progress (level / stars / best) and a NEW / locked state.
- Road: steps are flat bars with a number. Make them reward tiles joined by a path, current step clearly marked,
  claimed vs locked vs next states readable at a glance (DESIGN-CONSISTENCY "Road").
- Shop and Me: finish the HANDOFF items (one locked/SOON style, section headers in Lilita, no cut-off under the nav).
- Onboarding: "Skip" currently launches Slip Lines straight away; Skip must land on Home. The 3 steps should
  show the real hub, not a generic controller icon.
- Motion and feel: tab transitions, button press states, number count-ups for coins/XP, a reward fly-to-counter.
- Return from a game lands on the tab you left, with the new coins/XP animated in.

### W5-GAME: in-game UI, the same in every game
**Done (2026-12-11, `claude/w5-game-ui`):** New shared module `ui/game.css` + `ui/game.js` (`GUI`). There is one HUD bar in all 6 games: pause (and back in Disco Tower) and sound on the left, the title or score in the middle, and the key meter (timer, cans, armor, hint) on the right. It is safe-area aware, uses round royal buttons and accent-ringed chips, and puts a thin meter under the bar. Slip Lines, Smash Fiesta and Disco Tower got a sound toggle: `GUI.sound` stores the NA `sound` setting and mutes through AudioContext.
In-play messages go through `GUI.banner` (a slim banner under the HUD) or `GUI.announce` (the big ribbon used at level start, for the boss warning and for GO/FIESTA/CLEAR). Both share one queue, one message at a time. A newer pickup replaces an older one, and NEW ENEMY is never cut short. Card discipline: if a card opens by itself while another is up, it waits in a queue and opens when the screen is clear. Banners wait behind cards. Smash's NEW BALL is now `GUI.card`.
The pause card has a gold RESUME and round purple icons for restart, options, levels and lobby, with the red X top-right; LEVELS buttons now become the road icon. Result and level-complete cards: the reward pills count up and coins fly into the coin pill. Brick Blitz uses the same big stars. Fixes: the red X closes cards that have their own close (Disco hint), and emoji are gone from the rule lists. Gameplay is untouched. Every game goes start → result → hub (checked), all 40 floors pass solve(), and test-release passes.
Calls: PLAY/NEXT/TRY AGAIN stay disco green (the 12-06 owner rule) and only RESUME is gold, as this brief asked. Morro's instructor bubble and Brick's in-world popups stay canvas FX. The HUB note about `.u-tab.on .lb` is not done, because the games have no nav. No image calls. Screens: `docs/concepts/w5-GAME-*.png` (390x844, with 375x667 cards at the end).

- One HUD bar style for all 6 games (pause, sound, score, the game's key meter), safe-area aware.
- One start card, one pause card (resume gold, restart purple, options, LOBBY purple; red X top-right), one result
  card (the HANDOFF item 3 spec) and one "level/stage complete" card with stars that count in and coins that fly.
  Wave 4 added new cards (Brick Blitz level complete and boss banner, Neon River stage clear and NEW ENEMY,
  Smash Fiesta goal line, Morro drill clear): move them all onto these shared components.
- Popup discipline: only one card at a time, queue the rest (Neon River showed NEW ENEMY and a booster card on top
  of each other). Cards that appear during play must not cover the player or the next obstacle: use a slim banner.
- Tutorials: the coach steps in `ui/tutorial.js` match each game's current controls (Neon River is now one-hand).
- Sweep every game for the leftovers in HANDOFF item 8 (cyan neon borders, emoji, ghost buttons, small caps).
- Don't change gameplay. Every game must still play start → win/lose → result → back to hub.
