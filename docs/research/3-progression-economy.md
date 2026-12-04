# Research 3: Progression, economy and ad design for the hub

_Research only, written 2026-12-04 for Task 3 in `docs/ROADMAP.md`. Nothing in the games was changed._

**Source caveat.** The research sandbox could not open `supercell.com`, `royaleapi.com`, `gamingonphone.com` or
`docs.crazygames.com`. Facts about those sites come from search-result summaries of those pages, not from
reading them in full. Check exact Clash Royale and Brawl Stars numbers in-game before you quote them.
Sources marked **[vendor]** are ad-network or tool blogs that sell monetization. Their benchmarks are
directional only.

---

## 0. TL;DR

| Decision | Recommendation |
|---|---|
| Account level | **Crown level 1–30+**, earned from every game. Each level needs `50 + 40(L-1) + 3(L-1)²` XP, rounded to 10. Crown 5 comes at the end of session 1, Crown 10 around day 7, Crown 30 around day 100. |
| Per-game progression | **One road per game (50 steps in 5 zones).** Every game reports **0–3 stars** per run or level, and stars are road points. Puzzle games count only *new* stars. Score games rate a run against a target that rises with the zone. Road points never go down (unlike Clash trophies). |
| Currencies | **Coins** (soft currency, spent on lion cosmetics and freezes) and **Gems** (rare: chest skips and premium cosmetics; sold as an IAP later). No shards and no third currency. |
| Chests | **4 slots.** Timers: Wooden opens instantly, Silver 1 h, Gold 3 h, Royal 8 h. **1 rewarded ad takes 1 h off** (max 3 ads per chest). Every opening has a "lucky spin" reveal. |
| Daily loop | **3 quests a day across games** (one always in a game you play less), a **streak** that counts after 1 quest, a 7-day reward calendar and the **Lion's Gift** every 4 h. |
| Weekly loop | **Lion's Cup:** the featured game rotates each week, with a 12-tier free track. Leagues wait for a server. |
| Ads | Rewarded ads only in the first session. Interstitials start after lifetime run 6, only at lobby or replay breaks, at most 1 per 3 runs, 120 s cooldown, plus a 90 s gap after any rewarded ad. "Remove ads" removes interstitials and banners and **keeps rewarded ads**. |
| Tech | `progression.js`: one versioned localStorage blob, central reward maths, an event bus with BroadcastChannel for the lobby, merge-friendly counters for future cloud save, and light anti-cheat. |

---

## 1. How Clash Royale progression works now (late 2025 to 2026)

### 1.1 Current systems

| System | Status as of Dec 2026 | Notes |
|---|---|---|
| **Trophy Road / Arenas** | Reworked June 2025. It now runs to **12,000 trophies (Arena 28)**, with four new arenas between 10k and 12k. Competitive play moved to a separate **Ranked mode** (formerly Path of Legends). Seasonal arenas were removed in late 2025. | Trophies go up and down. Each arena is a visible, named place with milestone rewards along the road. The end of the road has a 5-Star Magic Lucky Chest at 11,975. |
| **King level / XP** | **Removed on 26 May 2026.** XP and King's Journey are gone. King Tower level now goes up with card upgrades, and a new **Collection Level** (the sum of card levels, plus bonuses for Evolutions and Heroes) has milestone rewards (gems, 5-Star Magic Lucky Chests, banners, a tower skin above 2000). Pass Royale and Clans now unlock by **Arena** instead of King level. | Lesson: an XP number alone felt hollow. Supercell tied the account level to *collection*, so you see what you own. |
| **Chests** | The **2025 Q1 "RIP chests"** update removed chest slots and timers. Battle wins now give instant **Lucky Drops**, renamed **Lucky Chests** in Sept/Oct 2025. You spin to upgrade rarity (Magic Lucky Chests have 4 spins and can hold Magic Items and cosmetics). In Feb–Mar 2026 Supercell cut max-level duplicates and guaranteed wild cards in 5-Star chests. | Supercell decided that timers caused friction in an IAP game. **We earn from ads, so a timer plus an ad skip is still our best rewarded placement.** We copy the *lucky spin reveal* and keep timers short. |
| **Card levels** | The Nov/Dec 2025 progression overhaul added **Level 16**. Ranked play is capped at Level 15. The "first steps toward a simpler progression system" began on 24 Nov 2025. | Upgrades are a sink for gold and duplicates. |
| **Pass Royale** | **Free + Diamond (about $11.99 US).** The Gold tier was removed. It unlocks at Arena 2. The free track holds Wild Shards, Hero Coins, Magic Lucky Chests, banners, gems and more. Diamond adds chest queueing, unlimited retries and cosmetics. June 2026 added gem tier-skips, a **streak bonus for consecutive months of buying** (in testing) and a cheaper **Mini Pass**. | Monthly season reset with a visible track of rewards. |
| **Daily / seasonal loops** | Lucky Chests from wins, daily shop offers, rotating events and challenges, a monthly pass season and a weekly clan war. | Daily reasons to return come in layers on a monthly backbone. |

