// AI Era carousel template: evolving.ai-style. Cover (full-bleed real frame + big headline), content slides
// (real frame on top, kicker, headline, short text, source), closing slide. Renders 1080x1350 JPEGs and
// transparent PNG overlays for the cover videos and Reels.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const B = __dirname, F = path.join(B, 'frames'), OUT = path.join(B, 'out');
const posts = JSON.parse(fs.readFileSync(path.join(B, 'spec.json'), 'utf8'));
const url = f => 'file://' + path.join(F, f);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;background:#000;overflow:hidden}
html.t,body.t{background:transparent!important}
body{font-family:'Inter','Inter Display',system-ui,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.g{background:linear-gradient(90deg,#60A5FA 0%,#A855F7 38%,#EC4899 70%,#F97316 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.gbg{background:linear-gradient(90deg,#3B82F6,#A855F7 40%,#EC4899 72%,#F97316)}
.top{position:absolute;left:56px;right:56px;top:52px;display:flex;align-items:center;justify-content:space-between;z-index:5}
.brand{display:flex;align-items:center;gap:16px}
.brand img{width:64px;height:64px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
.brand b{font:900 34px/1 'Inter Display','Inter';letter-spacing:.06em}
.tagp{font:700 22px/1 'DejaVu Sans Mono',monospace;letter-spacing:.12em;padding:12px 18px 11px;border-radius:999px;background:rgba(0,0,0,.55);border:2px solid rgba(255,255,255,.35);backdrop-filter:blur(6px)}
.full{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.62) 0%,rgba(0,0,0,0) 20%,rgba(0,0,0,0) 36%,rgba(0,0,0,.78) 58%,#000 82%)}
.cbox{position:absolute;left:0;right:0;top:0;height:900px;display:grid;place-items:center;padding:150px 70px 40px}
.cbox img{max-width:100%;max-height:100%;object-fit:contain;border-radius:18px}
.bottom{position:absolute;left:60px;right:60px;bottom:64px;display:grid;gap:22px}
h1{font:900 86px/.98 'Inter Display','Inter';letter-spacing:-.015em;text-transform:uppercase}
h1 span{display:block}
.sub{font:600 34px/1.2 'Inter';color:#E7E8EC}
.meta{display:flex;justify-content:space-between;align-items:center;font:600 22px/1 'DejaVu Sans Mono',monospace;letter-spacing:.08em;color:#C9CBD1}
.swipe{display:flex;align-items:center;gap:12px}
.swipe i{display:inline-block;width:46px;height:4px;border-radius:2px}
.credit{font:500 20px/1 'DejaVu Sans Mono',monospace;color:#A4A7AF;letter-spacing:.02em}
/* content slide */
.img{position:absolute;left:0;right:0;top:0;height:740px;overflow:hidden}
.img img.cv{width:100%;height:100%;object-fit:cover}
.img.contain{display:grid;place-items:center;padding:60px 70px 40px}
.img.contain img{max-width:100%;max-height:100%;object-fit:contain;border-radius:16px}
.img .fade{position:absolute;left:0;right:0;bottom:0;height:140px;background:linear-gradient(180deg,rgba(0,0,0,0),#000)}
.img .cr{position:absolute;right:24px;bottom:22px;font:500 19px/1 'DejaVu Sans Mono',monospace;color:#fff;background:rgba(0,0,0,.6);padding:8px 10px;border-radius:6px}
.panel{position:absolute;left:0;right:0;top:740px;bottom:0;background:#000}
.count{position:absolute;right:36px;top:34px;font:700 22px/1 'DejaVu Sans Mono',monospace;background:rgba(0,0,0,.6);padding:10px 14px;border-radius:999px;z-index:4}
.txt{position:absolute;left:70px;right:70px;top:764px;display:grid;gap:22px}
.kick{font:700 25px/1.1 'DejaVu Sans Mono',monospace;letter-spacing:.14em}
h2{font:800 60px/1.06 'Inter Display','Inter';letter-spacing:-.01em}
p.body{font:500 33px/1.42 'Inter';color:#C8CAD0}
.foot{position:absolute;left:70px;right:70px;bottom:52px;display:flex;justify-content:space-between;align-items:center;font:500 21px/1 'DejaVu Sans Mono',monospace;color:#8D9098}
.foot .me{display:flex;align-items:center;gap:12px;color:#fff;font:700 23px/1 'Inter'}
.foot .me img{width:42px;height:42px;border-radius:50%}
/* closing */
.close{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:80px}
.glow{position:absolute;inset:-200px;background:radial-gradient(circle at 30% 35%,rgba(168,85,247,.35),transparent 45%),radial-gradient(circle at 72% 70%,rgba(236,72,153,.28),transparent 45%),radial-gradient(circle at 60% 20%,rgba(59,130,246,.22),transparent 40%)}
.close .in{position:relative;display:grid;gap:34px;justify-items:center}
.close img{width:150px;height:150px;border-radius:50%;box-shadow:0 0 0 3px rgba(255,255,255,.25)}
.close .w{font:900 170px/.9 'Inter Display','Inter';letter-spacing:.02em}
.close .l{font:600 40px/1.25 'Inter';color:#E7E8EC;max-width:820px}
.pills{display:grid;gap:16px;width:760px}
.pills div{font:700 34px/1 'Inter';padding:26px;border-radius:18px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.16)}
.pills div.main{border:0;color:#fff}
/* reel overlay 1080x1920 */
body.reel,html.reel{width:1080px;height:1920px}
.rtop{position:absolute;left:64px;right:64px;top:250px;display:grid;gap:26px}
.rtop h1{font-size:82px}
.rbot{position:absolute;left:64px;right:64px;bottom:250px;display:grid;gap:22px}
`;

function hl(lines, hi) {
  return lines.split('|').map((l, i) => `<span${(hi || []).includes(i) ? ' class="g"' : ''}>${esc(l)}</span>`).join('');
}
function topbar(tag) {
  return `<div class="top"><div class="brand"><img src="${url('logo.png')}"><b>AI ERA</b></div>${tag ? `<div class="tagp">${esc(tag)}</div>` : ''}</div>`;
}
function coverHTML(p, transparent) {
  const c = p.cover;
  let media = '';
  if (!transparent) {
    media = c.fit === 'contain'
      ? `<div style="position:absolute;inset:0;background:${c.bg || '#000'}"></div><div class="cbox"><img src="${url(c.frame)}"></div>`
      : `<img class="full" src="${url(c.frame)}">`;
  }
  return `<body class="${transparent ? 't' : ''}">${media}<div class="shade"></div>${topbar(p.tag)}
   <div class="bottom"><h1>${hl(c.hl, c.hi)}</h1>${c.sub ? `<div class="sub">${esc(c.sub)}</div>` : ''}
   <div class="meta"><span class="swipe">ARRASTA PRO LADO <i class="gbg"></i></span><span class="credit">${esc(c.credit || '')}</span></div></div></body>`;
}
function slideHTML(s, i, n, overlay) {
  const contain = s.fit === 'contain' && !overlay;
  const media = overlay ? '' : `<img class="cv" src="${url(s.frame)}">`;
  return `<body${overlay ? ' class="t"' : ''}>${overlay ? '<div class="panel"></div>' : ''}<div class="img${contain ? ' contain' : ''}" style="${contain ? `background:${s.bg || '#0B0B0D'}` : (overlay ? 'background:transparent' : '')}">
    ${media}${contain || (overlay && s.video && s.video.fit === 'contain') ? '' : '<div class="fade"></div>'}<span class="cr">${esc(s.credit || '')}</span></div>
    <div class="count">${i}/${n}</div>
    <div class="txt"><div class="kick g">${esc(s.kicker)}</div><h2>${esc(s.hl)}</h2><p class="body">${esc(s.body)}</p></div>
    <div class="foot"><span>Fonte: ${esc(s.src)}</span><span class="me"><img src="${url('logo.png')}">@aiera.news</span></div></body>`;
}
function closingHTML() {
  return `<body><div class="glow"></div><div class="close"><div class="in"><img src="${url('logo.png')}"><div class="w g">AI ERA</div>
   <div class="l">Notícias de IA todo dia, em português, com fonte.</div>
   <div class="pills"><div class="main gbg">Siga @aiera.news</div><div>Salve pra ler depois</div><div>Manda pra quem precisa saber</div></div></div></div></body>`;
}
function reelHTML(p) {
  const r = p.reel;
  return `<body class="t reel">${topbar(p.tag)}<div class="rtop"><h1>${hl(r.hl, r.hi)}</h1></div>
   <div class="rbot"><div class="sub">${esc(r.sub)}</div><div class="meta"><span class="credit">${esc(r.credit)}</span><span style="color:#fff;font:700 26px 'Inter'">@aiera.news</span></div></div></body>`;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const shot = async (html, file, transparent, h = 1350) => {
    await page.setViewportSize({ width: 1080, height: h });
    const tmp = path.join(B, '_tmp.html');
    fs.writeFileSync(tmp, `<!doctype html><html class="${h === 1920 ? 'reel' : ''} ${transparent ? 't' : ''}"><head><meta charset="utf-8"><style>${CSS}</style></head>${html}</html>`);
    await page.goto('file://' + tmp, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    if (transparent) await page.screenshot({ path: file, omitBackground: true, type: 'png' });
    else await page.screenshot({ path: file, type: 'jpeg', quality: 92 });
  };
  const only = process.argv[2];
  for (const p of posts) {
    if (only && p.id !== only) continue;
    const dir = path.join(OUT, p.id); fs.mkdirSync(dir, { recursive: true });
    if (p.reel) { await shot(reelHTML(p), path.join(dir, 'reel-overlay.png'), true, 1920); console.log(p.id, 'reel overlay'); continue; }
    const n = p.slides.length + 2;
    await shot(coverHTML(p, false), path.join(dir, 'slide-01.jpg'));
    if (p.cover.video) await shot(coverHTML(p, true), path.join(dir, 'cover-overlay.png'), true);
    for (let i = 0; i < p.slides.length; i++) {
      const nn = String(i + 2).padStart(2, '0');
      await shot(slideHTML(p.slides[i], i + 2, n, false), path.join(dir, `slide-${nn}.jpg`));
      if (p.slides[i].video) await shot(slideHTML(p.slides[i], i + 2, n, true), path.join(dir, `slide-${nn}-overlay.png`), true);
    }
    await shot(closingHTML(), path.join(dir, `slide-${String(n).padStart(2, '0')}.jpg`));
    console.log(p.id, n, 'slides');
  }
  await browser.close();
})();
