const TOUCH = `(() => { addEventListener('DOMContentLoaded', () => {
  const d = document.createElement('div'); d.id='__tch'; d.style.cssText='position:fixed;z-index:2147483647;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(255,255,255,.95);box-shadow:0 0 18px rgba(255,255,255,.8);pointer-events:none;opacity:0;transition:opacity .15s,transform .15s;transform:scale(.6)';
  document.documentElement.appendChild(d);
  const mv = e => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; };
  addEventListener('pointerdown', e => { mv(e); d.style.opacity = 1; d.style.transform = 'scale(1)'; }, true);
  addEventListener('pointermove', mv, true);
  addEventListener('pointerup', () => { d.style.opacity = 0; d.style.transform = 'scale(1.5)'; }, true);
}); })();`;
async function drag(p, pts, stepMs = 16) { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (let i = 1; i < pts.length; i++) { await p.mouse.move(pts[i][0], pts[i][1], { steps: 8 }); await p.waitForTimeout(stepMs); } await p.mouse.up(); }
async function hubSetup(p, { U, wait }) {
  await p.addInitScript(TOUCH);
  await p.goto(U + 'index.html?noftue'); await wait(p, 2000);
  await p.evaluate(() => { NA.debug.reset(); NA.debug.grant({ xp: 3000, coins: 1800, gems: 45, chest: 'gold', roadPts: { 'slip-lines': 300, 'brick-blitz': 200, 'neon-river': 120 } }); });
  await p.reload(); await wait(p, 8000);
}
const tab = (t) => ({ setup: hubSetup, run: async (p, { wait }) => { await wait(p, 300); await p.click(`[data-tab=${t}]`); await wait(p, 3500); } });
module.exports = {
  hub: { setup: hubSetup, run: async (p, { wait }) => { await wait(p, 4500); await p.click('text=PLAY'); await wait(p, 1500); } },
  games: tab('games'), road: tab('road'), shop: tab('shop'),
  slip: { setup: async (p, { U, wait, skip }) => { await p.addInitScript(TOUCH); await p.goto(U + 'slip-lines.html'); await wait(p, 2500); await p.click('#playBtn'); await wait(p, 2500); await skip(p); await wait(p, 800); },
          run: async (p, { wait }) => {
            await wait(p, 400);
            for (let k = 0; k < 40; k++) {
              const pt = await p.evaluate(() => {
                const DD = DIRS; for (const l of L.lines) { if (l.gone || l.busy) continue; const [dx, dy] = DD[l.d], [hx, hy] = l.cells[l.cells.length - 1]; let x = hx + dx, y = hy + dy, bl = false;
                  for (; x >= 0 && y >= 0 && x < L.cols && y < L.rows; x += dx, y += dy) if (occ[y * L.cols + x] >= 0) { bl = true; break; }
                  if (!bl) { const r = cv.getBoundingClientRect(); const c = l.cells[Math.floor(l.cells.length / 2)]; return [r.left + ox + (c[0] + .5) * cell, r.top + oy + (c[1] + .5) * cell]; } }
                return null; });
              if (!pt) break; await p.mouse.click(pt[0], pt[1]); await wait(p, 260);
            }
            await wait(p, 2500);
          } },
  brick: { setup: async (p, { U, wait, skip }) => { await p.addInitScript(TOUCH); await p.goto(U + 'brick-blitz.html'); await wait(p, 2500); await p.click('#playBtn'); await wait(p, 4000); await skip(p); },
           run: async (p, { wait }) => { for (const x of [90, 300, 150]) { await drag(p, [[195, 650], [195 + (x - 195) * .3, 560], [x, 420]], 60); await wait(p, 2600); } } },
  smash: { setup: async (p, { U, wait, skip }) => { await p.addInitScript(TOUCH); await p.goto(U + 'smash-fest.html'); await wait(p, 2500); await p.click('#playBtn'); await wait(p, 3000); await skip(p); await wait(p, 1500); await p.mouse.click(195, 300); await wait(p, 800); },
           run: async (p, { wait }) => { await drag(p, [[200, 700], [205, 600], [205, 470]], 80); await wait(p, 2500); await drag(p, [[200, 700], [190, 560], [180, 420]], 80); await wait(p, 2500); } },
  river: { setup: async (p, { U, wait, skip }) => { await p.addInitScript(TOUCH); await p.goto(U + 'river-run.html'); await wait(p, 2500); try { await p.click('#playBtn', { timeout: 2000 }); } catch (e) {} await wait(p, 2500); await skip(p); await wait(p, 1000); await p.mouse.click(195, 583); await wait(p, 1500); },
           run: async (p, { wait }) => { await p.mouse.move(195, 650); await p.mouse.down(); for (let i = 0; i < 70; i++) { await p.mouse.move(195 + Math.sin(i / 9) * 70, 650, { steps: 2 }); await wait(p, 60); } await p.mouse.up(); } },
  tower: { setup: async (p, { U, wait }) => { await p.addInitScript(TOUCH); await p.goto(U + 'party-hill.html?floor=1'); await wait(p, 3500); },
           run: async (p, { wait }) => { await wait(p, 800); await p.mouse.click(308, 405); await wait(p, 3500); } },
};
const pre = (kv) => `(() => { const kv = ${JSON.stringify(kv)}; for (const k in kv) localStorage.setItem(k, JSON.stringify(kv[k])); })();`;
const smashLvl = (n, pinata) => ({ setup: async (p, { U, wait }) => {
    await p.addInitScript(pre({ 'na_tut_smash-fest': 1, sf_seen: ['ball', 'cannon', 'snow'], sf_prog: { level: 15, stars: [] } }));
    await p.goto(U + 'smash-fest.html'); await wait(p, 3000); await p.evaluate((n) => __SF.begin(n), n); await wait(p, 2500); },
  run: async (p, { wait }) => {
    for (let i = 0; i < (pinata ? 7 : 3); i++) {
      const t = await p.evaluate((pin) => { if (pin) { const q = __SF.pinata(); return q && q.alive ? [q.x, q.y] : null; } const c = __SF.pieces(); if (!c.length) return null; c.sort((a, b) => a[2] - b[2]); const m = c[Math.floor(c.length / 3)]; return [m[1], m[2]]; }, pinata);
      if (!t) break;
      for (let k = 0; k < 8; k++) { await p.evaluate(([x, y, k]) => __SF.aimWorld(x + (8 - k) * .06, y - (8 - k) * .05), [t[0], t[1], k]); await wait(p, 40); }
      await p.evaluate(([x, y]) => { __SF.aimScreen(0, 0); __SF.fireWorld(x, y); }, t);
      await wait(p, pinata ? 700 : 1700);
    }
    await wait(p, 2000); } });
module.exports.smash = smashLvl(2, false);
module.exports.pinata = smashLvl(5, true);
module.exports.river = { setup: async (p, { U, wait }) => {
    await p.addInitScript(pre({ nr_tut_done: true, rr_prog: { v: 2, unlocked: 30, stars: Array(30).fill(3), best: Array(30).fill(0) } })); await p.addInitScript(TOUCH);
    await p.goto(U + 'river-run.html'); await wait(p, 3000); await p.evaluate(() => { __rr.god = true; __rr.api.startSector(13); }); await wait(p, 2500); },
  run: async (p, { wait }) => { await p.mouse.move(195, 650); await p.mouse.down(); for (let i = 0; i < 120; i++) { await p.mouse.move(195 + Math.sin(i / 10) * 60, 650, { steps: 2 }); await wait(p, 60); } await p.mouse.up(); } };
