# Research 6: Packaging, stores, ads, money and launch timeline

_Researched 2026-12-04 for the Neon Arcade hub (`neon-arcade/`, about 1.5 MB, static HTML5, canvas and matter.js)._

**How to read this:** **[V]** marks a vendor blog or report: a company selling a related product or service.
**[est]** marks my own estimate, triangulated from the cited data rather than quoted from a source. Check every
price and policy in the live console before you pay or submit, because they change often.
Some sites (appsflyer.com, substack) could not be fetched from this session, so those figures come from
search snippets only.

---

## TL;DR

| Decision | Recommendation |
|---|---|
| Wrapper | **Capacitor 8** for both stores. A TWA works on Play only and can't use AdMob. Cordova still works, but its ecosystem keeps shrinking. |
| iOS without a Mac | **Codemagic free tier** (500 macOS M2 minutes a month for personal accounts). Plus a used iPhone for testing. Ionic Appflow is closed to new customers. |
| Ads | **AdMob alone at launch** (`@capacitor-community/admob`, which has UMP and ATT built in). Add AppLovin MAX or LevelPlay mediation only once you have scale; neither has an official Capacitor plugin. |
| Audience | **Target 13+ (general audience), not kids.** This keeps you out of the Play Families program and COPPA. The pistol game pushes the rating up anyway. |
| Other stores | Do Play and the App Store first. Then add Galaxy Store (free, low effort). Use web portals (CrazyGames, GameDistribution) as a funnel for single games. Skip Amazon, Huawei and Aptoide at first. |
| Budget | Lean about **$150–450**. Recommended about **$1.8–3k**. Growth about **$12–20k** in year 1. |
| Paid UA | Paid installs **don't pay back** for an ads-only casual hub in the US. Spend UA money only to *measure* the soft launch, and grow organically. |
| ETA | About **11–12 weeks** from "games ready" to global launch, including the 14-day Play closed test and a 4–5-week soft launch. |

---

## 1. Packaging HTML5 as native apps (2026)

| Option | iOS | Android/Play | Native ads (AdMob) | IAP "Remove ads" | Status in 2026 | Verdict |
|---|---|---|---|---|---|---|
| **Capacitor 8** (Ionic) | Yes (WKWebView) | Yes | Yes: `@capacitor-community/admob` v8 (UMP methods built in) | Yes: RevenueCat Capacitor SDK or `cordova-plugin-purchase` | Active. v8 shipped on 2025-12-08 with built-in edge-to-edge support (SystemBars) for Android 16 / API 36 | **Recommended** |
| Cordova | Yes | Yes | Older community plugins (admob-plus and others), maintained less | `cordova-plugin-purchase` | Still maintained, but the ecosystem is shrinking and Capacitor can run most Cordova plugins anyway | Only if you are already on it |
| TWA (Bubblewrap / PWABuilder) | **No** | Yes | **No.** The content is a website, so you'd need AdSense H5 Games Ads, a closed beta that requires approval | Play Billing through the Digital Goods API (more work) | Fine for a pure PWA | Not for this project |
| Paid wrappers (Median.co, etc.) | Yes | Yes | Varies | Varies | Higher risk of an Apple 4.2 rejection | No |
| Tauri 2 mobile | Yes | Yes | No mature ad plugin | Few options | Young | No |

**Why Capacitor:** one codebase for both stores, first-class AdMob, UMP and ATT support, and assets
bundled in the binary (Apple requires the core game to ship inside the app). It also carries over to Galaxy Store and other Android stores.

### Building iOS without a Mac

| Service | Price | Notes |
|---|---|---|
| **Codemagic** [V] | **Free: 500 macOS M2 minutes/month** (personal accounts only, 1 concurrent build). Pay as you go: $0.095/min (M2) | Handles code signing through the App Store Connect API key and uploads to TestFlight. A Capacitor iOS build takes about 8–15 min [est], so roughly 30–60 builds a month for free. **Pick this.** |
| GitHub Actions macOS | $0.062/min for the standard macOS runner after the price cut on 2026-01-01. Free in **public** repos | Private repos draw on your plan's included minutes, and macOS minutes are expensive. You need fastlane plus manual signing setup. Good backup. |
| Ionic Appflow | **No new customers since Feb 2025.** End of life at the end of 2027 | Not an option. Capawesome Cloud [V] markets itself as the replacement (from $9/mo). |

