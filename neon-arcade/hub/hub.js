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
    { id: 'morro-bootcamp', file: 'morro-bootcamp.html', title: 'Morro Boot Camp', thumb: 'hub/thumbs/morro.webp', c1: '#ff9a2e', c2: '#ffd84a', deep: '#6b2a18' }
  ];
  var G = {}; GAMES.forEach(function (g) { G[g.id] = g; });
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

  /* ---------------- icons (inline SVG, no emoji) ---------------- */
  var I = {
    coin: '<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="13" fill="#b86e00"/><circle cx="16" cy="15" r="13" fill="#ffd84a"/><circle cx="16" cy="15" r="9.5" fill="#ffc21a" stroke="#e09a00" stroke-width="1.6"/><path d="M11 18.5h10l1.2-7-3.6 2.6L16 9.6l-2.6 4.5-3.6-2.6z" fill="#fff3b0"/><path d="M7 10a10 10 0 0 1 6-5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8"/></svg>',
    gem: '<svg viewBox="0 0 32 32"><path d="M9 6h14l6 8-13 15L3 14z" fill="#0a8fb0"/><path d="M9 5h14l6 8-13 15L3 13z" fill="#2ff3ff"/><path d="M3 13h26M9 5l3 8 4 15M23 5l-3 8-4 15M12 13l4-8 4 8" stroke="#0b6f8c" stroke-width="1.3" fill="none"/><path d="M9 5h14l-3 8h-8z" fill="#bdfcff"/></svg>',
    crown: '<svg viewBox="0 0 26 18"><path d="M2 15 1 3l6 5 6-7 6 7 6-5-1 12z" fill="#ffd84a" stroke="#2a0e3f" stroke-width="2" stroke-linejoin="round"/><circle cx="13" cy="10" r="2.6" fill="#ff3dbb"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    flame: '<svg viewBox="0 0 32 32"><path d="M16 3c1 5 7 8 7 15a7 7 0 0 1-14 0c0-4 2-6 3-8 .5 2.5 2 3.5 3 3.5C14 10 15 7 16 3z" fill="#ff5a1f"/><path d="M16 12c.8 3 4 5 4 8.5a4 4 0 0 1-8 0c0-2 1-3.2 1.6-4 .3 1.2 1 1.8 1.6 1.8-.6-2.3 0-4.3.8-6.3z" fill="#ffd84a"/></svg>',
    flameOff: '<svg viewBox="0 0 32 32"><path d="M16 3c1 5 7 8 7 15a7 7 0 0 1-14 0c0-4 2-6 3-8 .5 2.5 2 3.5 3 3.5C14 10 15 7 16 3z" fill="#6a5a8a"/><path d="M16 12c.8 3 4 5 4 8.5a4 4 0 0 1-8 0c0-2 1-3.2 1.6-4 .3 1.2 1 1.8 1.6 1.8-.6-2.3 0-4.3.8-6.3z" fill="#9d8fc4"/></svg>',
    calendar: '<svg viewBox="0 0 32 32"><rect x="4" y="7" width="24" height="21" rx="5" fill="#fff"/><path d="M4 12a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v1H4z" fill="#ff3dbb"/><rect x="9" y="3.5" width="3" height="7" rx="1.5" fill="#2a0e3f"/><rect x="20" y="3.5" width="3" height="7" rx="1.5" fill="#2a0e3f"/><path d="M11 20l3.5 3.5L21 17" stroke="#6b2bd9" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gift: '<svg viewBox="0 0 32 32"><rect x="5" y="13" width="22" height="15" rx="3" fill="#ff3dbb"/><rect x="3" y="9" width="26" height="7" rx="2.5" fill="#ff6fd0"/><rect x="14" y="9" width="4" height="19" fill="#ffd84a"/><path d="M16 9c-3-6-9-5-8-1 .6 2 5 1 8 1zm0 0c3-6 9-5 8-1-.6 2-5 1-8 1z" fill="#ffd84a" stroke="#b86e00" stroke-width="1.2"/></svg>',
    games: '<svg viewBox="0 0 28 28"><rect x="3" y="3" width="10" height="10" rx="3" fill="currentColor"/><rect x="15" y="3" width="10" height="10" rx="3" fill="currentColor" opacity=".7"/><rect x="3" y="15" width="10" height="10" rx="3" fill="currentColor" opacity=".7"/><rect x="15" y="15" width="10" height="10" rx="3" fill="currentColor"/></svg>',
    shop: '<svg viewBox="0 0 28 28"><path d="M4 10h20l-1.6 13.2A3 3 0 0 1 19.4 26H8.6a3 3 0 0 1-3-2.8z" fill="currentColor"/><path d="M9.5 12V8a4.5 4.5 0 0 1 9 0v4" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
    road: '<svg viewBox="0 0 28 28"><path d="M6 25c0-6 16-5 16-11S8 9 9 3" stroke="currentColor" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M6 25c0-6 16-5 16-11S8 9 9 3" stroke="#1a0840" stroke-width="1.4" stroke-dasharray="2.5 3" fill="none"/><path d="M20 2v8M20 2h6l-2 2 2 2h-6" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    me: '<svg viewBox="0 0 28 28"><circle cx="14" cy="10" r="6" fill="currentColor"/><path d="M3.5 26a10.5 10.5 0 0 1 21 0z" fill="currentColor"/></svg>',
    playTab: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.2-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#3a2200"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffd84a"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#ffd84a" stroke-width="2.6" fill="none"/><circle cx="12" cy="15.5" r="2" fill="#2a0e3f"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#003318" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M4 17c0-5 16-4 16-9"/><circle cx="4" cy="17" r="1.6" fill="#fff"/><circle cx="20" cy="8" r="1.6" fill="#fff"/></svg>',
    adPlay: '<svg viewBox="0 0 16 16"><rect x="1" y="2.5" width="14" height="11" rx="3" fill="#fff"/><path d="M6.5 5.5v5l4-2.5z" fill="#13a35c"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#ffd84a" stroke="#b86e00" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    xp: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#6b2bd9" stroke="#2ff3ff" stroke-width="2.5"/><text x="16" y="21" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="13" fill="#fff">XP</text></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    music: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#fff" stroke-width="2.2" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#fff"/><circle cx="17.5" cy="16" r="3" fill="#fff"/></svg>',
    haptic: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3 9v6M21 9v6"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1V4a1.5 1.5 0 0 1 3 0v8m0-6.5a1.5 1.5 0 0 1 3 0V13m0-4a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L4 16a1.6 1.6 0 0 1 2.5-2L8 15.5"/></svg>',
    motion: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="15" cy="12" r="5"/><path d="M3 8h5M2 12h5M3 16h5"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#ffd84a"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    noads: '<svg viewBox="0 0 56 56"><rect x="6" y="12" width="44" height="32" rx="8" fill="#fff"/><text x="28" y="34" text-anchor="middle" font-family="Lilita One,Arial Black" font-size="16" fill="#6b2bd9">AD</text><circle cx="28" cy="28" r="22" fill="none" stroke="#ff3b5c" stroke-width="5"/><path d="M12.5 12.5l31 31" stroke="#ff3b5c" stroke-width="5"/></svg>',
    chestSmall: ''
  };
  function chestSVG(tier, cls) {
    var P = {
      wooden: ['#c87a3a', '#8a4a1c', '#5a2d0c', '#ffcf7a', '#e8a85a'],
      silver: ['#e6eefa', '#9fb2cc', '#5b6f8f', '#2ff3ff', '#ffffff'],
      gold: ['#ffe066', '#e0a400', '#8a5a00', '#ff3dbb', '#fff3a6'],
      royal: ['#a070ff', '#5a1fc0', '#2a0e3f', '#ffd84a', '#d7c2ff']
    }[tier] || ['#c87a3a', '#8a4a1c', '#5a2d0c', '#ffcf7a', '#e8a85a'];
    var body = P[0], dark = P[1], band = P[2], gem = P[3], hi = P[4];
    var trim = tier === 'royal' ? '#ffd84a' : tier === 'gold' ? '#fff3a6' : band;
    return '<svg viewBox="0 0 100 86" class="' + (cls || '') + '">' +
      '<ellipse cx="50" cy="82" rx="40" ry="4" fill="#000" opacity=".25"/>' +
      '<g><rect x="10" y="38" width="80" height="44" rx="8" fill="#2a0e3f"/><rect x="13" y="40" width="74" height="38" rx="6" fill="' + body + '"/>' +
      '<rect x="13" y="64" width="74" height="14" rx="5" fill="' + dark + '"/>' +
      '<rect x="22" y="40" width="9" height="38" fill="' + trim + '"/><rect x="69" y="40" width="9" height="38" fill="' + trim + '"/></g>' +
      '<g class="lid"><path d="M8 40 C8 14 92 14 92 40 Z" fill="#2a0e3f"/><path d="M12 38 C12 18 88 18 88 38 Z" fill="' + body + '"/>' +
      '<path d="M16 27 C26 20 74 20 84 27" stroke="' + hi + '" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M22 37 V24 M78 37 V24" stroke="' + trim + '" stroke-width="9"/>' +
      '<rect x="8" y="35" width="84" height="8" rx="4" fill="' + band + '"/></g>' +
      '<rect x="40" y="36" width="20" height="22" rx="5" fill="#2a0e3f"/><rect x="43" y="39" width="14" height="16" rx="4" fill="' + trim + '"/>' +
      '<path d="M50 42 l4 5 -4 5 -4 -5z" fill="' + gem + '"/></svg>';
  }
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
  var RING_C = 2 * Math.PI * 22;
  function paintTop() {
    $('coinNum').textContent = fmt(disp.coins);
    $('gemNum').textContent = fmt(disp.gems);
    var c = crownOf(disp.xp);
    $('crownLvl').textContent = c.level;
    $('xpTxt').textContent = fmt(c.into) + '/' + fmt(c.need);
    $('xpRing').style.strokeDashoffset = (RING_C * (1 - c.into / c.need)).toFixed(1);
  }
  function bump(id) { var e = $(id); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }

  /* ---------------- Leo ---------------- */
  var leoImg = $('leoImg'), bubbleT = 0, poseT = 0;
  function leoSrc(pose) { return ART[pose] || ART.idle; }
  function setPose(pose, ms) {
    leoImg.src = leoSrc(pose);
    clearTimeout(poseT);
    if (ms) poseT = setTimeout(function () { leoImg.src = leoSrc('idle'); }, ms);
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

  /* ---------------- render: home ---------------- */
  var heroIdx = 0, curHero = null;
  function renderHero(anim) {
    var list = heroList(); if (!list.length) return;
    var h = list[heroIdx % list.length]; curHero = h;
    var g = G[h.id], r = road(h.id), st = stat(h.id), step = r.step || 0, nc = nextChestStep(step);
    var q = (S.quests || []).filter(function (x) { return x.game === h.id && !x.done; })[0];
    var el = $('hero');
    el.style.setProperty('--c1', g.c1); el.style.setProperty('--c2', g.c2);
    el.innerHTML = '<div class="th"><img src="' + g.thumb + '" alt=""></div><div class="info">' +
      '<span class="tag ' + h.tag + '">' + h.label + '</span><h3>' + esc(g.title) + '</h3>' +
      '<div class="stat">' + (q ? esc(questText(q)) + ' · ' + q.p + '/' + q.n : st ? st + (r.zoneName ? ' · ' + esc(r.zoneName) : '') : 'NOT PLAYED YET') + '</div>' +
      '<div class="road-line"><span>' + step + '/50</span><span class="rbar"><i style="width:' + Math.round(roadFrac(h.id) * 100) + '%"></i></span><span class="rw">' + chestSVG(nc % 10 === 0 ? 'gold' : 'silver') + '</span></div>' +
      '</div>' + (list.length > 1 ? '<button class="swap press" id="swapBtn" aria-label="Next game">' + I.swap + '</button>' : '');
    if (anim) { el.classList.remove('swapping'); void el.offsetWidth; el.classList.add('swapping'); }
    $('playSub').textContent = '';
  }
  function renderRails() {
    var st = S.streak || { n: 0 };
    var sd = $('streakRb').querySelector('.disc'); sd.innerHTML = st.today ? I.flame : (st.n ? I.flame : I.flameOff);
    $('streakLab').textContent = (st.n || 0) + (st.n === 1 ? ' day' : ' days');
    var daily = lsGet('sl_daily', {}) || {};
    var dRb = $('dailyRb'); dRb.querySelector('.cnt') && dRb.querySelector('.cnt').remove();
    if (!daily[todayKey()]) dRb.insertAdjacentHTML('beforeend', '<span class="cnt">1</span>');
    var gift = S.gift || {}; var grb = $('giftRb');
    grb.classList.toggle('ready', !!gift.ready);
    $('giftLab').textContent = gift.ready ? 'FREE!' : fmtLeft(gift.msLeft || 0);
    var m = (S.chests && S.chests.meter) || 0;
    $('meter').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < m ? 'on' : '') + '"></i>'; }).join('');
  }
  function renderQuests(pre, stamp) {
    pre = pre || []; stamp = stamp || [];
    var qs = S.quests || [], done = qs.filter(function (q) { return q.done && pre.indexOf(q.id) < 0; }).length;
    $('qCount').textContent = done + '/' + qs.length;
    var mid = new Date(); mid.setHours(24, 0, 0, 0);
    $('qReset').textContent = 'NEW IN ' + fmtLeft(mid - Date.now()).toUpperCase();
    $('quests').innerHTML = qs.map(function (q, i) {
      var isDone = q.done && pre.indexOf(q.id) < 0, p = isDone ? q.n : Math.min(q.p, q.n - (q.done ? 1 : 0));
      var ic = q.game && G[q.game] ? '<img src="' + G[q.game].thumb + '" alt="">' : '<span class="qic">' + I.games.replace(/currentColor/g, '#fff') + '</span>';
      return '<button class="q press' + (isDone ? ' done' : '') + (stamp.indexOf(q.id) >= 0 ? ' stamp' : '') + '" data-q="' + i + '">' +
        '<span class="qt">' + ic + '<span>' + esc(questText(q)) + '</span></span>' +
        '<span class="qbar"><span class="rbar"><i style="width:' + Math.round(p / q.n * 100) + '%"></i></span>' + p + '/' + q.n + '</span>' +
        (isDone ? '<span class="tick">' + I.check + '</span>' : '') + '</button>';
    }).join('');
  }
  var hiddenSlots = [];
  function renderChests() {
    var slots = (S.chests && S.chests.slots) || [null, null, null, null];
    $('chests').innerHTML = slots.map(function (c, i) {
      if (!c) return '<button class="slot empty" data-slot="' + i + '"><span class="ch">' + chestSVG('wooden') + '</span><span class="sl">Empty</span></button>';
      var lbl = c.status === 'ready' ? 'OPEN!' : c.status === 'unlocking' ? fmtClock(c.msLeft) : (TIER_MS[c.tier] ? fmtLeft(c.msLeft) : 'OPEN!');
      var ad = (c.status === 'unlocking' || c.status === 'locked') && (c.adsLeft == null || c.adsLeft > 0) ? '<span class="ad">' + I.adPlay + '−1h</span>' : '';
      return '<button class="slot ' + c.status + (hiddenSlots.indexOf(i) >= 0 ? ' hidden-new' : '') + '" data-slot="' + i + '" aria-label="' + TIER_NAME[c.tier] + ' chest">' + ad +
        '<span class="ch">' + chestSVG(c.tier) + '</span><span class="sl">' + lbl + '</span></button>';
    }).join('');
    lsSet('na_hub_slots', slots.map(function (c) { return c ? c.tier : null; }));
  }
  function renderHome() { renderHero(); renderRails(); renderQuests(); renderChests(); }

  /* ---------------- render: games ---------------- */
  function gameOrder() {
    var hl = heroList().map(function (h) { return h.id; });
    var un = GAMES.filter(function (g) { return unlocked(g.id); }).sort(function (a, b) { return hl.indexOf(a.id) - hl.indexOf(b.id); });
    return un.concat(GAMES.filter(function (g) { return !unlocked(g.id); }).sort(function (a, b) { return unlockAt(a.id) - unlockAt(b.id); }));
  }
  function badgeFor(id) {
    if (!unlocked(id)) return '';
    var last = lsGet('na_hub_last', null);
    if (!runs(id)) return '<span class="badge new">NEW</span>';
    var q = (S.quests || []).filter(function (x) { return x.game === id && !x.done; })[0];
    if (q) return '<span class="badge quest">QUEST ' + q.p + '/' + q.n + '</span>';
    if (last && last.id === id && Date.now() - last.t < 24 * H) return '<span class="badge cont">CONTINUE</span>';
    return '';
  }
  function renderGames() {
    var lvl = S.crown ? S.crown.level : 1;
    $('gamesSub').textContent = GAMES.filter(function (g) { return unlocked(g.id); }).length + ' of ' + GAMES.length + ' open · Crown ' + lvl;
    var daily = lsGet('sl_daily', {}) || {}, tk = todayKey(), dn = daily[tk];
    var dc = $('dailyCard'); dc.href = 'slip-lines.html?daily=' + tk; dc.dataset.game = 'slip-lines';
    dc.innerHTML = '<span class="cal-ic">' + I.calendar + '</span><div><b>Daily Puzzle</b><span>' +
      new Date().toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' }) + ' · Slip Lines</span></div><span class="go">' + (dn ? 'DONE ✓' : 'PLAY') + '</span>';
    $('grid').innerHTML = gameOrder().map(function (g) {
      var r = road(g.id), lock = !unlocked(g.id), st = stat(g.id), step = r.step || 0;
      var near = !lock && ((step + 1) * 3 - (r.pts || 0)) <= 1 && (step + 1) % 5 === 0;
      return '<button class="card press' + (lock ? ' locked' : '') + (near ? ' pulse' : '') + '" data-game="' + g.id + '" style="--c1:' + g.c1 + ';--c2:' + g.c2 + ';--c-deep:' + g.deep + '">' +
        '<div class="art"><img src="' + g.thumb + '" alt="" loading="lazy"><h3>' + esc(g.title) + '</h3></div>' + badgeFor(g.id) +
        (lock ? '<div class="lock"><i>' + I.lock + '</i><span>Crown ' + unlockAt(g.id) + '</span></div>' : '<span class="info-btn" data-road="' + g.id + '" role="button" aria-label="Road"><i>' + I.info + '</i></span>') +
        '<div class="foot"><span class="stat' + (st && !lock ? '' : ' muted') + '">' + (lock ? 'LOCKED' : st || 'NOT PLAYED YET') + '</span>' +
        '<span class="road-line"><span class="rbar"><i style="width:' + Math.round(roadFrac(g.id) * 100) + '%"></i></span><span>' + step + '/50</span></span></div></button>';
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
    if (r.chest) return '<span class="rw-i">' + chestSVG(r.chest) + '</span><span>' + (r.gems ? '+' + r.gems + ' gems' : TIER_NAME[r.chest]) + '</span>';
    if (r.coins) return I.coin + '<span>' + r.coins + '</span>';
    if (r.gems) return I.gem + '<span>' + r.gems + '</span>';
    return I.xp + '<span>' + (r.xp || 10) + ' XP</span>';
  }
  function renderRoad() {
    if (!roadGame) roadGame = (curHero && curHero.id) || 'slip-lines';
    $('roadTabs').innerHTML = GAMES.map(function (g) {
      return '<button class="rt press' + (g.id === roadGame ? ' on' : '') + (unlocked(g.id) ? '' : ' locked') + '" data-rt="' + g.id + '"><img src="' + g.thumb + '" alt="">' + esc(g.title) + '</button>';
    }).join('');
    var R = NA.getRoad ? NA.getRoad(roadGame) : null, g = G[roadGame];
    if (!R) { $('roadBody').innerHTML = '<p class="foot-note">Road not available.</p>'; return; }
    var zn = R.zoneNames || [], step = R.step || 0, zone = R.zone || 1;
    var head = '<div class="road-head" style="--c1:' + g.c1 + ';--c2:' + g.c2 + '"><div class="big">' + step + '<small>OF 50</small></div><div style="flex:1;min-width:0">' +
      '<h3>' + esc(g.title) + '</h3><p>Zone ' + zone + ': ' + esc(zn[zone - 1] || '') + (R.ptsToNext ? ' · ' + R.ptsToNext + (R.type === 'tower' ? ' floor' : ' star') + (R.ptsToNext > 1 ? 's' : '') + ' to next step' : '') + '</p>' +
      '<div class="rbar"><i style="width:' + Math.round(step / 50 * 100) + '%"></i></div></div></div>' +
      (unlocked(roadGame) ? '' : '<p class="foot-note" style="margin:0 0 8px">Unlocks at Crown ' + unlockAt(roadGame) + '. Peek at the prizes!</p>');
    // winding map
    var W = Math.min(window.innerWidth, 560) - 32, ROW = 76, ZH = 64, y = 10, nodes = [], zones = [];
    var rewards = R.rewards || [];
    for (var i = 1; i <= 50; i++) {
      if ((i - 1) % 10 === 0) { zones.push({ y: y, z: (i - 1) / 10 + 1 }); y += ZH; }
      var x = W / 2 + Math.sin((i - 1) * 0.95) * W * 0.27;
      nodes.push({ i: i, x: x, y: y + ROW / 2, r: rewards[i - 1] || {} }); y += ROW;
    }
    var total = y + 20;
    function pathD(ns) {
      if (!ns.length) return '';
      var d = 'M' + ns[0].x.toFixed(1) + ' ' + ns[0].y.toFixed(1);
      for (var k = 1; k < ns.length; k++) { var a = ns[k - 1], b = ns[k], my = (a.y + b.y) / 2; d += ' C' + a.x.toFixed(1) + ' ' + my.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + my.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1); }
      return d;
    }
    var svg = '<svg class="path" viewBox="0 0 ' + W + ' ' + total + '" height="' + total + '"><path d="' + pathD(nodes) + '" stroke="#0d0428" stroke-width="22" fill="none" stroke-linecap="round"/>' +
      '<path d="' + pathD(nodes) + '" stroke="#3a1a7a" stroke-width="14" fill="none" stroke-linecap="round"/>' +
      '<path d="' + pathD(nodes.slice(0, Math.max(1, step))) + '" stroke="' + g.c1 + '" stroke-width="14" fill="none" stroke-linecap="round"/>' +
      '<path d="' + pathD(nodes) + '" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-dasharray="4 8" fill="none"/></svg>';
    var html = zones.map(function (z) { return '<div class="zone" style="top:' + z.y + 'px"><span><em>ZONE ' + z.z + '</em>' + esc(zn[z.z - 1] || '') + '</span></div>'; }).join('');
    html += nodes.map(function (n) {
      var cls = n.i <= step ? 'done' : n.i === step + 1 ? 'cur' : '';
      var side = n.x < W / 2 ? 'r' : 'l';
      return '<div class="node ' + cls + '" style="left:' + n.x.toFixed(0) + 'px;top:' + n.y.toFixed(0) + 'px">' + (n.i <= step ? I.check.replace('#003318', '#fff') : n.i) +
        '<span class="rw ' + side + '">' + rewardIcon(n.r) + '</span>' + (n.i === step + 1 ? '<span class="me ' + (side === 'r' ? 'l' : 'r') + '"><img src="' + ART.head + '" alt=""></span>' : '') + '</div>';
    }).join('');
    $('roadBody').innerHTML = head + '<div class="roadmap" style="height:' + total + 'px">' + svg + html + '</div>';
    $('roadBody').querySelectorAll('.node svg').forEach(function (s) { if (s.closest('.rw')) return; s.style.width = '24px'; s.style.height = '24px'; });
  }
  function scrollRoadToCurrent() {
    var cur = document.querySelector('#roadBody .node.cur') || document.querySelector('#roadBody .node.done:last-of-type');
    var v = $('v-road'); if (cur) v.scrollTop = Math.max(0, cur.offsetTop + cur.offsetParent.offsetTop - v.clientHeight * 0.42);
  }

  /* ---------------- render: shop ---------------- */
  var ITEMS = [
    { n: 'Party Crown', r: 'common', p: 500, a: '<svg viewBox="0 0 40 40"><path d="M6 30 5 12l8 7 7-11 7 11 8-7-1 18z" fill="#ffd84a" stroke="#2a0e3f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="20" cy="22" r="3.5" fill="#ff3dbb"/></svg>' },
    { n: 'Star Shades', r: 'common', p: 500, a: '<svg viewBox="0 0 40 40"><path d="M11 10l2.6 5.4 5.9.8-4.3 4.1 1 5.9L11 23.4 5.8 26.2l1-5.9-4.3-4.1 5.9-.8zM29 10l2.6 5.4 5.9.8-4.3 4.1 1 5.9L29 23.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="#ff3dbb" stroke="#2a0e3f" stroke-width="2"/><path d="M17 18h6" stroke="#2a0e3f" stroke-width="2.4"/></svg>' },
    { n: 'Neon Mane', r: 'rare', p: 1500, a: '<svg viewBox="0 0 40 40"><g fill="#2ff3ff" stroke="#2a0e3f" stroke-width="2">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { var a = k * Math.PI / 4; return '<circle cx="' + (20 + 11 * Math.cos(a)).toFixed(1) + '" cy="' + (20 + 11 * Math.sin(a)).toFixed(1) + '" r="7"/>'; }).join('') + '</g><circle cx="20" cy="20" r="10" fill="#ffd9a0" stroke="#2a0e3f" stroke-width="2"/></svg>' },
    { n: 'Aviator Goggles', r: 'rare', p: 1500, a: '<svg viewBox="0 0 40 40"><path d="M3 20h34" stroke="#8a4a1c" stroke-width="4"/><circle cx="13" cy="20" r="8" fill="#2ff3ff" stroke="#2a0e3f" stroke-width="3"/><circle cx="27" cy="20" r="8" fill="#2ff3ff" stroke="#2a0e3f" stroke-width="3"/><path d="M9 17a5 5 0 0 1 4-3M23 17a5 5 0 0 1 4-3" stroke="#fff" stroke-width="2" fill="none"/></svg>' },
    { n: 'Disco Cape', r: 'epic', p: 4000, a: '<svg viewBox="0 0 40 40"><path d="M12 6h16l6 28H6z" fill="#ff3dbb" stroke="#2a0e3f" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 6h10l4 28H11z" fill="#6b2bd9"/><circle cx="20" cy="9" r="3" fill="#ffd84a" stroke="#2a0e3f" stroke-width="1.6"/></svg>' },
    { n: 'Golden Mane', r: 'leg', p: 300, gem: 1, a: '<svg viewBox="0 0 40 40"><g fill="#ffd84a" stroke="#8a5a00" stroke-width="2">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { var a = k * Math.PI / 4; return '<circle cx="' + (20 + 11 * Math.cos(a)).toFixed(1) + '" cy="' + (20 + 11 * Math.sin(a)).toFixed(1) + '" r="7"/>'; }).join('') + '</g><circle cx="20" cy="20" r="10" fill="#ffd9a0" stroke="#2a0e3f" stroke-width="2"/></svg>' }
  ];
  function renderShop() {
    var gift = S.gift || {};
    var h = '<div class="gift-card"><span class="gi">' + I.gift + '</span><div><b>Lion\'s Gift</b><span>' + (gift.ready ? 'A free chest from the King. Every 4 hours!' : 'Next free gift in ' + fmtLeft(gift.msLeft || 0)) + '</span></div>' +
      (gift.ready ? '<button class="btn press" id="shopGift">OPEN</button>' : '') + '</div>';
    h += '<div class="sec-t">ROYAL WARDROBE <span class="soon">COMING SOON</span></div><div class="items">' + ITEMS.map(function (it) {
      return '<button class="item press r-' + it.r + '" data-soon="1"><span class="rib">SOON</span><span class="ia">' + it.a + '</span><b>' + it.n + '</b><span class="price">' + (it.gem ? I.gem : I.coin) + fmt(it.p) + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="sec-t">NO MORE BREAKS <span class="soon">COMING SOON</span></div><button class="noads press" data-soon="1"><span class="na-ic">' + I.noads + '</span><div><b>Remove Ads</b><span>No more breaks between runs. Bonus rewards stay. Plus a 5th chest slot.</span></div><span class="btn" style="pointer-events:none;opacity:.6">$3.99</span></button>';
    h += '<div class="sec-t">GEM PACKS <span class="soon">COMING SOON</span></div><div class="items">' + [[80, '$0.99'], [500, '$4.99'], [1200, '$9.99']].map(function (p) {
      return '<button class="item press r-rare" data-soon="1"><span class="rib">SOON</span><span class="ia">' + I.gem + '</span><b>' + p[0] + ' gems</b><span class="price">' + p[1] + '</span></button>';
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
    var h = '<div class="prof"><span class="av"><img src="' + ART.head + '" alt=""></span><div style="flex:1;min-width:0"><h3>Royal Guest</h3><p>Crown ' + c.level + ' · ' + fmt(c.xpInLevel) + ' / ' + fmt(c.xpToNext) + ' XP</p>' +
      '<div class="rbar"><i style="width:' + Math.round(c.xpInLevel / c.xpToNext * 100) + '%"></i></div></div></div>';
    h += '<div class="sec-t">STATS</div><div class="stats"><div><b>' + fmt(totalRuns) + '</b><span>RUNS</span></div><div><b>' + steps + '</b><span>ROAD STEPS</span></div><div><b>' + (st.best || 0) + '</b><span>BEST STREAK</span></div></div>';
    h += '<div class="bests">' + GAMES.map(function (g) { return '<div><img src="' + g.thumb + '" alt=""><span>' + esc(g.title) + '</span><b>' + (stat(g.id) || (unlocked(g.id) ? '—' : 'Crown ' + unlockAt(g.id))) + '</b></div>'; }).join('') + '</div>';
    // streak
    var n = st.n || 0, got = st.today ? ((n - 1) % 7) + 1 : n % 7, next = st.today ? -1 : n % 7;
    h += '<div class="sec-t" id="streakSec">STREAK</div><div class="streak-card"><div class="streak-top"><span class="fl">' + (n ? I.flame : I.flameOff) + '</span><div style="flex:1"><b>' + n + ' day streak</b><p>' +
      (st.today ? 'Today counts! Come back tomorrow.' : 'Finish 1 daily quest to keep it going.') + ' Freezes: ' + (st.freezes || 0) + '/2</p></div></div>';
    h += '<div class="week">' + STREAK_CAL.map(function (r, i) {
      var ic = r.chest ? chestSVG(r.chest) : r.gems ? I.gem : I.coin;
      return '<div class="wd' + (i < got ? ' got' : '') + (i === next ? ' next' : '') + '">D' + (i + 1) + ic + '<span>' + (r.coins || r.gems || TIER_NAME[r.chest]) + '</span></div>';
    }).join('') + '</div>';
    h += '<div style="display:flex;gap:10px;margin-top:12px">' + (st.repairable ? '<button class="btn green press" id="repairBtn" style="flex:1">' + I.adPlay + ' Repair streak</button>' : '') +
      '<button class="btn cyan press" id="freezeBtn" style="flex:1"' + ((st.freezes || 0) >= 2 || (S.coins || 0) < 300 ? ' disabled' : '') + '>Buy freeze · 300</button></div>';
    h += '<div class="cal" id="calSec"><div class="calhead"><button class="nav" id="prevM" aria-label="Previous month">‹</button><b id="monthLbl"></b><button class="nav" id="nextM" aria-label="Next month">›</button></div><div class="days" id="days"></div></div></div>';
    // settings
    var s = settings();
    function tog(k, ic, label, sub) { return '<button class="set" data-set="' + k + '"><span class="si">' + I[ic] + '</span><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><i class="tog' + (s[k] ? ' on' : '') + '"></i></button>'; }
    h += '<div class="sec-t" id="setSec">SETTINGS</div><div class="settings">' + tog('sound', 'sound', 'Sound effects') + tog('music', 'music', 'Music') + tog('haptics', 'haptic', 'Vibration') +
      tog('leftHanded', 'hand', 'Left-handed', 'Mirrors side buttons in games and the lobby') + tog('reducedMotion', 'motion', 'Reduced motion', 'Fewer flying coins and wobbles') + '</div>';
    h += '<div class="sec-t">DEVELOPER</div><div class="dev"><button class="btn cyan press" data-dev="run">Simulate run</button><button class="btn cyan press" data-dev="xp">+300 XP</button>' +
      '<button class="btn cyan press" data-dev="chest">Give Gold chest</button><button class="btn cyan press" data-dev="hour">Skip 1 hour</button>' +
      '<button class="btn red press" data-dev="reset" style="grid-column:1/-1">' + I.trash + ' Reset all progress</button></div>';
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
        '<a class="day' + cls + '" href="slip-lines.html?daily=' + k + '" data-game="slip-lines">' + d + (stars ? '<small>' + '★'.repeat(stars) + '</small>' : '') + '</a>';
    }
    $('days').innerHTML = h;
  }

  /* ---------------- tabs ---------------- */
  var curTab = 'play';
  var RENDER = { play: renderHome, games: renderGames, road: renderRoad, shop: renderShop, me: renderMe };
  function showTab(tab, opts) {
    opts = opts || {};
    if (!RENDER[tab]) tab = 'play';
    var changed = tab !== curTab; curTab = tab;
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.dataset.view === tab); });
    document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    RENDER[tab]();
    if (tab === 'road') scrollRoadToCurrent();
    else if (changed) { var v = document.querySelector('.view.on'); if (v) v.scrollTop = 0; }
    if (opts.scrollTo) { var el = $(opts.scrollTo); if (el) setTimeout(function () { el.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }, 30); }
    history.replaceState(null, '', tab === 'play' ? location.pathname + location.search : '#' + tab);
  }
  function renderAll() { S = NA.getState(); applySettings(); if (!theatreBusy) { disp.coins = S.coins || 0; disp.gems = S.gems || 0; disp.xp = (S.crown && S.crown.xp) || 0; } paintTop(); RENDER[curTab](); updateDot(); }

  /* ---------------- launching a game ---------------- */
  function launch(id, href, fromEl) {
    var g = G[id]; if (!g) return;
    if (!unlocked(id)) { lockedSheet(id); return; }
    hap('medium'); sfx.whoosh();
    var t = Date.now(), played = lsGet('na_hub_played', {}); played[id] = t;
    lsSet('na_hub_played', played); lsSet('na_hub_last', { id: id, t: t }); lsSet('arcade_last', g.file);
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
    var o = document.createElement('div'); o.className = 'ovl';
    o.innerHTML = '<div class="sheet ' + (cls || '') + '">' + html + '</div>';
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
    sheet('<button class="x" data-close>×</button><div style="width:120px;height:160px;margin:0 auto 10px;border-radius:16px;overflow:hidden;box-shadow:0 0 0 3px rgba(255,255,255,.2)"><img src="' + g.thumb + '" style="width:100%;height:100%;object-fit:cover;filter:grayscale(.6)" alt=""></div>' +
      '<h3>' + esc(g.title) + '</h3><p>' + esc(line('locked', { N: unlockAt(id) })) + '</p><div class="acts"><button class="btn press" data-close>OK!</button></div>');
  }
  function crownSheet() {
    var c = S.crown, nextG = GAMES.filter(function (g) { return !unlocked(g.id); }).sort(function (a, b) { return unlockAt(a.id) - unlockAt(b.id); })[0];
    sheet('<button class="x" data-close>×</button><div class="lvl" style="display:inline-grid;place-items:center;width:84px;height:84px;border-radius:50%;background:linear-gradient(180deg,#fff3a6,#ffb21a);color:#3a2200;font-family:var(--font-display);font-size:40px;box-shadow:0 6px 0 var(--gold-shadow)">' + c.level + '</div>' +
      '<h3 style="margin-top:10px">Crown ' + c.level + '</h3><p>' + fmt(c.xpToNext - c.xpInLevel) + ' XP to Crown ' + (c.level + 1) + '. Every game, quest and chest gives XP.</p>' +
      (nextG ? '<div class="unl"><img src="' + nextG.thumb + '" alt=""><div><small>UNLOCKS AT CROWN ' + unlockAt(nextG.id) + '</small><b>' + esc(nextG.title) + '</b></div></div>' : '') +
      '<div class="acts"><button class="btn press" data-close>GOT IT</button></div>');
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
  function countTo(key, to, ms) {
    var from = disp[key], t0 = performance.now();
    return new Promise(function (res) {
      if (reduced() || skipping || from === to) { disp[key] = to; paintTop(); return res(); }
      (function f(now) { var u = Math.min(1, (now - t0) / ms); disp[key] = Math.round(from + (to - from) * (1 - Math.pow(1 - u, 2))); paintTop();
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
        disp.xp = toXp; var ring = $('xpRing');
        ring.style.strokeDashoffset = 0; $('crownLvl').textContent = L; $('xpTxt').textContent = 'MAX';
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
    var rw = '<div class="rew"><div>' + I.coin + '+' + fmt(100 + 20 * L) + '</div>' + (L % 5 === 0 ? '<div>' + I.gem + '+10</div><div>' + chestSVG('gold') + 'Gold</div>' : '') + '</div>';
    return new Promise(function (res) {
      var s = sheet('<div class="rays"></div><div class="cu-leo"><img src="' + ART.wow + '" alt=""></div><h3>CROWN UP!</h3><div class="lvl">' + L + '</div>' +
        '<p>' + esc(line('levelUp')) + '</p>' + rw + unl.map(function (g) { return '<div class="unl"><img src="' + g.thumb + '" alt=""><div><small>NEW GAME UNLOCKED</small><b>' + esc(g.title) + '</b></div></div>'; }).join('') +
        '<div class="acts"><button class="btn press" data-close>AWESOME!</button></div>', 'cu');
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
    if (curTab !== 'play') showTab('play'); else renderHome();
    renderQuests(T.quests);
    renderChests();
    var catcher = document.createElement('div'); catcher.style.cssText = 'position:fixed;inset:0;z-index:40';
    catcher.addEventListener('pointerdown', skipAll); document.body.appendChild(catcher);
    var from = center($('leoBtn'));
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
        renderChests();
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
      '<p>' + (c.status === 'locked' ? 'Waiting in line. It starts when the chest ahead of it opens.' : 'Unlocking…') + '</p><div class="timer" id="shTimer">' + fmtClock(c.msLeft) + '</div>' +
      '<p style="font-size:12.5px;color:var(--muted)">Inside: ' + TIER_LOOT[c.tier] + '</p><div class="acts">' +
      (adsLeft > 0 ? '<button class="btn green press" id="adSkip">' + I.adPlay + ' WATCH AD · −1 HOUR <small style="font:800 11px var(--font-ui);opacity:.8">(' + adsLeft + ' left)</small></button>' : '') +
      '<button class="btn cyan press" id="gemSkip"' + ((S.gems || 0) < cost ? ' disabled' : '') + '>OPEN NOW · ' + cost + ' ' + I.gem + '</button></div>');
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
    var o = document.createElement('div'); o.className = 'ovl co';
    o.innerHTML = '<div class="tierlbl outl">' + TIER_NAME[tier] + ' Chest</div><div class="stagec"><div class="rays"></div><div class="flash"></div><div class="cbox drop">' + chestSVG(tier) + '</div></div>' +
      '<div class="hint">Tap to open!</div><div class="spinbox" style="visibility:hidden"><div class="reel"><div class="strip"></div></div></div><div class="loot"></div><div class="acts"></div><div class="skip-note">TAP ANYWHERE TO SKIP</div>';
    document.body.appendChild(o);
    var box = o.querySelector('.cbox'), hint = o.querySelector('.hint'), reelBox = o.querySelector('.spinbox'), reel = o.querySelector('.reel'), strip = o.querySelector('.strip'), loot = o.querySelector('.loot'), acts = o.querySelector('.acts');
    var lucky = !!(res.spins && res.spins[0]);
    var items = [{ ic: I.coin, v: '+' + fmt(res.coins), l: 'COINS' }];
    if (res.gems) items.push({ ic: I.gem, v: '+' + res.gems, l: 'GEMS', rare: true });
    if (res.xp) items.push({ ic: I.xp, v: '+' + res.xp, l: 'XP' });
    if (res.cosmetic) items.push({ ic: '<svg viewBox="0 0 40 40"><path d="M6 30 5 12l8 7 7-11 7 11 8-7-1 18z" fill="#2ff3ff" stroke="#2a0e3f" stroke-width="2.4"/></svg>', v: 'NEW', l: 'OUTFIT', rare: true });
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
      loot.insertAdjacentHTML('beforeend', '<div class="lt' + (it.rare ? ' rare' : '') + '">' + it.ic + '<b>' + it.v + '</b><small>' + it.l + '</small></div>');
      sfx.pop(); hap('light');
      later(function () { showLoot(k + 1); }, it.rare ? 520 : 300);
    }
    function summary() {
      if (done) return; done = true; seq.forEach(clearTimeout); seq = [];
      hint.style.visibility = 'hidden'; box.classList.remove('drop', 'wob', 'shake'); box.classList.add('open');
      o.querySelector('.rays').classList.add('on'); reelBox.style.visibility = 'visible';
      strip.style.transition = 'none'; strip.style.transform = 'translateY(' + (-(reelRows.length - 1) * 48) + 'px)'; if (lucky) reel.classList.add('win');
      if (loot.children.length < items.length) loot.innerHTML = items.map(function (it) { return '<div class="lt' + (it.rare ? ' rare' : '') + '" style="animation:none">' + it.ic + '<b>' + it.v + '</b><small>' + it.l + '</small></div>'; }).join('');
      o.querySelector('.skip-note').style.display = 'none';
      acts.innerHTML = '<button class="btn press" id="collect" style="min-width:150px">COLLECT</button>' + (opts.extra && !lucky ? '<button class="btn green press" id="spinAd">' + I.adPlay + ' +1 SPIN</button>' : '');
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
      '<div class="acts"><button class="btn green press" id="gUp">' + I.adPlay + ' WATCH AD · SILVER CHEST</button><button class="btn press" id="gFree">OPEN WOODEN CHEST</button></div>');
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
      var s = sheet('<button class="x" data-close>×</button><h3>Reset everything?</h3><p>Crown, coins, chests, roads and quests go back to zero on this device.</p><div class="acts"><button class="btn red press" id="doReset">RESET</button><button class="btn ghost press" data-close>Cancel</button></div>');
      s.el.querySelector('#doReset').onclick = function () {
        try { NA.debug && NA.debug.reset(); } catch (e) {}
        ['na_hub_last', 'na_hub_played', 'na_hub_slots', 'na_hub_seen', 'na_hub_seen_new', 'na_hub_days', 'arcade_last'].forEach(function (x) { try { localStorage.removeItem(x); } catch (e) {} });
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
  function ftue() {
    var f = document.createElement('div'); f.className = 'ftue';
    f.innerHTML = '<img class="logo" src="' + ART.logo + '" alt="' + esc(APP) + '"><div class="fleo"><img src="' + (ART.point || ART.idle) + '" alt=""></div>' +
      '<div class="bubble">' + esc(line('ftue')) + '</div><div class="load"><i></i></div><small>TAP TO START</small>';
    var lg = f.querySelector('.logo'); lg.onerror = function () { var t = document.createElement('div'); t.className = 'logo-t'; t.textContent = APP; lg.replaceWith(t); };
    f.querySelector('.fleo img').onerror = function () { this.src = LEO_FALLBACK; };
    document.body.appendChild(f);
    var gone = false;
    function go() {
      if (gone) return; gone = true; lsSet('na_hub_seen', 1); hap('medium');
      var t = Date.now(), played = lsGet('na_hub_played', {}); played['slip-lines'] = t;
      lsSet('na_hub_played', played); lsSet('na_hub_last', { id: 'slip-lines', t: t });
      location.href = 'slip-lines.html';
    }
    f.addEventListener('pointerdown', function () { audio(); go(); });
    setTimeout(go, 2600);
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
    if (t.closest('#playBtn')) { var h = curHero || heroList()[0]; if (h) launch(h.id, null, document.querySelector('#hero .th')); return; }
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
    if (t.closest('#dailyRb')) { launch('slip-lines', 'slip-lines.html?daily=' + todayKey(), document.querySelector('#dailyRb .disc')); return; }
    if (t.closest('#meterRb')) { var m = (S.chests && S.chests.meter) || 0; toast(m + '/3: win ' + (3 - m) + ' more run' + (3 - m === 1 ? '' : 's') + ' with a star to earn a chest!'); return; }
    if (t.closest('#coinPill') || t.closest('#gemPill')) { showTab('shop'); return; }
    if (t.closest('#gearBtn')) { showTab('me', { scrollTo: 'setSec' }); return; }
    if (t.closest('#crownBtn')) { crownSheet(); return; }
    if ((el = t.closest('[data-road]'))) { roadGame = el.dataset.road; showTab('road'); return; }
    if ((el = t.closest('.card'))) { launch(el.dataset.game, null, el.querySelector('.art')); return; }
    if ((el = t.closest('#dailyCard'))) { e.preventDefault(); launch('slip-lines', el.getAttribute('href'), el.querySelector('.cal-ic')); return; }
    if ((el = t.closest('a.day'))) { e.preventDefault(); launch('slip-lines', el.getAttribute('href'), el); return; }
    if ((el = t.closest('.rt'))) { roadGame = el.dataset.rt; renderRoad(); scrollRoadToCurrent(); return; }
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
        (S.chests.slots || []).forEach(function (c, i) { if (c && c.status === 'unlocking') { var l = document.querySelector('.slot[data-slot="' + i + '"] .sl'); if (l) l.textContent = fmtClock(c.msLeft); } });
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
    else showTab(RENDER[hash] ? hash : (first ? 'play' : curTab));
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
  if (isFirstLaunch()) { paintTop(); renderHome(); ftue(); }
  else arrive(true);
  window.addEventListener('pageshow', function (e) { if (e.persisted) arrive(false); });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h === 'calendar') showTab('me', { scrollTo: 'calSec' }); else if (RENDER[h] && h !== curTab) showTab(h); });
  window.__hub = { theatre: theatre, collectPending: collectPending, showTab: showTab, reveal: reveal, renderAll: renderAll, state: function () { return S; } };
})();
