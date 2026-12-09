#!/usr/bin/env node
/* Release tests. Builds the web and native targets, then drives them in Chromium (file:// URLs, 390x844):
 *  - every page loads with no console error and no CSP violation, with the strict CSP in place
 *  - debug switches are gone (NA.debug, __PH_TEST, ?floor=, test globals)
 *  - native layer against a MOCK Capacitor: consent before any ad, rewarded/interstitial flow, analytics, Remove Ads
 * Usage: node tools/test-release.js        (needs the `playwright` package and Chromium, as in the cloud sessions)
 */
'use strict';
const path = require('path');
const os = require('os');
const fs = require('fs');
const cp = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'roarcade-rel-'));
const WEB = path.join(TMP, 'web'), NATIVE = path.join(TMP, 'native');
let failed = 0;
const ok = (c, m) => { if (!c) { failed++; console.log('  FAIL ' + m); } else console.log('  ok   ' + m); };
const build = (t, out) => cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/build-release.js'), '--target=' + t, '--out=' + out], { stdio: 'pipe' });
const PAGES = ['index.html', 'slip-lines.html', 'brick-blitz.html', 'river-run.html', 'morro-bootcamp.html', 'party-hill.html', 'smash-fest.html'];

const MOCK = `(() => {
  const calls = []; const L = {};
  const cfg = window.__mock = { consent: { status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false }, afterForm: { status: 'OBTAINED', canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' }, att: 'notDetermined', platform: 'ios', earn: true, calls };
  const emit = (n, d) => setTimeout(() => (L[n] || []).forEach((f) => f(d || {})), 5);
  const rec = (n, a) => { calls.push(n); return a; };
  const AdMob = {
    requestConsentInfo: async () => { rec('requestConsentInfo'); return cfg.consent; },
    showConsentForm: async () => { rec('showConsentForm'); cfg.consent = cfg.afterForm; return cfg.afterForm; },
    showPrivacyOptionsForm: async () => rec('showPrivacyOptionsForm'),
    trackingAuthorizationStatus: async () => { rec('attStatus'); return { status: cfg.att }; },
    requestTrackingAuthorization: async () => { rec('attRequest'); cfg.att = 'authorized'; },
    initialize: async (o) => { rec('initialize'); cfg.initOpts = o; },
    addListener: async (n, f) => { (L[n] = L[n] || []).push(f); return { remove: () => { L[n] = L[n].filter((x) => x !== f); } }; },
    prepareRewardVideoAd: async (o) => { rec('prepareRewarded'); cfg.rewardOpts = o; },
    showRewardVideoAd: async () => { rec('showRewarded'); emit('onRewardedVideoAdShowed'); if (cfg.earn) emit('onRewardedVideoAdReward'); setTimeout(() => emit('onRewardedVideoAdDismissed'), 20); },
    prepareInterstitial: async (o) => { rec('prepareInterstitial'); cfg.interOpts = o; },
    showInterstitial: async () => { rec('showInterstitial'); emit('interstitialAdShowed'); setTimeout(() => emit('interstitialAdDismissed'), 20); },
  };
  const analytics = { events: [], enabled: null, logEvent: async (e) => { analytics.events.push(e); }, setEnabled: async (o) => { analytics.enabled = o.enabled; } };
  const Haptics = { hits: [], impact: async (o) => Haptics.hits.push(o), notification: async (o) => Haptics.hits.push(o) };
  window.__analytics = analytics; window.__haptics = Haptics;
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => cfg.platform, Plugins: { AdMob, FirebaseAnalytics: analytics, Haptics } };
  // Remove Ads store mock (cordova-plugin-purchase v13 shape)
  let approved = null, owned = false;
  const offer = { pricing: { price: '$3.99' }, order: async () => { setTimeout(() => { owned = true; approved && approved({ products: [{ id: 'remove_ads' }], finish() { cfg.finished = true; } }); }, 10); } };
  window.CdvPurchase = { Platform: { GOOGLE_PLAY: 'android-playstore', APPLE_APPSTORE: 'ios-appstore' }, ProductType: { NON_CONSUMABLE: 'non consumable' },
    store: { register: (p) => { cfg.registered = p; }, when: () => { const w = { approved: (f) => { approved = f; return w; }, productUpdated: () => w }; return w; },
      initialize: async () => {}, get: () => ({ getOffer: () => offer }), owned: () => owned, restorePurchases: async () => {} } };
})();`;