### 1.2 What is psychologically doing the work

| Mechanism | Where it lives in Clash Royale | Use in our hub |
|---|---|---|
| **Visible goal, goal-gradient** ("almost there" speeds you up) | Trophy road with the next reward shown, Collection Level milestones | A road progress bar per game and a Crown XP bar on every results screen. Always show the *next* reward. |
| **Variable reward** | Lucky Chest spins (1★ to 5★) | A lucky spin when any chest opens, plus 1 spin bought with a rewarded ad |
| **Anticipation** | Old chest timers, pass tiers | Short chest timers and a "chest ready" push notification |
| **Sunk cost / endowment** | Card levels, collection, tower skins | Lion wardrobe, streak count and road completion % |
| **Status / identity** | Arena names, banners, tower skins | Lion outfits, streak flame and lobby themes shown on the home screen |
| **Loss aversion** | Trophies can drop, and the pass streak resets if you skip a month | **Streak only** (with freezes and an ad repair). Road points never drop, because casual players quit when they lose progress. |
| **Fresh content on a schedule** | Monthly season, rotating events | Weekly Lion's Cup rotation |

---

## 2. Other meta systems and what fits a 5-game hub

| Game | Core meta | What works | Fit for us |
|---|---|---|---|
| **Brawl Stars** | Trophy road (extended to 100k in 2025), Brawl Pass ($8.99, Plus $12.99 since Jan 2026), Starr Drops | Brawl Boxes were removed in Dec 2022 for a fixed Starr Road. Deconstructor of Fun calls that removal a failure. Variable drops came back in **June 2023 as Starr Drops, given on the 1st/4th/8th or 9th win of the day**, so there is a daily cap. The Trophy Season and Trophy Box were removed in Jan 2026. Supercell says early-road buffs "had a very positive impact on early retention". | **High.** Copy the "first N wins of the day" bonus and generous early road rewards. |
| **Royal Match / Royal Kingdom** | Linear level map; meta currency decorates rooms (RM) or a continuous map (RK); 5 lives; win-streak boosters (RK has a 5-tier streak) | The win streak turns each level into a "don't lose it" moment. Live-ops calendar. | **Medium.** Use a win-streak bonus *inside* puzzle roads (Slip Lines and Tower). Lives are too punishing for an ad-funded hub with short sessions, so leave them out. |
| **Candy Crush** | Saga map, 5 lives (1 every 30 min), ask friends for lives | The map is a visible journey. Lives pace play and push IAP. | **Low.** We *want* more play, because every run is an ad chance. Keep the map idea and drop lives. |
| **Duolingo** | Streaks, streak freeze, leagues, mascot | Duolingo calls the streak its most important feature after lessons. More than half of daily learners have a streak of 7+ days. A one-day "Streak Revival" in June 2026 brought back 15M+ learners. Retention is at an all-time high (Q2 2026). | **Very high.** Streak + freeze + revival, and the owl-style mascot nags (the lion). Leagues need a server, so phase 2. |
| **Subway Surfers** | Mission sets raise a permanent score multiplier (up to x30), a daily Word Hunt with a day-5 Super Mystery Box, Season Hunt tokens, keys for revive | Missions give a *permanent* gain. The daily collectible is small and calendar-shaped. | **High.** Our daily quests can add +1% coin multiplier per quest set completed, up to a cap. Copy the calendar reward shape. |
| **Archero / Survivor.io (Habby)** | Chapter progression, gear merge and rarity, energy, battle pass | Naavik: "practically all hybridcasual hits have a power progression" as the backbone. | **Medium.** Power progression doesn't fit 5 different games. Use **cosmetic** progression instead, with small boosters only. |
| **Royal Kingdom** | Continuous kingdom map, streak tiers | A single big map reads well as "one world". | Idea: the lobby's lion "kingdom" fills in as Crown levels rise (a phase 2 visual). |

**Best fit for a multi-game hub:** **Duolingo's daily habit (streak and quests) + Clash's per-mode roads and
lucky reveal + Brawl's daily first-win bonus + Subway's cosmetic and calendar rewards.** Avoid lives, energy
and power-gear. They punish the cross-game sampling we want, and they fight the ad model, where more runs
mean more ad chances.

---

## 3. Ad monetization design (hybrid-casual)

### 3.1 Rewarded placements, ranked for our hub

