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
| G1 | `claude/games-polish` | Sonnet, medium | Smash Fest levels, sound and haptics; Brick Blitz haptics; drop Shatter Blast | running |
| S1 | `claude/store-kit` | Sonnet, medium | Privacy policy, listings, ASO, Data Safety, ratings, screenshots | running |
| H1 | `claude/hidden-object` | Opus | New hidden-object game, painted scenes | wave 3 |
| D3–D10 | `claude/disco-district-N` | Opus | Disco Tower floors 21–100, one district each | after D2 |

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

### SF: Smash Fiesta (owner feedback, 2026-12-09)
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