You still want **a real iPhone** (a used one is fine) to test WebView performance and audio, plus TestFlight. A Mac is never strictly needed.

### App size and offline assets

- The game folder is about 1.5 MB. All assets go into Capacitor's `webDir`, so the app is **fully offline** apart from ads.
- **[est]** Android AAB download is about 6–12 MB (Capacitor shell, Google Mobile Ads SDK and UMP). iOS is about 15–30 MB. Both are well under any limit.
- Do not load game code remotely. Apple guideline 2.5.2 (self-contained bundle) and the 2020 HTML5 notice require the core features to be inside the binary. Live-update services (Capgo, Capawesome) exist [V]. Use them only for bug fixes, never to add new games without review.

### WebView performance pitfalls (matter.js and canvas)

| Pitfall | Fix |
|---|---|
| Android System WebView varies by device. Low-end phones (common in soft-launch countries) run JS physics 3–5× slower | Cap the physics step and body count. Use a fixed-timestep accumulator. Test on a $100 Android phone. |
| High-DPI canvas (DPR 3) burns fill rate | Clamp `devicePixelRatio` to 2 or less, or 1.5 on low-end phones. |
| 120 Hz ProMotion and 90 Hz Android break frame-based timing | Use delta-time everywhere. |
| iOS WebAudio is muted until a user gesture | Unlock the audio context on the first tap. Keep SFX short and pre-decoded. |
| iOS can evict `localStorage` and IndexedDB | Store progression with `@capacitor/preferences` (native storage). |
| GC hitches mid-run | Pool objects. Avoid allocating inside the game loop. |
| Bounce, overscroll, long-press callouts, text selection, pinch-zoom | Use `overscroll-behavior:none`, `user-select:none`, `-webkit-touch-callout:none`, a viewport with `user-scalable=no`, and the Capacitor config. |
| Android 16 edge-to-edge (forced for API 36) | Capacitor 8 SystemBars plus `env(safe-area-inset-*)` and the `--safe-area-inset-*` CSS variables. |
| Interstitial or rewarded ads pause the WebView | Pause the game loop and audio on the ad's show and dismiss events. Resume on `appStateChange`. |

---

## 2. Store review risk and policy

### Apple App Store

| Rule | Risk for us | How to pass |
|---|---|---|
| **4.2 / 4.2.2 Minimum functionality** ("not sufficiently different from a mobile browsing experience") | **The main risk** for any WebView app | Make it obviously an app: a native splash and icon, haptics (`@capacitor/haptics`), **Game Center leaderboards and achievements**, offline play, no browser chrome, no external links in the core flow, local notifications for daily chests, a "Remove ads" IAP and Restore Purchases, and the progression and meta layer. In review notes, say "all 5 games bundled offline, Game Center, IAP". |
| **4.7 HTML5 mini apps and games** (updated Nov 2025 to name HTML5 and JS mini games explicitly) | 4.7 covers software **not embedded in the binary**: hosts that download or stream third-party mini games. One forum rejection: "offering HTML5 games appears to be the primary purpose". | Bundle every game in the binary, write it yourself, load nothing remotely, and present it as **one game with a shared meta** (account level, chests, quests), not as a "portal". The Mini Apps Partner Program doesn't apply to you. |
| 2.5.2 self-contained | Remote code | Keep everything local (see above). |
| 4.3 Spam / copycat | Clone mechanics with generic art | Original art and a mascot help. |
| Age rating (new system: 4+, 9+, **13+, 16+**, 18+; questionnaire required since 2026-01-31) | Pistols aimed at human cutouts | Answer honestly. "Infrequent/mild realistic violence" probably lands at **13+**, possibly 16+. |
| EU DSA **trader status** | You must declare it to sell in the EU. A trader's address and phone are shown publicly | Plan for this, for example with a business address. |
| Privacy | Nutrition label, privacy manifest (the SDKs ship one), ATT | See section 3. |