| # | Placement | Where | Cap | Why |
|---|---|---|---|---|
| 1 | **x2 coins** on results | All 5 games | 1 per run, 12/day | The most frequent opt-in |
| 2 | **Revive / continue** | Neon River, Brick Blitz, Morro | 1 per run | The highest-intent moment |
| 3 | **Chest skip (−1 h)** | Chest slots | 3 per chest, 8/day | The Clash-style anticipation payoff |
| 4 | **Extra lucky spin** | Chest open | 1 per chest | A variable reward on a variable reward |
| 5 | **Hint / skip floor** | Tower, Slip Lines | 1 free hint/day, then ad; 5/day | Hints are the main ad engine of the 100-Floors genre |
| 6 | **Extra hearts / +10 s** | Slip Lines (hearts), Brick Blitz (clock) | 1 per level/run | The "extra moves" equivalent |
| 7 | **Lion's Gift x2** | Lobby, every 4 h | 1 per gift | A reason to return 3x/day |
| 8 | **Quest reroll** | Quest panel | 1/day | Lets you dodge a quest for a game you dislike |
| 9 | **Streak repair** | Within 48 h of a break | 1 per 14 days | Copies Duolingo's revival |

There is no global hard cap. Each placement has its own cap, and these add up to about 50 at the theoretical
maximum. **Target: 4–6 rewarded views per DAU.** This is our own estimate. No neutral public benchmark exists,
and vendors say "measure your own" **[vendor]**.

### 3.2 Interstitial rules (start conservative, then A/B test)

| Rule | Value | Basis |
|---|---|---|
| First interstitial | Not in session 1 and not before **lifetime run 6** (about session 2) | Unity saw better retention and ARPU with the first ad at **level 3–8** instead of level 1 **[vendor]** |
| Where | Only at a natural break: results → lobby, or "play again" after results have been seen. **Never mid-run**, and never on the first app open of the day. | Unity suggests showing it *before* the end-level popup that holds the rewarded offer **[vendor]** |
| Frequency | At most **1 per 3 completed runs** | |
| Cooldown | **120 s** between interstitials (A/B test against 90 s) | Meta Instant Games enforces a 30 s minimum and recommends 60–90 s for casual games |
| After a rewarded ad | No interstitial for **90 s** | Players who watch rewarded ads have already paid |
| Daily cap | 6/day on days 1–3, 12/day after | Protects early retention |
| Puzzle games | Count a level only if it took ≥ 20 s. No interstitials between Tower floors under 30 s. | |
| Target | **2–4 interstitials per DAU** (estimate) | |

### 3.3 "Remove ads" purchase

- **$3.99 one-time.** It removes interstitials and banners. **Rewarded ads stay**, because they are opt-in and
  players want them. Rollic's FAQ and Meta's guidance both do this.
- Sweeten it: **+1 chest slot (5), chest queue** (a Clash Diamond perk), 50 gems and a gold lion mane.
- Offer it after the player has seen 3+ interstitials (day 2 or later), and in the shop. Never in session 1.
- Check the entitlement locally and instantly. CAS.ai reports a case where buyers still saw ads because the
  check lagged **[vendor]**.
- Unity: players who use rewarded ads are about **4.5x** more likely to make a first purchase **[vendor;
  correlation only]**.

### 3.4 Benchmarks (2025–2026)

| Metric | Range | Source |
|---|---|---|
| Rewarded eCPM, tier 1 (US/UK/JP) | **$13–40** (about $16–20 typical) | Playio, AppLixir, AppLovin data via a third party **[vendor]** |
| Rewarded eCPM, tier 2/3 | **$3–10** | same **[vendor]** |
| Revenue mix, casual (TopOn H1 2025) | Interstitial 44% of revenue, rewarded 39%, banner 6.5% | via Playio **[vendor]** |
| ARPDAU, ads-only casual | **$0.01–0.05** | Game Growth Advisor |
| ARPDAU, hybrid-casual | **$0.10–0.20** (Pushwoosh) to **$0.15–0.50** (GGA). The upper end includes IAP. | **[vendor]** |
| Retention, all genres median (GameAnalytics 2025/26) | **D1 ≈ 22%, D7 ≈ 4%**. Top 25%: D1 > 30%, D7 6–7%. Top 10%: D1 ≈ 40%, D7 ≈ 12%. | GameAnalytics |
| Hybrid-casual paid-UA threshold | D7 around 18% | third-party guide |

**Rough maths for us (tier-1 heavy):** 5 rewarded × $12 + 3 interstitials × $6 = **$0.078 ARPDAU**. A global
mix is about half that. **Warning:** the roadmap's D1 40% / D7 15% targets are top-decile numbers. Use them as
stretch goals and plan around D1 30% / D7 8%.

---

## 4. Design for our hub

### 4.1 Crown level (the global account level)

`xpToNext(L) = round10(50 + 40·(L−1) + 3·(L−1)²)`. The cap is soft: after level 30, keep the formula going.

**Where XP comes from**

