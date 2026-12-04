# Neon Arcade → store launch: master plan

_Written 2026-12-04. Working name "Neon Arcade" until Task 1 picks the real one._

## Where we are

- **Saved snapshot:** `neon-arcade/` in this repo matches published version `1796325137-a708` of the
  "Neon Arcade" artifact byte for byte (all 25 files have the same sha256).
- **What's in it:** a lobby (`index.html`, `lobby.js`, PWA manifest and icons) and 5 HTML5 games:

| File | Game | Verdict |
|---|---|---|
| `slip-lines.html` | Slip Lines: tap lines to slide them out | Keep, polish |
| `river-run.html` | Neon River: the airplane game | **Rebuild** (Task 4) |
| `morro-bootcamp.html` | Morro Boot Camp: shoot / don't-shoot | Keep, polish (see risk note) |
| `shatter-blast.html` | Shatter Blast: the cannon game | **Replace** (Task 5) |
| `brick-blitz.html` | Brick Blitz: one long run | Keep, polish |

## The goal

A free mini-games hub, live on Google Play and the App Store, paid for by ads. Success means a player stays
**5–10 minutes a session**, plays more than one game, and **comes back tomorrow**.

## What top casual, hybrid-casual and hub games have in common

1. **Learn it in 3 seconds, one-thumb play.** A run lasts 30–120 s, and "one more go" sits a single tap
   from the results screen.
2. **A meta layer on top of the snack loop.** This is the hybrid-casual formula: keep the hyper-casual loop,
   then add progression and things to collect. It shows up in the first 3–5 sessions. Hybrid-casual is the
   segment that grew in 2026 while mobile spending as a whole was flat.
3. **Retention is the revenue multiplier.** Ad revenue = DAU × ARPDAU, so every extra day a player stays
   pays twice. Rough targets: D1 ~30%, D7 ~8% (2026 median is ~22% / 4%; top 10% ~40% / 12%; see research/3).
4. **Rewarded ads that the player chooses to watch** carry the money: double the reward, revive, open a chest
   now, get an extra spin. Interstitials come in only after a few sessions, are frequency-capped, and never
   appear mid-run. Pushing ads too early lowers lifetime value.
5. **Daily reasons to return:** daily quests, streaks, a free chest on a timer, a weekly event.
6. **A face.** A mascot with a personality: Duolingo's owl, the Talking Tom cast, the Clash King. It
   carries onboarding, rewards, push notifications and marketing videos.
7. **Juice:** strong hit feedback, haptics, sound, confetti, and numbers that fly into counters.
   Polish is what separates a hit from a clone.

### Progression in the style of Clash Royale (adapted to a hub)

- **One account level (the "Crown").** Every game gives XP. Levelling up unlocks lobby themes, mascot
  outfits and new games.
- **A separate road for each game**, as you asked. Each game has its own track (arenas, stars or floors)
  with milestone rewards, so a player can "main" one game.
- **Chests.** Earned in any game, opened on a timer. "Watch an ad to open now" is the natural rewarded
  placement.
- **Daily quests that rotate across games**, e.g. "3 stars in Slip Lines + 1 bridge in Neon River".
  This is what spreads a session over 2–3 games and fills the 5–10 minutes.
- **Soft currency (coins)** for cosmetics and boosts. Gems and paid currency come later, or never.

## Money: costs, revenue reality, timeline

### Getting it live: mostly fixed costs

| Item | Cost |
|---|---|
| Google Play developer account | $25 once |
| Apple Developer Program | $99 / year |
| iOS builds without a Mac (Codemagic or GitHub Actions macOS) | $0–50 / month |
| Domain plus privacy-policy and support page | ~$15 / year |
| Mascot: pro character sheet, expressions, a few poses | $300–1,500 |
| Mascot animation (Rive or Spine), optional | $500–2,000 |
| Sound and music packs | $0–200 |
| Cheap Android test phone, if needed | $150–250 |
| Ads (AdMob / AppLovin MAX), Firebase analytics | free; they take a share of ad revenue |

- **Lean launch:** about **$500–1,500**.
- **Recommended:** about **$5–8k**: pro mascot and animation, plus a $2–3k soft-launch test campaign.

### Honest unit economics: read this before buying installs

