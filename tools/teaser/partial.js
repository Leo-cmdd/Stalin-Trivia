const { chromium } = require('playwright');
(async () => { const [a, b] = process.argv.slice(2).map(Number);
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await (await br.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  await p.goto('file://' + __dirname + '/comp.html'); await p.waitForTimeout(1500); await p.evaluate(() => document.fonts.ready);
  for (let i = a; i <= b; i++) { await p.evaluate(t => window.render(t), i / 30); await p.screenshot({ path: `out/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
  await br.close(); })();