| Source | XP |
|---|---|
| Run or level finished | `8 + 4·stars` (8–20) |
| First run of the day in each game | ×2 (Brawl "first win" idea). Doesn't stack with the first-ever bonus. |
| First run ever in a game | +40 |
| Daily quest | 30 each; +60 for all 3 |
| Chests | Wooden 10, Silver 25, Gold 60, Royal 150 |
| Road step claimed | 10 |
| Soft cap | Run XP is halved after 40 runs in a day |

**Pacing:** about 480 XP in session 1, then about 350–450 per engaged day. That puts Crown 10 near day 7,
Crown 20 near day 35 and Crown 30 near day 100.

| Lvl | XP to next | Cumulative | | Lvl | XP to next | Cumulative | | Lvl | XP to next | Cumulative |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 50 | 0 | | 11 | 750 | 3,150 | | 21 | 2,050 | 16,000 |
| 2 | 90 | 50 | | 12 | 850 | 3,900 | | 22 | 2,210 | 18,050 |
| 3 | 140 | 140 | | 13 | 960 | 4,750 | | 23 | 2,380 | 20,260 |
| 4 | 200 | 280 | | 14 | 1,080 | 5,710 | | 24 | 2,560 | 22,640 |
| 5 | 260 | 480 | | 15 | 1,200 | 6,790 | | 25 | 2,740 | 25,200 |
| 6 | 320 | 740 | | 16 | 1,320 | 7,990 | | 26 | 2,920 | 27,940 |
| 7 | 400 | 1,060 | | 17 | 1,460 | 9,310 | | 27 | 3,120 | 30,860 |
| 8 | 480 | 1,460 | | 18 | 1,600 | 10,770 | | 28 | 3,320 | 33,980 |
| 9 | 560 | 1,940 | | 19 | 1,740 | 12,370 | | 29 | 3,520 | 37,300 |
| 10 | 650 | 2,500 | | 20 | 1,890 | 14,110 | | 30 | 3,730 | 40,820 |

**Crown rewards:** every level gives `100 + 20·L` coins. Levels 2–5 unlock games (see 4.6). Every 5th level
gives a Gold chest, 10 gems and a lion item. Levels 10, 20 and 30 give a new lobby theme.

### 4.2 Per-game roads

Each road has 50 steps in 5 named zones of 10 steps. A step costs **3 road points (stars)**. Each zone has a
themed name, for example River: Canyon, Delta, Storm, Night and Volcano.

| Game | What earns road points | Star rule | Themed zone-end item |
|---|---|---|---|
| **Slip Lines** (procedural levels, 3 hearts) | Levels cleared | Stars by hearts left (3/2/1). **Only new best stars count.** | Neon shades |
| **Neon River** (5 levels now, more after Task 4) | Levels and stars; after level 5, "endless sortie" runs | Existing 0–3 stars per level. In endless, stars by distance against the zone target. | Aviator goggles + scarf |
| **Morro Boot Camp** | Score runs | 1★ ≥ 0.5T, 2★ ≥ T, 3★ ≥ 1.6T, where target `T = base·1.15^zoneStep` | Paintball mask |
| **Brick Blitz** | Score or distance runs | Same thresholds as Morro | Hard hat + sneakers |
| **Tower (puzzle floors)** | Floors climbed: **1 floor = 1 point, no stars**. Win-streak bonus +1 point for every 5 floors cleared without a hint. | — | Climber's cape |

**Step rewards (repeat for each zone):** steps 1–4 give 40–120 coins, step 5 gives a Silver chest,
steps 6–9 give coins plus 1 gem on step 8, and step 10 gives a Gold chest, 10 gems and the themed item.
Zone 5 ends with a Royal chest and a "Master" crown variant. Roads can be extended with new zones later.

### 4.3 Currencies

| Currency | Earned per engaged day | Spent on |
|---|---|---|
| **Coins** | Runs 5–15 each, quests 50 each, chests, road, Crown levels: about 500–700/day (x2 with ads ≈ 900) | Lion cosmetics (Common 500, Rare 1,500, Epic 4,000), streak freeze 300, small boosters (hint 150) |
| **Gems** | About 3–5/day (road, Crown, Gold+ chests, weekly event) | Chest skip (1 gem per 10 min), Legendary cosmetics (150–300), streak repair outside the ad window (50). Sold as an IAP later. |

Duplicate cosmetics turn into coins (Common 100, Rare 300, Epic 800).

### 4.4 Chests

| Chest | Timer | Ads to open | Coins (× f, where f = 1 + 0.1·(Crown−1)) | Gems | Cosmetic chance | XP |
|---|---|---|---|---|---|---|
| Wooden | 0 (opens at once) | — | 20–40 | — | 5% Common | 10 |
| Silver | 1 h | 1 | 60–120 | 30%: 1 | 15% Common | 25 |
| Gold | 3 h | 3 (cap) | 200–350 | 2–4 | 40% Common/Rare | 60 |
| Royal | 8 h | 3 (cap), then gems | 600–900 | 8–12 | 100% Rare+ | 150 |

