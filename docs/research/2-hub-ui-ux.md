# Research 2: Hub UI/UX for Neon Arcade

_Written 2026-12-04. Research only: no game files changed. Pairs with `docs/ROADMAP.md` (Task "Rebuild the lobby")._

**Confidence key.** **[S]** = backed by a cited source. **[O]** = observed common practice or my design judgement; there's no single source, so tune it in playtests. Supercell and King don't publish their UI specs, so the layout descriptions below come from teardowns, patch notes and the public builds. Check them against the live apps before copying anything pixel for pixel.

---

## 0. TL;DR

1. **The home screen is a launcher for one action.** It shows a single huge PLAY button for a recommended game, sitting in the bottom third of the screen where the thumb reaches. The full game grid moves to its own tab. Every top game does this: Clash Royale's Battle button, Brawl Stars' yellow Play button, Royal Match's "Level N" button.
2. **The lion belongs at centre stage**, where Clash Royale shows its arena and Brawl Stars shows the selected Brawler. He reacts to state (a streak, a chest that's ready, a new best), the way Duolingo uses Duo.
3. **Three loops sit on top of the games:** a daily streak, chests (timer slots), and 3 daily quests that push players into *different* games. The quests are what turn one game into a 5–10 minute session.
4. **Illustrated 3:4 portrait thumbnails**, in the style of `hill.webp`, replace the emoji orbs. Each card shows best/progress plus a thin road-progress bar.
5. **First session: be playing in under 10 s.** No login, no tutorial screen, no ads. Launch straight into the first game, then land on home with a reward.
6. **Juice is a spec, not a vibe:** 80–150 ms press feedback, 250–350 ms screen transitions, a 600–900 ms coin flight with staggered coins and a counter tick. Haptics go on every reward and every PLAY press.
7. **Store-review risk:** bundle every game inside the binary and make the shell feel app-like. Apple 4.2 (minimum functionality) and 4.7 (mini-games not in the binary) are the guidelines to respect.

---

## 1. Teardowns

### 1a. Single-game reference apps

| App | Layout / nav | Main PLAY CTA | Currencies, chests, quests | Mascot / character | What keeps people tapping |
|---|---|---|---|---|---|
| **Clash Royale** | Portrait. Top bar: level and XP, gold, gems. Centre: the current **arena** art. Bottom tab bar (Shop · Cards · **Battle** · Clan · Events), Battle in the middle. Popups are not full-screen, so players keep their bearings **[S: Rookies]**. 2025 update: tab redesign plus a game-mode switcher next to Battle **[S: Sportskeeda, Supercell June 2025]** | Big yellow **Battle** button, centre-bottom, directly above the tab bar: the dominant element **[S: GameGrin]** | Chests show in slots under Battle with their timers. The original design had 4 slots and 3–8 h timers, and a notification fires when a chest is ready **[S: Game Developer 2016]**. Dec 2025: "Daily Battle Rewards" view on home and Lucky Chests with tap-to-upgrade drama **[S: Supercell Dec 2025, RoyaleTracker]**. **Trophy Road** is a long horizontal road of arenas and rewards **[S: Supercell Trophy Road notes]** | The King and the troops emote. The character appears in rewards and loading, not as a tour guide | The chest timer is an appointment mechanic. Trophy Road always shows "next reward at X". Every tap has a satisfying sound and a bounce |
| **Brawl Stars** | Portrait in menus, landscape in battle. Centre stage is the **selected Brawler**, shown with rank, power and trophies **[S: Samurai Gamers]**. Shortcut buttons sit compartmentalised around the edges; the centre stays clear **[S: Medium "what makes it great"]** | Big bright yellow **Play** button bottom-right (thumb), with the event/mode picker to its left **[S: Pratt IxD critique]** | Currencies across the top. Quests and pass progress are shown on home **[S: Samurai Gamers]**. Starr Road and Mastery were later moved off home into the Brawler collection **[S: playnews.gg]**, which shows home being *de-cluttered* over time | Your Brawler *is* the mascot: idle animation, and a reaction when tapped | Mode rotation timers. Pass XP bar "almost there". New-Brawler unlock moments |
| **Royal Match** | Home is the castle area (King Robert). Bottom tab bar, with event bubbles stacked along the left and right edges and currencies on top **[O]** | One **"Level N"** button, bottom-centre. Live events also progress through that same Play button instead of separate modes **[S: Funovus]**. On retries the objective screen is skipped **[S: ironSource LevelUp]** | Stars earned in levels → castle tasks. The UI routes the player to the upgrade screen automatically when they can afford a task **[S: Funovus]** | **King Robert** is in the ads, the castle and the fail screens. He is comedic and vain, close to our lion's brief | The thin meta (play → stars → decorate) and a "one more level" tempo with zero friction |
| **Candy Crush Saga** | A vertically scrolling **saga map** of level nodes. Events sit on the side rails. Leaderboard friends appear *on the map* with no extra clicks **[S: UX Collective]**. Critiques: some tasks take too many clicks, and settings are split across sub-menus **[S: UX Collective, TNW]** | Tap the current node → pre-level popup with Play | Lives, boosters and gold bars along the top edge. Events (streak chests and so on) on the rails | Tiffi and Mr Toffee in story beats | Bright constant feedback, cascades, sound **[S: dev.to]**, and the map's visible "next" node |
| **Subway Surfers** | Home *is* the runner's start pose on the track. Buttons around the edges **[O]** | "Tap to play" anywhere, so zero precision is needed **[O]**. The UI is described as extremely simple **[S: gameworldobserver]** | Coins and keys on top. Missions/multiplier, a daily challenge and season hunt tokens. Big banners on returning to the menu **[S: gameworldobserver]** | Jake and the crew. Character and board are the cosmetic hook | Missions raise the score multiplier, daily letters, and the instant restart |
| **Duolingo** | Home is a **vertical winding path** of lesson nodes (since Nov 2022) **[S: Duolingo blog]**. Top bar: streak flame, gems (tap → shop), hearts/energy. Bottom tab bar **[S: Duolingo help / screensdesign]**. A 2025–26 "Energy" system replaces hearts in the free tier **[S: AOL/Yahoo]** | The next path node pulses with a "START" tooltip. The whole home screen points at one node | Streak, gems, XP leagues, daily quests, streak freeze | **Duo** is everywhere: reacting on the path, in notifications, and in celebrations. The milestone redesign made the streak *celebratory*, with an animated Duo cheering at milestones **[S: Duolingo streak milestone blog]** | The streak runs on loss aversion **[S: renascence, desirabilitylab]**. Mascot notifications became a meme **[S: TechCrunch]**. Streak freeze softens the punishment |

### 1b. Multi-game hubs

| Hub | Structure | First screen / featured | Continue / recency | Lessons for us |
|---|---|---|---|---|
| **NYT Games app** (redesigned 2024–25) | Moved from crossword-first to a **hub for all games**, with a Games tab holding the daily puzzles, archives and packs **[S: TechCrunch, Axios]** | **Personalised greeting**, then today's puzzles as cards. New card design shows **progress per game** **[S: TechCrunch]** | Cards surface puzzles you haven't finished **[S: citybiz]** | Daily cadence plus progress on every card. The old design "inadvertently obscured other games", which is the risk if one game dominates the hub |
| **Apple Games app (iOS 26) / Arcade** | 4 tabs: **Home · Arcade · Play Together · Library** **[S: MacRumors]** | Editorial rows | A **Continue Playing** row is core to Home **[S: Apple dev "Games app"]** | "Continue" is the #1 row. A Library tab exists for the full catalogue |
| **Netflix Games** | Games is *not* a bottom tab. It's a **"Mobile Games" row** on Home plus a top shortcut. Android once had a Games tab; on iOS it was a row only, partly over App Store "app store inside an app" concerns **[S: Netflix help, TechCrunch]** | Rows of key art | n/a | Game key art (illustrated, not icons) carries discovery. The App Store policy risk is real (see §5) |
| **Facebook Instant Games** | Gaming tab plus Messenger threads. Discovery runs on social and tournaments, and active games are favoured **[S: Meta Discovery doc]** | n/a | Recently played | **Load in under 3 s** (and under 5 s on 3G). Initial bundle **under 3 MB** ideally, 5 MB max. Show load progress. The game must work if ads fail **[S: Meta player-journey, performance, quality docs]** |
| **WeChat mini-games** | Entry via search, the "Games" section and the **recently used** list. Swipe down from the top of chat to reach recent mini-programs **[S: TechNode 2018, Alipay design doc]** | Friends-playing / featured | Recency list in order of use. Alipay adds long-press → remove **[S: Alipay doc]** | Recency is the main re-entry path. Friends' scores are social proof |
| **Gamezop / Playhop (Yandex Games) / GAMEE** | Big catalogue portals: Gamezop is embedded in 9,000+ partner apps **[S: Gamezop]**. Yandex Games is a "one stop launcher" catalogue **[S: App Store listing]** | Category rows, "new" panels updated daily **[S: Games Hub listing]** | Recently played row | These are *catalogues* (hundreds of games, generic thumbnails, low loyalty). We have 5–6 games: be a **Clash-style hub with a meta**, not a portal. I found no detailed public teardown of their home screens |
| **Talking Tom (My Talking Tom Friends 2 / World)** | The character house *is* the hub. Mini-games are reached from rooms and objects. Coins from mini-games pay for pet care and cosmetics **[S: App Store listing, PocketGamer.biz]** | The characters | n/a | Mini-games feed one shared currency. Fans asked for "characters, freedom, mini-games" **[S: PocketGamer.biz]**. Our lion is that character |

**Shared pattern across the winners:**
- Bottom tab bar of 4–5 items, with the main play tab in the centre.
- Currencies in a top bar; tapping one opens the shop.
- A character or arena at centre stage.
- **One** dominant PLAY in the bottom third.
- Timers and "almost there" progress bars visible on home.
- Events docked on the side rails as small round badges.

---

## 2. Hub-specific patterns

**Which game to show first (the "hero" game on home).** **[O]** Use a simple deterministic ranking. Evaluate it at launch and again after every return to home:
1. A quest is incomplete and its game is ready → the game that completes the quest. This nudges variety.
2. Else the **last played** game, if it was played in the last 24 h ("Continue").
3. Else a **game not played in the last 3 days**, with a "Try" or "New" tag.
4. Else the daily featured game (rotates by date).

Show the hero as a large card with an illustrated thumbnail above PLAY. A small "swap" chevron cycles the hero. *Never* show all games at equal weight on home (Hick's law: decision time grows with the number of options; highlight a recommended default **[S: Laws of UX, LogRocket]**).

**Continue where you left off.** **[S: Apple Games app "Continue Playing"; WeChat/Alipay recency]** Keep `arcade_last` (it already exists) and add per-game `lastPlayedAt`, plus the level or road step. PLAY on the hero deep-links to the right level (`river-run.html?level=3`), not to the game's title screen.

**Featured / daily game.** Today's puzzle (Slip Lines daily) becomes a **Daily card** on home with a streak flame. The calendar tab content moves *into* the Road/Profile area. NYT shows the daily cadence works for a hub **[S: TechCrunch]**.

**Unlock gating.** **[O, consistent with Clash Royale arenas and the ROADMAP Crown level]**
- Ship with 3 games open and **gate the 4th and 5th behind Crown level 2–3**, reached within the first 1–2 sessions.
- Gating creates a goal and a "new game!" moment, and it reduces day-1 choice.
- Don't gate longer than about 2 sessions: these are free games, and the player can see them.
- A locked card shows its art greyed, with a lock and "Crown 3" plus a progress pip. It stays tappable and opens a preview with the lion saying "Soon, my loyal subject".

**New-game badges.** Show a "NEW" ribbon until the game is played once, then a "NEW LEVELS" badge when content updates. Add a **red dot** on the Games tab while any NEW badge is unseen. Cap it to one badge type per card.

**Avoiding choice paralysis.**
- Home shows **1 hero, plus at most 2 quest shortcuts**.
- The Games tab shows the full grid (5–8 games) with a sort order of continue → quests → new → rest.
- Cut each card's description to under 6 words. The art should do the explaining.

---

## 3. First-time user experience (FTUE)

- **Target: first meaningful input in under 10 s from cold start.**
  - The Meta Instant Games bar is load in under 3 s, show progress, and keep the initial bundle under 3 MB **[S: Meta]**.
  - "The first thing players touch should be the core mechanic" **[S: GameAnalytics FTUE]**.
  - "Take them straight to what drew them to your game" **[S: Unity FTUE tips]**.
- **Recommended flow [O]:**
  1. Splash (the lion roars, ≤1.5 s, hidden behind the asset load).
  2. **Straight into the easiest game** (Slip Lines level 1 or Shatter Blast), with the lion's speech bubble giving one instruction ("Tap the line!").
  3. Win.
  4. Coins fly. Land on home with the first chest in a slot.
  5. A quest tooltip points at a *second* game.
- **Tutorial-less onboarding:** use the first level as the tutorial, with a pointing hand or ghost finger after 3 s idle. Introduce systems one at a time over sessions 1–3: chests (session 1), quests (session 1, after game 2), shop (Crown 2), road (Crown 3) **[S: PocketGamer.biz "add tutorials later"; Unity]**.
- **Deferred sign-up:** play as a guest with local save. Offer Google Play Games / Game Center sign-in *after* a meaningful investment (Crown 3 or a 3-day streak), framed as "Protect your progress" **[S: MAF, Overwolf: show value before login]**.
- **Consent:** the UMP/GDPR and ATT prompts are unavoidable before personalised ads. Show them **after** the first game, not on cold launch, as long as no ad is requested before then **[O; verify with the ad-stack research]**.
- **First ad:**
  - **No ads in session 1's first 3–5 minutes.**
  - The first *offered* rewarded ad is "double chest coins" after game 2. Rewarded ads are opt-in, so they can come early.
  - First interstitial no earlier than game 3 or session 2, only at natural breaks (after the score screen) **[S: Google Play natural-break guidance]**. Respect AdMob's "no more than one interstitial per two user actions" **[S: AdMob]**.
  - **App-open ads:** never on the first launch. Show only after several opens, only from a loading screen, never right before or after another ad, and skip the ad if the content is ready first **[S: AdMob app-open docs]**.

---

## 4. Juice and feel: concrete starting specs **[O unless cited; tune by playtest]**

The Material 3 easing/duration tokens are used as a sane baseline **[S: M3 token implementations]**:
- emphasized-decelerate `cubic-bezier(.05,.7,.1,1)` for entering
- emphasized-accelerate `cubic-bezier(.3,0,.8,.15)` for exiting
- durations from 50 ms to 1000 ms

| Moment | Spec |
|---|---|
| Button press | On `pointerdown`: scale .94 with translateY 3px, shadow collapse, **80 ms**. Release: overshoot `cubic-bezier(.34,1.56,.64,1)` **160 ms**. Haptic *light* plus a "tick" sound on **down**, not up |
| PLAY press | As above, then a **haptic medium**, a whoosh sound, and the hero thumbnail zooms to full screen (shared-element, **300 ms**, emphasized-decelerate) while the game loads underneath |
| Tab switch | Crossfade plus 12 px slide, **220 ms**. Icon bounce 1.0→1.15→1.0 at **240 ms**. Haptic *selection* |
| Modal / popup | Backdrop fade 150 ms. Card scale .85→1 with overshoot, **280 ms**. Not full-screen, so players keep their bearings **[S: Rookies on Clash Royale]** |
| Coin reward | 8–12 coin sprites (cap 10–12 **[S: MarbleMaze devlog]**) burst from the source with a random radial offset (**120 ms**). Then they fly along a **Bezier arc** to the counter, **staggered 30–40 ms** apart, **550–750 ms** each, ease-in-out cubic. The counter **starts ticking when the first coin lands** **[S: MarbleMaze]**, counts up over 400–600 ms, and pulses scale 1.2 for 120 ms on each landing. Play a rising-pitch "tink" per coin (+1 semitone per coin, capped) and a light haptic per 3 coins. Separate the press spark from the value reveal by ~80 ms **[S: dev.to "reward moment"]** |
| Chest open | 1) The chest lands in the centre and wobbles (anticipation, 400 ms). 2) The player **taps** it: each tap shakes it, flashes, and may **upgrade its tier**, Clash Royale Lucky Chest style **[S: RoyaleTracker]**. 3) Lid burst with light rays and particles, haptic *heavy*. 4) Items reveal one by one, **≤350 ms each**, rare items get +300 ms and a colour flash. Total **under 4 s**, and any tap skips to the summary. If players tap to skip, the reveal is too long **[S: N3twork card-reveal]** |
| New best / level up | Screen-edge glow, confetti for 1.2 s, lion "victory pose" animation, crown counter rolls. Show a share button only on milestones |
| Streak | Flame grows at 3/7/30/100 days. The lion's milestone celebration copies Duolingo's milestone pattern **[S: Duolingo streak blog]** |
| Idle mascot | A breathing loop. A blink every 3–6 s at random. Tapping the lion gives a random vain quip with a bounce (a cheap delight loop) |