Review times: Apple says 90% of submissions are reviewed in under 24 h. Trackers in 2026 show about 14 h waiting plus about 1.5 h in review, with slower spells. **Budget 1–3 days per submission, plus a week for a possible 4.2 rejection round.**

### Google Play

| Item | Requirement (Dec 2026) |
|---|---|
| **Target API** | New apps and updates must target **Android 16 (API 36)** since **2026-08-31** (extensions to 2026-11-01 are over). Capacitor 8 targets 36. |
| **Closed test (new personal accounts)** | Accounts created after 2023-11-13 need **at least 12 testers opted in continuously for the last 14 days** before applying for production. Google then reviews the production request (allow about 7 days [est]). Dropping below 12 may reset the clock (secondary sources). **Organization accounts are exempt** but need a D-U-N-S number, which can take up to about 30 days. |
| **Families policy** | Only applies if the target audience includes under-13s. With a 13+ target and a T rating you **don't need** Families self-certified ad SDKs. **Watch out:** a cute mascot and a cartoon style can make Google decide the app "may unintentionally appeal to children", so keep the store listing teen-styled and choose 13+ (or 16+ to be safe because of the pistol game). |
| **Data Safety form** | AdMob collects and shares: device or other IDs (advertising ID), approximate location (from IP), app interactions, diagnostics, all "shared for advertising". Declare the `AD_ID` permission. Google publishes AdMob's own disclosure guide, so copy it. |
| **IARC content rating** | Realistic handguns aimed at human-shaped cutouts, with no blood: PEGI says 12 covers only *non-realistic* violence toward human-like characters, and realistic-looking violence is 16+. **Expect PEGI 12–16, ESRB Teen, USK 12–16 [est].** Answer "realistic weapons" truthfully, because a misrepresented rating gets the app pulled. Making the guns stylized, neon or paintball-coloured and the targets clearly paper could lower it. |
| Developer verification | All Play developers are being verified (ID). The 2026-09-30 enforcement in BR, ID, SG and TH affects **sideloaded** apps, including Aptoide and other third-party stores. A verified Play account covers you. |
| Monetized personal accounts | Expect your name and, for monetizing personal accounts, contact details to be shown on the listing (check in the console). |

---

## 3. Ads tech

| | **AdMob** (+ mediation) | **AppLovin MAX** | **Unity LevelPlay** |
|---|---|---|---|
| Capacitor plugin | **`@capacitor-community/admob`**: mature, v8 for Capacitor 8, banner, interstitial and rewarded, UMP built in | **None official.** You'd write a native bridge | Community `capacitor-levelplay-ads` v0.1.x (about 1.2k downloads), **immature** |
| Mediation | AdMob mediation with adapters (AppLovin, Unity, Meta, etc.), but each adapter has to be added natively | Strongest in-app bidding for games | Strong for games. ironSource Ads is being sunset into Unity |
| Payout | Threshold about **$100** (by currency), balance finalised on the 20th, **paid around the 21st of the following month** | **$100**, Net 15 (around the 15th of next month) | Unity terms: **within 60 days** of month-end, threshold set per account |
| Verdict | **Start here** | Later, once you reach about 10k DAU | Later |