- **4 slots** (5 with Remove-ads). One chest unlocks at a time, or two with a queue for Remove-ads buyers.
- **Chest meter:** 3 runs with ≥1★ give a chest. Odds: Wooden 55%, Silver 35%, Gold 9%, Royal 1%. A Gold is
  guaranteed after 10 chests without one. If the slots are full, the meter holds at 3/3 and shows
  "Open one to keep earning". That nudges a skip but takes nothing away.
- **Lucky spin on open:** 1 free spin plus 1 bought with an ad. Each spin has a 25% chance to raise the
  contents one tier (coins ×1.5 or a better cosmetic roll). This copies Clash's Lucky Chest reveal.
- **Lion's Gift:** a free Wooden chest every 4 h. Watching an ad upgrades it to Silver.

### 4.5 Daily quests, streak and weekly event

**Quests (3 per day, reset at local midnight).**
- Slot A: a game you played in the last 3 days.
- Slot B: the game you've played least, or the weekly featured game.
- Slot C: a cross-game quest ("Earn 6★ in any 2 games", "Play 3 different games").

Types: play N runs, earn N★, reach a score or floor, clear without a hint, revive once, open a chest. All 3
together take about 6–8 minutes, which matches the session target. Rewards: 50 coins + 30 XP each.
Doing all 3 gives a Silver chest, or a Gold chest on day 7 of the streak calendar.

**Streak.** A day counts when **1 quest** is done (Duolingo keeps the bar low).

| Day in cycle | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Reward | 100 coins | 150 coins | Silver | 200 coins | 10 gems | Gold | **Royal** |

- Milestones at 7, 30, 100 and 365 days unlock a lion mane colour and flame badge.
- You can hold 2 freezes (300 coins each). You get 1 free at day 7.
- Repair: within 48 h, 1 ad plus 1 quest restores the streak, once per 14 days.

**Weekly event: "Lion's Cup"** (Mon 00:00 to Sun 23:59 local). The featured game rotates through the 5.
Cup points = stars in the featured game, x2 on the first 3 runs each day. The 12 free tiers give coins, gems
and Gold chests. Tier 8 gives a Royal chest and tier 12 an **event-exclusive lion item**. Phase 2: leagues of
30 real players, once a server exists. Don't fake opponents.

**Phase 2: "Crown Pass"** (monthly, free + $4.99 premium track). Build it only after D7 and ad data are in.

### 4.6 Unlock order

| Crown | Unlock | Reason |
|---|---|---|
| 1 | **Slip Lines**, quests (scripted), chests | The fastest to learn, and the game already exists. Swap in Tower first if Tower's first floors test better. |
| 2 | **Brick Blitz** | Fast action contrast; gives the first revive moment |
| 3 | **Neon River**, Lion shop | |
| 4 | **Tower**, Lion's Gift | Hint economy |
| 5 | **Morro Boot Camp**, weekly Lion's Cup | 12+ content goes last |
| 6 | Interstitials allowed (along with the lifetime run 6 rule) | |
| 8 | Streak freezes in the shop | |

All 5 games open within the first 10 minutes, so each Crown level-up feels like a gift.

### 4.7 Lion cosmetics, the main sink

| Slot | Examples | Sources |
|---|---|---|
| Crown / hat | Party crown, aviator cap, hard hat | Road zone ends, shop |
| Mane style / colour | Neon pink, gold (Remove-ads), flame (streak) | Streak milestones, gems |
| Outfit | Cape, scarf, tracksuit | Shop, chests |
| Accessory | Shades, goggles, medal | Chests, events |
| Victory dance / emote | Shown on results screens | Crown levels |
| Lobby theme | Neon City, Jungle Palace | Crown 10/20/30 |

The **daily shop** has 4 items that rotate at midnight, plus 1 featured Epic each week.
About 60 items at launch: 30 Common, 18 Rare, 9 Epic, 3 Legendary.

### 4.8 Ad placement summary

| Moment | Rewarded offer | Interstitial? |
|---|---|---|
| Run ends | x2 coins; revive before the end in action games | — |
| Results → lobby, or Play again | — | Yes, if the rules in 3.2 allow |
| Chest slot | −1 h | — |
| Chest open | +1 spin | — |
| Puzzle stuck | Hint (Tower), +1 heart (Slip Lines) | — |
| Lobby | Lion's Gift x2, quest reroll, streak repair | Never on a cold open |

### 4.9 Day-1 journey (first 10 minutes)

