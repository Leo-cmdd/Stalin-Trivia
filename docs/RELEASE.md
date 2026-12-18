# Releasing Roarcade (workstream R1)

_What is built, how to build it, and what only the owner can fill in._

## What is where

| Piece | Where |
|---|---|
| Offline play (PWA) | `neon-arcade/sw.js`, `neon-arcade/pwa.js` (registered from `index.html`), `neon-arcade/manifest.webmanifest` |
| Release build + checks | `tools/build-release.js` (`--target=web` or `--target=native`, `--store`) |
| Native layer (ads, consent, analytics, Remove Ads, haptics) | `app/native-src/*.js`, bundled into `native/na-native.js` of the native build |
| Capacitor 8 project | `app/` (`package.json`, `capacitor.config.json`, `scripts/configure-native.js`) |
| The owner's IDs | `app/roarcade.config.json` (+ optional `app/roarcade.config.local.json`, git-ignored) |
| CI | `codemagic.yaml` (iOS TestFlight + Android AAB), `.github/workflows/release-checks.yml` |
| Tests | `node tools/test-release.js`, `node tools/test-offline.js` |

The game code in `neon-arcade/` is unchanged apart from three small hooks: `pwa.js` in `index.html`, a working Remove Ads
card and a "Privacy choices" row in `hub/hub.js` (both only show real content in the native app).

## Web build (the PWA / test link)

```
node tools/build-release.js --target=web --out=dist/web
```
- Copies `neon-arcade/` without `dev/`, `ui/board`, design sources.
- Strips every debug switch (see below), removes the Google Fonts links (fonts ship in `hub/fonts`), adds a strict CSP.
- Stamps `sw.js` with a hash of all files (`roarcade-<hash>`) and writes `precache.json`. Any change gives a new cache
  name, and the old cache is deleted when the new worker activates, so players always get a consistent version.
- `tools/deploy-pages.sh` publishes the **unstripped** test build (it still has `dev/` removed, but debug helpers stay so the
  team can playtest) and now also stamps the offline version, so the test link works offline too.
- Offline: after the first visit the whole game (about 10 MB) is cached; the app opens with no network.

## Native build (Android and iOS)

Prerequisites: Node 22, Android Studio / JDK 21 for Android, a Mac with Xcode (or Codemagic) for iOS.
```
cd app
npm ci
npm run android:add      # once: generates app/android (not committed)
npm run ios:add          # once: generates app/ios (not committed)
npm run sync             # every time: build www -> cap sync -> patch manifests with your IDs
npm run android:debug    # debug APK with Google TEST ads
npm run android:bundle   # release AAB (needs the real IDs; see --store below)
```
`sync:store` / `build:store` add `--store`: the build **stops** while `roarcade.config.json` still has Google test ad
ids or `EXAMPLE` placeholders. Use it for every build you upload.

Native-only behaviour (loaded on every page after `progression.js`; the web build never loads it):
1. **Consent first.** Google UMP (GDPR / US states) runs, then on iOS the Apple ATT prompt. No ad request is made before
   both are done; if consent is refused, ads simply do not show (rewarded returns `false`) and analytics stay off.
2. **Ads.** AdMob rewarded + interstitial through `NA.setAdAdapter(...)`. `progression.js` still decides when (session 1 has
   none, 1 per 3 runs, cooldowns, daily caps). Test mode switches on by itself for Google test ids.
3. **Analytics** (Firebase): `session_begin`, `run_end`, `level_end`, `level_up`, `ad_impression`/`ad_shown`, `purchase`.
   Params are only game id, level, stars, won, duration, score, ad format/placement. No user id, no free text.
   Firebase reserves `session_start` (it logs it by itself), so ours is `session_begin`.
4. **Remove Ads**: one non-consumable (`removeAds.productId`, default `remove_ads`, price shown from the store). Buying (or
   restoring) calls `NA.setNoAds(true)`: interstitials stop, rewarded ads stay (players choose those).
   Receipts are trusted on the device (no validation server): acceptable for a one-off unlock; add server validation later if
   refunds-abuse shows up.
5. **Haptics** go through `@capacitor/haptics` (iOS WebViews have no `navigator.vibrate`).
6. External links are cancelled in the WebView; `server.allowNavigation` is empty.

## What the release build strips and enforces

`tools/build-release.js` removes (rules table `RULES` in the script): `NA.debug` (progression and the offline mock), the
hub's DEVELOPER buttons and `devAction`, `window.__PH_TEST`, the `?floor=` parameter, the `?debug` hooks and test globals
`__bb __rr __SF __nsr __hub __venueFor`, and inline `onerror=` image fallbacks (blocked by the CSP anyway).
Then it **verifies the output and fails the build** on: any of those tokens, a remote URL or `@import`, a page without a CSP,
an inline script not covered by a CSP hash, `unsafe-inline`/`unsafe-eval` in `script-src`, or a JS syntax error.
If someone renames a debug hook so a rule no longer matches, the build fails with "strip rule not found": update `RULES`.