**Consent and tracking checklist**
- **GDPR / UK / Swiss:** Google's UMP form, built into the plugin as `requestConsentInfo`, `showConsentForm` and `showPrivacyOptionsForm`. AdMob requires a certified CMP for EEA and UK traffic. Add a "Privacy options" button in Settings.
- **iOS ATT:** add `NSUserTrackingUsageDescription`. Show the UMP **IDFA explainer** first, then the ATT prompt, which appears once per install. If the user declines, ads still serve without IDFA, at lower eCPM.
- **SKAdNetwork / AdAttributionKit:** add Google's SKAdNetwork IDs (plus the mediation partners' IDs) to `Info.plist`. This affects demand quality, not your own attribution.
- **COPPA:** the amended rule took effect on 2025-06-23 and **compliance was due 2026-04-22**. As a **general-audience 13+ app** that does not target kids, you have no COPPA duties beyond not knowingly collecting data from under-13s. If you target kids, or run a mixed audience (an age gate plus non-personalised ads only for under-13s), you'd need Families-certified SDKs only, `tagForChildDirectedTreatment`, much lower eCPM, and extra legal exposure. **Don't.**
- Ad rules for the roadmap: rewarded ads first, interstitials only after session 2–3 with a frequency cap, and never mid-run. Avoid banners during gameplay.

---

## 4. Other stores and channels

| Channel | Revenue share / fees | Requirements | Worth it? |
|---|---|---|---|
| **Samsung Galaxy Store** | No signup fee. **80/20** for games and IAP since 2025-05-15 | Same APK. Samsung review takes about 1–2 weeks [est] | **Yes, after launch** (low effort, Galaxy devices) |
| **Huawei AppGallery** | Games 70/30 outside China (Unity UDP FAQ, undated) | No Google Play Services. **AdMob doesn't work properly on HMS devices**, so you'd need Petal Ads and HMS IAP | Low priority |
| **Amazon Appstore** | Closed on non-Amazon Android devices on **2025-08-20**. Still on **Fire tablets and Fire TV** only | Fire OS, no Google Play Services | Skip (Fire tablets only, weak ads) |
| Xiaomi GetApps | Not verified | International developer console | Skip for now |
| Aptoide | Not verified | Open store. Affected by Android developer verification | Skip |
| **CrazyGames** | Ad revenue share via SDK. €100 minimum, paid monthly. The split isn't published (a 2026 jam used 60% of ads) | **Basic Launch** needs no SDK and pays nothing, but tests CTR and playtime. Full Launch needs the SDK | **Yes, as a free test and funnel** for single games (Slip Lines, Brick Blitz) |
| **Poki** | **50/50** on Poki-brought traffic. Web-exclusive deal of 5 years (some pages say 7). Non-exclusive deals pay a flat fee | Curated. Small initial download (about 8 MB target) | Apply with your best single game. Check whether the exclusivity is web-only |
| **GameDistribution** | Developer share is **33% of net**, €100 threshold, paid within 60 days | Their SDK. Syndicated to thousands of sites | Easy reach, low revenue |
| Y8 | Not verified | — | Optional |

**Web portals as a funnel:** run each game on CrazyGames Basic Launch first. It gives free, real-player CTR and playtime data while the app is in closed test.
Portals generally don't allow aggressive "download our app" links, so treat them as *revenue plus validation*, not an install pipe.