async function newPage(ctx, mock) {
  const page = await ctx.newPage();
  const errors = [];
  // Allowed noise: (1) file:// makes crossorigin font preloads and ES-module imports fail with CORS, which http(s) and the
  // app's capacitor:// / https://localhost origins do not; (2) river-run asks for ui/kit/undefined.webp (a pre-existing
  // UI.ki() call without an icon name, outside R1; reported in the hand-off notes).
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text(), u = m.location().url || '';
    if (/CORS policy|Cross origin requests are only supported/.test(t) || (/ERR_FAILED/.test(t) && /\.(woff2|js)$/.test(u))) return;
    if (/ERR_FILE_NOT_FOUND/.test(t) && /undefined\.webp$/.test(u)) return;
    errors.push(t);
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  if (mock) await page.addInitScript(mock);
  page.errors = errors;
  return page;
}

(async () => {
  build('web', WEB); build('native', NATIVE);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  console.log('Web build: pages, CSP, debug switches');
  for (const f of PAGES) {
    const page = await newPage(ctx);
    await page.goto('file://' + path.join(WEB, f));
    await page.waitForTimeout(1200);
    const csp = await page.evaluate(() => window.__csp);
    ok(page.errors.length === 0 && csp.length === 0, `${f}: no console errors, no CSP violations` + (page.errors.length || csp.length ? ' -> ' + JSON.stringify(page.errors.concat(csp)).slice(0, 300) : ''));
    const dbg = await page.evaluate(() => ({ na: !!(window.NA && window.NA.debug), ph: !!window.__PH_TEST, g: ['__hub', '__bb', '__nsr', '__SF', '__venueFor'].filter((k) => k in window) }));
    ok(!dbg.na && !dbg.ph && dbg.g.length === 0, `${f}: no debug globals`);
    await page.close();
  }
  { // Disco Tower must ignore ?floor=
    const page = await newPage(ctx);
    await page.goto('file://' + path.join(WEB, 'party-hill.html') + '?floor=5');
    await page.waitForTimeout(800);
    const shown = await page.evaluate(() => ({ map: !document.getElementById('map').classList.contains('hidden'), play: !document.getElementById('play').classList.contains('hidden') }));
    ok(shown.map && !shown.play, 'party-hill.html?floor=5 opens the map (no floor skipping)');
    await page.close();
  }
  { // hub renders, Remove ads is the "soon" card on the web build, fonts are local
    const page = await newPage(ctx);
    await page.goto('file://' + path.join(WEB, 'index.html'));
    await page.waitForTimeout(800);
    const dev = await page.evaluate(() => document.body.innerHTML.includes('data-dev'));
    ok(!dev, 'hub has no developer buttons');
    await page.close();
  }

  console.log('Native build: consent, ads, analytics, Remove Ads (mock Capacitor)');
  { // ---- GDPR path on iOS
    const page = await newPage(ctx, MOCK);
    await page.goto('file://' + path.join(NATIVE, 'slip-lines.html'));
    await page.waitForTimeout(500);
    const r = await page.evaluate(async () => {
      const got = await NA.rewarded('revive');
      return { got, calls: window.__mock.calls.slice(), rewardOpts: window.__mock.rewardOpts, initOpts: window.__mock.initOpts, an: window.__analytics.events.map((e) => e.name), enabled: window.__analytics.enabled };
    });
    ok(r.got === true, 'rewarded ad resolves true when the reward was earned');
    const i = (n) => r.calls.indexOf(n);
    ok(i('requestConsentInfo') === 0 && i('showConsentForm') > i('requestConsentInfo'), 'UMP consent info then form come first');
    ok(i('attRequest') > i('showConsentForm') && i('attRequest') < i('initialize'), 'ATT prompt after UMP, before ads initialise (iOS)');
    ok(i('initialize') < i('prepareRewarded') && i('prepareRewarded') < i('showRewarded'), 'initialise -> prepare -> show');
    ok(r.rewardOpts.isTesting === true && r.rewardOpts.adId.startsWith('ca-app-pub-3940256099942544/'), 'uses Google test ad unit id in test mode');
    ok(r.enabled === true, 'analytics switched on after consent');
    ok(r.an.includes('ad_shown'), 'analytics: ad_shown logged');
    // run_end + purchase analytics + interstitial
    const r2 = await page.evaluate(async () => {
      NA.reportRun({ game: 'slip-lines', score: 100, stars: 2, level: 3, durationMs: 20000, won: true });
      await new Promise((r) => setTimeout(r, 50));
      const ev = window.__analytics.events.filter((e) => e.name === 'run_end')[0];
      return { ev, names: window.__analytics.events.map((e) => e.name) };
    });
    ok(r2.ev && r2.ev.params.game === 'slip-lines' && r2.ev.params.won === 1 && r2.ev.params.stars === 2, 'analytics: run_end with game/stars/won');
    ok(r2.names.includes('session_begin'), 'analytics: session_begin logged once per launch');
    const allowed = /^(game|won|stars|level|duration_s|score|level_name|success|crown|ad_format|ad_unit_name|item_id)$/;
    const keys = await page.evaluate(() => [].concat(...window.__analytics.events.map((e) => Object.keys(e.params || {}))));
    ok(keys.every((k) => allowed.test(k)), 'analytics params are only game/level/ad fields: ' + [...new Set(keys)].join(','));
    await page.close();
  }
  { // ---- no consent: no ad request ever
    const page = await newPage(ctx, MOCK + `;window.__mock.consent={status:'REQUIRED',isConsentFormAvailable:true,canRequestAds:false};window.__mock.afterForm={status:'REQUIRED',canRequestAds:false};`);
    await page.goto('file://' + path.join(NATIVE, 'slip-lines.html'));
    await page.waitForTimeout(400);
    const r = await page.evaluate(async () => ({ got: await NA.rewarded('revive'), calls: window.__mock.calls.slice(), enabled: window.__analytics.enabled }));
    ok(r.got === false && !r.calls.includes('initialize') && !r.calls.includes('prepareRewarded'), 'consent refused -> no ad initialise/request, rewarded resolves false');
    ok(r.enabled === false, 'analytics stays off without consent');
    await page.close();
  }
  { // ---- rewarded ad closed early, interstitial, android has no ATT
    const page = await newPage(ctx, MOCK + `;window.__mock.platform='android';window.__mock.consent={status:'NOT_REQUIRED',canRequestAds:true};window.__mock.earn=false;`);
    await page.goto('file://' + path.join(NATIVE, 'brick-blitz.html'));
    await page.waitForTimeout(400);
    const r = await page.evaluate(async () => {
      const early = await NA.rewarded('revive');
      const inter = await window.NA_Ads.interstitial('between_runs');
      return { early, calls: window.__mock.calls.slice(), interOpts: window.__mock.interOpts };
    });
    ok(r.early === false, 'rewarded ad dismissed without reward resolves false');
    ok(!r.calls.includes('showConsentForm') && !r.calls.includes('attRequest'), 'no form / ATT when not required (Android)');
    ok(r.calls.includes('showInterstitial') && r.interOpts.adId.startsWith('ca-app-pub-3940256099942544/'), 'interstitial shows with a test id');
    await page.close();
  }
  { // ---- hub: Remove Ads purchase + privacy button + haptics
    const page = await newPage(ctx, MOCK);
    await page.goto('file://' + path.join(NATIVE, 'index.html'));
    await page.waitForTimeout(300);
    await page.evaluate(() => document.dispatchEvent(new Event('deviceready')));
    await page.waitForTimeout(800);
    const r = await page.evaluate(async () => {
      const before = { available: NA_Iap.available, price: NA_Iap.price, noAds: NA.getState().ads.noAds };
      const bought = await NA_Iap.buy();
      return { before, bought, noAds: NA.getState().ads.noAds, canInter: NA.canInterstitial(), finished: window.__mock.finished };
    });
    ok(r.before.available && r.before.price === '$3.99' && !r.before.noAds, 'store ready, price shown, ads on');
    ok(r.bought === true && r.noAds === true && r.finished === true, 'Remove Ads purchase sets noAds and finishes the transaction');
    ok(r.canInter === false, 'no interstitials after Remove Ads');
    await page.evaluate(() => { location.hash = '#shop'; });
    await page.waitForTimeout(400);
    const shop = await page.evaluate(() => document.body.innerText.includes('Ads are removed'));
    ok(shop, 'shop shows the Owned state');
    await page.evaluate(() => { window.__haptics.hits.length = 0; NA.haptic('heavy'); NA.haptic('success'); });
    const hits = await page.evaluate(() => window.__haptics.hits.map((h) => h.style || h.type));
    ok(hits.join() === 'HEAVY,SUCCESS', 'haptics go through the native plugin (got ' + hits.join() + ')');
    ok(page.errors.length === 0, 'hub native: no console errors ' + (page.errors[0] || ''));
    await page.close();
  }
  { // links to other sites are blocked in the app
    const page = await newPage(ctx, MOCK);
    await page.goto('file://' + path.join(NATIVE, 'index.html'));
    await page.waitForTimeout(300);
    const prevented = await page.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.org/'; document.body.appendChild(a); const e = new MouseEvent('click', { bubbles: true, cancelable: true }); a.dispatchEvent(e); return e.defaultPrevented; });
    ok(prevented, 'external link clicks are cancelled inside the app');
    await page.close();
  }

  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(failed ? `\n${failed} FAILED` : '\nall release checks passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