- **US cost per install (CPI) for casual games:** about $1.50–3.50 on Android, and roughly 2–4× that on iOS.
  CPIs rose sharply in 2026.
- **Ads-only casual ARPDAU (average revenue per daily active user):** about $0.02–0.10. US rewarded-video
  eCPM (revenue per 1,000 views) is about $15–20.
- **Lifetime value at the target retention:** about 5 active days per install in the first 30 days, which
  gives roughly **$0.10–0.50 per install**.
- **The result: paid US installs lose money until retention and ARPDAU prove out.** So the plan is:
  1. Launch and grow **organically**: store search optimization (ASO), TikTok, Shorts and Reels clips of the
     mascot and of satisfying gameplay. Metricool is already connected, so posts can be scheduled from Claude.
  2. Spend small test budgets in cheap markets to **measure** CPI and retention, not to grow.
  3. Add a **"Remove ads" purchase ($2.99–4.99)**. It's standard, it costs nothing to add, and it lifts
     revenue per user.
  4. Scale paid campaigns only where LTV > CPI.
- **Free extra reach:** the games are already HTML5, so single games can also go on web portals
  (CrazyGames, Poki, GameDistribution) as a funnel to the app.

### Estimated timeline (dates assume steady sessions every week)

| Weeks | Milestone |
|---|---|
| 1–2 | Name, mascot, design system; progression design; airplane rebuild and new game start in parallel |
| 3–5 | New hub UI live; progression wired into all games; polish pass |
| 5–6 | Native wrap (Capacitor), ads, analytics, consent, Remove-ads purchase, store assets |
| 6–8 | **Google Play closed test.** New personal developer accounts need 12+ testers opted in for 14 days in a row before going public. **Start recruiting testers now.** TestFlight for iOS. |
| 8–12 | Soft launch in 2–3 test countries, then tune retention |
| **~Mar–Apr 2027** | Global launch |

Other stores: Samsung Galaxy Store and Huawei AppGallery are free to join. Amazon Appstore closed on
Android phones in 2025; it now only covers Fire tablets.

## Risks to decide early

- **The mascot must be original.** Inspired by King Julien's attitude (a vain, party-loving, dramatic
  "king") is fine. His look, name, voice, catchphrases or songs are DreamWorks IP and could get the app pulled.
  Make it a lion with its own design.
- **Morro Boot Camp** has realistic pistols aimed at human cut-outs in a favela setting. This probably means
  a 12+/Teen rating and may lower ad fill from brand-safety-sensitive advertisers. **The setting itself is a
  keeper:** the user loves the colourful hillside art (`hill.webp`). The risk is in the realistic guns aimed
  at people, so consider making the targets and weapons cartoon/paintball in Task 6 and keeping the village.
- **"Neon Arcade" is generic.** It can't be trademarked and it's hard to find in store search.
- **"100 Floors-style"** means the genre (a tower where each floor is a puzzle). The puzzles, art and name
  must be our own.

## Task list: one new chat each

The waves are ordered by dependency. Tasks inside a wave can run in parallel chats.

**Rules for every chat:**
- Work from the `neon-arcade/` folder on your own branch.
- Only Task 2 edits `index.html` and the lobby; game tasks edit only their own game file.
- Publish a playtest build to the artifact only after re-reading its current version, because parallel
  chats will collide otherwise.
- Read this file first.

### Wave A (start now, in parallel)

**Task 1: Name, brand and lion mascot.**
- Name shortlist with store and trademark availability checks.
- Mascot bible: an original lion king, show-off and dramatic, with personality, lines, poses, and the
  rewards and onboarding moments he appears in.
- Art direction, logo and app icon.
- Output: `docs/BRAND.md` and concept art.

**Task 3: Progression and economy design, plus the shared module.**
- Crown level, per-game roads, chests, coins, daily quests, streaks.
- Exact ad placements and frequency caps.
- Build `progression.js` (local save, events API) that every game calls.
- Output: `docs/PROGRESSION.md` and the module, with one game wired in as an example.

**Task 4: Rebuild the airplane game (Neon River).**
- Left thumb steers (slider or joystick); right button fires.
- **Limited ammo** and **fuel**; pickups refill ammo and fuel, plus boosts (shield, rapid fire).
- An armor/health bar.
- Enemies shoot back, but rarely and with bad aim.
- Keep the 5-level structure, then add a level road.