- **Haptics:** short and discrete, tied to events, with a toggle in Settings. The game must still be fine without them **[S: Apple HIG Playing haptics]**. In Capacitor, use `@capacitor/haptics` (impact light/medium/heavy, selection, notification).
- **Sound:** keep separate SFX and music toggles. The UI SFX set is tick, whoosh, coin tink, chest thud, fanfare. Keep each under 30 KB (OGG/M4A). Unlock the Web Audio context on the first tap.
- **Reduced motion:** keep the existing `prefers-reduced-motion` handling and also add an in-app toggle. In reduced-motion mode, collapse the coin flight to a counter tick.
- **Restraint:** juice should echo the core gameplay. Screen shake is for specific moments only **[S: GameAnalytics juice]**.

---

## 5. Mobile-specific details

- **Thumb zones:** 49% of users hold the phone one-handed; most interactions are thumb-driven **[S: Hoober/UXmatters, Smashing]**. Put PLAY, the tab bar and claim buttons in the **bottom 40%**. Put currencies, settings and the profile in the top bar: they're read-mostly, so a stretch is fine. Put nothing important in the top corners.
- **Tap targets:** at least **44×44 pt** for frequent controls; 28×28 pt only for minor menus **[S: Apple HIG game controls]**. Android: 48×48 dp. Leave ≥8 px between targets. PLAY should be ≥64 pt tall and ≥70% of the screen width.
- **Safe areas:**
  - `viewport-fit=cover` plus `env(safe-area-inset-*)` are already used. Keep them, and pad the tab bar and top bar with them.
  - Android 15+ (targetSdk 35) draws edge-to-edge by default. Test that the WebView reports insets; if not, use a safe-area plugin or set CSS vars from native **[O: verify during Capacitor wrap]**.