| Time | What happens | Running Crown XP |
|---|---|---|
| 0:00 | Lion intro (8 s, skippable). He drops the player straight into Slip Lines level 1, with no menu first. | 0 |
| 0:40 | 3★. "First game" bonus. **Crown 2!** Brick Blitz unlocks. A road step bar appears: claim 40 coins. | 60 |
| 0:50–2:30 | Slip Lines levels 2–3. The chest meter fills, and a **Wooden chest opens with a lucky spin** (teaches the reveal). | 110 |
| 2:40 | **Lobby reveal:** lion, quest bar (1/3 already done, "Play Brick Blitz", "Reach Crown 3"). Claim the quest. | 140 → Crown 3, Neon River |
| 3:00–4:40 | Brick Blitz. The **first revive is free** ("on the lion"). The results screen makes the first x2-coins rewarded offer. | 215 |
| 4:45 | Chest meter → **Silver chest** in a slot. "First one's on me": it opens free, and the 1-ad skip is explained. | 265 |
| 5:00–6:40 | Neon River level 1. **Crown 4**, Tower unlocks. Quest 2 done. | 340 |
| 6:45–8:45 | Tower floors 1–4, with 1 free hint. All 3 quests done: **Streak day 1**, Silver chest, +60 XP. | 470 |
| 9:00 | Road claims. **Crown 5:** Morro Boot Camp unlocks, and the **shop teases a 500-coin crown** (the player has about 380). | 500 |
| 9:30 | The lion: "Come back tomorrow, day 2 pays more. Want a ping when your chest is ready?" (ask for notification permission). | — |

The player sees **no interstitial** in this session and gets 1–2 optional rewarded offers.

### 4.10 Day-7 return loop (about 8 minutes)

1. Push at a learned time: "🦁 Your Gold chest is ready and your streak is on 6!"
2. Lobby: claim the Lion's Gift (ad x2), open the Gold chest (ad +1 spin), collect streak day 7 = **Royal
   chest** (8 h timer). That gives a reason to return tonight.
3. Quests: one in this week's featured game (Lion's Cup tier 5/12), one in the least-played game, and one
   cross-game. Play 5–6 runs across 3 games, with 1 revive ad and 2 x2-coin ads.
4. 1–2 interstitials at lobby returns. Crown 10 → Gold chest + item. Buy a Rare outfit, then equip it
   (the lion does his victory dance).
5. Leave on a goal: "Road zone 2: 4 steps left" and "Royal chest ready at 21:40".

---

## 5. Technical spec: `neon-arcade/progression.js`

### 5.1 Storage schema (one key, versioned)

```js
// localStorage['na_prog'] — JSON, target < 50 KB. Backup copy in 'na_prog_bak' (last good save).
{
  v: 1,                       // schema version → migrations[v]
  uid: "rand-128bit",         // install id (cloud key later)
  dev: "rand-64bit",          // device id (for counter merge)
  rev: 412,                   // +1 per save
  created: 1764800000000, updated: 1764890000000,
  seen: 1764890000000,        // max wall-clock ever seen (clock-rollback guard)
  crown: { xp: 2710 },        // level derived from xp, never stored
  cur: { coins: { [dev]: { e: 9200, s: 6100 } },   // per-device earned/spent G-counters
         gems:  { [dev]: { e: 74,   s: 40 } } },   // balance = Σe − Σs
  games: {
    slip:  { pts: 41, claimed: 13, best: 0, runs: 88, lastDay: "2026-12-04", firstToday: true, meta: {} },
    river: { ... }, morro: { ... }, blitz: { ... }, tower: { ... }
  },
  chests: { slots: [ { t: "gold", start: 1764880000000, ready: 1764890800000, ads: 1 }, null, null, null ],
            meter: 2, sinceGold: 4, queue: false },
  quests: { day: "2026-12-04", list: [ { id: "q_stars_river_6", g: "river", k: "stars", n: 6, p: 4, done: false, got: false } ],
            rerolled: false },
  streak: { n: 6, best: 11, last: "2026-12-03", freezes: 1, repairUsed: "2026-11-20" },
  gift:   { next: 1764895000000 },
  event:  { wk: "2026-W49", g: "blitz", pts: 37, got: [1,2,3,4,5] },
  cos:    { own: ["hat_party", "mane_neon"], eq: { hat: "hat_party", mane: "mane_neon" } },
  ads:    { day: "2026-12-04", rw: { x2: 3, chest: 1 }, inter: 2, lastInter: 0, lastRw: 0,
            lifeRuns: 140, runsSinceInter: 1, noAds: false },
  pending: [ { kind: "toast", ... } ],   // UI events for the lobby to animate on return
  log: [ [ts, "run", "blitz", 1840, 2] ] // last 100 grants, for debugging and sanity checks
}
```

- **Migrations:** `migrations = { 1: s => ({...s, v: 2, ...}) }` run in order on load. On the first load,
  **import the legacy keys** (`sl_prog`, `rr_prog`, `mbc_best`, `bb_best`, `sb_best`, `sl_daily`) into
  `games.*.best/meta` and give road points for stars already earned. Leave the old keys in place, because the
  games still read them until Task 6.
