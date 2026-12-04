# Research briefing: the six reports in one page (2026-12-04)

Full reports are in this folder (1–6). Numbers are ranges from mostly vendor sources, so treat them as
directional. Several sites were blocked from the research sessions, so some figures come from search summaries.

## 1. Name and mascot (`1-brand-mascot.md`)
- **"Neon Arcade" is taken.** Google Play already has "Neon Arcade: Cyber Mini Games", and "Neon" names are crowded.
- **Name shortlist:**
  - **Roarcade**: made-up word, no app found using it, easiest to trademark.
  - Leo's Party Palace.
  - King Leo's Arcade: riskier, because an Xbox "King Leo" exists and the company King (Candy Crush) has
    opposed names before.
  - A real trademark search (USPTO/EUIPO) is still needed.
- **Mascot: King Leo, a vain disco king** (not a jungle king). Oversized round mane, a gold crown topped with a
  mini disco ball, a purple and pink cape, gold star sunglasses. No lemur, leaf crown or Madagascar nods.
- **Art:** a human artist, with ownership signed over to you. About $440–1,500 for the design, $1.5–5k for a full
  kit. Animate in **Rive**, about $1.2–4k. Use AI art only for mood boards, because purely AI images can't be
  copyrighted in the US.
- **Look:** evolve to "Neon Royal Party". Keep the pink, cyan and gold, add royal purple, and put Leo's face on the icon.

## 2. Hub UI/UX (`2-hub-ui-ux.md`)
- **Home screen:** a Clash Royale-style launch screen. Leo in the centre, one recommended game, a big gold PLAY
  button, 3 quests, 4 chest slots, no scrolling.
- **Tabs:** SHOP · GAMES · **PLAY** (raised, centre) · ROAD · ME.
- **Game cards:** illustrated 3:4 art in the hill.webp style, with progress shown on each card.
- **First launch:** gameplay within 10 s. No login, no tutorial screen, no ads in session 1. Then coins fly in and
  a first chest appears.
- **Tech fixes:** self-host the fonts, drop the blur and glow effects that stutter on Android, and keep the first
  download under 3 MB.

## 3. Progression and ads (`3-progression-economy.md`)
- **What Clash Royale is now:** it removed chest timers (2025) and XP/King level (May 2026). We copy the road,
  the lucky-spin chest reveal and the monthly loop. We keep short chest timers on purpose, because
  "watch an ad to open faster" is our best ad placement.
- **Crown level** goes up from XP earned in every game.
- **One road per game:** 50 steps, 5 zones, 0–3 stars per run. Each zone ends with a Leo outfit themed on that game.
- **Currencies:** Coins plus rare Gems.
- **Chests:** 4 slots, opening in 0 h, 1 h, 3 h or 8 h depending on the chest. One ad takes 1 h off, up to 3 ads.
- **Daily loop:** 3 daily quests across games, a streak with freezes, a free gift every 4 h, and a weekly
  "Lion's Cup" event.
- **No lives or energy.** Every run is an ad chance.
- **Ads:**
  - Rewarded ads only in session 1.
  - Interstitials start after the 6th run, at most 1 every 3 runs.
  - "Remove ads" costs $3.99 and keeps the rewarded ads.
- **Retention reality:** the median game gets about 22% D1 and 4% D7; the top 10% get about 40% and 12%.
  Plan around 30% and 8%.

## 4. Airplane rebuild, Neon River (`4-airplane-neon-river.md`)
- **Why it feels lame:** the guns fire on their own, the plane follows the river by itself, enemies never shoot,
  and crashing is rare. The whole game is only 3–4 minutes.
- **Controls:** a left-thumb slider that appears wherever the thumb lands, and a right FIRE button (hold to fire)
  whose ring shows the ammo left.
- **Ammo:** 80 to start, 120 max.
- **Fuel:** stays as now.
- **Armor:** 3 pips replace lives.
- **Pickups:** ammo and armor crates, a stored boost (rapid fire, spread shot, shield, speed burst), and a
  guaranteed ammo crate before each dam.