- **One hand / portrait lock:** lock to portrait in the Capacitor config, the Android manifest (`screenOrientation="portrait"`) and the iOS Info.plist. All games must fit 9:16 to 9:21. Allow no horizontal scroll on home.
- **Performance budgets for an HTML5 hub in a WebView [O, anchored on Meta targets]:**
  - Cold start to interactive home in **under 2.5 s** on a mid-range Android device (for example a 2021 Samsung A-series).
  - Lobby HTML+CSS+JS **under 150 KB** gzipped. Each game loads lazily on demand.
  - **Thumbnails:** WebP/AVIF at 2× of a ~180×240 pt card, so **360×480 px, ≤45 KB each**. `hill.webp` is 900×1350 and **330 KB**: export a cropped thumbnail version.
  - Mascot: a **Rive** file (typically tens of KB) or a sprite atlas under 300 KB.
  - Hold **60 fps** on home: animate only `transform` and `opacity` **[S: Capgo animation guide]**.
  - **Avoid on Android WebView:** `backdrop-filter: blur` on large fixed bars, `background-attachment: fixed`, huge animated `box-shadow`/`filter: drop-shadow` stacks (the current lobby uses all of these), and full-screen CSS gradients that repaint every frame. Android WebView is where jank shows up **[S: Capacitor GitHub discussion #3899]**.
  - Profile on a real device (Android Studio Profiler, `chrome://inspect`). The updatable WebView version matters more than the OS version **[S: Capgo]**.
- **Offline:** bundle the fonts locally. The current page pulls Google Fonts from the network, which fails offline and costs a request on cold start. Ship every game inside the app binary.
- **Store risk (important):**
  - Apple 4.2 says an app must be "beyond a repackaged website", and 4.2.2 rules out "a collection of links".
  - 4.7 covers HTML5 mini-games **not embedded in the binary**. It carries extra duties: content index, reporting, age-gating, no native API exposure without permission **[S: Apple App Review Guidelines]**. Reviewers have rejected apps whose "primary purpose" was offering HTML5 games **[S: Apple dev forums]**.
  - **Mitigation:** embed all games in the binary, and make the shell clearly app-like (native haptics, Game Center, offline play, a meta layer, a mascot). Never download new games remotely without the 4.7 machinery.
  - 4.3 (spam / "indistinguishable" apps) is another reason the original mascot and art matter.

---

## 6. Proposal for our hub

### 6a. Information architecture (5 tabs, Clash-style, PLAY in the centre)

`SHOP · GAMES · [ PLAY ] · ROAD · ME`

| Tab | Contents |
|---|---|
| **PLAY** (default, centre, raised button) | The home screen: lion, hero game, chests, quests, streak |
| **GAMES** | The full grid of illustrated cards. Locked or new games. Daily puzzle card. Sorted continue → quest → new |
| **ROAD** | The Crown road: one vertical Trophy-Road-style track of account levels and rewards (unlocks, lion outfits, chests). Per-game roads open from each game card |
| **SHOP** | Daily free gift, coin bundles via rewarded ads, lion cosmetics, lobby themes, Remove Ads (IAP) |
| **ME** | Profile and stats, streak calendar (the current Calendar view moves here), achievements, settings (sound, music, haptics, reduced motion, language, privacy/consent, restore purchase) |

This matches the ROADMAP's "Home / Games / Road / Shop / Profile" with one change: Home is relabelled PLAY and moved to the centre, as Clash Royale does with Battle.

### 6b. Home screen wireframe (portrait, ~390×844 pt)

```
┌───────────────────────────────────────────┐ ← safe-area top
│ (👑12)▓▓▓░░  XP      🪙 1,240 [+]   ⚙      │  top bar 52pt: Crown lvl + XP bar, coins→shop, settings
│ 🔥 6-day streak   ·   ◷ Daily puzzle ●     │  status strip 28pt (taps → Daily / streak)
├───────────────────────────────────────────┤
│ ◉ event   ┌──────────────────────┐   ◉ 2x  │  side rails: round 48pt event badges
│ ◉ gift    │                      │   ◉ new │
│           │   🦁  LION (Rive)    │         │  stage ~34%: lion idle, speech bubble
│           │  "Bow before your    │         │  ("Your chest is ready, peasant!")
│           │   champion of fun!"  │         │
│           └──────────────────────┘         │
│ ┌───────────────────────────────────────┐ │
│ │ ┌────────┐ MORRO BOOT CAMP      ⟳swap │ │  hero card ~132pt
│ │ │ hill   │ Level 4 · Best 12,400     │ │  thumbnail 3:4, best, road bar
│ │ │ .webp  │ ▓▓▓▓▓▓░░░ 3/5 to reward   │ │
│ │ └────────┘ QUEST: score 5,000 here ✓ │ │
│ └───────────────────────────────────────┘ │
│ ╔═══════════════════════════════════════╗ │
│ ║               ▶  PLAY                 ║ │  PLAY 72pt, ≥80% width, gold, 3D bottom shadow
│ ╚═══════════════════════════════════════╝ │
│ Quests 1/3  [Slip 3 lvls ▓▓░][Blast ░░░] →│  quest strip 44pt (tap a chip → that game)
│ [🎁 READY ] [🎁 2:14:07] [🎁 —  ] [ + ad ] │  4 chest slots 72pt (ready slot glows/bounces)
├───────────────────────────────────────────┤
│  🛒SHOP   🎮GAMES   ( ▶ PLAY )   🛣ROAD  👤ME │  tab bar 64pt + safe-area bottom
└───────────────────────────────────────────┘
```

- PLAY, the quests, the chests and the tabs all sit in the bottom ~45% of the screen (the thumb zone).
- The lion and the hero art are the emotional top half.
- Home **never scrolls**.

### 6c. Game card spec (Games tab; the hero card is a horizontal variant)

| Part | Spec |
|---|---|
| Size | 2-column grid, gap 12. Card ≈ 171×268 pt on a 390 pt screen. Radius 20 |
| Thumbnail | **3:4 portrait illustration**, full-bleed top, ~171×228 pt (export 360×480 WebP, ≤45 KB). Style per `hill.webp`: sunny, saturated, one readable scene, depth. The same art doubles as store screenshots and ad creative. A bottom gradient fades into the card colour |
| Title | Lilita One 20/22, white, 2 px dark outline/drop shadow. Overlaid at the bottom-left of the art |
| Stat line | "BEST 12,400", "LEVEL 7", or "★ 11/15", in Rubik 900 12, gold. "NOT PLAYED YET" in muted |
| Road bar | 6 pt bar plus "3/5 → 🎁". The fill uses the game's accent. A pulse when the next reward is 1 step away |
| Badges (top-right, max 1) | NEW (cyan) · CONTINUE (gold) · QUEST (pink, with a tick count) · 🔒 Crown N (grey) |
| States | Locked: 60% desaturate plus a lock and progress to unlock. Pressed: scale .96, 80 ms |
| Tap | Opens the game directly at its resume point. Long-press or "i" opens the per-game road |

### 6d. Screen list

1. Splash / loader (lion roar, progress bar)
2. Consent (UMP), then ATT pre-prompt (iOS), shown after the first game
3. Home / PLAY
4. Games grid
5. Game page (in-game, with the shared pause card plus LOBBY via `lobby.js`)
6. Results screen (shared component: score, best, coins flight, ×2 rewarded button, Next / Lobby)
7. Chest open
8. Quests sheet
9. Crown Road
10. Per-game road (sheet)
11. Daily puzzle / streak calendar
12. Shop
13. Profile / stats / achievements
14. Settings
15. Level-up / unlock-new-game celebration
16. Offline / ad-failed fallbacks
17. Rate-us prompt (after a win in session 3+)

### 6e. Design tokens: evolving the neon look

Keep the night-synthwave base (players can tell it apart in the store). Add a **warm "royal" accent** for the lion, gold and PLAY, and **solid 3D buttons** in the Clash/Brawl style instead of glow-only outlines.

```css
:root{
  /* surfaces */
  --bg-0:#0b0420; --bg-1:#160838; --bg-2:#22104f; --card:#1d0a3c; --card-hi:#2b1460;
  --line:rgba(255,255,255,.12); --scrim:rgba(6,2,18,.72);
  /* brand neon (kept) */
  --pink:#ff3dbb; --cyan:#2ff3ff; --violet:#8b5cff;
  /* royal / lion (new) */
  --gold:#ffd84a; --gold-deep:#e0a400; --gold-shadow:#8a5a00; --mane:#ff8a1f; --ruby:#ff3b5c;
  /* states */
  --ok:#3dff9a; --warn:#ffb020; --danger:#ff4d6d; --muted:#a99bd6; --text:#ffffff;
  /* type (bundle fonts locally) */
  --font-display:'Lilita One',Rubik,system-ui,sans-serif;
  --font-ui:Rubik,system-ui,sans-serif;
  --fs-hero:44px; --fs-h1:32px; --fs-h2:24px; --fs-h3:20px; --fs-body:16px; --fs-small:13px; --fs-micro:11px;
  /* spacing (4pt grid) */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px;
  /* radii */
  --r-chip:999px; --r-sm:10px; --r-md:16px; --r-lg:20px; --r-xl:28px;
  /* depth: solid "toy" shadows, cheap to render */
  --sh-btn:0 5px 0 var(--gold-shadow);                    /* 3D button */
  --sh-card:0 6px 0 rgba(0,0,0,.35);
  --sh-glow-pink:0 0 18px rgba(255,61,187,.45);           /* use sparingly, static only */
  --sh-glow-cyan:0 0 18px rgba(47,243,255,.45);
  --stroke-title:0 2px 0 #1a0630;                          /* text outline-ish */
  /* motion */
  --dur-press:80ms; --dur-fast:160ms; --dur-base:240ms; --dur-screen:300ms; --dur-reward:650ms;
  --ease-out:cubic-bezier(.05,.7,.1,1); --ease-in:cubic-bezier(.3,0,.8,.15);
  --ease-pop:cubic-bezier(.34,1.56,.64,1);
  /* sizes */
  --tap-min:44px; --tabbar-h:64px; --topbar-h:52px; --play-h:72px;
}
```

Button recipe: a gold gradient (`#ffe98a → #ffc21a`), dark-brown text (#3a2200), and `--sh-btn`. On press, `translateY(4px)` and shrink the shadow to 1px. Secondary buttons are cyan with a #0f6b8a shadow (as `.playtoday.cleared` does today).

### 6f. Current `index.html`: keep vs change

**Keep**
- Palette (`--bg`, pink, cyan, gold) and the Lilita One + Rubik pairing.
- `viewport-fit=cover` with safe-area padding.
- The `prefers-reduced-motion` check.
- The bottom tab bar concept.
- Per-game `--c1/--c2` accent colours, which carry over to the road bars and gradients.
- The `best()` readers per game and `arcade_last`, which feed the new hero logic.
- The pageshow re-render (bfcache returns).
- The streak computation and the calendar, which move to ME/Daily.
- `lobby.js`'s in-card LOBBY button, which becomes a shared results/pause component.

**Change**
- Emoji `.art` orbs → **illustrated 3:4 thumbnails**.
- The big "NEON ARCADE" logo header (~25% of the screen) → a compact top bar with Crown, coins and settings. The brand moves to the splash.
- A grid of 5 equal cards on home → **lion + hero card + PLAY + quests + chests**. The grid moves to the GAMES tab.
- 2 tabs → **5 tabs**, with a raised centre PLAY.
- Descriptions → a stat line plus a road bar.
- Add NEW/CONTINUE/QUEST/LOCK badges with priority rules.
- Remove the Google Fonts CDN link and self-host the fonts.
- Remove `backdrop-filter`, `background-attachment: fixed` and the stacked `drop-shadow` filters on the large elements. Bake the synthwave floor into a static WebP background.
- Replace the hover styles (no hover on touch) with pointerdown press states plus haptics.
- Add a shared progression module (`progression.js`, per the ROADMAP) so home reads one save object instead of 5 ad-hoc localStorage keys.
- `color-mix()` needs Chrome 111+ / Safari 16.2+, so precompute the colours for older WebViews.

---

## Sources

- GameGrin, Clash Royale UI: https://www.gamegrin.com/articles/what-can-online-apps-learn-from-clash-royales-user-interface
- The Rookies, Clash Royale UX breakdown: https://discover.therookies.co/2020/02/24/game-design-ux-best-practices-detailed-breakdown-of-clash-royale/
- Game Developer, Deconstructing Clash Royale: https://www.gamedeveloper.com/business/deconstructing-clash-royale
- Supercell, Trophy Road: https://supercell.com/en/games/clashroyale/blog/release-notes/new-update-feature-enter-the-trophy-road
- Supercell, June 2025 update: https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/
- Supercell, December 2025 update: https://supercell.com/en/games/clashroyale/blog/release-notes/december-update-2025
- Supercell, March 2026 update: https://supercell.com/en/games/clashroyale/blog/release-notes/march-update-2026/
- Sportskeeda, Clash Royale summer 2025: https://opera.sportskeeda.com/mobile-games/clash-royale-summer-update-2025-game-mode-switcher-trophy-road-rework
- RoyaleTracker chest simulator: https://royaletracker.gg/chest-simulator
- Pratt IxD, Brawl Stars critique: https://ixd.prattsi.org/2025/02/design-critique-brawl-stars/
- Brawl Stars, what makes it great: https://medium.com/swlh/brawl-stars-what-makes-it-great-3861dfb169fb
- Samurai Gamers, Brawl Stars main menu: https://samurai-gamers.com/brawl-stars/main-menu-guide/
- playnews.gg, Starr Road change: https://www.playnews.gg/en/guides/brawl-stars-brawler-shooting-range-replaces-the-starr-road-the-6-costs-the-17-odds-and-the-6-caps
- Funovus, Royal Match: https://funovus.com/blogs/royal-match-dominates-match-3-what-can-all-designers-learn
- ironSource LevelUp, Royal Match deep dive: https://medium.com/ironsource-levelup/design-deep-dive-02-royal-match-948f7af96f04
- Naavik, Royal Match: https://naavik.co/digest/royal-match-finding-success-through-iteration/
- Deconstructor of Fun, Royal Match: https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey
- UX Collective, Candy Crush UX: https://uxdesign.cc/does-candy-crush-have-a-good-ux-3c1a865d24e
- TNW, Candy Crush UX: https://thenextweb.com/news/what-designers-can-learn-from-candy-crushs-brilliant-ux
- dev.to, Candy Crush UX lessons: https://dev.to/lobyloyloy/ux-design-lessons-from-candy-crush-saga-d7j
- Game World Observer, Subway Surfers analysis: https://gameworldobserver.com/2016/06/24/subway-surfers-gameplay-analysis
- Duolingo, new home screen: https://blog.duolingo.com/new-duolingo-home-screen-design
- Duolingo, streak milestone design: https://blog.duolingo.com/streak-milestone-design-animation
- Screensdesign, Duolingo screens: https://screensdesign.com/apps/duolingo-language-lessons/?av=4243&id=862&vt=1
- Renascence, Duolingo behavioural design: https://www.renascence.io/journal/duolingo-customer-experience-how-behavioral-design-drives-retention
- TechCrunch, Duolingo gamification: https://techcrunch.com/?p=2145036
- AOL, Duolingo Energy: https://www.aol.com/news/duolingo-bringing-energy-language-learning-120004759.html
- TechCrunch, NYT Games redesign: https://techcrunch.com/?p=2675705
- Axios, NYT Games: https://www.axios.com/2024/01/29/wordle-nyt-games-news-media-layoffs
- citybiz, NYT Games redesign: https://www.citybiz.co/?p=529342
- Apple, Games app (developer): https://developer.apple.com/games-app/index.html
- MacRumors, iOS 26 Games app: https://www.macrumors.com/guide/ios-26-games-app/
- Netflix Help, games on mobile: https://help.netflix.com/en/node/121442
- TechCrunch, Netflix games on iOS: https://techcrunch.com/?p=2231338
- Meta, Instant Games player journey: https://developers.facebook.com/documentation/games/overview/player-journey
- Meta, Instant Games performance: https://developers.facebook.com/documentation/games/build/game-performance
- Meta, Instant Games quality guidelines: https://developers.facebook.com/documentation/games/launch/reviews/quality-guidelines
- Meta, Instant Games discovery: https://developers.facebook.com/documentation/games/acquire/discovery
- TechNode, WeChat mini-games: https://technode.com/2018/08/01/wechat-mini-games-li-qing/
- Alipay, Service Center design doc: https://miniprogram.alipay.com/docs/miniprogram/design/service-center
- WeChat, mini-game design guidelines: https://developers.weixin.qq.com/minigame/en/design/
- Gamezop: https://business.gamezop.com/about-us
- Yandex Games (App Store): https://apps.apple.com/us/app/id1614060184
- PocketGamer.biz, Outfit7 / Talking Tom Friends 2: https://www.pocketgamer.biz/outfit7-on-growing-a-global-ip-with-the-next-era-of-my-talking-tom-friends-2
- My Talking Tom Friends (App Store): https://apps.apple.com/us/app/id1473424857
- Laws of UX, Hick's law: https://lawsofux.com/hicks-law/
- LogRocket, Hick's law: https://blog.logrocket.com/ux-design/using-hicks-law-help-users-make-decisions
- GameAnalytics, FTUE tips: https://gameanalytics.com/blog/tips-for-a-great-first-time-user-experience-ftue-in-f2p-games
- Unity, 10 FTUE tips: https://unity.com/how-to/10-first-time-user-experience-tips-games
- PocketGamer.biz, first-time user experience: https://www.pocketgamer.biz/first-impressions-count-creating-the-ultimate-first-time-user-experience
- MAF, FTUE mistakes: https://maf.ad/en/blog/ftue-mistakes/
- Overwolf, FTUE guidelines: https://dev.overwolf.com/ow-native/guides/product-guidelines/onboarding/ftue
- AdMob, app open ads (Android): https://developers.google.com/admob/android/app-open
- AdMob, app open ads (Help): https://support.google.com/admob/answer/9341964
- AdMob, interstitial guidance: https://support.google.com/admob/answer/6201362?hl=en
- Google Play, interstitial / natural-break policy: https://support.google.com/googleplay/android-developer/answer/12271244
- MarbleMaze, Bezier currency animations: https://sstyles93.github.io/blogs/mmgs_bezier
- dev.to, the reward moment: https://dev.to/patilrb/the-reward-moment-is-the-product-43h6
- GameAnalytics, game juice: https://www.gameanalytics.com/blog/squeezing-more-juice-out-of-your-game-design
- N3twork, card reveal choreography: https://medium.com/n3twork/choreographed-emotion-6-steps-to-a-great-card-reveal-ux-a6e6bb8487dd
- Material Components, motion: https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- Apple HIG, game controls: https://developer.apple.com/design/human-interface-guidelines/game-controls
- Apple HIG, playing haptics: https://developer.apple.com/design/human-interface-guidelines/playing-haptics
- Apple HIG, designing for games: https://developer.apple.com/design/human-interface-guidelines/designing-for-games
- UXmatters (Hoober), how users hold devices: https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- Smashing, one-hand mobile design: https://smashingmagazine.com/2020/02/design-mobile-apps-one-hand-usage/
- Smashing, the thumb zone: https://smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users
- Capgo, Capacitor animation performance: https://capgo.app/blog/ultimate-guide-to-animation-performance-in-capacitor-apps/
- Capacitor GitHub discussion #3899: https://github.com/ionic-team/capacitor/discussions/3899
- Apple, App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple dev forums, HTML5 games (4.7): https://developer.apple.com/forums/thread/117933
- DEV Community, Apple 4.7 update: https://dev.to/arshtechpro/apples-guideline-47-update-what-every-developer-hosting-html5-mini-apps-must-know-90
