# Progression and economy (`neon-arcade/progression.js`)

_Task 3 output. The design is in `docs/research/3-progression-economy.md`; this file is the final numbers, the API
and how to wire a game. The binding API is `window.NA` in `docs/CONTRACT.md`. Everything there is implemented
exactly as written; this file only adds helpers._

- **One file**, plain ES2017, no build, no dependencies: `<script src="progression.js"></script>` before page code.
- **Self-test:** serve `neon-arcade/` (`python3 -m http.server 8101`) and open
  `http://localhost:8101/dev/progression-test.html` (134 assertions, prints PASS/FAIL). The test page wipes the
  `na_prog` save and the old keys on its origin, so don't open it on an origin whose save you want to keep.
- All reward maths lives in the module. Games report raw results; the module decides stars (for score games),
  XP, coins, road steps, quests and chests.

---

## 1. Final numbers

### 1.1 Crown level

`xpToNext(L) = round10(50 + 40·(L−1) + 3·(L−1)²)`, rounding half to even (so 325 → 320, as in the research
table). The level is derived from total XP and is never stored. No cap: past 30 the formula keeps going.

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

"Cumulative" is the total XP needed to *reach* that level.

**XP sources**

| Source | XP |
|---|---|
| Run or level finished | `8 + 4·stars` (8–20) |
| First run of the day in a game | ×2 |
| First run ever in a game | +40 instead of ×2 |
| More than 40 runs today | run XP halved |
| Daily quest | 30 each, +60 for all 3 |
| Chest opened | Wooden 10, Silver 25, Gold 60, Royal 150 |
| Road step | 10 |