**Alternative stores and billing (EU DMA, US rulings): not relevant for you.**
- Apple, US: since the 2025 Epic contempt ruling, US apps may link out to web payments. Apple, EU: since 2026-10-01 there is a 5% Core Technology Commission for alternative distribution.
- Google, US: the Epic settlement allows external links and alternative billing for a fee. The Play Catalog Access program for third-party stores started 2026-07-22.
- For an ads-first game with one $2.99 "Remove ads" item, the store fee is only **15%** (Apple Small Business Program and Google's 15% on the first $1M). A web checkout (about 3% + $0.30, plus VAT handling, plus support) saves cents and adds legal and tax work. **Use native IAP.**

---

## 5. Finance

### 5a. Itemised year-1 costs (USD)

| Item | Lean | Recommended | Growth |
|---|---|---|---|
| Google Play account (one-off) | 25 | 25 | 25 |
| Apple Developer Program (per year) | 99 | 99 | 99 |
| Build service (Codemagic) | 0 (free tier) | 0–60 | 120–300 |
| Art and mascot | 0–50 (self-made, CC0 packs) | 400–900 (mascot sheet, icon, 6–8 poses, store art) | 2,000–4,000 (+ animation set, 10+ promo stills) |
| Sound and music | 0 (CC0: Kenney, freesound) | 50–200 (SFX pack + licensed loops) | 600–1,500 (custom music + SFX) |
| Test devices | 0 (own phone + friends) | 250–400 (used iPhone, ~$100 Android) | 600–900 (+ second low-end Android, iPad) |
| Domain + static hosting (privacy page) | 0–12 | 12 | 12 |
| Privacy policy / terms | 0 (free generator) | 0–120/yr (Termly / iubenda-type) [est] | 500–1,000 (lawyer review) |
| Analytics | 0 (Firebase / GameAnalytics free) | 0 | 0–600 |
| Store creatives / video | 0 (self-made) | 0–150 (editing tools) | 500–1,500 (creator UGC) |
| Soft-launch UA (measurement) | 0–200 | 600–1,200 | 6,000–10,000 |
| **Total** | **≈ $125–450** | **≈ $1.8–3k** | **≈ $12–20k** |

**[est]** The art, sound and device prices are typical Fiverr or ArtStation and used-market ranges, not quotes.

### 5b. 2026 benchmarks (treat these as order-of-magnitude)

**CPI (casual / hybrid-casual), mostly [V] reports**

| Region | Android | iOS | Basis |
|---|---|---|---|
| US | $0.8–2.5 [est] | $2–5 (US iOS hyper-casual $1.96, the lowest genre) | AppsFlyer Q3 2026 [V] |
| Other tier-1 (UK, DE, CA, AU, Nordics) | $0.5–1.8 [est] | $1.5–4 [est] | About 60–80% of US |
| LATAM (BR, MX) | $0.10–0.40 [est] | $0.5–1.5 [est] | — |
| SEA (PH, ID, VN, TH, MY) | $0.05–0.30 [est] | $0.4–1.2 [est] | PH is the classic cheapest volume test |
| Global casual | $0.14 | $1.41 | Liftoff 2025 [V] via Statista |
| Global hybrid-casual | $0.95 (blended) | | Adjust [V] |

**Retention (GameAnalytics 2026, all genres):** D1 median about **22%** (top 10% about 40%). D7 median about **3.5–4%** (top 25% about 6–7%).
Retention fell again in 2025. → The roadmap's targets (D1 40%, D7 15%, D30 6%) are **top-decile**. Use them as stretch goals.

**Ad monetisation:**
- US eCPM (Appodeal Q4 2024 [V]): rewarded **$16–20**, interstitial **about $14**, banner **under $1**. SEA and LATAM eCPMs are about 5–10× lower.
- Blended **ARPDAU for ads-only casual is about $0.01–0.05** worldwide (secondary blog [V]). Tier-1 with strong rewarded usage can reach $0.08–0.15 [est].

### 5c. LTV versus CPI model

LTV = cumulative active days per install × ARPDAU. The active days come from a log-log interpolated retention curve, anchored on D1, D7 and D30 and extended past D30 at the D7–D30 slope.

| Scenario | D1 / D7 / D30 | Active days by D30 / D180 / D365 | ARPDAU tier-1 Android | **LTV D180** | ARPDAU SEA/LATAM | **LTV D180** |
|---|---|---|---|---|---|---|
| Conservative | 25 / 6 / 1.5% | 2.4 / 3.3 / 3.6 | $0.03 | **$0.10** | $0.008 | **$0.03** |
| Base | 35 / 12 / 4% | 3.8 / 6.5 / 7.9 | $0.06 | **$0.39** | $0.015 | **$0.10** |
| Good | 45 / 18 / 7% | 5.2 / 10.4 / 13.6 | $0.10 | **$1.04** | $0.03 | **$0.31** |

Add "Remove ads" IAP: about 0.5–1% of users × $2.99 × 0.85 ≈ **+$0.01–0.03 per install** [est].

**When does paid pay back?**
- **US and tier-1 (CPI $0.8–2.5):** never in Conservative or Base. In Good it pays back only around D180–D365, and only if CPI is at most about $1.0.
- **SEA and LATAM (CPI $0.05–0.30):** Base breaks even around D180 only at the very bottom of the CPI range. Good pays back in about 60–120 days at CPI ≤ $0.20.
- **Conclusion:** use paid UA only to buy *measurement* (about 1–2k installs per test country). Scale paid only if soft-launch D7 is above 15% **and** ARPDAU is above $0.08 in tier-1. Otherwise grow organically.

### 5d. Cheapest good soft-launch countries (2026)

| Goal | Countries | Why |
|---|---|---|
| Tech, retention and volume (cheap) | **Philippines** (both stores), Malaysia, Indonesia or Vietnam (Android) | Lowest CPIs, English (PH, MY), low-end devices test performance |
| LATAM behaviour, Android-heavy | **Brazil** or Mexico | Cheap, large; needs Portuguese or Spanish store text |
| Tier-1 monetisation proxy | **Canada**, Australia, New Zealand (or the Nordics) | Behave like the US/UK. CPIs have risen because "everyone tests there" (PocketGamer.biz, 2026) |

Suggested plan: **PH + BR on Android, PH + CA on iOS.** Add a small CA Android test in week 3 of the soft launch.

### 5e. Zero-budget organic growth (with evidence)

| Tactic | Evidence | Do this |
|---|---|---|
| **ASO** | Play listing experiments and Apple Product Page Optimization are free A/B tools | Put keywords in the title and short description ("arcade", "mini games", "offline games"). The first 2 screenshots show gameplay with a caption. Test the icon with the mascot's face. Localise for PH, BR, MX and DE. |
| **TikTok, Shorts, Reels with the mascot** | TikTok's own case studies [V]: Eatventure got 1.75M of 3.26M launch installs organically; HOMA's "Clean It" got 2.5M installs in 6 months by riding a trend. Short-form is the dominant indie channel (Indie Hackers) | Post 1 clip a day, 9–15 s, hook in the first second ("only 1% clear this"). The mascot reacts to fails. Repost one clip to all 3 platforms. Pin the store link. Use trending sounds. |
| **Reddit** | r/WebGames, r/playmygame, r/IndieGaming, r/AndroidGaming, r/iosgaming allow self-promotion within their rules | Post a playable web link (portal or itch.io) first, then the app. Use the 10:1 rule (comment more than you post). |
| **Web portals** | CrazyGames Basic Launch is free; GameDistribution syndicates widely | Free traffic and data. The brand carries over to the app. |
| Cross-promo inside the hub | — | Daily quests across games (already in the roadmap). |
| Press and curators | — | Email indie mobile curators (PocketGamer, TouchArcade-type sites, YouTube "best offline games" lists). |

### 5f. Tax and payment pointers (owner's country unknown)

- **Tax forms:** Apple, Google and AdMob each ask for US tax info. Non-US individuals file a **W-8BEN** and claim treaty benefits to reduce the 30% US withholding on US-source income. US individuals file a W-9.
- **VAT/GST:** Apple and Google act as merchant of record for **IAP** and collect VAT/GST in most countries. **Ad revenue is a B2B service income** in your own country, so local VAT/registration rules may apply.
- **Payouts:** paid to a bank account (wire or EFT). Each network has a minimum: AdMob about $100, AppLovin $100, Apple has a per-currency minimum, web portals €100. Expect **first cash 6–9 weeks after the first impression.**
- **Business:** many countries require registering as a sole trader or self-employed once you have income. A business address also covers Apple's EU **DSA trader** disclosure. Get one session with a local accountant before launch.

---

## 6. Week-by-week launch timeline (from "games ready")

| Week | Google Play | App Store | Other |
|---|---|---|---|
| **W1** | Create the account (ID verification takes about 1–3 days). Capacitor wrap, AdMob test IDs, UMP, `AD_ID`, Data Safety, IARC | Enroll as an individual (about 1–2 days). Codemagic signing. Game Center and IAP products | Privacy policy page. Store art. Recruit 15–20 testers (friends, r/AndroidClosedTesting, tester-swap groups) |
| **W2** | Internal test. **Closed test starts (day 0 of 14)** with 15 or more testers | TestFlight external (beta review about 1 day) | CrazyGames **Basic Launch** of 1–2 single games |
| **W3** | Closed test, day 7–14. Bug fixes, performance on a low-end Android | Fix TestFlight feedback. Submit **v1.0 for review**, limited to the soft-launch countries | Start the daily TikTok/Shorts cadence |
| **W4** | Day 14 done → **apply for production access** (Google review takes about 1–7 days) | Review takes 1–3 days. Allow +1 week if rejected under 4.2 | Read the portal CTR and playtime data |
| **W5** | **Soft launch** live in PH + BR | **Soft launch** live in PH + CA | Small UA test ($300–600) to get about 1k installs per platform |
| **W6–W7** | Cohort 1 D7 readout. Weekly update (each update takes hours to a day on Play, 1–2 days on Apple) | Same | Tune ad frequency and the order of the rewarded placements |
| **W8–W9** | Cohort D14 and early D30 readout. Second UA burst in CA for monetisation | Same | — |
| **W10** | **Go/no-go gate:** D1 ≥ 35%, D7 ≥ 12%, crash-free ≥ 99.5%, ARPDAU on target | Same | Localise the store listing |
| **W11** | Final polish build, production ads, store listing experiment | Submit the global build | Galaxy Store submission (review about 1–2 weeks) |
| **W12** | **Global launch** | **Global launch** | Launch posts on Reddit and TikTok. Apply to Poki and GameDistribution |

The **critical path** is the 14-day closed test plus production review (about 3–4 weeks), followed by soft-launch D7/D14 cohorts (about 4–5 weeks).
- **Fastest possible path:** about 5–6 weeks to global (skip the soft launch). Not advised.
- **Realistic:** **about 12 weeks**, which means a global launch around early March 2027 if the games are ready by mid-December 2026.

---

## Sources

**Packaging and build**
- https://ionic.io/blog/announcing-capacitor-8
- https://capacitorjs.com/docs/updating/8-0
- https://capawesome.io/blog/whats-new-in-capacitor-8-4-0/ [V]
- https://docs.codemagic.io/billing/pricing/ [V: own pricing]
- https://codemagic.io/pricing
- https://docs.github.com/en/billing/reference/actions-runner-pricing
- https://github.blog/changelog/2026-01-01-reduced-pricing-for-github-hosted-runners-usage/
- https://www.techzine.eu/news/devops/137396/github-bends-to-criticism-and-delays-paid-self-hosting-of-runners/
- https://ionic.io/blog/?p=6282 (Appflow discontinued for new customers)
- https://capawesome.io/compare/ionic-appflow/ [V]
- https://capgo.app/blog/admob-gdpr-consent-capacitor/ [V]
- https://socket.dev/npm/package/@capacitor-community/admob
- https://www.pkgstats.com/pkg:capacitor-levelplay-ads
- https://support.google.com/adsense/answer/9959170 (H5 Games Ads)
- https://developers.google.com/ad-placement/docs/beta

**Apple**
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/news/?id=ey6d8onl (Nov 2025 guideline update, 4.7)
- https://developer.apple.com/news/?id=01212020a (HTML5 apps notice)
- https://developer.apple.com/programs/mini-apps-partner/
- https://developer.apple.com/forums/thread/117933 (4.7 "embedded in the binary")
- https://developer.apple.com/forums/thread/704430 (4.2 rejection example)
- https://developer.apple.com/support/upcoming-requirements/requirement-20260131a (age ratings)
- https://www.macrumors.com/2025/07/25/apple-overhauls-app-store-age-ratings/
- https://bitrise.io/blog/post/app-store-review-times [V]
- https://thenextweb.com/news/apple-eu-app-store-fees-dma-core-technology-commission
- https://www.macrumors.com/2025/07/22/app-store-eu-changes-accepted/

**Google Play**
- https://support.google.com/googleplay/android-developer/answer/11926878 (target API)
- https://developer.android.com/google/play/requirements/target-sdk
- https://support.google.com/googleplay/android-developer/answer/14151465 (12 testers / 14 days)
- https://www.androidauthority.com/google-play-app-testing-requirement-3510580
- https://support.google.com/googleplay/android-developer/answer/12918983 (Families self-certified ads SDK)
- https://support.google.com/googleplay/android-developer/answer/9893335 (Families policy)
- https://support.google.com/googleplay/android-developer/answer/188189 (content ratings / IARC)
- https://www.pegi.info/what-do-the-labels-mean
- https://support.google.com/android-developer-console/answer/16561738 (developer verification)
- https://support.google.com/googleplay/android-developer/answer/15582165 (US Epic changes)
- https://www.macrumors.com/2025/11/05/google-epic-games-antitrust-settlement
- https://www.macrumors.com/2026/07/15/google-third-party-app-stores/

**Ads and privacy**
- https://support.google.com/admob/answer/2772208 (AdMob payment timing)
- https://support.google.com/admob/answer/2772140
- https://support.applovin.com/en/max/faq/faq-applovin-monetization-payment
- https://unity.com/legal/monetization-services-terms-of-service
- https://support.google.com/admob/answer/10115027 (IDFA explainer)
- https://developers.google.com/admob/ios/privacy/idfa
- https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule
- https://www.toyassociation.org/PressRoom2/News/2026-News/updated-coppa-rule-requirements-take-effect-april-22.aspx

**Other stores and portals**
- https://developer.samsung.com/sdp/news/en/2025/03/13/new-revenue-share-model-for-galaxy-store
- https://api-udp.unity.com/partners/HuaweiAppGallery
- https://developer.amazon.com/apps-and-games/blogs/2025/02/upcoming-changes-to-amazon-appstore-for-android-devices-and-coins-program
- https://techcrunch.com/2025/02/20/amazon-is-shutting-down-its-app-store-on-android/
- https://docs.crazygames.com/requirements/intro/
- https://docs.crazygames.com/faq/
- https://sdk.poki.com/deals
- https://playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share/ [V: competitor]
- https://app.cinevva.com/guides/publish-game-crazygames [V]

**Benchmarks and marketing**
- https://info.liftoff.ai/2025-casual-gaming-apps-report [V]
- https://www.statista.com/statistics/1241651/global-cpi-casual-gaming-apps-genre-platform
- https://www.appsflyer.com/?p=549948 (Q3 2026 benchmarks) [V]
- https://gamedevreports.substack.com/p/adjust-gaming-app-insights-report [V: Adjust]
- https://investgame.net/wp-content/uploads/2026/01/2026-01-20-Mobile_retention_benchmarks_2026.pdf (GameAnalytics) [V]
- https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game [V]
- https://gamegrowthadvisor.com/blog/2026-03-17-mobile-game-kpis-benchmarks-2026/ [V, unverified ARPDAU]
- https://appodeal.com/the-mobile-ecpm-report-updated-q4-2024-view [V]
- https://maf.ad/en/blog/mobile-ads-ecpm/ [V]
- https://www.pocketgamer.biz/soft-launch-is-changing-in-2026-how-and-where-should-you-release-your-game
- https://gamegrowthadvisor.com/blog/2026-06-25-soft-launch-market-selection-2026-guide/ [V]
- https://ads.tiktok.com/business/en/inspiration/lessmore-we-are-warriors [V: TikTok]
- https://houseofmarketers.com/lessmore-eatventure-tiktok-app-case-study/ [V]
- https://ads.tiktok.com/business/en-US/inspiration/homa-clean-it [V: TikTok]
- https://www.indiehackers.com/post/I5QnJacIiUcdqrmnjCHm
