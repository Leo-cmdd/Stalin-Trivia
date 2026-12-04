# Shared contract for all build tasks (wave 1)

Working defaults (owner can change later, keep them easy to swap):
- **Working app name: "Roarcade".** Store it in ONE constant (`APP_NAME` in `neon-arcade/brand/brand.js`).
  Never hard-code it elsewhere.
- **Mascot: King Leo, a vain disco king (lion).** See `docs/research/1-brand-mascot.md`.
  Until real art exists, use the placeholder SVGs in `neon-arcade/brand/`.
- **Game ids:** `slip-lines`, `neon-river`, `morro-bootcamp`, `brick-blitz`, `party-hill`.
- **Shatter Blast** (`shatter-blast.html`) is being replaced by **Party Hill** (`party-hill.html`).
  Leave the old file in place; the lobby simply stops listing it.

## File ownership (parallel work: touch ONLY your files)

| Task | Owns |
|---|---|
| Brand | `neon-arcade/brand/**`, `docs/BRAND.md` |
| Progression | `neon-arcade/progression.js`, `docs/PROGRESSION.md`, `neon-arcade/dev/progression-test.html` |
| Hub | `neon-arcade/index.html`, `neon-arcade/lobby.js`, `neon-arcade/hub/**` |
| Airplane | `neon-arcade/river-run.html`, `neon-arcade/river-assets/**` |
| Party Hill | `neon-arcade/party-hill.html`, `neon-arcade/party-hill/**` |

Do not commit or push; the coordinating session commits. Do not publish artifacts.

## Runtime API: `window.NA` (implemented by `progression.js`)

Every page loads `<script src="progression.js"></script>` (path relative to `neon-arcade/`) BEFORE its own code.
Games must still run if the file is missing: `const NA = window.NA || NA_STUB;` with a tiny inline stub.

```js
NA.version                         // '1'
NA.reportRun({ game, score, stars, level, durationMs, won, extra })
  // stars: 0–3 for this run; level: level/sector/floor number or null
  // returns { xp, coins, crownLevel, crownUp:bool, road:{game, step, stepsGained, zoneDone},
  //           questsCompleted:[...], chest:null|{tier}, unlocks:[gameId...] }
  // Also queues the same result for the lobby to animate later.
NA.rewarded(placement)             // -> Promise<boolean>. true = reward granted.
  // Dev stub: shows a 1.5 s "AD (placeholder)" overlay, then resolves true. Later swapped for AdMob.
NA.interstitial(placement)         // -> Promise<void>. Applies frequency caps internally; may do nothing.
NA.haptic(kind)                    // 'light'|'medium'|'heavy'|'success'|'fail' (navigator.vibrate fallback)
NA.getState()                      // read-only snapshot (crown, xp, coins, gems, roads, quests, chests, streak, settings)
NA.on(event, fn) / NA.off(event, fn)
  // events: 'change', 'reward', 'crownUp', 'unlock', 'questDone', 'chest'
NA.consumePending()                // lobby: returns queued run results not yet animated, then clears them
NA.isUnlocked(gameId)              // bool
NA.settings                        // { sound, music, haptics, leftHanded, reducedMotion } get/set via NA.setSetting(k, v)
```

Ad placements (strings): `revive`, `double_reward`, `chest_speedup`, `hint`, `refill`, `extra_spin`,
`streak_repair`; interstitials use `between_runs`.

## Look and feel
- **Palette:** "Neon Royal Party". Keep `--pink #ff3dbb`, `--cyan #2ff3ff`, `--gold #ffd84a` and the dark
  purple background. Add royal purple `#6b2bd9` and mane orange `#ff9a2e`.
- **Fonts:** Lilita One (display) and Rubik (body).
- **Mobile:** portrait only. Tap targets ≥ 48 px, safe-area insets, and touch input first.
- **Performance:** avoid `backdrop-filter`, stacked `filter: drop-shadow`, and fixed full-screen blur
  (they stutter in Android WebView).
- **Testing:** test in Chromium with Playwright at 390×844 (phone). Serve `neon-arcade/` with
  `python3 -m http.server <your port>`. Fix console errors.
