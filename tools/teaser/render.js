const { chromium } = require('playwright'); const fs = require('fs');
const FPS = 30, DUR = 29.2;
(async () => {
  const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', e => console.error('PAGEERR', e.message));
  await p.goto('file://' + __dirname + '/comp.html'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync('out', { recursive: true });
  const list = only || Array.from({ length: Math.round(DUR * FPS) }, (_, i) => i / FPS);
  let i = 0;
  for (const t of list) {
    await p.evaluate(t => window.render(t), t);
    await p.screenshot({ path: only ? `test-${t}.jpg` : `out/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    i++; if (!only && i % 60 === 0) console.log('frame', i);
  }
  await b.close();
})();
