// usage: node rec.js <name>   records clip frames into clips/<name>/ with timestamps
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const U = 'file:///home/user/Stalin-Trivia/neon-arcade/';
const W = 390, H = 844, DSF = 2;
const wait = (p, ms) => p.waitForTimeout(ms);
const skip = async (p) => { try { await p.click('text=Skip', { timeout: 1200 }); } catch (e) {} };
const SCRIPTS = require('./scripts.js');
(async () => {
  const name = process.argv[2]; const S = SCRIPTS[name];
  const dir = path.join('clips', name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await S.setup(p, { U, wait, skip });
  const cdp = await ctx.newCDPSession(p); const frames = []; let n = 0;
  cdp.on('Page.screencastFrame', async (f) => { const fn = String(n++).padStart(5, '0') + '.jpg'; fs.writeFileSync(path.join(dir, fn), Buffer.from(f.data, 'base64')); frames.push([fn, f.metadata.timestamp]); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: W * DSF, maxHeight: H * DSF, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  await S.run(p, { U, wait, skip });
  await cdp.send('Page.stopScreencast');
  fs.writeFileSync(path.join(dir, 'frames.json'), JSON.stringify({ t0, frames }));
  console.log(name, frames.length, 'frames over', (frames.length ? (frames[frames.length - 1][1] - frames[0][1]).toFixed(1) : 0), 's');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