- **Safe writes:** debounce by 300 ms, write `na_prog`, then copy it to `na_prog_bak`. If JSON parsing fails
  on load, use the backup. If localStorage is unavailable, fall back to memory and set a `volatile` flag.

### 5.2 API

```js
Progression.init({ game: "blitz" })            // loads, migrates, rolls the day over; returns state snapshot
Progression.reportRun({ game, score, stars, level, won, durationMs, usedHint, revived })
  // → { xp, coins, roadPts, levelUp: {from,to}|null, unlocks:[], quests:[{id,p,done}], chest:{type}|null,
  //     streakDay|null, stars }   — ALL reward maths lives here, never in games
Progression.starsFor(game, score)              // star thresholds for the current zone (score games)
Progression.grantReward(source, { coins, gems, xp, chest, item }, { adToken })  // central and logged
Progression.getState() / getCrown() / getRoad(game) / claimRoad(game, step)
Progression.getQuests() / claimQuest(id) / rerollQuest(id, { viaAd: true })
Progression.getChests() / startUnlock(slot) / skipChest(slot, "ad"|"gems") / openChest(slot)  // → contents + spins
Progression.getStreak() / buyFreeze() / repairStreak("ad"|"gems")
Progression.cosmetics.buy(id) / equip(slot, id)
Progression.ads.canInterstitial(context)       // applies every rule in 3.2
Progression.ads.rewarded(placement)            // Promise<boolean>: checks the cap → adapter.show() → grant
Progression.ads.setAdapter({ showRewarded, showInterstitial })  // AdMob/MAX (native) or H5 adapter (web), or a dev mock
Progression.on(evt, fn) / off(evt, fn)
Progression.exportSave() / importSave(json)    // backup now, cloud later
```

**Events:** `xp`, `levelup`, `coins`, `gems`, `road:step`, `quest:progress`, `quest:done`, `chest:new`,
`chest:ready`, `streak`, `unlock`, `item`, `save`, `ad:shown`.

- Within one page, a tiny emitter delivers the events.
- Across pages, `BroadcastChannel('na_prog')` (falling back to the `storage` event) tells the lobby when a
  game tab writes.
- Because the games are separate pages, the module also pushes UI-worthy events into `pending[]`. The lobby
  drains them on `pageshow`, so coins fly in and level-ups show after returning from a game.

### 5.3 Day and time handling
- Day key = **local** `YYYY-MM-DD`. Week key = ISO week. On rollover: reset quests and ad counters and check
  the streak (miss 1 day: use a freeze or open the repair window).
- `now = max(Date.now(), seen − 5 min tolerance)`. If the clock moves backwards by more than 5 minutes, flag
  `clockSkew` and stop timers and dailies until real time passes `seen`. This blocks the Candy-Crush-style
  clock trick.

### 5.4 Cloud-save readiness
- Store **counters, not balances** (per-device earned/spent G-counters), so merges are conflict-free:
  merge = max per device entry.
- Other merge rules: max for xp, road `pts` and bests; union for cosmetics and claimed steps; latest
  `updated` for settings and equipped items. Streak takes the higher `n` with the later `last`.
- `uid` + `rev` let a future backend (Firebase, Supabase or PlayFab) do `PUT /save?ifRev=`.
  Game Center / Play Games sign-in can map to `uid` later.

### 5.5 Anti-cheat basics (proportionate: single-player, ads-funded)
1. **Reward maths only in the module.** Games report the raw result, and the module clamps it.
2. **Plausibility caps per game:** max score per second, a minimum run time (5 s, or 3 s per puzzle level),
   max runs per minute. A run that fails gets 0 rewards and goes into `log` silently.
3. **Daily soft caps** on run XP and coins (section 4.1).
4. **Checksum** (`sig` = FNV hash of the JSON + a salt) to deter casual DevTools edits. It's
   **obfuscation, not security**. If it fails, keep the save but mark it `tampered`, so it never enters a
   future leaderboard.
5. **Clock guard** (section 5.3).
6. Anything with real money (IAP receipts) or a public ranking (leagues) must be **checked on a server**
   later. Don't spend effort on local cheating beyond this.

---

## Sources