CSP on every page: `default-src 'none'; script-src 'self' <sha256 of each inline script>; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self'; media-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:;
object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'`. `style-src 'unsafe-inline'` stays because the
games set `style=""` attributes; styles cannot run code. No remote scripts or fonts are used.

## Security-gate checklist (docs/WORKPLAN.md) as of this change

- No secrets in the repo: `.gitignore` blocks keystores, `*.p8/*.p12/*.jks`, `google-services.json`, `GoogleService-Info.plist`,
  `app/firebase/`, `app/roarcade.config.local.json`. AdMob ids are not secrets and live in `roarcade.config.json`.
- Strict CSP, no remote scripts, no in-app navigation to other sites: done. HTTPS only (`usesCleartextTraffic=false`,
  Android `https` scheme). Android permissions: `INTERNET` and `AD_ID` only. iOS: only the ATT text.
- Debug/cheat switches stripped and checked: done. `android:allowBackup=false`, WebView debugging off.
- Dependencies pinned exactly in `app/package.json` + lockfile; `npm audit --omit=dev` reports 0 vulnerabilities. The `firebase`
  web SDK is deliberately not installed (native only), which keeps the audit clean.
- Still to do: turn on GitHub secret scanning + push protection and Dependabot; run `/security-review` on the first store
  candidate; owner turns on 2FA everywhere.

## Needs the owner

Nothing here can be done by a session. The build already runs with placeholders and Google test ids.

1. **Accounts**: Google Play ($25), Apple Developer ($99/yr), AdMob, Firebase, Codemagic. Turn on 2FA on all of them.
2. **Bundle / package id**: pick it (e.g. `com.yourname.roarcade`) and set `appId` in `app/roarcade.config.json`
   (also `BUNDLE_ID` in `codemagic.yaml`). Currently `com.example.roarcade`. Changing it after `cap add` means deleting
   `app/android` / `app/ios` and re-running `android:add` / `ios:add`.
3. **AdMob**: create the app for Android and iOS, then one rewarded and one interstitial unit each. Put the 2 app ids and
   4 unit ids in `roarcade.config.json` (or the git-ignored `.local.json`). Fill in the UMP GDPR message (and the US state
   message) under AdMob > Privacy & messaging. Add the Roarcade privacy policy URL there too.
4. **Firebase**: create a project, add the Android and iOS apps (same ids as above), download `google-services.json` and
   `GoogleService-Info.plist` into `app/firebase/` (git-ignored). For Codemagic, store each as a base64 secret:
   `GOOGLE_SERVICES_JSON_B64`, `GOOGLE_SERVICE_INFO_PLIST_B64`.
5. **Remove Ads product**: create a non-consumable `remove_ads` ($2.99-4.99) in Play Console and App Store Connect (or change
   `removeAds.productId`). On iOS enable the In-App Purchase capability for the app id. Add license testers to try it.
6. **Signing**: create the Android upload keystore and keep it offline and backed up (never in git); turn on Play App
   Signing. On Codemagic add the keystore as `roarcade_upload_key`, add an App Store Connect API key integration named
   `Roarcade_ASC` (or edit the name in `codemagic.yaml`), and iOS signing profiles.
7. **Privacy policy URL** (`privacyPolicyUrl`, workstream S1 writes the page; the owner hosts it) and the ATT wording
   (`iosAttMessage`) if you want your own.
8. **iOS ad attribution list**: paste Google's full `SKAdNetworkItems` list into `app/scripts/configure-native.js` (it only
   contains Google's own id today). Google publishes the current list in the AdMob iOS guide.
9. **App icons / splash**: generate from `app/resources/icon.png` (the current 1024 px icon) with
   `npx @capacitor/assets generate` once the final mascot icon exists.
10. A real-device test on one Android phone and one iPhone before the first upload (see "Not tested here").

## Not tested here (no Android SDK, Xcode, store accounts or devices in this session)

Tested: web release build in Chromium (all pages, strict CSP, no violations), offline play with the network cut, cache
update logic, and the whole native layer against a **mock** Capacitor/AdMob/Firebase/store (consent order, ads, analytics,
Remove Ads, haptics). `cap add android` and `cap add ios` + `cap sync` succeed and the patched manifest / Info.plist are valid.
Not run: Gradle and Xcode builds, the real AdMob/UMP/ATT dialogs, real purchases. Watch for these on the first device run:
- the CSP meta tag and Capacitor's injected bridge (should be fine: the bridge is injected as a document-start script);
- the cordova-plugin-purchase global (`CdvPurchase`) appearing on the hub page;
- ATT prompt showing at launch on iOS 17+ (it needs the app to be active).

## Known issues found on the way (not R1)

- Fixed 2026-12-18: the `ui/kit/undefined.webp` 404 came from the emoji regex in `ui/ui.js` (no `u` flag, so emoji were split into halves).
- Fixed 2026-12-18: the gem packs are hidden from the shop until they are wired as store products like Remove Ads; the "not live yet" note only shows on the web build.