**Coins per run:** `5 + 3·stars` (5–14), plus bonus-level coins from `extra.bonusCoins` (Smash Fiesta's piñata): up to 60 on the first clear of that level, up to 10 on replays. **Crown level-up reward:** `100 + 20·L` coins; every 5th level adds a
Gold chest, 10 gems and item `lion_crown_<L>`; levels 10/20/30 add `theme_1/2/3`.

### 1.2 Unlock order

| Crown | Game |
|---|---|
| 1 | `slip-lines` |
| 2 | `brick-blitz` |
| 3 | `neon-river` |
| 4 | `party-hill` |
| 5 | `morro-bootcamp` |

`NA.isUnlocked(id)` returns `true` for ids not in this list (e.g. `shatter-blast`), so old pages never lock.

### 1.3 Roads (one per game, 50 steps, 5 zones of 10, 3 road points per step)

Road points never go down. Steps are paid out automatically when reached (no claim button needed), and every
payout is queued in `consumePending()` for the lobby to animate.

| Game | Type | Road points per run | Stars used for XP/coins |
|---|---|---|---|
| `slip-lines` | puzzle | new best stars per level (`level`, or `extra.daily = 'YYYY-MM-DD'` for daily puzzles) | as reported |
| `neon-river` | puzzle | new best stars per `level`; with `level: null` (endless sortie) it scores like a score game (base 3000) | as reported / computed |
| `brick-blitz` | score | stars from score vs target (base T = 2000) | computed |
| `morro-bootcamp` | score | stars from score vs target (base T = 4000) | computed |
| `party-hill` | tower | new highest floor − previous highest floor (`level` = highest floor reached); +1 per 5 new floors if `extra.hints === 0` | `min(3, points)` |

**Score games:** target `T = base · 1.15^floor(step/5)`, i.e. it rises every half zone (×3.5 by the end).
1★ ≥ 0.5·T, 2★ ≥ T, 3★ ≥ 1.6·T. The stars a score game passes are ignored; use `NA.starsFor(game, score)` to
show the same stars the module will award, and `NA.getRoad(game).thresholds` for the three score lines.

**Step rewards (each zone; coins × (1 + 0.25·(zone−1)))**, every step also gives 10 XP:

| Step in zone | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Zone 1 | 40 | 60 | 80 | 120 | Silver chest | 60 | 80 | 100 + 1 gem | 140 | Gold chest + 10 gems + item |
| Zone 2 | 50 | 75 | 100 | 150 | Silver | 75 | 100 | 125 + 1 gem | 175 | Gold + 10 gems + item |
| Zone 3 | 60 | 90 | 120 | 180 | Silver | 90 | 120 | 150 + 1 gem | 210 | Gold + 10 gems + item |
| Zone 4 | 70 | 105 | 140 | 210 | Silver | 105 | 140 | 175 + 1 gem | 245 | Gold + 10 gems + item |
| Zone 5 | 80 | 120 | 160 | 240 | Silver | 120 | 160 | 200 + 1 gem | 280 | **Royal** + 10 gems + `<game>_master_crown` |

Zone items: `<item>_z<zone>` where item is `neon_shades` (Slip Lines), `hard_hat` (Brick Blitz),
`aviator_goggles` (Neon River), `climber_cape` (Party Hill), `paintball_mask` (Morro).

Zone names: Slip Lines: Tangle Town, Knot Alley, Loop Lagoon, Spiral Peak, Gordian Throne. Brick Blitz: Sandbox,
Building Site, Steel Yard, Skyscraper, Demolition Derby. Neon River: Canyon, Delta, Storm, Night, Volcano.
Party Hill: Bottom Steps, Market Row, Lantern Lane, Rooftops, The Party. Morro: Rookie Yard, Stairway, Market
Square, Water Tank, Summit. (Placeholders: rename freely in `GAMES` at the top of the file.)

### 1.4 Currencies

Coins and gems are stored as per-device earned/spent counters (balance = Σearned − Σspent), ready for a
conflict-free cloud merge later. Spend with `NA.spend('coins'|'gems', n)`.

### 1.5 Chests

4 slots. One chest unlocks at a time; the next locked chest starts automatically when the current one is ready
(chained, so time away still counts). Wooden is ready at once. Coins are multiplied by `f = 1 + 0.1·(Crown−1)`.

| Chest | Timer | Coins (× f) | Gems | Cosmetic | XP |
|---|---|---|---|---|---|
| Wooden | 0 | 20–40 | – | 5% Common | 10 |
| Silver | 1 h | 60–120 | 30%: 1 | 15% Common | 25 |
| Gold | 3 h | 200–350 | 2–4 | 40% Common/Rare (50/50) | 60 |
| Royal | 8 h | 600–900 | 8–12 | 100% Rare (70%) / Epic (30%) | 150 |

- **Speed-up:** rewarded `chest_speedup` takes 1 h off the unlocking chest, max 3 per chest (8 per day).
  Gems: `NA.skipChestGems(slot)` costs 1 gem per 10 min left.
- **Lucky spin:** every opening gets 1 free spin, 25% to raise the contents (coins ×1.5, cosmetic one rarity up).
  `NA.extraSpin()` buys 1 more with a rewarded ad (once per opened chest).
- **Chest meter:** 3 runs with ≥1★ earn a chest: Wooden 55%, Silver 35%, Gold 9%, Royal 1%; a Gold is
  guaranteed after 10 meter chests without a Gold or Royal. With all slots full the meter holds at 3/3.
  Chests from roads, quests and Crown levels go to a 10-deep overflow queue when the slots are full.
- **Duplicates:** a cosmetic you own becomes coins (Common 100, Rare 300, Epic 800).
- Cosmetic ids are `cos_<rarity>_<n>` (pools: 30 Common, 18 Rare, 9 Epic) until a catalogue exists.

### 1.6 Daily loop

- **Quests** (3 per day, reset at local midnight; 50 coins + 30 XP each, auto-granted):
  - A: a game played in the last 3 days, "Play 3/5 runs" or "Earn 3/5★" ("Climb N floors" in Party Hill).
  - B: the least-played unlocked game, "Play 2 runs".
  - C: cross-game "Play N different games" (N = min(3, unlocked)), or "Earn 6★ in any game" with 1 game unlocked.
  - All 3: +60 XP and a Silver chest (Gold on streak day 7 of the cycle).
- **Streak:** a day counts when the first quest of the day is done. Calendar (repeats every 7 days):
  100 coins, 150 coins, Silver, 200 coins, 10 gems, Gold, **Royal**. A free freeze at day 7; buy more with
  `NA.buyFreeze()` (300 coins, hold max 2). A missed day uses a freeze per day missed; otherwise the streak
  breaks and can be repaired with `NA.repairStreak()` (rewarded ad) within 48 h, once per 14 days.
  Milestone items `mane_streak_7/30/100/365`.
- **Lion's Gift:** every 4 h, `NA.claimGift()` opens a Wooden chest at once; `NA.claimGiftDouble()` watches an
  ad and opens a Silver instead.

### 1.7 Ads

| Rule | Value |
|---|---|
| Session | a new session starts after 30 min with no API activity |
| Session 1 | rewarded only, no interstitials |
| First interstitial | from lifetime run 6 |
| Frequency | max 1 per 3 runs (`runsSinceInter ≥ 3`) |
| Cooldown | 120 s between interstitials |
| After a rewarded ad | no interstitial for 90 s |
| Daily cap | 6 on install days 1–3, 12 after |
| Remove ads | `NA.setNoAds(true)`: no interstitials; rewarded ads stay |

Rewarded daily caps per placement: `double_reward` 12, `chest_speedup` 8, `hint` 5, `streak_repair` 3, others 20.
A capped call resolves `false` without showing anything.

What the module does itself after a successful rewarded ad: `double_reward` pays the last run's coins again
(once per run), `chest_speedup` −1 h, `extra_spin` one more spin, `streak_repair` restores the streak.
`revive`, `hint` and `refill` only return `true`; the game applies them.

**Dev stub:** a full-screen "AD (placeholder)" overlay for 1.5 s, then `true`. Swap in AdMob/MAX later with
`NA.setAdAdapter({ rewarded: p => Promise<bool>, interstitial: p => Promise })`.

### 1.8 Anti-cheat (light)

- Plausibility: minimum run time 5 s (3 s for a puzzle level or tower run with `level`), a max score per second
  per game (Brick 400, River 600, Morro 2500), max 12 runs per minute. A failing run returns `rejected: '<why>'`,
  pays nothing, and is logged.
- Clock guard: if the clock goes back by more than 5 min, `clockSkew` is set, time stays at the max seen, and
  timers, gifts and day rollover freeze until real time passes it again.
- Checksum: `sig` (FNV + salt). A hand-edited save loads but is flagged `tampered` (obfuscation, not security).
- `durationMs` is optional; without it the time checks are skipped, so always pass it.

### 1.9 Save

- Key `na_prog` (JSON, versioned `v: 1`, `migrations[v]` upgrade in order), copy in `na_prog_bak`. A corrupt
  main save loads from the backup; no localStorage means an in-memory save (`getState().volatile`).
- Every write is synchronous (the games navigate back to the lobby right after a run), then broadcast on
  `BroadcastChannel('na_prog')` (fallback: `storage` event). Each API call first re-reads the save if another
  page wrote it.
- **One-time import** on first load of old keys (left in place, the games still read them):

| Old key | Format | Becomes |
|---|---|---|
| `sl_prog` | `{level, best, stars:{[lvl]:n}}` | Slip Lines per-level stars, best, road points |
| `sl_daily` | `{'YYYY-MM-DD': n}` | Slip Lines daily stars (key `d<date>`), road points |
| `rr_prog` | `{unlocked, stars:[5], best:[5]}` | Neon River per-level stars, best score, road points |
| `mbc_best`, `bb_best` | number | Morro / Brick best; road points = stars that best earns at step 0 |
| `sb_best` | number | kept as `legacy.sb_best` (Shatter Blast is retired) |

  Road steps reached by imported points are paid out once.

---

## 2. API reference

### 2.1 Contract (unchanged from `CONTRACT.md`)

```js
NA.version                         // '1'
NA.reportRun({ game, score, stars, level, durationMs, won, extra })
  // -> { xp, coins, crownLevel, crownUp, road:{game, step, stepsGained, zoneDone, pts, zone},
  //      questsCompleted:[quest], chest:null|{tier}, unlocks:[gameId],
  //      + additions: stars, roadPts, gems, items, steps, firstToday, rejected:null|'too_short'|'score_rate'|'too_many' }
  // xp/coins are totals of everything this run triggered (run, road, quests, crown rewards).
NA.rewarded(placement[, opts])     // -> Promise<boolean>; opts.slot for chest_speedup
NA.interstitial(placement)         // -> Promise<void>; resolves at once when the rules say no
NA.haptic(kind)                    // light|medium|heavy|success|fail; Capacitor Haptics if present, else vibrate
NA.getState()                      // snapshot (a copy), see 2.3
NA.on(event, fn) / NA.off(event, fn)
NA.consumePending()                // [{kind:'run', result}, {kind:'crownUp', level}, {kind:'unlock', game},
                                   //  {kind:'chest', tier}, {kind:'quest', id, text}, {kind:'zone', game, zone},
                                   //  {kind:'streak', n}, {kind:'streakBroken', n}, {kind:'import', rewards}, ...]
NA.isUnlocked(gameId)
NA.settings                        // read-only copy: { sound, music, haptics, leftHanded, reducedMotion }
NA.setSetting(key, value)
```

Events: `change` (state snapshot, after every save, also when another page saves), `reward`
(`{source, coins, gems, xp, chest, item}`), `crownUp` (`{from, to}`), `unlock` (`{game, level}`),
`questDone` (quest), `chest` (`{kind:'new'|'open'|'speedup', ...}`). Additions: `ad` (`{kind, placement}`),
`settings`.

### 2.2 Additions (lobby and games)

| Call | Returns |
|---|---|
| `NA.getRoad(gameId)` | `{game, name, type, pts, step, steps:50, ptsPerStep:3, ptsToNext, zone, zoneNames, best, target, thresholds, rewards:[{step, zone, claimed, coins?, gems?, chest?, item?, xp}]}` |
| `NA.getQuests()` | `[{id, slot:'A'|'B'|'C', game|null, kind, n, p, done, text, reward:{coins, xp}}]` |
| `NA.openChest(slot)` | `null` if not ready, else `{tier, coins, gems, xp, cosmetic, spins:[bool], coinsTotal, crownUp, unlocks}` |
| `NA.speedupChest(slot)` | `Promise<boolean>` (rewarded `chest_speedup`) |
| `NA.skipChestGems(slot)` | gems spent, or `false` |
| `NA.extraSpin()` | `Promise<boolean>`: `true` if the ad spin won |
| `NA.claimGift()` | `null` if not ready, else chest contents (Wooden) |
| `NA.claimGiftDouble()` | `Promise<contents|null>` (ad, Silver) |
| `NA.buyFreeze()` / `NA.repairStreak()` | `boolean` / `Promise<boolean>` |
| `NA.starsFor(game, score)` | 0–3 for score games, `null` otherwise |
| `NA.canInterstitial()` | `boolean` |
| `NA.setNoAds(bool)`, `NA.setAdAdapter({rewarded, interstitial})` | |
| `NA.spend(currency, n)` | `boolean` |
| `NA.xpToNext(L)`, `NA.games` (config copy), `NA.exportSave()`, `NA.importSave(json)` | |
| `NA.debug.reset({importLegacy})` | wipes the save (re-imports old keys only if asked) |
| `NA.debug.grant({xp, coins, gems, chest, item, roadPts:{gameId:n}})` | grant summary |
| `NA.debug.setNow(ms|null)`, `advance(ms)`, `setAdMs(ms)`, `setSpinOdds(p|null)`, `raw()`, `reload()`, `XP_TABLE(n)` | test helpers |

### 2.3 `getState()` shape

```js
{ version, crown:{level, xp, xpInLevel, xpToNext}, xp, coins, gems,
  roads:{ [gameId]: {pts, step, zone, zoneName, best, runs, unlocked, unlockAt} },
  quests:[...], chests:{ slots:[null|{tier, status:'locked'|'unlocking'|'ready', ready, msLeft, ads, adsLeft}],
                         meter, meterMax:3, queued },
  streak:{n, best, last, freezes, today, repairable, brokenN}, gift:{next, ready, msLeft},
  settings, cosmetics:{own, eq}, unlocked:[gameId], ads:{noAds, lifeRuns, interToday, rewardedToday, session},
  day, volatile, tampered, clockSkew, pendingCount }
```

---

## 3. Integration snippets

**Every page**

```html
<script src="progression.js"></script>
<script>
const NA_STUB = { version: '0', reportRun: () => null, rewarded: () => Promise.resolve(false),
  interstitial: () => Promise.resolve(), haptic: () => {}, getState: () => null, on() {}, off() {},
  consumePending: () => [], isUnlocked: () => true, settings: { sound: true, music: true, haptics: true,
  leftHanded: false, reducedMotion: false }, setSetting() {} };
const NA = window.NA || NA_STUB;
</script>
```

**Puzzle game (Slip Lines)**, on level clear or fail:

```js
const res = NA.reportRun({ game: 'slip-lines', level, stars: won ? hearts : 0, score: 0,
                           durationMs: performance.now() - startedAt, won, extra: DAILY ? { daily: DAILY } : {} });
if (res && res.crownUp) NA.haptic('success');
```

**Score game (Brick Blitz / Morro)**:

```js
const stars = NA.starsFor ? NA.starsFor('brick-blitz', score) : 0;   // show before reporting
const res = NA.reportRun({ game: 'brick-blitz', score, stars, level: null, durationMs, won: true });
// results screen: "x2 coins" button
btnDouble.onclick = async () => { if (await NA.rewarded('double_reward')) showCoins(res.coins * 2); };
```

**Revive (game applies it)**: `if (await NA.rewarded('revive')) revivePlayer();`

**Tower (Party Hill)**: `NA.reportRun({ game: 'party-hill', level: highestFloorCleared, stars: 0, score: 0, durationMs, won, extra: { hints: hintsUsed } })`

**Back to the lobby / play again**: `await NA.interstitial('between_runs'); location.href = 'index.html';`

**Lobby**

```js
window.addEventListener('pageshow', () => { for (const e of NA.consumePending()) animate(e); render(NA.getState()); });
NA.on('change', render);
slotEl.onclick = () => { const c = NA.openChest(i); if (c) showReveal(c); else NA.speedupChest(i); };
giftEl.onclick = () => { const g = NA.claimGift(); if (g) showReveal(g); };
```

---

## 4. Not built yet (from the research, deliberately left out)

Lion's Cup weekly event, the cosmetics shop and catalogue, quest reroll, the 5th chest slot for Remove-ads,
per-run caps on revives (the game owns them), and cloud save (the save is already shaped for it).
