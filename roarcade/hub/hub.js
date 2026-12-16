/* Hub (lobby) controller: home, tabs, reward theatre, chests, first-time flow.
   Reads everything through window.NA (progression.js, or hub/na-mock.js if that failed to load).
   The app name comes ONLY from BRAND.APP_NAME (fallback 'Roarcade'). */
(function () {
  'use strict';
  var NA = window.NA, BRAND = window.BRAND || {};
  var APP = BRAND.APP_NAME || 'Roarcade';
  var ART = Object.assign({ idle: 'brand/leo-idle.webp', happy: 'brand/leo-happy.webp', sad: 'brand/leo-sad.webp', wow: 'brand/leo-wow.webp',
    point: 'brand/leo-point.webp', head: 'brand/leo-head.webp', logo: 'brand/logo-gen.png' }, BRAND.art || {});
  var LEO_FALLBACK = 'hub/leo-fallback.svg';
  document.title = APP;
  var mt = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (mt) mt.content = APP;

  var GAMES = [
    { id: 'slip-lines', file: 'slip-lines.html', title: 'Slip Lines', thumb: 'hub/thumbs/slip-lines.webp', c1: '#2ff3ff', c2: '#ff3dbb', deep: '#55307f' },
    { id: 'brick-blitz', file: 'brick-blitz.html', title: 'Brick Blitz', thumb: 'hub/thumbs/brick-blitz.webp', c1: '#2f7dff', c2: '#2ff3ff', deep: '#1d4a9e' },
    { id: 'neon-river', file: 'river-run.html', title: 'Neon River', thumb: 'hub/thumbs/neon-river.webp', c1: '#ff3dbb', c2: '#ffb25e', deep: '#123f8c' },
    { id: 'party-hill', file: 'party-hill.html', title: 'Disco Tower', thumb: 'hub/thumbs/party-hill.webp', c1: '#ff5fae', c2: '#8b5cff', deep: '#4a1a5e' },
    { id: 'morro-bootcamp', file: 'morro-bootcamp.html', title: 'Morro Boot Camp', thumb: 'hub/thumbs/morro.webp', c1: '#ff9a2e', c2: '#ffd84a', deep: '#6b2a18' },
    { id: 'smash-fest', file: 'smash-fest.html', title: 'Smash Fiesta', thumb: 'hub/thumbs/smash-fest.webp', c1: '#9fe3ff', c2: '#ff3dbb', deep: '#2a7fb8' }
  ];
  var G = {}; GAMES.forEach(function (g) { G[g.id] = g; g.logo = 'hub/thumbs/logo-' + g.thumb.split('/').pop().replace('.webp', '') + '.webp'; });
  var TIER_NAME = { wooden: 'Wooden', silver: 'Silver', gold: 'Gold', royal: 'Royal' };
  var TIER_MS = { wooden: 0, silver: 3600e3, gold: 3 * 3600e3, royal: 8 * 3600e3 };
  var TIER_LOOT = { wooden: '20–40 coins', silver: '60–120 coins, maybe a gem', gold: '200–350 coins, 2–4 gems', royal: '600–900 coins, 8–12 gems, a rare outfit' };
  var STREAK_CAL = [{ coins: 100 }, { coins: 150 }, { chest: 'silver' }, { coins: 200 }, { gems: 10 }, { chest: 'gold' }, { chest: 'royal' }];
  var H = 3600e3;

  /* ---------------- lines (BRAND.lines first, local fallback only for hub-specific moments) ---------------- */
  var LOCAL = {
    ftue: ['Tap a line to slide it out. Don\'t get tangled!'],
    locked: ['Soon, my loyal subject. Reach Crown {N}!'],
    chestReady: ['Psst. The prize chest. It looks lonely.', 'A chest is ready! Open it before I do.'],
    win: ['Naturally. You were trained by royalty.'], lose: ['No. We do not speak of this. Royal decree.'],
    levelUp: ['LEVEL UP! Sound the trumpets!'], idle: ['Tap a game! My crown is getting dusty.'], welcome: ['Welcome to {APP}!'], dailyReturn: ['You are back!']
  };
  function line(cat, vars) {
    var src = (BRAND.lines && BRAND.lines[cat]) || LOCAL[cat] || (BRAND.lines && BRAND.lines.idle) || LOCAL.idle;
    var s = src[Math.floor(Math.random() * src.length)] || '';
    s = s.replace(/\{APP\}/g, APP).replace(/\{MASCOT\}/g, BRAND.MASCOT_NAME || 'King Leo');
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }

  /* ---------------- icons: ONE rendered kit (ui/kit/*.webp), no SVG line icons, no emoji ---------------- */
  var KIT = 'ui/kit/';
  function IMG(n, cls) { return '<img class="ki' + (cls ? ' ' + cls : '') + '" src="' + KIT + n + '.webp" alt="">'; }
  var I = {
    coin: IMG('coin'), gem: IMG('gem'), crown: IMG('crown'), gear: IMG('gear'), flame: IMG('flame'), flameOff: IMG('flame', 'dim'), calendar: IMG('calendar'),
    gift: IMG('gift'), games: IMG('tab-games'), shop: IMG('tab-shop'), road: IMG('tab-road'), me: IMG('tab-me'), lock: IMG('lock'), star: IMG('star'), starOff: IMG('star-empty'),
    trophy: IMG('trophy'), check: '<i class="u-check"></i>', info: IMG('tab-road'), swap: '<i class="chev"></i>', adPlay: IMG('ad', 'adi'), xp: IMG('star'),
    sound: IMG('sound'), music: IMG('music'), haptic: IMG('haptic'), hand: IMG('tab-me'), motion: IMG('bolt'), bolt: IMG('bolt'), trash: '', noads: IMG('noads'), outfit: IMG('outfit'), home: IMG('home')
  };
  var TIER_IMG = { wooden: 'chest-wood', silver: 'chest-silver', gold: 'chest-gold', royal: 'chest-royal' };
  function chestSVG(tier, cls) { return IMG(TIER_IMG[tier] || 'chest-wood', 'chest' + (cls ? ' ' + cls : '')); }
  I.chestSmall = chestSVG('gold');

  /* ---------------- helpers ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { n = Math.round(+n || 0); return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'K' : n.toLocaleString('en'); };
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fmtLeft(ms) {
    ms = Math.max(0, ms); var s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    if (h >= 1) return h + 'h ' + (m < 10 ? '0' : '') + m + 'm';
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function fmtClock(ms) {
    var s = Math.ceil(Math.max(0, ms) / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var dkey = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var todayKey = function () { return dkey(new Date()); };
  function fillIcons(root) { (root || document).querySelectorAll('[data-icon]').forEach(function (n) { if (!n.dataset.done) { n.innerHTML = I[n.dataset.icon] || ''; n.dataset.done = 1; } }); }
  function center(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* skippable waits (the reward theatre fast-forwards when the player taps) */
  var skipping = false;
  function wait(ms) { return new Promise(function (res) { if (skipping || reduced()) return res(); var t = setTimeout(res, ms); waiters.push(function () { clearTimeout(t); res(); }); }); }
  var waiters = [];
  function skipAll() { skipping = true; var w = waiters; waiters = []; w.forEach(function (f) { f(); }); }

  /* ---------------- settings, motion, haptics, sound ---------------- */
  var S = NA.getState();
  function settings() { return S.settings || NA.settings || {}; }
  function reduced() { return !!settings().reducedMotion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function applySettings() {
    document.documentElement.classList.toggle('rm', reduced());
    document.body.classList.toggle('lefty', !!settings().leftHanded);
  }
  function hap(k) { try { NA.haptic && NA.haptic(k); } catch (e) {} }
  var AC = null;
  function audio() {
    if (!settings().sound) return null;
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, dur, type, vol, when, slide) {
    var a = audio(); if (!a) return;
    var t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var sfx = {
    tick: function () { tone(1400, 0.035, 'triangle', 0.05); },
    coin: function (i) { tone(1320 * Math.pow(2, Math.min(i, 12) / 12), 0.09, 'sine', 0.09); tone(2640 * Math.pow(2, Math.min(i, 12) / 12), 0.05, 'sine', 0.03); },
    whoosh: function () { tone(300, 0.25, 'sawtooth', 0.04, 0, 1400); },
    thud: function () { tone(140, 0.18, 'sine', 0.25, 0, 60); },
    pop: function () { tone(600, 0.08, 'triangle', 0.1, 0, 1200); },
    burst: function () { tone(220, 0.3, 'sawtooth', 0.08, 0, 880); tone(880, 0.25, 'triangle', 0.08, 0.05, 1760); },
    fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i === 3 ? 0.4 : 0.12, 'square', 0.05, i * 0.1); }); },
    stamp: function () { tone(900, 0.06, 'square', 0.06); tone(1350, 0.12, 'triangle', 0.08, 0.06); }
  };

  /* ---------------- derived game info ---------------- */
  function road(id) { return (S.roads && S.roads[id]) || { pts: 0, step: 0, zone: 1, best: 0, runs: 0, unlocked: true, unlockAt: 1 }; }
  function unlocked(id) { try { return NA.isUnlocked ? NA.isUnlocked(id) : road(id).unlocked !== false; } catch (e) { return true; } }
  function unlockAt(id) { var r = road(id); return r.unlockAt || (NA.games && NA.games[id] && NA.games[id].unlock) || 1; }
  function runs(id) { return road(id).runs || 0; }
  function stat(id) {
    var r = road(id), b = r.best || 0;
    if (id === 'slip-lines') { var sl = lsGet('sl_prog', null); var lv = sl && sl.best; if (lv) return 'LEVEL ' + lv; }
    if (id === 'neon-river') { var rr = lsGet('rr_prog', null); if (rr && Array.isArray(rr.stars)) { var s = rr.stars.reduce(function (a, c) { return a + (+c || 0); }, 0); if (s) return s + ' / 90 STARS'; } }
    if (id === 'morro-bootcamp') b = Math.max(b, +lsGet('mbc_best', 0) || 0);
    if (id === 'brick-blitz') b = Math.max(b, +lsGet('bb_best', 0) || 0);
    if (id === 'party-hill') return b ? 'FLOOR ' + b : (r.runs ? 'FLOOR 1' : '');
    return b ? 'BEST ' + fmt(b) : '';
  }
  /* progress per game from the game's own save: current level (or floor), stars earned, best score */
  function sumv(x) { var t = 0; if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { t += +x[k] || 0; }); return t; }
  function prog(id) {
    var r = road(id), o = { lvl: 0, stars: 0, best: 0, unit: 'Level' }, p;
    if (id === 'slip-lines') { p = lsGet('sl_prog', null); if (p) { o.lvl = +p.level || 0; o.stars = sumv(p.stars); } }
    else if (id === 'brick-blitz') { p = lsGet('bb_prog', null); if (p) { o.lvl = +p.cur || (+p.cleared || 0) + 1; o.stars = sumv(p.stars); } }
    else if (id === 'neon-river') { p = lsGet('rr_prog', null); if (p) { o.lvl = +p.unlocked || 0; o.stars = sumv(p.stars); } }
    else if (id === 'smash-fest') { p = lsGet('sf_prog', null); if (p) { o.lvl = +p.level || 0; o.stars = sumv(p.stars); } }
    else if (id === 'party-hill') { o.unit = 'Floor'; p = lsGet('ph_prog', null); if (p) { o.lvl = +p.reached || 0; o.stars = sumv(p.stars); } o.lvl = Math.max(o.lvl, r.best || 0); }
    else if (id === 'morro-bootcamp') o.best = Math.max(r.best || 0, +lsGet('mbc_best', 0) || 0);
    o.played = runs(id) > 0 || o.lvl > 1 || o.stars > 0 || o.best > 0;
    return o;
  }
  function roadFrac(id) { var r = road(id); return Math.min(1, ((r.pts || 0) % 30) / 30); }
  function nextChestStep(step) { var k = step % 10; return step + (k < 5 ? 5 - k : 10 - k); }
  function questText(q) {
    var n = q.n;
    if (q.kind === 'runs') return 'Play ' + n + ' runs';
    if (q.kind === 'stars') return q.game === 'party-hill' ? 'Climb ' + n + ' floors' : 'Earn ' + n + ' stars';
    if (q.kind === 'games') return 'Play ' + n + ' games';
    if (q.kind === 'starsAny') return n + ' stars, any game';
    return q.text || 'Quest';
  }
  function heroList() {
    var t = Date.now(), list = [], seen = {}, un = GAMES.filter(function (g) { return unlocked(g.id); });
    function add(id, tag, label) { if (id && G[id] && !seen[id] && unlocked(id)) { seen[id] = 1; list.push({ id: id, tag: tag, label: label }); } }
    (S.quests || []).forEach(function (q) { if (!q.done && q.game) add(q.game, 'quest', 'QUEST'); });
    var last = lsGet('na_hub_last', null);
    if (last && t - last.t < 24 * H) add(last.id, 'cont', 'CONTINUE');
    var played = lsGet('na_hub_played', {});
    un.forEach(function (g) { if (!runs(g.id)) add(g.id, 'new', 'NEW'); });
    un.forEach(function (g) { if (!played[g.id] || t - played[g.id] > 3 * 24 * H) add(g.id, 'try', 'TRY IT'); });
    var dayIdx = Math.floor((t - new Date().getTimezoneOffset() * 6e4) / (24 * H));
    if (un.length) add(un[dayIdx % un.length].id, 'feat', 'FEATURED');
    un.forEach(function (g) { add(g.id, 'feat', 'PLAY AGAIN'); });
    return list;
  }

  /* ---------------- display values (lag behind real state during the theatre) ---------------- */
  var disp = { coins: S.coins || 0, gems: S.gems || 0, xp: (S.crown && S.crown.xp) || 0 };
  function need(L) { return NA.xpToNext ? NA.xpToNext(L) : Math.round((50 + 40 * (L - 1) + 3 * (L - 1) * (L - 1)) / 10) * 10; }
  function crownOf(xp) { var L = 1, n; while (xp >= (n = need(L))) { xp -= n; L++; } return { level: L, into: xp, need: n }; }
  var topFmt = function (n) { n = Math.round(+n || 0); return n >= (innerWidth < 400 ? 1e3 : 1e4) ? fmt(n >= 1e6 ? n : Math.floor(n / 100) * 100).replace(/,(\d)\d\d$/, '.$1K').replace(/\.0K$/, 'K') : fmt(n); };
  function paintTop() {
    $('coinNum').textContent = topFmt(disp.coins);
    $('gemNum').textContent = topFmt(disp.gems);
    var c = crownOf(disp.xp);
    $('crownLvl').textContent = c.level;
    var xt = (c.into >= 1e4 ? topFmt(c.into) : fmt(c.into)) + '/' + (c.need >= 1e4 ? topFmt(c.need) : fmt(c.need));
    $('xpTxt').textContent = xt; $('xpTxt').classList.toggle('long', xt.length > 6);
    $('xpFill').style.width = Math.round(100 * c.into / c.need) + '%';
  }
  function bump(id) { var e = $(id); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }

  /* ---------------- Leo ---------------- */
  var leoImg = $('leoImg'), bubbleT = 0, poseT = 0, posing = false, danceI = 0;
  var DANCE = ['hub/dance/d1.webp', 'hub/dance/d4.webp', 'hub/dance/d2.webp', 'hub/dance/d3.webp'];
  /* Outfits are generated pose art: Leo was drawn wearing each item in each dance pose (docs/art-log.md), so nothing is pasted on.
     Body art per pose = mane (orange / neon / gold) x Party Crown (it replaces the small crown painted in the poses):
     hub/dance/dN[-neon|-gold][-crown].webp. Eyewear (dN-shades|goggles.webp) and the cape's front (dN-cape-front.webp: shoulder
     pieces and clasps) are full-size layers over the body; the cape's back (dN-cape.webp) is a full-size layer behind it. */
  var POSE = { d1: { ar: 263 / 460 }, d2: { ar: 242 / 460 }, d3: { ar: 314 / 460 }, d4: { ar: 273 / 460 } };
  var MANE_ART = { neonmane: '-neon', goldmane: '-gold' };
  function poseSrc(k, on) { on = on || {}; return 'hub/dance/' + k + (MANE_ART[on.mane] || '') + (on.head === 'crown' ? '-crown' : '') + '.webp'; }
  function danceSrc() { var k = poseKey(DANCE[danceI]); return poseSrc(k, (typeof wardrobe === 'function' ? wardrobe() : { on: {} }).on); }
  function layer(k, file, cls) { return '<img class="wl ' + cls + '" src="hub/dance/' + k + '-' + file + '.webp" alt="" style="left:0;top:0;width:100%;height:100%">'; }
  function behindLayers(k, on) { return on.back === 'cape' ? layer(k, 'cape', 'b w-cape') : ''; }
  function frontLayers(k, on) {
    return (on.eyes === 'shades' || on.eyes === 'goggles' ? layer(k, on.eyes, 'f w-' + on.eyes) : '') + (on.back === 'cape' ? layer(k, 'cape-front', 'f w-capef') : '');
  }
  /* Leo stands on the painted dance floor whatever the phone's shape. The backdrop is scaled so its floor
     (77% down the picture) lands just above the PLAY row, where it can be seen, rather than behind the card;
     Leo is sized to fill the room between the disco ball and the floor. */
  function placeLeo() {
    var app = $('app'), w = $('leoBtn'), st = $('stage'); if (!app || !w || !st || !app.classList.contains('home')) return;
    var a = app.getBoundingClientRect(), s = st.getBoundingClientRect(), row = document.querySelector('#v-play .playrow');
    var floorY = (row ? row.getBoundingClientRect().top : a.top + a.height * 0.77) - 34;
    var imgH = Math.max((floorY - a.top) / 0.77, a.width * 1.5), imgTop = Math.max(floorY - a.top - imgH * 0.77, -imgH * 0.08);
    floorY = a.top + imgTop + imgH * 0.77; // on wide screens keep the disco ball in view; the floor may then sit a little lower
    app.style.setProperty('--bg-size', Math.round(imgH / 1.5) + 'px ' + Math.round(imgH) + 'px');
    app.style.setProperty('--bg-pos', 'center ' + Math.round(imgTop) + 'px');
    var size = Math.min((floorY - s.top) * 0.68, (a.width - 150) / 0.68, 350);
    w.style.width = size + 'px'; w.style.height = size + 'px'; w.style.maxHeight = 'none';
    w.style.bottom = Math.round(s.bottom - floorY) + 'px';
    var b = $('bubble'); if (b) b.style.bottom = Math.round(s.bottom - floorY + size + 16) + 'px';
    // the band plays ON the round dance floor, towards its back. The floor's tiled top in the 720x1080 backdrop is an
    // ellipse centred (358, 803), half-widths 266 x 48; each player's feet go on it, just behind its middle (Leo stands in front of them).
    // Layout follows the painted reference (docs/art-log.md, lobby reference): the band is about 0.6 of Leo's height,
    // spread in a half circle on the floor's back half, Leo in front of them.
    var imgW = imgH / 1.5, imgL = a.left + (a.width - imgW) / 2, px = imgW / 720, leoH = size;
    var k = leoH * 0.6 / 388; // the flamingo (tallest, 388 px of art) stands at 2/3 of Leo's box
    var SPOT = { drums: [0.15, 339, 238, 0.30], bass: [0.3, 388, 212, 0.55], keys: [0.71, 293, 210, 0.55], sax: [0.87, 369, 162, 0.30] };
    document.querySelectorAll('#band img').forEach(function (im) {
      var p = SPOT[im.getAttribute('data-b')], h = p[1] * k, wd = p[2] * k, half = wd / 2;
      var cx = Math.max(a.left + half + 2, Math.min(a.right - half - 2, a.left + p[0] * a.width));
      var u = Math.max(-0.85, Math.min(0.85, ((cx - imgL) / px - 358) / 266)); // keep the feet on the floor
      cx = imgL + (358 + u * 266) * px;
      var feet = a.top + imgTop + (803 - p[3] * 48 * Math.sqrt(1 - u * u)) * px; // inner pair a step further back
      im.style.height = h + 'px'; im.style.width = wd + 'px';
      im.style.left = Math.round(cx - half - s.left) + 'px';
      im.style.bottom = Math.round(s.bottom - feet - h * 0.01) + 'px';
      var sh = im.nextElementSibling; if (sh && sh.classList.contains('bsh')) {
        sh.style.width = Math.round(wd * 0.95) + 'px'; sh.style.left = Math.round(cx - wd * 0.475 - s.left) + 'px'; sh.style.bottom = Math.round(s.bottom - feet - 6) + 'px';
      }
    });
    var hz = $('haze'); if (hz) { hz.style.bottom = Math.round(s.bottom - floorY - 10) + 'px'; hz.style.height = Math.round(leoH * 0.42) + 'px'; }
    // the crowd stands in front of the stage, from the floor's front edge down behind the PLAY button
    var cr = $('crowd'), v = $('v-play'); if (cr && v) { cr.style.top = Math.round(floorY + 14 - v.getBoundingClientRect().top) + 'px'; cr.style.height = 'auto'; cr.style.bottom = '-6px'; }
  }
  addEventListener('resize', placeLeo);
  // re-place whenever the stage settles (fonts, the PLAY row filling in), so nothing keeps a stale position
  if (window.ResizeObserver) new ResizeObserver(function () { placeLeo(); }).observe($('stage'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeLeo);
  function poseKey(src) { var m = /dance\/(d\d)[.-]/.exec(src || ''); return m ? m[1] : null; }
  function dressHome() {
    var k = poseKey(leoImg.getAttribute('src')), P = POSE[k], bx = $('lbox'); if (!bx) return;
    var w = (typeof wardrobe === 'function') ? wardrobe() : { on: {} }, on = w.on || {};
    bx.style.aspectRatio = P ? String(P.ar) : '1';
    if (P) { var want = poseSrc(k, on); if (leoImg.getAttribute('src') !== want) leoImg.setAttribute('src', want); }
    $('lwB').innerHTML = P ? behindLayers(k, on) : ''; $('lwF').innerHTML = P ? frontLayers(k, on) : '';
  }
  function preloadOutfit() { // only the art the current outfit needs
    var on = (typeof wardrobe === 'function' ? wardrobe() : { on: {} }).on || {};
    DANCE.forEach(function (u) { var k = poseKey(u), list = [poseSrc(k, on)];
      if (on.eyes === 'shades' || on.eyes === 'goggles') list.push('hub/dance/' + k + '-' + on.eyes + '.webp');
      if (on.back === 'cape') list.push('hub/dance/' + k + '-cape.webp', 'hub/dance/' + k + '-cape-front.webp');
      list.forEach(function (src) { var i = new Image(); i.src = src; }); });
  }
  preloadOutfit();
  setInterval(function () {
    if (posing || document.hidden || document.querySelector('.rm')) return;
    danceI = (danceI + 1) % DANCE.length; leoImg.src = danceSrc(); dressHome();
    var l = $('leo'), cr = $('crowd'), bd = $('band'); [l, cr, bd].forEach(function (e) { if (!e) return; e.classList.remove('beat'); void e.offsetWidth; e.classList.add('beat'); });
  }, 460);
  function leoSrc(pose) { return ART[pose] || ART.idle; }
  function setPose(pose, ms) {
    posing = pose !== 'idle'; leoImg.src = pose === 'idle' ? danceSrc() : leoSrc(pose); dressHome();
    clearTimeout(poseT);
    if (ms) poseT = setTimeout(function () { posing = false; leoImg.src = danceSrc(); dressHome(); }, ms);
  }
  leoImg.onerror = function () { if (leoImg.src.indexOf(LEO_FALLBACK) < 0) leoImg.src = LEO_FALLBACK; };
  function say(text, ms) {
    var b = $('bubble'); b.textContent = text; b.classList.remove('hide');
    clearTimeout(bubbleT); bubbleT = setTimeout(function () { b.classList.add('hide'); }, ms || 4200);
  }
  function leoTap() {
    var l = $('leo'); l.classList.remove('tap'); void l.offsetWidth; l.classList.add('tap');
    setTimeout(function () { l.classList.remove('tap'); }, 520);
    setPose(Math.random() < 0.5 ? 'happy' : 'wow', 1300); hap('light'); sfx.pop();
    var ready = (S.chests && S.chests.slots || []).some(function (c) { return c && c.status === 'ready'; });
    say(ready && Math.random() < 0.4 ? line('chestReady') : line(Math.random() < 0.7 ? 'idle' : 'welcome'));
  }

  /* ---------------- Leo's Venue: the home hero diorama, picked by Crown level ---------------- */
  var VENUES = [
    { max: 2, id: 'garage', name: 'Garage Party' }, { max: 4, id: 'rink', name: 'Roller Rink' }, { max: 7, id: 'nightclub', name: 'Neon Nightclub' },
    { max: 11, id: 'rooftop', name: 'Rooftop Bash' }, { max: 1e9, id: 'palace', name: 'Disco Palace' }
  ];
  function venueFor(L) { for (var i = 0; i < VENUES.length; i++) if (L <= VENUES[i].max) return VENUES[i]; return VENUES[4]; }
  function renderVenue() {
    var L = (S.crown && S.crown.level) || 1, v = venueFor(L), im = $('venueImg');
    var src = KIT + 'venue-' + v.id + '.webp';
    if (im.getAttribute('src') !== src) im.src = src;
    $('venue').dataset.v = v.id; $('vname').textContent = v.name;
  }
  window.__venueFor = venueFor;

  /* ---------------- render: home ---------------- */
  var heroIdx = 0, curHero = null;
  var TAGC = { quest: 'pink', cont: 'gold', 'new': 'cyan', 'try': 'green', feat: '' };
  function heroSub(id) {
    var o = prog(id), q = (S.quests || []).filter(function (x) { return x.game === id && !x.done; })[0];
    if (q) return 'Quest: ' + esc(questText(q)) + ' · ' + q.p + '/' + q.n;
    if (!o.played) return 'New game! Tap to start';
    if (o.lvl) return 'Continue · ' + o.unit + ' ' + o.lvl;
    return o.best ? 'Best ' + fmt(o.best) + ' · beat it!' : 'Play again';
  }
  function renderHero(anim) {
    var list = heroList(); if (!list.length) return;
    var h = list[heroIdx % list.length]; curHero = h;
    var g = G[h.id], pb = $('playBtn');
    pb.style.setProperty('--c1', g.c1);
    pb.innerHTML = '<span class="pth"><img src="' + g.thumb + '" alt=""></span><span class="pcol"><span class="lbl">PLAY</span><span class="pname">' + esc(g.title) + '</span></span>';
    pb.setAttribute('aria-label', 'Play ' + g.title + '. ' + heroSub(h.id).replace(/<[^>]*>/g, ''));
    if (anim) { pb.classList.remove('swapping'); void pb.offsetWidth; pb.classList.add('swapping'); }
  }
  function renderRails() {
    var st = S.streak || { n: 0 };
    var sd = $('streakRb').querySelector('.disc'); sd.innerHTML = st.today ? I.flame : (st.n ? I.flame : I.flameOff);
    $('streakLab').textContent = (st.n || 0) + (st.n === 1 ? ' day' : ' days');
    var gift = S.gift || {}; var grb = $('giftRb');
    grb.classList.toggle('ready', !!gift.ready);
    $('giftLab').textContent = gift.ready ? 'FREE!' : fmtLeft(gift.msLeft || 0);
    var m = (S.chests && S.chests.meter) || 0;
    $('meter').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < m ? 'on' : '') + '"></i>'; }).join('');
  }
  function questSheet() {
    renderQuests(); var s = sheet('<h3>Daily quests</h3><p>' + esc($('qReset').textContent) + '</p><div class="quests qsheet">' + $('quests').innerHTML + '</div>', 'qs');
  }
  function renderQuests(pre, stamp) {
    pre = pre || []; stamp = stamp || [];
    var qs = S.quests || [], done = qs.filter(function (q) { return q.done && pre.indexOf(q.id) < 0; }).length;
    $('qCount').textContent = done + '/' + qs.length;
    var qrb = $('questRb'); if (qrb) { var cb = qrb.querySelector('.cnt'); if (cb) cb.remove(); if (qs.length - done > 0) qrb.insertAdjacentHTML('beforeend', '<span class="u-badge cnt">' + (qs.length - done) + '</span>'); }
    var mid = new Date(); mid.setHours(24, 0, 0, 0);
    $('qReset').textContent = 'New in ' + fmtLeft(mid - Date.now());
    $('quests').innerHTML = qs.map(function (q, i) {
      var isDone = q.done && pre.indexOf(q.id) < 0, p = isDone ? q.n : Math.min(q.p, q.n - (q.done ? 1 : 0));
      var ic = q.game && G[q.game] ? '<img src="' + G[q.game].thumb + '" alt="">' : '<span class="qic">' + I.games + '</span>';
      return '<button class="q u-card press' + (isDone ? ' done' : '') + (stamp.indexOf(q.id) >= 0 ? ' stamp' : '') + '" data-q="' + i + '">' +
        '<span class="qt">' + ic + '<span class="u-txt u-q">' + esc(questText(q)) + '</span></span>' +
        '<span class="qbar"><span class="rbar u-bar"><i style="width:' + Math.round(p / q.n * 100) + '%"></i></span><span class="u-txt qn">' + p + '/' + q.n + '</span></span>' +
        (isDone ? '<span class="tick">' + I.check + '</span>' : '') + '</button>';
    }).join('');
  }
  var CH_ORDER = { ready: 0, unlocking: 1, locked: 2 };
  function renderChestRb() {
    var slots = (S.chests && S.chests.slots) || [], have = slots.filter(Boolean), rb = $('chestRb'); if (!rb) return;
    var best = have.slice().sort(function (a, b) { return (CH_ORDER[a.status] || 3) - (CH_ORDER[b.status] || 3); })[0];
    $('chestDisc').innerHTML = chestSVG(best ? best.tier : 'wooden');
    rb.classList.toggle('ready', !!best && best.status === 'ready'); rb.classList.toggle('none', !best);
    $('chestLab').textContent = !best ? 'Chests' : best.status === 'ready' ? 'OPEN!' : best.status === 'unlocking' ? fmtClock(best.msLeft) : '';
    var cb = rb.querySelector('.cnt'); if (cb) cb.remove();
    if (have.length) rb.insertAdjacentHTML('beforeend', '<span class="u-badge cnt">' + have.length + '</span>');
  }
  function chestRoom() {
    renderChests(); var m = (S.chests && S.chests.meter) || 0;
    var s = sheet('<h3>Chests</h3><div class="chests room">' + $('chests').innerHTML + '</div><div class="meterline"><span class="u-txt">Next chest</span><span class="meter big">' +
      [0, 1, 2].map(function (i) { return '<i class="' + (i < m ? 'on' : '') + '"></i>'; }).join('') + '</span><span class="u-small">Win with a star</span></div>', 'croom');
    s.el.addEventListener('click', function (e) { if (e.target.closest('.slot')) s.close(); }, true);
  }
  var hiddenSlots = [];
  function renderChests() {
    var slots = (S.chests && S.chests.slots) || [null, null, null, null];
    $('chests').innerHTML = slots.map(function (c, i) {
      if (!c) return '<button class="slot empty" data-slot="' + i + '" aria-label="Empty chest slot"><span class="ch">' + chestSVG('wooden') + '</span><span class="sl u-txt">Empty</span></button>';
      var lbl = c.status === 'ready' ? 'OPEN!' : c.status === 'unlocking' ? fmtClock(c.msLeft) : (TIER_MS[c.tier] ? fmtLeft(c.msLeft) : 'OPEN!');
      var ad = (c.status === 'unlocking' || c.status === 'locked') && (c.adsLeft == null || c.adsLeft > 0) ? '<span class="ad u-txt">' + I.adPlay + '-1h</span>' : '';
      return '<button class="slot ' + c.status + (hiddenSlots.indexOf(i) >= 0 ? ' hidden-new' : '') + '" data-slot="' + i + '" aria-label="' + TIER_NAME[c.tier] + ' chest">' + ad +
        '<span class="ch">' + chestSVG(c.tier) + '</span><span class="sl u-txt">' + lbl + '</span></button>';
    }).join('');
    lsSet('na_hub_slots', slots.map(function (c) { return c ? c.tier : null; }));
  }
  function renderGoal() {
    var el = $('goal'); if (!el) return;
    var cr = S.crown || { level: 1, xpInLevel: 0, xpToNext: 40 }, nxt = null;
    GAMES.forEach(function (g) { var u = unlockAt(g.id); if (u > cr.level && (!nxt || u < unlockAt(nxt.id))) nxt = g; });
    if (!nxt) { el.style.display = 'none'; return; }
    var L = unlockAt(nxt.id), left = Math.max(0, cr.xpToNext - cr.xpInLevel);
    for (var k = cr.level + 1; k < L; k++) left += NA.xpToNext(k);
    var tot = 0; for (var j = cr.level; j < L; j++) tot += NA.xpToNext(j);
    var pct = Math.max(4, Math.min(100, Math.round(100 * (tot - left) / tot)));
    el.style.display = '';
    el.style.setProperty('--p', pct);
    el.innerHTML = '<span class="ring"><img src="' + nxt.thumb + '" alt="">' + IMG('lock', 'glk') + '</span><span class="u-txt nlab">Crown ' + L + '</span>';
    el.dataset.msg = nxt.title + ' opens at Crown ' + L + '. ' + fmt(left) + ' XP to go!';
  }
  function renderHome() { setTimeout(placeLeo, 0); if (!posing && !poseKey(leoImg.getAttribute('src'))) leoImg.src = danceSrc(); dressHome(); renderVenue(); renderHero(); renderRails(); renderGoal(); renderQuests(); renderChests(); renderChestRb(); }

  /* ---------------- render: games ---------------- */
  function gameOrder() {
    var hl = heroList().map(function (h) { return h.id; });
    var un = GAMES.filter(function (g) { return unlocked(g.id); }).sort(function (a, b) { return hl.indexOf(a.id) - hl.indexOf(b.id); });
    return un.concat(GAMES.filter(function (g) { return !unlocked(g.id); }).sort(function (a, b) { return unlockAt(a.id) - unlockAt(b.id); }));
  }
  function badgeFor(id) {
    if (!unlocked(id)) return '';
    var last = lsGet('na_hub_last', null);
    if (!runs(id)) return '<span class="u-pill cyan bdg">New</span>';
    var q = (S.quests || []).filter(function (x) { return x.game === id && !x.done; })[0];
    if (q) return '<span class="u-pill pink bdg">Quest</span>';
    if (last && last.id === id && Date.now() - last.t < 24 * H) return '<span class="u-pill gold bdg">Last played</span>';
    return '';
  }
  function cardLine(id) {
    if (!unlocked(id)) return IMG('crown', 'sm') + 'Crown ' + unlockAt(id);
    var o = prog(id);
    if (!o.played) return 'Not played yet';
    if (o.lvl) return o.unit + ' ' + o.lvl + (o.stars ? '<span class="st">' + IMG('star', 'sm') + o.stars + '</span>' : '');
    return o.best ? 'Best ' + fmt(o.best) : 'Played';
  }
  function renderGames() {
    var lvl = S.crown ? S.crown.level : 1;
    $('gamesSub').textContent = GAMES.filter(function (g) { return unlocked(g.id); }).length + ' of ' + GAMES.length + ' open · Crown ' + lvl;
    var daily = lsGet('sl_daily', {}) || {}, tk = todayKey(), dn = daily[tk];
    var dc = $('dailyCard'); dc.href = 'slip-lines.html?daily=' + tk; dc.dataset.game = 'slip-lines';
    dc.innerHTML = '<span class="cal-ic">' + I.calendar + (dn ? '' : '<span class="u-badge">1</span>') + '</span><div><b class="u-txt u-h3">Daily Puzzle</b><span>' +
      new Date().toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' }) + ' · Slip Lines</span></div><span class="go u-btn s ' + (dn ? 'off' : '') + '">' + (dn ? 'Done' : 'Play') + '</span>';
    $('grid').innerHTML = gameOrder().map(function (g, k) {
      var r = road(g.id), lock = !unlocked(g.id), step = r.step || 0;
      return '<button class="card gc u-card' + (lock ? ' locked' : '') + '" data-game="' + g.id + '" style="--c1:' + g.c1 + ';--c2:' + g.c2 + ';--accent:' + g.c1 + ';--accent-deep:' + g.deep + ';--i:' + k + '">' +
        '<div class="art"><img src="' + g.thumb + '" alt="" loading="lazy"><img class="glogo" src="' + g.logo + '" alt="' + esc(g.title) + '">' + badgeFor(g.id) +
        (lock ? '<span class="lock">' + I.lock + '</span>' : '') + '</div>' +
        '<div class="foot"><span class="stat">' + cardLine(g.id) + '</span>' +
        (lock ? '' : '<span class="u-bar accent"><i style="width:' + Math.round(step / 50 * 100) + '%"></i></span>') + '</div></button>';
    }).join('');
    var seenNew = lsGet('na_hub_seen_new', []);
    GAMES.forEach(function (g) { if (unlocked(g.id) && seenNew.indexOf(g.id) < 0) seenNew.push(g.id); });
    lsSet('na_hub_seen_new', seenNew); updateDot();
  }
  function updateDot() {
    var seenNew = lsGet('na_hub_seen_new', []);
    $('gamesDot').hidden = !GAMES.some(function (g) { return unlocked(g.id) && !runs(g.id) && seenNew.indexOf(g.id) < 0; });
  }

  /* ---------------- render: road ---------------- */
  var roadGame = null;
  function rewardIcon(r) {
    if (r.chest) return '<span class="rw-i">' + chestSVG(r.chest) + '</span><span class="u-txt u-num">' + (r.gems ? '+' + r.gems : TIER_NAME[r.chest]) + '</span>';
    if (r.coins) return '<span class="rw-i">' + I.coin + '</span><span class="u-txt u-num">' + r.coins + '</span>';
    if (r.gems) return '<span class="rw-i">' + I.gem + '</span><span class="u-txt u-num">' + r.gems + '</span>';
    return '<span class="rw-i">' + I.star + '</span><span class="u-txt u-num">' + (r.xp || 10) + ' XP</span>';
  }
  function renderRoad() {
    if (!roadGame) roadGame = (curHero && curHero.id) || 'slip-lines';
    $('roadTabs').innerHTML = GAMES.map(function (g) {
      return '<button class="rt press' + (g.id === roadGame ? ' on' : '') + (unlocked(g.id) ? '' : ' locked') + '" data-rt="' + g.id + '"><img src="' + g.thumb + '" alt=""><span class="u-txt">' + esc(g.title) + '</span></button>';
    }).join('');
    var R = NA.getRoad ? NA.getRoad(roadGame) : null, g = G[roadGame];
    if (!R) { $('roadBody').innerHTML = '<p class="foot-note">Road not available.</p>'; return; }
    var zn = R.zoneNames || [], step = R.step || 0, zone = R.zone || 1, rewards = R.rewards || [];
    var head = '<div class="road-head u-card" style="--accent:' + g.c1 + ';--accent-deep:' + g.deep + '"><div class="big u-txt u-h1">' + step + '<small class="u-txt">of 50</small></div><div style="flex:1;min-width:0">' +
      '<h3 class="u-txt u-h3">' + esc(g.title) + '</h3><p class="u-small">Zone ' + zone + ': ' + esc(zn[zone - 1] || '') + (R.ptsToNext ? ' · ' + R.ptsToNext + (R.type === 'tower' ? ' floor' : ' star') + (R.ptsToNext > 1 ? 's' : '') + ' to next step' : '') + '</p>' +
      '<div class="u-bar accent"><i style="width:' + Math.round(step / 50 * 100) + '%"></i></div></div></div>' +
      (unlocked(roadGame) ? '' : '<p class="foot-note" style="margin:0 0 8px">Unlocks at Crown ' + unlockAt(roadGame) + '. Peek at the prizes!</p>');
    /* reward tiles on a path that climbs from step 1 at the bottom; each tile hangs off the path on alternate sides */
    var html = '<div class="rpath" style="--accent:' + g.c1 + ';--accent-deep:' + g.deep + '">', togo = R.ptsToNext ? R.ptsToNext + ' ' + (R.type === 'tower' ? 'floor' : 'star') + (R.ptsToNext > 1 ? 's' : '') + ' to go' : 'Play to reach it';
    for (var i = 50; i >= 1; i--) {
      var r = rewards[i - 1] || {}, z = Math.floor((i - 1) / 10) + 1, st = i <= step ? 'done' : i === step + 1 ? 'cur' : 'lock';
      html += '<div class="rs ' + st + (r.chest ? ' big t-' + r.chest : '') + (i % 2 ? ' sr' : ' sl') + '" data-step="' + i + '">' + (i > 1 ? '<i class="seg"></i>' : '') +
        '<span class="node u-txt">' + (st === 'done' ? I.check : i) + '</span><i class="brg"></i>' +
        '<div class="tile">' + (st === 'cur' ? '<span class="u-pill gold nxt">Next</span>' : '') + rewardIcon(r) +
        '<span class="sub">' + (st === 'done' ? 'Claimed' : st === 'cur' ? togo : 'Step ' + i) + '</span>' +
        (st === 'done' ? '<span class="stamp">' + I.check + '</span>' : st === 'lock' ? '<span class="lk">' + I.lock + '</span>' : '') + '</div>' +
        (st === 'cur' ? '<span class="me"><img src="' + ART.head + '" alt=""></span>' : '') + '</div>';
      if (i % 10 === 1) html += '<div class="zone-tile u-card' + (step >= i - 1 ? '' : ' zlock') + '" data-v="' + VENUES[z - 1].id + '"><img src="' + KIT + 'venue-' + VENUES[z - 1].id + '.webp" alt=""><span class="u-txt u-small zn">Zone ' + z + (step >= i - 1 ? '' : ' · locked') + '</span><b class="u-txt u-h3">' + esc(zn[z - 1] || VENUES[z - 1].name) + '</b></div>';
    }
    html += '</div>';
    $('roadBody').innerHTML = head + html;
  }
  function scrollRoadToCurrent() {
    var cur = document.querySelector('#roadBody .rs.cur') || document.querySelector('#roadBody .rs.done');
    var v = $('v-road'); if (cur) v.scrollTop += cur.getBoundingClientRect().top - v.getBoundingClientRect().top - v.clientHeight * 0.55;
  }

  /* ---------------- render: shop ---------------- */
  /* Remove Ads card: real purchase in the native app (NA_Iap from the app wrapper), "Soon" on the web build. */
  function noAdsCard() {
    var iap = window.NA_Iap, owned = !!((S.ads && S.ads.noAds) || (iap && iap.owned));
    var body = '<span class="na-ic">' + I.noads + '</span><div><b class="u-txt u-h3">Remove ads</b><span class="u-small">No breaks + a 5th chest slot</span></div>';
    if (owned) return '<div class="sec-t u-txt u-h3">No more breaks</div><div class="noads u-card">' + body.replace('No breaks + a 5th chest slot', 'Thank you! Ads are removed') + '<span class="u-btn s off" style="pointer-events:none">Owned</span></div>';
    if (iap && iap.available) return '<div class="sec-t u-txt u-h3">No more breaks</div><button class="noads u-card press" data-iap="buy">' + body + '<span class="u-btn s" style="pointer-events:none">' + esc(iap.price || '') + '</span></button>' +
      '<button class="btn ghost press" data-iap="restore" style="margin-top:8px">Restore purchase</button>';
    return '<div class="sec-t u-txt u-h3">No more breaks ' + SOON + '</div><button class="noads u-card press soon" data-soon="1"><i class="lockb">' + IMG('lock') + '</i>' + body + '<span class="u-cost off">$3.99</span></button>';
  }
  function iapTap(what) {
    var iap = window.NA_Iap; if (!iap) return;
    var run = what === 'restore' ? iap.restore() : iap.buy();
    run.then(function (ok) { S = NA.getState(); renderAll(); toast(ok ? 'Ads removed. Thank you!' : (what === 'restore' ? 'No purchase found to restore.' : 'The purchase did not go through.')); });
  }
  var SOON = '<span class="u-pill soonp">' + IMG('lock') + 'Soon</span>';
  var ITEMS = [
    { n: 'Party Crown', r: 'common', p: 500, a: IMG('it-crown') },
    { n: 'Star Shades', r: 'common', p: 500, a: IMG('it-shades') },
    { n: 'Neon Mane', r: 'rare', p: 1500, a: IMG('it-neonmane') },
    { n: 'Aviator Goggles', r: 'rare', p: 1500, a: IMG('it-goggles') },
    { n: 'Disco Cape', r: 'epic', p: 4000, a: IMG('it-cape') },
    { n: 'Golden Mane', r: 'leg', p: 300, gem: 1, a: IMG('it-goldmane') }
  ];
  ITEMS.forEach(function (it, i) { it.id = ['crown', 'shades', 'neonmane', 'goggles', 'cape', 'goldmane'][i]; it.slot = { crown: 'head', shades: 'eyes', goggles: 'eyes', neonmane: 'mane', goldmane: 'mane', cape: 'back' }[it.id]; });
  function wardrobe() { var w = lsGet('na_wardrobe', null) || {}; w.owned = w.owned || []; w.on = w.on || {}; return w; }
  function dressedLeo(cls) {
    var on = wardrobe().on;
    return '<div class="dleo ' + (cls || '') + '">' + behindLayers('d4', on) + '<img class="wbody" src="' + poseSrc('d4', on) + '" alt="King Leo">' + frontLayers('d4', on) + '</div>';
  }
  function itemTap(i) {
    var it = ITEMS[i], w = wardrobe();
    if (w.owned.indexOf(it.id) < 0) {
      var cur = it.gem ? 'gems' : 'coins', ok = false;
      try { ok = NA.spend ? NA.spend(cur, it.p) : false; } catch (e) {}
      if (!ok) { toast('Not enough ' + cur + ' yet. Keep playing!'); hap('fail'); return; }
      w.owned.push(it.id); w.on[it.slot] = it.id; hap('success'); sfx.fanfare(); confetti(30); toast(it.n + ' is yours! Leo is wearing it.');
    } else { w.on[it.slot] = w.on[it.slot] === it.id ? null : it.id; hap('light'); }
    lsSet('na_wardrobe', w); preloadOutfit(); S = NA.getState(); paintTop(); renderShop();
  }
  function renderShop() {
    var gift = S.gift || {};
    var h = '<div class="gift-card u-card"><span class="gi">' + I.gift + '</span><div><b class="u-txt u-h3">Lion\'s Gift</b><span class="u-small">' + (gift.ready ? 'Free every 4 hours' : 'Next free gift in ' + fmtLeft(gift.msLeft || 0)) + '</span></div>' +
      (gift.ready ? '<button class="btn press" id="shopGift">Open</button>' : '') + '</div>';
    var W = wardrobe();
    h += '<div class="sec-t u-txt u-h3">Royal wardrobe</div><div class="items">' + ITEMS.map(function (it, ix) {
      var own = W.owned.indexOf(it.id) >= 0, worn = W.on[it.slot] === it.id;
      return '<button class="item u-card press r-' + it.r + (worn ? ' worn' : '') + '" data-item="' + ix + '">' + (own ? '' : '') + '<span class="u-cost">' + (own ? (worn ? 'WEARING' : 'WEAR') : (it.gem ? I.gem : I.coin) + fmt(it.p)) + '</span><span class="ia">' + it.a + '</span><b class="u-txt u-h3">' + it.n + '</b><span class="rar">' + (it.r === 'leg' ? 'legendary' : it.r) + '</span></button>';
    }).join('') + '</div>';
    h += noAdsCard();
    h += '<div class="sec-t u-txt u-h3">Gem packs ' + SOON + '</div><div class="items">' + [[80, '$0.99'], [500, '$4.99'], [1200, '$9.99']].map(function (p) {
      return '<button class="item u-card press r-rare soon" data-soon="1"><i class="lockb">' + IMG('lock') + '</i><span class="u-cost off">' + p[1] + '</span><span class="ia">' + IMG('gempile') + '</span><b class="u-txt u-h3">' + p[0] + ' gems</b></button>';
    }).join('') + '</div><p class="foot-note">Purchases are not live yet. Nothing here costs money.</p>';
    $('shopBody').innerHTML = h;
  }

  /* ---------------- render: me ---------------- */
  var calM = null;
  function streakDays() {
    var d = lsGet('na_hub_days', {});
    if (S.streak && S.streak.last && !d[S.streak.last]) { d[S.streak.last] = 1; lsSet('na_hub_days', d); }
    return d;
  }
  function renderMe() {
    var c = S.crown || { level: 1, xpInLevel: 0, xpToNext: 50 }, st = S.streak || { n: 0, best: 0, freezes: 0 };
    var totalRuns = GAMES.reduce(function (a, g) { return a + runs(g.id); }, 0), steps = GAMES.reduce(function (a, g) { return a + (road(g.id).step || 0); }, 0);
    $('meSub').textContent = 'Guest · saved on this device';
    var h = '<div class="mestage">' + dressedLeo() + '<button class="u-btn s green press" id="dressBtn">Dress up</button></div><div class="prof u-card"><span class="av"><img src="' + ART.head + '" alt=""></span><div style="flex:1;min-width:0"><h3 class="u-txt u-h2">Royal Guest</h3><p class="u-small">Crown ' + c.level + ' · ' + fmt(c.xpInLevel) + ' / ' + fmt(c.xpToNext) + ' XP</p>' +
      '<div class="rbar u-bar"><i style="width:' + Math.round(c.xpInLevel / c.xpToNext * 100) + '%"></i></div></div></div>';
    h += '<div class="sec-t u-txt u-h3">Stats</div><div class="stats"><div><b>' + fmt(totalRuns) + '</b><span>Runs</span></div><div><b>' + steps + '</b><span>Road steps</span></div><div><b>' + (st.best || 0) + '</b><span>Best streak</span></div></div>';
    h += '<div class="bests u-inset">' + GAMES.map(function (g) { return '<div><img src="' + g.thumb + '" alt=""><span>' + esc(g.title) + '</span><b>' + cardLine(g.id) + '</b></div>'; }).join('') + '</div>';
    // streak
    var n = st.n || 0, got = st.today ? ((n - 1) % 7) + 1 : n % 7, next = st.today ? -1 : n % 7;
    h += '<div class="sec-t u-txt u-h3" id="streakSec">Streak</div><div class="streak-card u-panel"><div class="streak-top"><span class="fl">' + (n ? I.flame : I.flameOff) + '</span><div style="flex:1"><b class="u-txt u-h3">' + n + ' day streak</b><p>' +
      (st.today ? 'Today counts! Come back tomorrow.' : 'Finish 1 daily quest to keep it going.') + ' Freezes: ' + (st.freezes || 0) + '/2</p></div></div>';
    h += '<div class="week">' + STREAK_CAL.map(function (r, i) {
      var ic = r.chest ? chestSVG(r.chest) : r.gems ? I.gem : I.coin;
      return '<div class="wd' + (i < got ? ' got' : '') + (i === next ? ' next' : '') + '">D' + (i + 1) + ic + '<span>' + (r.coins || r.gems || TIER_NAME[r.chest]) + '</span></div>';
    }).join('') + '</div>';
    h += '<div style="display:flex;gap:10px;margin-top:12px">' + (st.repairable ? '<button class="btn ad press" id="repairBtn" style="flex:1">' + I.adPlay + ' Repair streak</button>' : '') +
      '<button class="btn cyan press" id="freezeBtn" style="flex:1"' + ((st.freezes || 0) >= 2 || (S.coins || 0) < 300 ? ' disabled' : '') + '>Buy freeze ' + I.coin + '300</button></div>';
    h += '<div class="cal" id="calSec"><div class="calhead"><button class="nav u-btn purple s" id="prevM" aria-label="Previous month"><i class="chev l"></i></button><b class="u-txt u-h3" id="monthLbl"></b><button class="nav u-btn purple s" id="nextM" aria-label="Next month"><i class="chev"></i></button></div><div class="days" id="days"></div></div></div>';
    // settings
    var s = settings();
    function tog(k, ic, label, sub) { return '<button class="set" data-set="' + k + '"><span class="si">' + I[ic] + '</span><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><i class="tog' + (s[k] ? ' on' : '') + '"></i></button>'; }
    h += '<div class="sec-t u-txt u-h3" id="setSec">Settings</div><div class="settings u-panel">' + tog('sound', 'sound', 'Sound effects') + tog('music', 'music', 'Music') + tog('haptics', 'haptic', 'Vibration') +
      tog('leftHanded', 'hand', 'Left-handed', 'Mirrors side buttons in games and the lobby') + tog('reducedMotion', 'motion', 'Reduced motion', 'Fewer flying coins and wobbles') + '</div>' +
      (window.NA_Consent && NA_Consent.privacyOptionsRequired ? '<button class="btn ghost press" data-privacy="1" style="margin-top:8px">Privacy choices</button>' : '');
    h += '<div class="sec-t u-txt u-h3">DEVELOPER</div><div class="dev"><button class="btn cyan press" data-dev="run">Simulate run</button><button class="btn cyan press" data-dev="xp">+300 XP</button>' +
      '<button class="btn cyan press" data-dev="chest">Give Gold chest</button><button class="btn cyan press" data-dev="hour">Skip 1 hour</button>' +
      '<button class="btn red press" data-dev="reset" style="grid-column:1/-1">Reset all progress</button></div>';
    h += '<p class="foot-note">' + esc(APP) + ' · progress ' + (S.mock ? 'MOCK (progression.js missing)' : 'v' + (S.version || NA.version)) + '</p>';
    $('meBody').innerHTML = h;
    renderCal();
  }
  function renderCal() {
    if (!$('days')) return;
    var t = new Date(), tk = todayKey(), daily = lsGet('sl_daily', {}) || {}, sd = streakDays();
    if (!calM) calM = new Date(t.getFullYear(), t.getMonth(), 1, 12);
    $('monthLbl').textContent = calM.toLocaleDateString('en', { month: 'long', year: 'numeric' });
    $('nextM').disabled = calM.getFullYear() === t.getFullYear() && calM.getMonth() === t.getMonth();
    var first = (calM.getDay() + 6) % 7, dim = new Date(calM.getFullYear(), calM.getMonth() + 1, 0).getDate();
    var h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (d) { return '<div class="dow">' + d + '</div>'; }).join('');
    for (var i = 0; i < first; i++) h += '<div class="day blank"></div>';
    for (var d = 1; d <= dim; d++) {
      var k = calM.getFullYear() + '-' + pad(calM.getMonth() + 1) + '-' + pad(d), stars = daily[k] || 0;
      var cls = (k > tk ? ' future' : '') + (k === tk ? ' today' : '') + (sd[k] || stars ? ' done' : '');
      h += k > tk ? '<div class="day' + cls + '">' + d + '</div>' :
        '<a class="day' + cls + '" href="slip-lines.html?daily=' + k + '" data-game="slip-lines">' + d + (stars ? '<small>' + I.star.repeat(stars) + '</small>' : '') + '</a>';
    }
    $('days').innerHTML = h;
  }

  /* ---------------- tabs ---------------- */
  var curTab = 'play';
  var RENDER = { play: renderHome, games: renderGames, road: renderRoad, shop: renderShop, me: renderMe };
  function showTab(tab, opts) {
    opts = opts || {};
    if (!RENDER[tab]) tab = 'play';
    var changed = tab !== curTab, ORD = ['shop', 'games', 'play', 'road', 'me'], dir = ORD.indexOf(tab) - ORD.indexOf(curTab); curTab = tab;
    document.querySelectorAll('.view').forEach(function (v) { var on = v.dataset.view === tab; v.classList.toggle('on', on); v.classList.remove('from-l', 'from-r'); if (on && changed && dir) { void v.offsetWidth; v.classList.add(dir > 0 ? 'from-r' : 'from-l'); } });
    $('app').classList.toggle('home', tab === 'play'); setTimeout(placeLeo, 0); 
    document.querySelectorAll('.tab').forEach(function (b) { var on = b.dataset.tab === tab; b.classList.toggle('on', on); b.classList.toggle('pop', on && changed); });
    try { sessionStorage.setItem('na_hub_tab', tab); } catch (e) {}
    RENDER[tab]();
    if (tab === 'road') scrollRoadToCurrent();
    else if (changed) { var v = document.querySelector('.view.on'); if (v) v.scrollTop = 0; }
    if (opts.scrollTo) { var el = $(opts.scrollTo); if (el) setTimeout(function () { el.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }, 30); }
    history.replaceState(null, '', tab === 'play' ? location.pathname + location.search : '#' + tab);
  }
  function renderAll() {
    S = NA.getState(); applySettings();
    if (!theatreBusy) { // numbers roll to their new value instead of jumping
      [['coins', S.coins || 0], ['gems', S.gems || 0], ['xp', (S.crown && S.crown.xp) || 0]].forEach(function (k) {
        if (disp[k[0]] !== k[1]) { if (k[0] !== 'xp' && k[1] > disp[k[0]]) bump(k[0] === 'coins' ? 'coinPill' : 'gemPill'); countTo(k[0], k[1], 450); } });
    }
    paintTop(); RENDER[curTab](); updateDot();
  }

  /* ---------------- launching a game ---------------- */
  function launch(id, href, fromEl) {
    var g = G[id]; if (!g) return;
    if (!unlocked(id)) { lockedSheet(id); return; }
    hap('medium'); sfx.whoosh();
    var t = Date.now(), played = lsGet('na_hub_played', {}); played[id] = t;
    lsSet('na_hub_played', played); lsSet('na_hub_last', { id: id, t: t }); lsSet('arcade_last', g.file);
    try { sessionStorage.setItem('na_hub_tab', curTab); } catch (e) {}
    var url = href || g.file;
    if (reduced() || !fromEl) { location.href = url; return; }
    var r = fromEl.getBoundingClientRect(), z = document.createElement('div');
    z.className = 'zoom'; z.innerHTML = '<img src="' + g.thumb + '" alt="">';
    z.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    document.body.appendChild(z); void z.offsetWidth;
    z.style.cssText = 'left:0;top:0;width:100vw;height:100vh;border-radius:0';
    setTimeout(function () { location.href = url; }, 300);
  }

  /* ---------------- sheets / toasts ---------------- */
  function sheet(html, cls) {
    var o = document.createElement('div'); o.className = 'ovl u-scrim';
    o.innerHTML = '<div class="sheet u-modal ' + (cls || '') + '">' + html + '</div>';
    var m = o.firstChild, h3 = m.querySelector('h3'), oldx = m.querySelector('.x');
    if (oldx) oldx.remove();
    if (h3) { var rb = document.createElement('div'); rb.className = 'u-ribbon'; rb.textContent = h3.textContent; m.insertBefore(rb, m.firstChild); h3.remove(); }
    var x = document.createElement('button'); x.className = 'u-x'; x.setAttribute('aria-label', 'Close'); x.setAttribute('data-close', ''); m.appendChild(x);
    document.body.appendChild(o); fillIcons(o);
    var close = function () { if (!o.parentNode) return; o.classList.add('out'); setTimeout(function () { o.remove(); }, 170); };
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('[data-close]')) close(); });
    return { el: o, close: close };
  }
  function toast(text, img) {
    var t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = '<img src="' + (img || ART.head) + '" alt=""><span>' + esc(text) + '</span>';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800);
  }
  function lockedSheet(id) {
    var g = G[id]; hap('light');
    sheet('<button class="x" data-close>×</button><div class="lk-th"><img src="' + g.thumb + '" alt=""><i>' + I.lock + '</i></div>' +
      '<h3>' + esc(g.title) + '</h3><p>' + esc(line('locked', { N: unlockAt(id) })) + '</p><div class="acts"><button class="btn press" data-close>OK!</button></div>');
  }
  function crownSheet() {
    var c = S.crown, nextG = GAMES.filter(function (g) { return !unlocked(g.id); }).sort(function (a, b) { return unlockAt(a.id) - unlockAt(b.id); })[0];
    sheet('<button class="x" data-close>×</button><div class="lvl">' + I.crown + '<b class="u-txt">' + c.level + '</b></div>' +
      '<h3>Crown ' + c.level + '</h3><p>' + fmt(c.xpToNext - c.xpInLevel) + ' XP to Crown ' + (c.level + 1) + '. Every game, quest and chest gives XP.</p>' +
      (nextG ? '<div class="unl u-inset"><img src="' + nextG.thumb + '" alt=""><div><small class="u-small">Unlocks at Crown ' + unlockAt(nextG.id) + '</small><b class="u-txt u-h3">' + esc(nextG.title) + '</b></div></div>' : '') +
      '<div class="acts"><button class="btn press" data-close>Got it</button></div>');
  }

  /* ---------------- coin flight ---------------- */
  function flyCurrency(kind, from, n, onLand) {
    var fx = $('fx'), target = center($(kind === 'gem' ? 'gemPill' : 'coinPill').querySelector('.ic'));
    if (reduced()) { for (var k = 0; k < n; k++) onLand(k); return Promise.resolve(); }
    return new Promise(function (resolve) {
      var left = n;
      for (var i = 0; i < n; i++) (function (i) {
        var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = kind === 'gem' ? I.gem : I.coin; fx.appendChild(e);
        var a = Math.random() * Math.PI * 2, rad = 30 + Math.random() * 40;
        var p0 = { x: from.x, y: from.y }, p1 = { x: from.x + Math.cos(a) * rad, y: from.y + Math.sin(a) * rad };
        var ctrl = { x: (p1.x + target.x) / 2 + (Math.random() - 0.5) * 160, y: Math.min(p1.y, target.y) - 60 - Math.random() * 80 };
        var t0 = performance.now() + i * 35, burst = 120, dur = 600 + Math.random() * 120;
        e.style.transform = 'translate3d(' + p0.x + 'px,' + p0.y + 'px,0) scale(.4)';
        function step(now) {
          var t = now - t0;
          if (t < 0) return requestAnimationFrame(step);
          if (t < burst) { var b = t / burst, eb = 1 - Math.pow(1 - b, 3);
            e.style.transform = 'translate3d(' + (p0.x + (p1.x - p0.x) * eb) + 'px,' + (p0.y + (p1.y - p0.y) * eb) + 'px,0) scale(' + (0.4 + 0.8 * eb) + ')'; return requestAnimationFrame(step); }
          var u = Math.min(1, (t - burst) / dur), e2 = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, iu = 1 - e2;
          var x = iu * iu * p1.x + 2 * iu * e2 * ctrl.x + e2 * e2 * target.x, y = iu * iu * p1.y + 2 * iu * e2 * ctrl.y + e2 * e2 * target.y;
          e.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (1.2 - 0.45 * e2) + ')';
          if (u < 1 && !skipping) return requestAnimationFrame(step);
          e.remove(); onLand(i); if (--left === 0) resolve();
        }
        requestAnimationFrame(step);
      })(i);
    });
  }
  var countTok = {};
  function countTo(key, to, ms) {
    var from = disp[key], t0 = performance.now(), tok = countTok[key] = (countTok[key] || 0) + 1;
    return new Promise(function (res) {
      if (reduced() || skipping || from === to || !ms) { disp[key] = to; paintTop(); return res(); }
      (function f(now) { if (countTok[key] !== tok) return res(); var u = Math.min(1, (now - t0) / ms); disp[key] = Math.round(from + (to - from) * (1 - Math.pow(1 - u, 2))); paintTop();
        if (u < 1 && !skipping) requestAnimationFrame(f); else { disp[key] = to; paintTop(); res(); } })(t0);
    });
  }
  function giveCurrency(kind, amount, from) {
    if (!amount) return Promise.resolve();
    var key = kind === 'gem' ? 'gems' : 'coins', to = disp[key] + amount, n = kind === 'gem' ? Math.min(6, Math.max(2, amount)) : Math.min(12, Math.max(5, Math.round(amount / 12)));
    var started = false, pill = kind === 'gem' ? 'gemPill' : 'coinPill', counting = null;
    return flyCurrency(kind, from, n, function (i) {
      bump(pill); sfx.coin(i); if (i % 3 === 0) hap('light');
      if (!started) { started = true; counting = countTo(key, to, 500); }
    }).then(function () { return counting || countTo(key, to, 0); });
  }
  function floater(text, at, cls) {
    var f = document.createElement('div'); f.className = 'floater ' + (cls || ''); f.textContent = text;
    f.style.left = at.x + 'px'; f.style.top = at.y + 'px'; $('fx').appendChild(f); setTimeout(function () { f.remove(); }, 1100);
  }
  function confetti(n) {
    if (reduced()) return;
    var fx = $('fx'), cols = ['#ffd84a', '#2ff3ff', '#ff3dbb', '#3dff9a', '#ffffff', '#ff9a2e'];
    for (var i = 0; i < (n || 40); i++) {
      var c = document.createElement('i'); c.className = 'cf';
      c.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + cols[i % cols.length] + ';--dx:' + ((Math.random() - 0.5) * 160) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg;animation-delay:' + Math.random() * 0.25 + 's';
      fx.appendChild(c); setTimeout(function (c) { c.remove(); }.bind(null, c), 1700);
    }
  }

  /* ---------------- XP ring + crown-up ---------------- */
  function animateXp(toXp, crownLevels) {
    var c0 = crownOf(disp.xp), c1 = crownOf(toXp);
    floater('+' + fmt(toXp - disp.xp) + ' XP', center($('crownBtn')), 'xp');
    var chain = Promise.resolve();
    for (var L = c0.level; L < c1.level; L++) (function (L) {
      chain = chain.then(function () {
        disp.xp = toXp; var ring = $('xpFill');
        ring.style.width = '100%'; $('crownLvl').textContent = L; $('xpTxt').textContent = 'MAX';
        return wait(650).then(function () {
          var full = 0; for (var k = 1; k <= L; k++) full += need(k);
          disp.xp = full; ring.style.transition = 'none'; paintTop(); void ring.offsetWidth; ring.style.transition = '';
          return crownUpModal(L + 1, crownLevels);
        });
      });
    })(L);
    return chain.then(function () { disp.xp = toXp; paintTop(); return wait(450); });
  }
  function crownUpModal(L, info) {
    hap('success'); sfx.fanfare(); confetti(50);
    var unl = GAMES.filter(function (g) { return unlockAt(g.id) === L; });
    var rw = '<div class="rew"><div class="u-card">' + I.coin + '<b class="u-txt u-num">+' + fmt(100 + 20 * L) + '</b></div>' + (L % 5 === 0 ? '<div class="u-card">' + I.gem + '<b class="u-txt u-num">+10</b></div><div class="u-card">' + chestSVG('gold') + '<b class="u-txt u-num">Gold</b></div>' : '') + '</div>';
    return new Promise(function (res) {
      var s = sheet('<div class="rays"></div><div class="cu-leo"><img src="' + ART.wow + '" alt=""></div><h3>Crown up!</h3><div class="lvl">' + I.crown + '<b class="u-txt">' + L + '</b></div>' +
        '<p>' + esc(line('levelUp')) + '</p>' + rw + unl.map(function (g) { return '<div class="unl u-inset"><img src="' + g.thumb + '" alt=""><div><small class="u-small">New game unlocked</small><b class="u-txt u-h3">' + esc(g.title) + '</b></div></div>'; }).join('') +
        '<div class="acts"><button class="btn press u-shine" data-close>Awesome!</button></div>', 'cu');
      var mo = new MutationObserver(function () { if (!s.el.parentNode) { mo.disconnect(); res(); } });
      mo.observe(document.body, { childList: true });
    });
  }

  /* ---------------- reward theatre ---------------- */
  var theatreBusy = false;
  function collectPending() {
    var P = []; try { P = NA.consumePending() || []; } catch (e) {}
    var T = { coins: 0, gems: 0, xp: 0, crownUps: [], quests: [], chests: 0, streak: 0, runs: 0, stars: 0, won: false, zone: null, broken: 0 };
    P.forEach(function (p) {
      if (p.kind === 'run') { var r = p.result || {}; T.runs++; T.coins += r.coins || 0; T.gems += r.gems || 0; T.xp += r.xp || 0; T.stars += r.stars || 0; if (r.stars > 0 || r.won) T.won = true; }
      else if (p.kind === 'ad') T.coins += p.coins || 0;
      else if (p.kind === 'crownUp') T.crownUps.push(p.level);
      else if (p.kind === 'quest') T.quests.push(p.id);
      else if (p.kind === 'chest') T.chests++;
      else if (p.kind === 'streak') T.streak = p.n;
      else if (p.kind === 'zone') T.zone = p;
      else if (p.kind === 'streakBroken') T.broken = p.n;
    });
    return T;
  }
  function theatre(T) {
    var any = T.coins || T.gems || T.xp || T.crownUps.length || T.quests.length || T.chests || T.streak;
    if (!any) return Promise.resolve(false);
    theatreBusy = true; skipping = false;
    S = NA.getState();
    // roll display values back to "before", then animate forward
    disp.coins = (S.coins || 0) - T.coins; disp.gems = (S.gems || 0) - T.gems; disp.xp = Math.max(0, ((S.crown && S.crown.xp) || 0) - T.xp);
    // which chest slots are new since we last drew them?
    var prev = T.prevSlots !== undefined ? T.prevSlots : lsGet('na_hub_slots', null), slots = (S.chests && S.chests.slots) || [];
    hiddenSlots = [];
    if (T.chests) {
      slots.forEach(function (c, i) { if (c && prev && !prev[i]) hiddenSlots.push(i); });
      if (!prev) for (var i = slots.length - 1; i >= 0 && hiddenSlots.length < T.chests; i--) if (slots[i]) hiddenSlots.push(i);
    }
    paintTop();
    RENDER[curTab]();
    renderQuests(T.quests);
    renderChests();
    var catcher = document.createElement('div'); catcher.style.cssText = 'position:fixed;inset:0;z-index:40';
    catcher.addEventListener('pointerdown', skipAll); document.body.appendChild(catcher);
    var home = curTab === 'play', from = home ? center($('leoBtn')) : { x: innerWidth / 2, y: innerHeight * 0.5 };
    if (T.runs) { setPose(T.won ? 'happy' : 'sad', 2600); say(line(T.won ? 'win' : 'lose'), 3200); }
    return wait(380)
      .then(function () { return giveCurrency('coin', T.coins, from); })
      .then(function () { return giveCurrency('gem', T.gems, from); })
      .then(function () { if (T.xp || T.crownUps.length) { catcher.style.display = 'none'; return animateXp((S.crown && S.crown.xp) || disp.xp, T.crownUps).then(function () { catcher.style.display = ''; }); } })
      .then(function () {
        if (!T.quests.length) return;
        renderQuests([], T.quests); hap('success'); sfx.stamp();
        return wait(500);
      })
      .then(function () {
        if (T.streak) { var sr = $('streakRb'); sr.classList.remove('bumpy'); bump('streakRb'); toast('Day ' + T.streak + ' streak! The crown is impressed.'); return wait(500); }
      })
      .then(function () {
        var land = hiddenSlots.slice(); hiddenSlots = [];
        if (!land.length) return;
        renderChests(); renderChestRb();
        if (!home) { toast(land.length > 1 ? land.length + ' new chests! Open them on Home.' : 'New chest! Open it on Home.', KIT + 'chest-silver.webp'); hap('medium'); sfx.thud(); return wait(600); }
        bump('chestRb');
        land.forEach(function (i, k) {
          var el = document.querySelector('.slot[data-slot="' + i + '"]'); if (!el) return;
          el.classList.add('hidden-new');
          setTimeout(function () { el.classList.remove('hidden-new'); el.classList.add('landing'); setTimeout(function () { hap('medium'); sfx.thud(); }, reduced() ? 0 : 330); }, skipping ? 0 : k * 260);
        });
        return wait(700 + land.length * 260);
      })
      .then(function () {
        catcher.remove(); theatreBusy = false; skipping = false; renderAll();
        if (T.broken) toast('Your ' + T.broken + '-day streak ended. Repair it in ME!');
        if (T.zone && G[T.zone.game]) toast(G[T.zone.game].title + ': zone ' + T.zone.zone + ' complete!');
        return true;
      });
  }

  /* ---------------- chests ---------------- */
  function chestTap(i) {
    var c = S.chests.slots[i];
    if (!c) { hap('light'); toast('Win 3 runs with a star to earn a chest!'); return; }
    if (c.status === 'ready' || (!TIER_MS[c.tier] && c.status !== 'unlocking')) { openFlow(i, c.tier); return; }
    var cost = Math.max(1, Math.ceil(c.msLeft / 6e5)), adsLeft = c.adsLeft == null ? 3 : c.adsLeft;
    var s = sheet('<button class="x" data-close>×</button><div class="big-ch">' + chestSVG(c.tier) + '</div><h3>' + TIER_NAME[c.tier] + ' Chest</h3>' +
      '<p>' + (c.status === 'locked' ? 'Waiting in line. It starts when the chest ahead of it opens.' : 'Unlocking…') + '</p><div class="timer u-txt" id="shTimer">' + fmtClock(c.msLeft) + '</div>' +
      '<p class="u-small">Inside: ' + TIER_LOOT[c.tier] + '</p><div class="acts">' +
      (adsLeft > 0 ? '<button class="btn ad press" id="adSkip">' + I.adPlay + ' Watch ad: -1 hour <small>(' + adsLeft + ' left)</small></button>' : '') +
      '<button class="btn cyan press" id="gemSkip"' + ((S.gems || 0) < cost ? ' disabled' : '') + '>Open now ' + cost + ' ' + I.gem + '</button></div>');
    var adB = s.el.querySelector('#adSkip'), gemB = s.el.querySelector('#gemSkip');
    if (adB) adB.onclick = function () {
      hap('light'); s.close();
      Promise.resolve(NA.speedupChest ? NA.speedupChest(i) : NA.rewarded('chest_speedup', { slot: i })).then(function (ok) {
        renderAll(); if (ok) { hap('success'); toast('An hour faster! Royal speed.'); }
      });
    };
    gemB.onclick = function () { var r = NA.skipChestGems && NA.skipChestGems(i); s.close(); renderAll(); if (r) openFlow(i, c.tier); };
  }
  var openBusy = false;
  function openFlow(i, tier) {
    if (openBusy) return; openBusy = true;
    var res = null; try { res = NA.openChest(i); } catch (e) { res = null; }
    if (!res) { openBusy = false; renderAll(); return; }
    var pend = collectPending();
    S = NA.getState();
    disp.coins = (S.coins || 0) - (res.coinsTotal != null ? res.coinsTotal : res.coins) - (pend.coins || 0);
    disp.gems = (S.gems || 0) - (res.gems || 0); disp.xp = Math.max(0, S.crown.xp - (res.xp || 0)); paintTop();
    renderChests();
    reveal(tier, res, { extra: !!NA.extraSpin }).then(function () { openBusy = false; });
  }
  function reveal(tier, res, opts) {
    theatreBusy = true; skipping = false;
    var o = document.createElement('div'); o.className = 'ovl u-scrim co';
    o.innerHTML = '<div class="tierlbl u-ribbon">' + TIER_NAME[tier] + ' Chest</div><div class="stagec"><div class="rays"></div><div class="flash"></div><div class="cbox drop">' + chestSVG(tier) + '</div></div>' +
      '<div class="hint u-txt u-h2">Tap to open!</div><div class="spinbox" style="visibility:hidden"><div class="reel"><div class="strip"></div></div></div><div class="loot"></div><div class="acts"></div><div class="skip-note u-txt">Tap anywhere to skip</div>';
    document.body.appendChild(o);
    var box = o.querySelector('.cbox'), hint = o.querySelector('.hint'), reelBox = o.querySelector('.spinbox'), reel = o.querySelector('.reel'), strip = o.querySelector('.strip'), loot = o.querySelector('.loot'), acts = o.querySelector('.acts');
    var lucky = !!(res.spins && res.spins[0]);
    var items = [{ ic: I.coin, v: '+' + fmt(res.coins), l: 'Coins' }];
    if (res.gems) items.push({ ic: I.gem, v: '+' + res.gems, l: 'Gems', rare: true });
    if (res.xp) items.push({ ic: I.xp, v: '+' + res.xp, l: 'XP' });
    if (res.cosmetic) items.push({ ic: I.outfit, v: 'NEW', l: 'Outfit', rare: true });
    var phase = 0, done = false, finishRes;
    var finished = new Promise(function (r) { finishRes = r; });
    var seq = [];
    function later(fn, ms) { seq.push(setTimeout(fn, ms)); }
    var reelRows = []; for (var k = 0; k < 9; k++) reelRows.push(k % 2 ? 'lucky' : 'plain');
    reelRows.push(lucky ? 'lucky' : 'plain');
    strip.innerHTML = reelRows.map(function (r) { return '<div class="' + r + '">' + (r === 'lucky' ? 'LUCKY ×1.5' : '×1') + '</div>'; }).join('');
    function openLid() {
      if (phase >= 1) return; phase = 1; hint.style.visibility = 'hidden';
      box.classList.remove('wob'); box.classList.add('shake'); hap('medium'); sfx.tick();
      later(function () {
        box.classList.add('open'); o.querySelector('.flash').classList.add('go'); o.querySelector('.rays').classList.add('on'); hap('heavy'); sfx.burst(); confetti(24);
        later(spin, 330);
      }, 300);
    }
    function spin() {
      reelBox.style.visibility = 'visible';
      var y = -(reelRows.length - 1) * 48;
      strip.style.transition = 'transform .8s cubic-bezier(.15,.7,.2,1)'; strip.style.transform = 'translateY(' + y + 'px)';
      for (var k = 0; k < 6; k++) later(sfx.tick, k * 110);
      later(function () { if (lucky) { reel.classList.add('win'); hap('success'); sfx.fanfare(); } showLoot(0); }, 840);
    }
    function showLoot(k) {
      if (k >= items.length) return summary();
      var it = items[k];
      loot.insertAdjacentHTML('beforeend', '<div class="lt u-card' + (it.rare ? ' rare' : '') + '">' + it.ic + '<b class="u-txt u-h3">' + it.v + '</b><small class="u-small">' + it.l + '</small></div>');
      sfx.pop(); hap('light');
      later(function () { showLoot(k + 1); }, it.rare ? 520 : 300);
    }
    function summary() {
      if (done) return; done = true; seq.forEach(clearTimeout); seq = [];
      hint.style.visibility = 'hidden'; box.classList.remove('drop', 'wob', 'shake'); box.classList.add('open');
      o.querySelector('.rays').classList.add('on'); reelBox.style.visibility = 'visible';
      strip.style.transition = 'none'; strip.style.transform = 'translateY(' + (-(reelRows.length - 1) * 48) + 'px)'; if (lucky) reel.classList.add('win');
      if (loot.children.length < items.length) loot.innerHTML = items.map(function (it) { return '<div class="lt u-card' + (it.rare ? ' rare' : '') + '" style="animation:none">' + it.ic + '<b class="u-txt u-h3">' + it.v + '</b><small class="u-small">' + it.l + '</small></div>'; }).join('');
      o.querySelector('.skip-note').style.display = 'none';
      acts.innerHTML = '<button class="btn press u-shine" id="collect" style="min-width:150px">Collect</button>' + (opts.extra && !lucky ? '<button class="btn ad press" id="spinAd">' + I.adPlay + ' +1 spin</button>' : '');
      acts.querySelector('#collect').onclick = collect;
      var sa = acts.querySelector('#spinAd');
      if (sa) sa.onclick = function () {
        sa.disabled = true;
        NA.extraSpin().then(function (win) {
          if (win) { reel.classList.add('win'); strip.innerHTML = '<div class="lucky">LUCKY ×1.5</div>'; strip.style.transform = 'none'; hap('success'); sfx.fanfare(); var b = loot.querySelector('.lt b'); if (b) b.textContent = '+' + fmt(Math.round(res.coins * 1.5)); }
          else { strip.innerHTML = '<div class="plain">So close!</div>'; strip.style.transform = 'none'; }
          var p = collectPending(); res.coins += p.coins;
        });
      };
    }
    function collect() {
      hap('light'); var from = center(o.querySelector('.stagec'));
      o.classList.add('out'); setTimeout(function () { o.remove(); }, 170);
      S = NA.getState();
      var coinsTo = S.coins || 0, gemsTo = S.gems || 0, xpTo = (S.crown && S.crown.xp) || 0, crownLevels = collectPending().crownUps;
      giveCurrency('coin', coinsTo - disp.coins, from)
        .then(function () { return giveCurrency('gem', gemsTo - disp.gems, from); })
        .then(function () { if (xpTo > disp.xp) return animateXp(xpTo, crownLevels); })
        .then(function () { theatreBusy = false; renderAll(); finishRes(); });
    }
    o.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      if (phase === 0 && !box.classList.contains('drop')) { openLid(); return; }
      if (phase >= 1 && !done) summary();
    });
    box.addEventListener('animationend', function (e) { if (e.animationName === 'coDrop') { box.classList.remove('drop'); box.classList.add('wob'); hap('medium'); sfx.thud(); later(openLid, 520); } });
    if (reduced()) { box.classList.remove('drop'); summary(); }
    return finished;
  }
  function giftFlow() {
    var g = S.gift || {};
    if (!g.ready) { toast('Next Lion\'s Gift in ' + fmtLeft(g.msLeft || 0) + '.'); return; }
    var s = sheet('<button class="x" data-close>×</button><div class="big-ch">' + chestSVG('wooden') + '</div><h3>Lion\'s Gift</h3><p>' + esc(line('adOffer')) + '</p>' +
      '<div class="acts"><button class="btn ad press" id="gUp">' + I.adPlay + ' Watch ad: silver chest</button><button class="btn press" id="gFree">Open wooden chest</button></div>');
    function run(tier, p) {
      s.close();
      Promise.resolve(p).then(function (res) {
        if (!res) { renderAll(); return; }
        collectPending(); S = NA.getState();
        disp.coins = (S.coins || 0) - (res.coins || 0); disp.gems = (S.gems || 0) - (res.gems || 0); disp.xp = Math.max(0, S.crown.xp - (res.xp || 0)); paintTop();
        reveal(tier, res, { extra: tier === 'wooden' && !!NA.extraSpin });
      });
    }
    s.el.querySelector('#gFree').onclick = function () { run('wooden', NA.claimGift()); };
    s.el.querySelector('#gUp').onclick = function () { s.close(); run('silver', NA.claimGiftDouble ? NA.claimGiftDouble() : NA.claimGift()); };
  }

  /* ---------------- developer helpers (ME tab) ---------------- */
  function devAction(k) {
    if (k === 'reset') {
      var s = sheet('<button class="x" data-close>×</button><h3>Reset everything?</h3><p>Crown, coins, chests, roads, quests, all game levels and the tutorials go back to the start on this device.</p><div class="acts"><button class="btn red press" id="doReset">Reset</button><button class="btn ghost press" data-close>Cancel</button></div>');
      s.el.querySelector('#doReset').onclick = function () {
        try { NA.debug && NA.debug.reset(); } catch (e) {}
        ['na_hub_last', 'na_hub_played', 'na_hub_slots', 'na_hub_seen', 'na_hub_seen_new', 'na_hub_days', 'arcade_last',
          'sl_prog', 'sl_daily', 'rr_prog', 'nr_supply', 'nr_seen', 'nr_tut_done', 'ph_prog', 'mbc_best', 'bb_best', 'sb_best', 'sf_prog', 'sf_seen'].forEach(function (x) { try { localStorage.removeItem(x); } catch (e) {} });
        try { Object.keys(localStorage).filter(function (x) { return x.indexOf('na_tut_') === 0; }).forEach(function (x) { localStorage.removeItem(x); }); } catch (e) {}
        location.href = location.pathname;
      };
      return;
    }
    if (!NA.debug) { toast('Debug tools are not available.'); return; }
    if (k === 'hour') { NA.debug.advance(H); renderAll(); toast('Time travel: +1 hour.'); return; }
    if (k === 'run') {
      var un = GAMES.filter(function (g) { return unlocked(g.id); }), g = un[Math.floor(Math.random() * un.length)], R = NA.getRoad ? NA.getRoad(g.id) : {};
      var r = { game: g.id, stars: 3, won: true, durationMs: 60000, level: Math.floor(Math.random() * 1e6), score: Math.round(((R && R.target) || 1000) * 1.7) };
      if (R && R.type === 'tower') r.level = (R.best || 0) + 3;
      NA.reportRun(r);
    } else if (k === 'xp') { var b = NA.getState(); NA.debug.grant({ xp: 300 }); var a = NA.getState(); var T = collectPending(); T.xp = a.crown.xp - b.crown.xp; T.coins = a.coins - b.coins; T.gems = a.gems - b.gems; theatre(T); return; }
    else if (k === 'chest') NA.debug.grant({ chest: 'gold' });
    var T2 = collectPending();
    if (k === 'chest' && !T2.chests) T2.chests = 1;
    theatre(T2).then(function (ran) { if (!ran) renderAll(); });
  }

  /* ---------------- first-time flow ---------------- */
  function isFirstLaunch() {
    if (/[?&]noftue\b/.test(location.search)) return false;
    if (/[?&]ftue\b/.test(location.search)) return true;
    if (lsGet('na_hub_seen', 0)) return false;
    var legacy = ['sl_prog', 'rr_prog', 'mbc_best', 'bb_best', 'sb_best', 'sl_daily', 'arcade_last'].some(function (k) { try { return localStorage.getItem(k) != null; } catch (e) { return false; } });
    var total = GAMES.reduce(function (a, g) { return a + runs(g.id); }, 0);
    return !legacy && !total && !((S.ads && S.ads.lifeRuns) || 0);
  }
  function splash(first) {
    var f = document.createElement('div'); f.className = 'ftue u-lattice';
    var tip = (BRAND.say ? BRAND.say('idle') : '') || line(first ? 'ftue' : 'idle');
    f.innerHTML = '<img class="logo" src="' + ART.logo + '" alt="' + esc(APP) + '"><div class="fleo"><img src="' + (ART.point || ART.idle) + '" alt=""></div>' +
      '<div class="tip u-card">' + esc(first ? line('ftue') : tip) + '</div><div class="load u-bar"><i></i></div><small class="u-txt">' + (first ? 'Tap to start' : 'Loading') + '</small>';
    var lg = f.querySelector('.logo'); lg.onerror = function () { var t = document.createElement('div'); t.className = 'logo-t u-txt'; t.textContent = APP; lg.replaceWith(t); };
    f.querySelector('.fleo img').onerror = function () { this.src = LEO_FALLBACK; };
    document.body.appendChild(f);
    var gone = false, ms = first ? 2200 : 1600;
    f.querySelector('.load i').style.animationDuration = ms + 'ms';
    function go() {
      if (gone) return; gone = true;
      if (!first) { f.classList.add('out'); setTimeout(function () { f.remove(); }, 260); return; }
      lsSet('na_hub_seen', 1); hap('medium');
      return intro(f);
    }
    /* first-time tour: three coach marks over the REAL hub (PLAY card, Crown bar, Games tab). Skip lands on Home. */
    function intro(f) {
      var STEPS = [
        { sel: '#playBtn', h: 'Play a game', p: 'This button starts the game shown on it. Every run earns coins and XP.' },
        { sel: '#crownBtn', h: 'Fill your Crown', p: 'XP fills this bar. Fill it to level up your Crown and win a reward.' },
        { sel: '.tab[data-tab="games"]', h: 'Unlock new games', p: 'All games live here. Higher Crowns open more: Brick Blitz opens at Crown 2!' }
      ], i = 0;
      f.classList.add('out'); setTimeout(function () { f.remove(); }, 260);
      showTab('play'); renderHome();
      var c = document.createElement('div'); c.className = 'coach'; document.body.appendChild(c);
      function finish(play) {
        lsSet('na_hub_seen', 1); hap('light');
        c.classList.add('out'); setTimeout(function () { c.remove(); }, 220);
        if (play && curHero) { launch(curHero.id, null, document.querySelector('#playBtn .pth')); return; }
        renderAll(); setTimeout(function () { say(line('welcome')); }, 300);
      }
      function draw() {
        var st = STEPS[i], el = document.querySelector(st.sel); if (!el) return finish(false);
        var r = el.getBoundingClientRect(), pad = 6, low = r.top + r.height / 2 > innerHeight / 2, last = i === STEPS.length - 1;
        c.innerHTML = '<div class="hole" style="left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px"></div>' +
          '<div class="ccard u-panel ' + (low ? 'up' : 'down') + '" style="' + (low ? 'bottom:' + (innerHeight - r.top + 22) : 'top:' + (r.bottom + 22)) + 'px">' +
          '<img class="cleo" src="' + (ART.point || ART.idle) + '" alt=""><div class="fnum u-txt">Step ' + (i + 1) + ' of ' + STEPS.length + '</div>' +
          '<h2 class="u-txt u-h2">' + st.h + '</h2><p>' + st.p + '</p>' +
          '<div class="cacts"><button class="u-btn ghost press" id="fSkip">Skip</button><button class="u-btn ' + (last ? 'green u-shine' : '') + ' press" id="fNext">' + (last ? "LET'S PLAY!" : 'NEXT') + '</button></div></div>';
        c.querySelector('.hole').style.setProperty('--cx', (r.left + r.width / 2) + 'px');
        c.querySelector('#fNext').onclick = function () { hap('light'); sfx.tick(); if (!last) { i++; draw(); } else finish(true); };
        c.querySelector('#fSkip').onclick = function () { finish(false); };
      }
      setTimeout(draw, 280);
    }
    f.addEventListener('pointerdown', function () { audio(); go(); });
    setTimeout(go, ms);
  }
  function wantSplash() {
    if (/[?&]splash\b/.test(location.search)) return true;
    if (/[?&]noftue\b/.test(location.search)) return false;
    try { if (sessionStorage.getItem('na_splash')) return false; sessionStorage.setItem('na_splash', '1'); } catch (e) { return false; }
    return true;
  }

  /* ---------------- input wiring ---------------- */
  var PRESS = '.press, .play, .btn, .tab, .slot, .card, .q, .rt, .daily, .item, .set, .nav, .leo-wrap';
  document.addEventListener('pointerdown', function (e) {
    audio();
    var p = e.target.closest(PRESS); if (!p || p.disabled) return;
    p.classList.add('down'); if (!p.classList.contains('tab')) { hap('light'); sfx.tick(); }
    var up = function () { p.classList.remove('down'); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }, { passive: true });

  document.addEventListener('click', function (e) {
    var t = e.target, el;
    if ((el = t.closest('.tab'))) { if (el.dataset.tab !== curTab) { hap('light'); showTab(el.dataset.tab); } else if (el.dataset.tab !== 'play') showTab(el.dataset.tab); return; }
    if (t.closest('.pth')) { heroIdx++; hap('light'); renderHero(true); return; }
    if (t.closest('#questRb')) { questSheet(); return; }
    if (t.closest('#chestRb')) { chestRoom(); return; }
    if ((el = t.closest('#goal'))) { toast(el.dataset.msg || ''); return; }
    if (t.closest('#playBtn')) { var h = curHero || heroList()[0]; if (h) launch(h.id, null, document.querySelector('#playBtn .pth')); return; }
    if (t.closest('#swapBtn')) { heroIdx++; hap('light'); renderHero(true); return; }
    if ((el = t.closest('#hero')) && !t.closest('#swapBtn')) { if (curHero) launch(curHero.id, null, el.querySelector('.th')); return; }
    if (t.closest('#leoBtn')) { leoTap(); return; }
    if ((el = t.closest('.q'))) {
      var q = (S.quests || [])[+el.dataset.q]; if (!q) return;
      if (q.done) { toast('Quest complete! +' + ((q.reward && q.reward.coins) || 50) + ' coins'); return; }
      if (q.game) launch(q.game, null, el.querySelector('img')); else showTab('games'); return;
    }
    if ((el = t.closest('.slot'))) { chestTap(+el.dataset.slot); return; }
    if (t.closest('#giftRb') || t.closest('#shopGift')) { giftFlow(); return; }
    if (t.closest('#streakRb')) { showTab('me', { scrollTo: 'streakSec' }); return; }
    if (t.closest('#meterRb')) { var m = (S.chests && S.chests.meter) || 0; toast(m + '/3: win ' + (3 - m) + ' more run' + (3 - m === 1 ? '' : 's') + ' with a star to earn a chest!'); return; }
    if (t.closest('#coinPill') || t.closest('#gemPill')) { showTab('shop'); return; }
    if (t.closest('#gearBtn')) { showTab('me', { scrollTo: 'setSec' }); return; }
    if (t.closest('#crownBtn')) { crownSheet(); return; }
    if ((el = t.closest('[data-road]'))) { roadGame = el.dataset.road; showTab('road'); return; }
    if ((el = t.closest('.card'))) { launch(el.dataset.game, null, el.querySelector('.art')); return; }
    if ((el = t.closest('#dailyCard'))) { e.preventDefault(); launch('slip-lines', el.getAttribute('href'), el.querySelector('.cal-ic')); return; }
    if ((el = t.closest('a.day'))) { e.preventDefault(); launch('slip-lines', el.getAttribute('href'), el); return; }
    if ((el = t.closest('.rt'))) { roadGame = el.dataset.rt; renderRoad(); scrollRoadToCurrent(); return; }
    if (t.closest('#dressBtn')) { showTab('shop'); return; }
    if ((el = t.closest('[data-item]'))) { itemTap(+el.dataset.item); return; }
    if ((el = t.closest('[data-iap]'))) { iapTap(el.dataset.iap); return; }
    if (t.closest('[data-privacy]')) { window.NA_Consent && NA_Consent.privacyOptions(); return; }
    if (t.closest('[data-soon]')) { toast('Coming soon! The royal tailor is still sewing.'); return; }
    if ((el = t.closest('.set'))) { var k = el.dataset.set, v = !settings()[k]; NA.setSetting(k, v); S = NA.getState(); applySettings(); el.querySelector('.tog').classList.toggle('on', v); if (k === 'haptics' && v) hap('medium'); return; }
    if ((el = t.closest('[data-dev]'))) { devAction(el.dataset.dev); return; }
    if (t.closest('#freezeBtn')) { if (NA.buyFreeze && NA.buyFreeze()) { hap('success'); toast('Streak freeze ready. Rest easy!'); } renderAll(); return; }
    if (t.closest('#repairBtn')) { NA.repairStreak && NA.repairStreak().then(function (ok) { renderAll(); if (ok) toast('Streak repaired! Long live the streak!'); }); return; }
    if (t.closest('#prevM')) { calM = new Date(calM.getFullYear(), calM.getMonth() - 1, 1, 12); renderCal(); return; }
    if (t.closest('#nextM')) { calM = new Date(calM.getFullYear(), calM.getMonth() + 1, 1, 12); renderCal(); return; }
  });
  // stop the long-press menu / image drag on touch
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------------- live updates ---------------- */
  var changeT = 0;
  if (NA.on) NA.on('change', function () { if (theatreBusy || openBusy) return; clearTimeout(changeT); changeT = setTimeout(function () { if (!theatreBusy && !openBusy) renderAll(); }, 60); });
  var lastSec = 0;
  setInterval(function () {
    if (theatreBusy || document.hidden) return;
    var prevReady = JSON.stringify(((S.chests && S.chests.slots) || []).map(function (c) { return c && c.status; })) + (S.gift && S.gift.ready);
    S = NA.getState();
    var nowReady = JSON.stringify(((S.chests && S.chests.slots) || []).map(function (c) { return c && c.status; })) + (S.gift && S.gift.ready);
    if (curTab === 'play') {
      if (prevReady !== nowReady) { renderChests(); renderRails(); if (/ready/.test(nowReady) && nowReady !== prevReady) { hap('success'); say(line('chestReady')); } }
      else {
        (S.chests.slots || []).forEach(function (c, i) { if (c && c.status === 'unlocking') { var l = document.querySelector('.slot[data-slot="' + i + '"] .sl'); if (l) l.textContent = fmtClock(c.msLeft); } }); renderChestRb();
        if (S.gift && !S.gift.ready) $('giftLab').textContent = fmtLeft(S.gift.msLeft || 0);
      }
    }
    var tm = document.getElementById('shTimer');
    if (tm && ++lastSec) { var openIdx = null; (S.chests.slots || []).some(function (c, i) { if (c && c.status === 'unlocking') { openIdx = i; return true; } return false; }); if (openIdx != null) tm.textContent = fmtClock(S.chests.slots[openIdx].msLeft); }
  }, 1000);
  var idleT = setInterval(function () { if (curTab === 'play' && !theatreBusy && !document.hidden && Math.random() < 0.5) say(line('idle')); }, 15000);

  /* ---------------- boot ---------------- */
  fillIcons(document);
  applySettings();
  setPose('idle');
  function arrive(first) {
    document.querySelectorAll('.zoom').forEach(function (z) { z.remove(); });
    var prevSlots = lsGet('na_hub_slots', null);
    S = NA.getState();
    var hash = (location.hash || '').slice(1);
    if (hash === 'calendar') showTab('me', { scrollTo: 'calSec' });
    else { var back = null; try { back = sessionStorage.getItem('na_hub_tab'); } catch (e) {} showTab(RENDER[hash] ? hash : first ? (RENDER[back] ? back : 'play') : curTab); }
    var T = collectPending();
    T.prevSlots = prevSlots;
    renderAll();
    theatre(T).then(function (ran) {
      if (ran) return;
      if (curTab !== 'play') return;
      var st = S.streak || {};
      var ready = (S.chests.slots || []).some(function (c) { return c && c.status === 'ready'; });
      setTimeout(function () { say(ready ? line('chestReady') : st.n && !st.today ? line('dailyReturn') : line(first && !lsGet('na_hub_seen', 0) ? 'welcome' : 'idle')); }, 500);
    });
    lsSet('na_hub_seen', 1);
  }
  if (isFirstLaunch()) { paintTop(); renderHome(); splash(true); }
  else { arrive(true); if (wantSplash()) splash(false); }
  window.addEventListener('pageshow', function (e) { if (e.persisted) arrive(false); });
  if (window.NA_Iap && NA_Iap.onChange) NA_Iap.onChange(function () { try { S = NA.getState(); renderAll(); } catch (e) {} });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h === 'calendar') showTab('me', { scrollTo: 'calSec' }); else if (RENDER[h] && h !== curTab) showTab(h); });
  window.__hub = { crownUp: crownUpModal, theatre: theatre, collectPending: collectPending, showTab: showTab, reveal: reveal, renderAll: renderAll, state: function () { return S; } };
})();
