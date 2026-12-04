// Renders the brand SVGs to PNG with Playwright/Chromium, plus the review contact sheet.
// Run from anywhere:  node neon-arcade/brand/_src/render.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BRAND = path.resolve(__dirname, '..');
const POSES = ['leo-idle', 'leo-happy', 'leo-sad', 'leo-wow', 'leo-point', 'leo-head'];
const read = (f) => fs.readFileSync(path.join(BRAND, f), 'utf8');
const dataUri = (f) => 'data:image/svg+xml;base64,' + Buffer.from(read(f)).toString('base64');

async function shot(page, html, w, h, out, transparent = true) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<!doctype html><html><head><style>html,body{margin:0;background:transparent}</style></head><body>${html}</body></html>`);
  await page.waitForTimeout(50);
  await page.screenshot({ path: out, omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } });
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const previewDir = path.join(__dirname, 'preview');
  fs.mkdirSync(previewDir, { recursive: true });

  // Pose previews (for review only; not shipped).
  for (const p of POSES) {
    await shot(page, `<img src="${dataUri(p + '.svg')}" width="512" height="512">`, 512, 512, path.join(previewDir, p + '.png'));
  }
  // Icons (opaque).
  for (const s of [1024, 512, 192, 180]) {
    await shot(page, `<img src="${dataUri('icon.svg')}" width="${s}" height="${s}" style="display:block">`, s, s,
      path.join(BRAND, `icon-${s}.png`), false);
  }
  await shot(page, `<img src="${dataUri('logo.svg')}" style="display:block;width:1000px">`, 1000,
    Math.round(1000 * (() => { const m = read('logo.svg').match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/); return m[2] / m[1]; })()),
    path.join(previewDir, 'logo.png'));

  // Contact sheet.
  const tile = (p, label, bg) => `<figure style="margin:0;text-align:center">
      <div style="width:300px;height:300px;border-radius:18px;background:${bg};display:flex;align-items:center;justify-content:center">
        <img src="${dataUri(p)}" width="280" height="280"></div>
      <figcaption>${label}</figcaption></figure>`;
  const small = (p, s, bg) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">
      <div style="background:${bg};padding:8px;border-radius:10px"><img src="${dataUri(p)}" width="${s}" height="${s}" style="display:block"></div>
      <span>${s}px</span></div>`;
  const html = `<div style="width:1800px;padding:40px;box-sizing:border-box;font:600 20px/1.3 system-ui,sans-serif;color:#2A0E3F;
      background:linear-gradient(180deg,#FFF6E3,#FBE7FF)">
    <div style="display:flex;align-items:center;justify-content:space-between">
      <img src="${dataUri('logo.svg')}" style="height:150px">
      <div style="text-align:right;font-size:22px">King Leo brand kit, PLACEHOLDER art<br><span style="font-weight:400;font-size:18px">neon-arcade/brand/ &middot; to be replaced by a commissioned artist</span></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(5,300px);gap:28px 42px;margin-top:30px">
      ${tile('leo-idle.svg', 'leo-idle', '#ffffff')}
      ${tile('leo-happy.svg', 'leo-happy', '#ffffff')}
      ${tile('leo-sad.svg', 'leo-sad', '#ffffff')}
      ${tile('leo-wow.svg', 'leo-wow', '#ffffff')}
      ${tile('leo-point.svg', 'leo-point', '#ffffff')}
      ${tile('leo-head.svg', 'leo-head', '#ffffff')}
      ${tile('leo-idle.svg', 'idle on dark UI', '#1a0b2e')}
      ${tile('leo-happy.svg', 'happy on purple', '#6b2bd9')}
      ${tile('icon.svg', 'icon.svg', 'transparent')}
      <figure style="margin:0;text-align:center"><div style="width:300px;height:300px;border-radius:18px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
        <div style="display:flex;gap:14px;align-items:flex-end">
          <img src="${dataUri('leo-head.svg')}" width="48" height="48" style="background:#1a0b2e;border-radius:50%">
          <img src="${dataUri('leo-head.svg')}" width="48" height="48">
          <img src="${dataUri('leo-idle.svg')}" width="48" height="48">
          <img src="${dataUri('icon.svg')}" width="48" height="48" style="border-radius:11px">
        </div>
        <div style="display:flex;gap:14px;align-items:flex-end;filter:brightness(0)">
          <img src="${dataUri('leo-head.svg')}" width="48" height="48"><img src="${dataUri('leo-idle.svg')}" width="48" height="48">
        </div></div>
        <figcaption>48 px test + silhouette</figcaption></figure>
    </div>
    <div style="display:flex;gap:30px;align-items:flex-end;margin-top:30px">
      ${small('icon.svg', 180, 'transparent')}${small('icon.svg', 120, 'transparent')}${small('icon.svg', 64, 'transparent')}${small('icon.svg', 40, 'transparent')}
      <div style="flex:1"></div>
      <div style="display:flex;gap:10px">${['#2A0E3F', '#6B2BD9', '#FF3DBB', '#2FF3FF', '#FFD84A', '#FF9A2E', '#FFD9A0'].map(c =>
        `<div style="text-align:center;font-size:14px"><div style="width:70px;height:70px;border-radius:14px;background:${c};border:2px solid #0002"></div>${c}</div>`).join('')}</div>
    </div></div>`;
  await page.setViewportSize({ width: 1800, height: 800 });
  await page.setContent(`<!doctype html><html><body style="margin:0">${html}</body></html>`);
  await page.waitForTimeout(100);
  const h = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: 1800, height: h });
  await page.screenshot({ path: path.join(BRAND, '_contact-sheet.png'), fullPage: true });
  await browser.close();
  console.log('rendered');
})();