**Task 5: Replace the cannon game (Shatter Blast).**
- Recommended: an original **"tower of puzzle floors"** game in the 100 Floors genre. Each floor is a
  tap/tilt/swipe riddle, and the lion climbs the tower.
- Why: it's the only genre missing from the hub, it suits 5–10 minute sessions, levels are cheap to add,
  and it's very shareable.
- Backup options: football flick (fast, very ad-friendly), or Mahjong solitaire (great retention with
  older players, but needs lots of layouts).
- "Mesh fest": tell that chat which game you meant.

### Wave B (after Task 1 has a brand)

**Task 2: Hub UI/UX and design system.**
- Study top hub and lobby designs: Clash Royale's home screen, Brawl Stars, Royal Match, Subway Surfers,
  Duolingo's mascot and streak UI.
- Rebuild the lobby: home screen with the mascot, a big PLAY button, a quest bar, chests, a bottom tab bar
  (Home / Games / Road / Shop / Profile).
- First-time-user flow that gets the player into a game within 10 s.
- Shared UI kit for in-game menus.
- **Illustrated thumbnails instead of emoji game icons.** The user's reference is
  `neon-arcade/morro-assets/hill.webp`: a sunny, colourful hillside village. Use it as Morro Boot Camp's
  card art, and match that style for every other game: bright, one readable scene, depth, an eye-catching
  colour. The same art doubles as store screenshots and ad creative.

**Task 6: Polish pass on the kept games and progression hookup.**
- Slip Lines, Brick Blitz, Morro Boot Camp (including the reskin decision).
- Juice, sound and haptics; per-game roads wired to `progression.js`.

### Wave C (launch)

**Task 7: Native app and monetization tech.**
- Capacitor wrap for Android and iOS.
- AdMob with AppLovin MAX mediation; rewarded ads and capped interstitials.
- Google consent (UMP/GDPR) and Apple's tracking prompt (ATT).
- Firebase analytics and retention events; Remove-ads purchase; offline play; haptics.

**Task 8: Store launch.**
- Developer accounts; Play closed test (12 testers × 14 days); TestFlight.
- Listings, screenshots, a preview video, ASO keywords, age ratings, privacy policy, Data Safety form.

**Task 9: Marketing and finance (runs alongside from Wave A).**
- Soft-launch plan and budget.
- KPI dashboard (D1/D7/D30, session length, games per session, ARPDAU).
- Content calendar of mascot clips through Metricool.
- Tester recruitment for the Play closed test.

## Sources

- Hybrid-casual growth and design: [Cinevva: casual trends 2026](https://app.cinevva.com/guides/casual-games-trends-2026), [Game Growth Advisor: hybrid casual 2026](https://gamegrowthadvisor.com/blog/2026-04-16-hybrid-casual-game-design-strategy-2026/), [Hyper → hybrid migration](https://gamegrowthadvisor.com/blog/2026-07-09-hyper-casual-to-hybrid-casual-migration-playbook-2026/)
- Ads revenue: [Playio: rewarded ad benchmarks 2026](https://blog.playio.co/rewarded-ad-benchmarks-2026), [Playio: ARPDAU](https://blog.playio.co/arpdau-benchmarks-mobile-games), [Game Growth Advisor: KPI benchmarks](https://gamegrowthadvisor.com/blog/2026-03-17-mobile-game-kpis-benchmarks-2026/)
- Install costs: [Game Growth Advisor: CPI 2026](https://gamegrowthadvisor.com/blog/2026-03-17-user-acquisition-cpi-benchmarks-2026/), [Playio: CPI 2026](https://blog.playio.co/mobile-game-cpi-benchmarks-2026), [FoxData: UA costs 2026](https://foxdata.com/en/blogs/2026-mobile-game-user-acquisition-cost-benchmarks-how-much-should-you-spend/)
- Market: [AppMagic casual report](https://appmagic.rocks/research/casual-report-2025), [Singular: top mobile games 2026](https://www.singular.net/blog/top-mobile-games/)

Most benchmark sources are vendor blogs: read the ranges as directional, not exact.
