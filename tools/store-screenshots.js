#!/usr/bin/env node
/* Store screenshots (workstream S1): captures the real game in Chromium (390x844 @3x, file:// URLs, no server) and wraps each
 * capture in a caption frame at the store sizes. Output: docs/store/screenshots/{google-play,app-store-6.9,app-store-6.5}/NN-name.jpg
 * Usage: node tools/store-screenshots.js [--only=capture|frames]    (needs `playwright` + Chromium, as in the cloud sessions)
 * Captions live in SHOTS below: edit the text there and re-run. The raw captures go to a temp folder, not the repo.
 */
'use strict';
const path = require('path'), fs = require('fs'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const U = 'file://' + path.join(ROOT, 'neon-arcade') + '/';
const OUT = path.join(ROOT, 'docs/store/screenshots');
const RAW = fs.mkdtempSync(path.join(os.tmpdir(), 'roarcade-raw-'));
const wait = (p, ms) => p.waitForTimeout(ms);
const skip = async (p) => { try { await p.click('text=Skip', { timeout: 1500 }); } catch (e) {} };

const SIZES = { 'google-play': [1080, 1920], 'app-store-6.9': [1320, 2868], 'app-store-6.5': [1284, 2778] };
const SHOTS = [
  { id: '01-home', cap: 'Party games\nfit for a king', c: ['#ff3dbb', '#6b2bd9'], run: async (b, ctx) => { const p = await hub(ctx, 'play'); return p; } },
  { id: '02-games', cap: 'Six games.\nOne royal arcade.', c: ['#2ff3ff', '#6b2bd9'], run: async (b, ctx) => hub(ctx, 'games') },
  { id: '03-slip-lines', cap: 'Easy to learn.\nHard to put down.', c: ['#ff3dbb', '#3a1a8a'], run: async (b, ctx) => { const p = await page(ctx, 'slip-lines.html'); await p.click('#playBtn'); await wait(p, 2500); await skip(p); await wait(p, 1200); return p; } },
  { id: '04-smash-fest', cap: 'Smash it all\nat the fiesta', c: ['#9fe3ff', '#ff3dbb'], run: async (b, ctx) => { const p = await page(ctx, 'smash-fest.html'); await p.click('#playBtn'); await wait(p, 3000); await skip(p); await wait(p, 1500); await skip(p); for (let k = 0; k < 2; k++) { await p.mouse.move(195, 520); await p.mouse.down(); await wait(p, 120); await p.mouse.up(); await wait(p, k ? 650 : 900); } return p; } },
  { id: '05-disco-tower', cap: 'Escape the\nDisco Tower', c: ['#ff5fae', '#8b5cff'], run: async (b, ctx) => { const p = await page(ctx, 'party-hill.html?floor=3'); await wait(p, 1000); return p; } },
  { id: '06-brick-blitz', cap: 'Beat the clock', c: ['#2f7dff', '#2ff3ff'], run: async (b, ctx) => { const p = await page(ctx, 'brick-blitz.html'); await p.click('#playBtn'); await wait(p, 2500); await skip(p); for (let i = 0; i < 3; i++) { await p.mouse.click(110 + i * 80, 560); await wait(p, 4500); } await wait(p, 800); return p; } },
  { id: '07-road', cap: 'Level up\nevery game', c: ['#ffd84a', '#ff9a2e'], run: async (b, ctx) => hub(ctx, 'road') },
  { id: '08-wardrobe', cap: 'Dress up\nKing Leo', c: ['#ff3dbb', '#ffb25e'], run: async (b, ctx) => hub(ctx, 'shop') },
];

async function page(ctx, file) { const p = await ctx.newPage(); await p.goto(U + file); await wait(p, 2500); return p; }
async function hub(ctx, tab) {
  const p = await page(ctx, 'index.html?noftue');
  await p.evaluate(() => { NA.debug.reset(); NA.debug.grant({ xp: 3000, coins: 1800, gems: 45, chest: 'gold', roadPts: { 'slip-lines': 300, 'brick-blitz': 200, 'neon-river': 120 } }); });
  await p.reload(); await wait(p, 2500);
  await wait(p, 6500); await p.click(`[data-tab=${tab}]`); await wait(p, 1500); return p;
}

async function capture() {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const s of SHOTS) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    const p = await s.run(b, ctx); await p.screenshot({ path: path.join(RAW, s.id + '.png') }); await ctx.close();
    console.log('captured', s.id);
  }
  await b.close();
}

async function frames() {
  const b = await chromium.launch();
  for (const [name, [w, h]] of Object.entries(SIZES)) {
    fs.mkdirSync(path.join(OUT, name), { recursive: true });
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    for (const s of SHOTS) {
      const img = 'data:image/png;base64,' + fs.readFileSync(path.join(RAW, s.id + '.png')).toString('base64');
      const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'neon-arcade/hub/fonts/lilita-one-latin.woff2')).toString('base64');
      const phoneW = Math.round(w * 0.82), cap = s.cap.split('\n').map((l) => `<div>${l}</div>`).join('');
      await p.setContent(`<style>@font-face{font-family:L;src:url(${font})}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:L;
        background:radial-gradient(90% 60% at 50% 100%,${s.c[0]}aa,transparent 70%),linear-gradient(180deg,#1a0b2e,${s.c[1]})}
        .cap{position:absolute;top:${h * 0.045}px;left:0;right:0;text-align:center;color:#ffd84a;font-size:${Math.round(w * 0.098)}px;line-height:1.05;-webkit-text-stroke:${Math.round(w * 0.012)}px #2a0e3f;paint-order:stroke fill;text-shadow:0 ${w * 0.01}px 0 #2a0e3f}
        .ph{position:absolute;left:${(w - phoneW) / 2}px;top:${h * 0.235}px;width:${phoneW}px;border:${Math.round(w * 0.012)}px solid #ffd84a;border-radius:${w * 0.07}px;box-shadow:0 ${w * 0.03}px ${w * 0.08}px #000a}</style>
        <div class="cap">${cap}</div><img class="ph" src="${img}">`);
      await p.screenshot({ path: path.join(OUT, name, s.id + '.jpg'), type: 'jpeg', quality: 90 });
    }
    await ctx.close();
    console.log('frames', name, w + 'x' + h);
  }
  await b.close();
}
(async () => {
  const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
  await capture(); await frames();
  fs.rmSync(RAW, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