- **Bad enemy aim:**
  - They shoot where you are, never ahead of you, with ±12–25° of error.
  - Each enemy's first shot always misses.
  - Each shot gets a 0.5 s warning, and only 3–8 enemy bullets are on screen at once.
- **Content:** 8 enemy types and 30 sectors of 60–100 s each. Every 5th sector is a set piece (dams, a carrier,
  a final boss).
- **Originality fix needed:** a river with fuel depots and bridges is the signature of a famous 1980s game, and our
  enemy jets carry red-star roundels. Rename things, restyle them and drop the insignia.

## 5. Replacing the cannon game (`5-cannon-replacement.md`)
- **Pick: a 100 Floors-style puzzle tower, working title "Party Hill".** Leo climbs your hillside village (hill.webp)
  to his own party at the top, and each house is a puzzle floor. It's the hub's only brain game and the only one
  using tilt and shake.
- **Puzzles and hints:** 20 original floors are already written. Three hint levels, two of them behind a
  rewarded ad.
- **Launch content:** 40 floors, then 10 more a week.
- **Runner-up: Mahjong.** It's very strong on ad money (Vita Mahjong is the #2 game by ad revenue in 2026) and
  levels can be generated for free, but it skews to an older audience. Good for a later update.
- **"Mesh fest" is probably Smash Fest**, a physics cannon puzzler that broke out in July 2026: the same genre as
  Shatter Blast. Shatter Blast underwhelms because it's one unfinished test level, not because of its genre.
- **Football flick ranks last:** it would be a third aim-and-shoot game.

## 6. Launch, stores and money (`6-launch-stores-finance.md`)
- **Native wrapper:** Capacitor 8 for both stores, with all games inside the app (no web loading).
- **iOS builds:** through Codemagic, free for 500 min a month, so no Mac is needed. A used iPhone covers testing.
- **Apple risk** is the "minimum functionality" rule. Answer it with Game Center, haptics, an in-app purchase,
  notifications, and by presenting the app as one game with shared progression, not a portal.
- **Google:** target API 36. New personal accounts need **12 testers for 14 days**, then about a week of review.
- **Age rating:** aim for 13+, never kids. The pistol game means Teen / 12–16.
- **Ads:** start with AdMob only (the `@capacitor-community/admob` plugin includes the consent and ATT prompts).
  Add mediation later.
- **Other stores and sites:** Samsung Galaxy Store after launch; CrazyGames, GameDistribution and Poki as web
  funnels. Skip Amazon, which closed on Android in 2025.
- **Money:** paid installs don't pay back. Lifetime value is about $0.10 / $0.39 / $1.04 per install
  (bad / base / good case), against US Android installs costing about $0.8–2.5. Spend only to measure, in the
  Philippines, Brazil and Canada, and grow through store search, daily Leo clips on TikTok, Shorts and Reels,
  Reddit and web portals.
- **Timeline:** about 12 weeks from "games ready" to global launch, so about **early March 2027** if the games are
  ready mid-December.

## Combined budget (reconciling reports 1 and 6)

| Tier | First year | What it buys |
|---|---|---|
| Lean | ~$500–1,500 | Accounts, a cheap test phone, a low-cost freelance mascot, no paid ads |
| **Recommended** | **~$4–7k** | Pro Leo design and kit (~$1.5–3k), Rive animation (~$1.2–2k), a used iPhone and an Android phone, ~$1k soft-launch measurement |
| Growth | ~$12–20k+ | The above plus scaled paid installs, only once LTV > CPI is proven |

## Decisions needed from the owner
1. **Name:** Roarcade, Leo's Party Palace, King Leo's Arcade, or another?
2. **Mascot:** approve King Leo the disco king, and the art budget?
3. **5th game:** approve "Party Hill" (100 Floors-style), and was "mesh fest" Smash Fest?
4. **Airplane:**
   - Confirm left steers and right fires.
   - Keep the behind-the-jet 3D-style camera?
   - OK to rename and restyle away from the 1980s look?
5. **Morro Boot Camp:** keep realistic pistols (Teen rating, fewer advertisers) or go cartoon/paintball?
6. **Budget tier**, and which country you'll publish from (for taxes and accounts).
7. **Start recruiting 12 Google Play testers now.**
