// From the v1 compositor (comp.html): 1) a text-free still of the end card (plate.jpg) to animate with AI,
// 2) the animated text/confetti layer of the end card as transparent PNGs (txt/), to lay over the AI clip.
// usage (from the dir holding comp.html + na/): node endcard.js <outdir>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2]; fs.mkdirSync(path.join(out, 'txt'), { recursive: true });
const T0 = 24.0, DUR = 5.2, FPS = 30;
const SCENE = ['bg', 'lights', 'stageLayer', 'crowd', 'vig', 'ph', 'bubble', 'flash', 'gp'];
const TEXT = ['logo', 'tagline', 'soon', 'notes'];
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  await p.goto('file://' + process.cwd() + '/comp.html'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.fonts.ready);
  const hide = ids => p.evaluate(ids => { ids.forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; });
    document.querySelectorAll('.conf').forEach(e => e.style.visibility = ids.includes('conf') ? 'hidden' : ''); }, ids);
  await p.evaluate(t => window.render(t), 26.0); await hide([...TEXT, 'conf']);
  await p.screenshot({ path: path.join(out, 'plate.jpg'), type: 'jpeg', quality: 95 });
  await p.evaluate(() => { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; });
  for (let i = 0; i < Math.round(DUR * FPS); i++) {
    await p.evaluate(t => window.render(t), T0 + i / FPS);
    await p.evaluate(ids => ids.forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = ''; }), TEXT);
    await hide(SCENE); await p.evaluate(() => { document.getElementById('world').style.filter = 'none'; });
    await p.screenshot({ path: path.join(out, 'txt', String(i).padStart(4, '0') + '.png'), omitBackground: true });
  }
  await b.close();
})();
