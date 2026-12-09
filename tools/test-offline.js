#!/usr/bin/env node
/* End-to-end offline test of the web build's service worker, in real Chromium.
 * The build is served from a fake https origin by Playwright routing (no local web server). After the worker has
 * installed, the routes are removed and the browser goes offline: every page must still load from the cache.
 * Then a new build (different version) must replace the old cache.
 */
'use strict';
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'roarcade-off-'));
const OUT = path.join(TMP, 'web');
const ORIGIN = 'https://roarcade.test';
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg' };
let failed = 0; const ok = (c, m) => { if (!c) failed++; console.log((c ? '  ok   ' : '  FAIL ') + m); };
const build = () => cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/build-release.js'), '--target=web', '--out=' + OUT], { stdio: 'pipe' });
const serve = (route) => {
  const f = route.request().url().replace(ORIGIN + '/', '').split('?')[0] || 'index.html';
  const p = path.join(OUT, f === '' ? 'index.html' : f);
  if (!fs.existsSync(p) || !fs.statSync(p).isFile()) return route.fulfill({ status: 404, body: 'nope' });
  return route.fulfill({ status: 200, contentType: MIME[p.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(p), headers: { 'cache-control': 'no-store' } });
};
/* Update path: run the built sw.js twice (two versions) over one shared fake CacheStorage. */
async function updateTest() {
  const vm = require('vm');
  const stores = new Map();
  const mkCache = (name) => { if (!stores.has(name)) stores.set(name, new Map()); const m = stores.get(name); return { put: async (r, res) => { m.set(typeof r === 'string' ? r : r.url, res); }, keys: async () => [...m.keys()], match: async (r) => m.get(typeof r === 'string' ? r : r.url) }; };
  const CS = { open: async (n) => mkCache(n), keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) };
  const run = async (version) => {
    const src = fs.readFileSync(path.join(OUT, 'sw.js'), 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`);
    const handlers = {}; let skipped = false, claimed = false;
    const sandbox = { caches: CS, self: { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => { skipped = true; }, clients: { claim: async () => { claimed = true; } }, location: { origin: ORIGIN } },
      fetch: async (u) => (/precache\.json/.test(u) ? { ok: true, json: async () => ['a.js', 'b.png'] } : { ok: true, type: 'basic', clone() { return this; } }),
      Request: class { constructor(u) { this.url = u; } }, Response: class { constructor(b, o) { this.body = b; Object.assign(this, o); } }, URL, Promise, Array, Set };
    vm.runInNewContext(src, sandbox);
    const wait = []; await handlers.install({ waitUntil: (p) => wait.push(p) }); await Promise.all(wait);
    const w2 = []; await handlers.activate({ waitUntil: (p) => w2.push(p) }); await Promise.all(w2);
    return { skipped, claimed };
  };
  await run('v1'); const k1 = [...stores.keys()];
  const r2 = await run('v2'); const k2 = [...stores.keys()];
  ok(k1.join() === 'roarcade-v1' && k2.join() === 'roarcade-v2', `update: new version activates and old cache is deleted (${k1} -> ${k2})`);
  ok(r2.skipped && r2.claimed && stores.get('roarcade-v2').size >= 6, 'update: new worker takes over at once and precaches its files');
}

(async () => {
  build();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
  await ctx.route(ORIGIN + '/**', serve);
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(ORIGIN + '/index.html');
  await page.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true), null, { timeout: 15000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  // wait for precache to finish
  const want = JSON.parse(fs.readFileSync(path.join(OUT, 'precache.json'), 'utf8')).length;
  let have = 0;
  for (let i = 0; i < 100 && have < want; i++) { await page.waitForTimeout(300); have = await page.evaluate(async () => { const k = (await caches.keys())[0]; return k ? (await (await caches.open(k)).keys()).length : 0; }); }
  const version1 = await page.evaluate(async () => (await caches.keys()).join());
  ok(have >= want, `precache complete (${have}/${want} files cached) in ${version1}`);
  await ctx.unroute(ORIGIN + '/**');
  await ctx.setOffline(true);
  for (const f of ['index.html', 'slip-lines.html', 'brick-blitz.html', 'party-hill.html?daily=2026-01-01']) {
    const p2 = await ctx.newPage(); const e2 = [];
    p2.on('pageerror', (e) => e2.push(e.message));
    const r = await p2.goto(ORIGIN + '/' + f).catch((e) => ({ status: () => 0, err: e.message }));
    await p2.waitForTimeout(600);
    const title = await p2.evaluate(() => document.body && document.body.children.length);
    ok(r && r.status() === 200 && title > 0 && e2.length === 0, `offline: ${f} loads from cache`);
    await p2.close();
  }
  // images used by a game also come from the cache
  const img = await page.evaluate(async () => { try { const r = await fetch('brand/leo-happy.webp'); return r.status; } catch (e) { return 0; } });
  ok(img === 200, 'offline: asset fetch answered by the worker');
  // (Chromium does not let Playwright intercept the browser's own sw.js update check, so the update path is tested below
  //  against the real sw.js code with a fake Cache API.)
  ok(errs.length === 0, 'no page errors');
  await browser.close();
  await updateTest();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(failed ? `\n${failed} FAILED` : '\noffline checks passed'); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