**Clash Royale**
- https://supercell.com/en/games/clashroyale/blog/release-notes/december-update-2025
- https://supercell.com/en/games/clashroyale/blog/release-notes/october-update-2025
- https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/
- https://supercell.com/en/games/clashroyale/blog/release-notes/march-update-2026/
- https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2026/
- https://supercell.com/en/games/clashroyale/blog/news/new-collection-levels-and-mastery-changes/
- https://supercell.com/en/games/clashroyale/blog/news/chest-experiment-king-tower-levels-1-9
- https://supercell.com/en/games/clashroyale/blog/news/pass-royale-price-changes-2/
- https://support.clashroyale.com/hc/en-us/articles/49484915388443-Pass-Royale
- https://support.clashroyale.com/hc/en-us/articles/50813583030427-What-s-New-June-2026
- https://royaleapi.com/blog/rip-chests-2025-q1-update
- https://royaleapi.com/blog/2025-q4-update-november-2025
- https://www.pocketgamer.com/clash-royale/progression-update/
- https://gamingonphone.com/news/clash-royale-november-2025-update-to-bring-major-progression-overhaul-level-16
- https://gamingonphone.com/news/clash-royale-may-2026-update-to-bring-collection-levels-mastery-rework-and-progression-overhaul/
- https://www.sportskeeda.com/mobile-games/clash-royale-shocktober-2-season-pass-royale-price-rewards-explored

**Brawl Stars**
- https://www.deconstructoroffun.com/blog/why-removing-loot-boxes-in-brawlstars-failed
- https://www.gamedeveloper.com/business/supercell-pulls-loot-boxes-from-brawl-stars-in-favor-of-deterministic-rewards-
- https://supercell.com/en/games/brawlstars/blog/news/important-trophy-season-changes-4
- https://supercell.com/en/games/brawlstars/blog/community/2025-in-review-franks-blog-post
- https://supercell.com/en/games/brawlstars/blog/release-notes/release-notes-august-2026
- https://supercell.com/en/games/brawlstars/blog/news/incoming-changes-to-the-brawl-pass/
- https://clutchpoints.com/gaming/brawl-stars-starr-drops-vs-brawl-boxes-which-one-is-better

**Other meta systems**
- https://naavik.co/deep-dives/royal-match/
- https://medium.com/ironsource-levelup/design-deep-dive-02-royal-match-948f7af96f04
- https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence
- https://sensortower.com/blog/what-royal-matchs-calendar-teaches-about-live-ops-in-2026
- https://candycrush.fandom.com/wiki/Lives
- https://www.fool.com/earnings/call-transcripts/2025/08/06/duolingo-duol-q2-2025-earnings-call-transcript
- https://www.webull.com/news/15392596720296960 (Duolingo Q2 2026 call)
- https://www.pocketgamer.biz/more-than-10-million-duolingo-users-have-a-365-day-streak
- https://www.customerexperiencedive.com/news/duolingos-user-retention-hits-all-time-high-as-app-boosts-stickiness/827499/
- https://www.supercheats.com/subway-surfers/walkthrough/mission-list
- https://sybo.helpshift.com/hc/en/5-subway-surfers/faq/132-daily-events-1685626989
- https://naavik.co/deep-dives/survivorio-archeros-footsteps/
- https://www.deconstructoroffun.com/blog/2025/7/31/habbys-hybridcasual-empire-the-template-that-built-a-powerhouse
- https://mobilegamer.biz/gdc-2025-what-we-can-learn-from-royal-kingdom-capybara-go-hexa-sort-match-mastersand-duolingo/

**Ads and benchmarks** (**[vendor]** = ad or tool vendor)
- https://unity.com/blog/best-practices-for-maximizing-revenue-from-interstitial-ads-in-your-app [vendor]
- https://unity.com/fr/blog/understanding-the-impact-of-rewarded-ads-on-iap-retention-and-engagement [vendor]
- https://developers.facebook.com/documentation/games/monetize/in-app-ads/interstitial-ads
- https://developers.facebook.com/documentation/games/monetize/best-practices
- https://www.pocketgamer.biz/the-key-to-success-how-top-100-downloaded-games-implement-interstitial-ads-and-related-in-app-purchases
- https://rollic.helpshift.com/hc/en/28-knit-out/faq/855-why-am-i-still-seeing-ads-after-purchasing-the-no-ads-option
- https://cas.ai/?p=11384 [vendor]
- https://blog.playio.co/mobile-game-ecpm-benchmarks-2026 [vendor]
- https://blog.playio.co/rewarded-ad-benchmarks-2026 [vendor]
- https://www.applixir.com/blog/rewarded-video-quality-benchmarks-2026-completion-rates-viewability-user-engagement/ [vendor]
- https://appodeal.com/the-mobile-ecpm-report-updated-q4-2024-view [vendor]
- https://appdevelopermagazine.com/mobile-casual-benchmarks-report-2025/ (Appodeal data) [vendor]
- https://gamegrowthadvisor.com/blog/2026-03-17-mobile-game-kpis-benchmarks-2026/
- https://www.pushwoosh.com/blog/optimize-ad-monetization-mobile-game/ [vendor]
- https://www.appsflyer.com/resources/reports/app-marketing-monetization-report-2/ [vendor]
- https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks
- https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game
- https://docs.crazygames.com/resources/midgame-ads-pacing/ (not reachable from the sandbox; worth reading for the web build)
