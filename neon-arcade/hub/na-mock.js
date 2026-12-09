/* Defensive in-page stand-in for window.NA (progression.js), used ONLY when progression.js failed to load.
   It mirrors the real getState()/getRoad() shapes closely enough for the lobby to render and be tested,
   and keeps its save under a separate key ('na_mock_prog') so it never clobbers the real save. */
(function () {
  'use strict';
  if (window.NA) return;
  var KEY = 'na_mock_prog', H = 3600e3;
  var GAMES = {
    'slip-lines': { name: 'Slip Lines', unlock: 1, zones: ['Tangle Town', 'Knot Alley', 'Loop Lagoon', 'Spiral Peak', 'Gordian Throne'] },
    'brick-blitz': { name: 'Brick Blitz', unlock: 2, zones: ['Sandbox', 'Building Site', 'Steel Yard', 'Skyscraper', 'Demolition Derby'] },
    'neon-river': { name: 'Neon River', unlock: 3, zones: ['Canyon', 'Delta', 'Storm', 'Night', 'Volcano'] },
    'party-hill': { name: 'Disco Tower', unlock: 4, zones: ['Lobby Lounge', 'Roller Rink', 'Karaoke Club', 'Sky Lounge', 'Rooftop Party'] },
    'morro-bootcamp': { name: 'Morro Boot Camp', unlock: 5, zones: ['Rookie Yard', 'Stairway', 'Market Square', 'Water Tank', 'Summit'] },
    'smash-fest': { name: 'Smash Fiesta', unlock: 6, zones: ['Snowy Square', 'Ice Rink', 'Lantern Lane', 'Frozen Lake', 'Aurora Stage'] }
  };
  var IDS = Object.keys(GAMES);
  var CH = { wooden: [0, 20, 40, 10], silver: [H, 60, 120, 25], gold: [3 * H, 200, 350, 60], royal: [8 * H, 600, 900, 150] };
  var CAL = [{ coins: 100 }, { coins: 150 }, { chest: 'silver' }, { coins: 200 }, { gems: 10 }, { chest: 'gold' }, { chest: 'royal' }];
  var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var day = function (t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function need(L) { if (L <= 4) return [40, 60, 90, 130][L - 1]; return Math.round((50 + 40 * (L - 1) + 3 * (L - 1) * (L - 1)) / 10) * 10; }
  function crownOf(xp) { var L = 1, n; while (xp >= (n = need(L))) { xp -= n; L++; } return { level: L, into: xp, need: n }; }
  function fresh() {
    var s = { xp: 0, coins: 0, gems: 0, games: {}, slots: [null, null, null, null], meter: 0, quests: null, qday: '', streak: { n: 0, best: 0, last: null, freezes: 0 },
      gift: Date.now(), settings: { sound: true, music: true, haptics: true, leftHanded: false, reducedMotion: false }, pending: [], lifeRuns: 0, todayGames: [], last: null };
    IDS.forEach(function (g) { s.games[g] = { pts: 0, claimed: 0, best: 0, runs: 0 }; });
    return s;
  }
  var S; try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} emit('change', getState()); }
  var subs = {};
  function emit(ev, d) { (subs[ev] || []).forEach(function (f) { try { f(d); } catch (e) {} }); }
  function lvl() { return crownOf(S.xp).level; }
  function tick() {
    if (S.qday !== day()) {
      var un = IDS.filter(function (g) { return GAMES[g].unlock <= lvl(); });
      S.qday = day(); S.todayGames = [];
      S.quests = [
        { id: S.qday + ':A', slot: 'A', game: un[0], kind: 'runs', n: 3, p: 0, done: false, text: 'Play 3 runs of ' + GAMES[un[0]].name, reward: { coins: 50, xp: 30 } },
        { id: S.qday + ':B', slot: 'B', game: un[un.length - 1], kind: 'stars', n: 4, p: 0, done: false, text: 'Earn 4★ in ' + GAMES[un[un.length - 1]].name, reward: { coins: 50, xp: 30 } },
        { id: S.qday + ':C', slot: 'C', game: null, kind: un.length > 1 ? 'games' : 'starsAny', n: un.length > 1 ? 2 : 6, p: 0, done: false, text: '', reward: { coins: 50, xp: 30 } }
      ];
    }
    var t = Date.now(), busy = S.slots.some(function (c) { return c && c.ready != null && c.ready > t; });
    S.slots.forEach(function (c) { if (c && c.ready == null && (!busy || CH[c.t][0] === 0)) { c.ready = t + CH[c.t][0]; if (CH[c.t][0]) busy = true; } });
  }
  function grant(acc, r) {
    var before = lvl();
    acc.coins += r.coins || 0; S.coins += r.coins || 0; S.gems += r.gems || 0; acc.gems += r.gems || 0;
    if (r.chest) addChest(r.chest, acc);
    if (r.xp) { S.xp += r.xp; acc.xp += r.xp; }
    for (var L = before + 1; L <= lvl(); L++) {
      acc.crownUp = true; S.pending.push({ kind: 'crownUp', level: L });
      grant(acc, { coins: 100 + 20 * L });
      IDS.forEach(function (g) { if (GAMES[g].unlock === L) { acc.unlocks.push(g); S.pending.push({ kind: 'unlock', game: g }); } });
    }
  }
  function addChest(t, acc) { var i = S.slots.indexOf(null); if (i < 0) return; S.slots[i] = { t: t, ready: null, ads: 0 }; acc.chests.push(t); S.pending.push({ kind: 'chest', tier: t }); }
  function newAcc() { return { xp: 0, coins: 0, gems: 0, chests: [], crownUp: false, unlocks: [], quests: [] }; }
  function status(c) { return !c ? 'empty' : c.ready == null ? 'locked' : Date.now() >= c.ready ? 'ready' : 'unlocking'; }
  function getState() {
    tick(); var cr = crownOf(S.xp), roads = {}, t = Date.now();
    IDS.forEach(function (g) { var x = S.games[g], st = Math.min(50, Math.floor(x.pts / 3));
      roads[g] = { pts: x.pts, step: st, zone: Math.min(5, Math.floor(st / 10) + 1), zoneName: GAMES[g].zones[Math.min(4, Math.floor(st / 10))], best: x.best, runs: x.runs, unlocked: GAMES[g].unlock <= cr.level, unlockAt: GAMES[g].unlock }; });
    return clone({ version: 'mock', crown: { level: cr.level, xp: S.xp, xpInLevel: cr.into, xpToNext: cr.need }, xp: S.xp, coins: S.coins, gems: S.gems, roads: roads, quests: S.quests,
      chests: { slots: S.slots.map(function (c) { return c ? { tier: c.t, status: status(c), ready: c.ready, msLeft: c.ready == null ? CH[c.t][0] : Math.max(0, c.ready - t), ads: c.ads, adsLeft: 3 - c.ads } : null; }), meter: S.meter, meterMax: 3, queued: 0 },
      streak: { n: S.streak.n, best: S.streak.best, last: S.streak.last, freezes: S.streak.freezes, today: S.streak.last === day(), repairable: false, brokenN: 0 },
      gift: { next: S.gift, ready: t >= S.gift, msLeft: Math.max(0, S.gift - t) }, settings: S.settings, unlocked: IDS.filter(function (g) { return GAMES[g].unlock <= cr.level; }),
      ads: { noAds: false, lifeRuns: S.lifeRuns }, day: day(), pendingCount: S.pending.length, mock: true });
  }
  function overlay() { return new Promise(function (res) { var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#14052b;color:#ffd84a;font:700 28px Rubik,sans-serif';
    d.textContent = 'AD (placeholder)'; document.body.appendChild(d); setTimeout(function () { d.remove(); res(true); }, 1500); }); }
  function roll(t) { var d = CH[t], c = { tier: t, coins: rnd(d[1], d[2]), gems: t === 'wooden' ? 0 : rnd(0, t === 'royal' ? 10 : 3), xp: d[3], cosmetic: t === 'royal' ? 'cos_rare_3' : null, spins: [Math.random() < 0.25] };
    if (c.spins[0]) c.coins = Math.round(c.coins * 1.5); return c; }
  var NA = {
    version: '1', __mock: true, games: clone(GAMES),
    getState: getState, on: function (e, f) { (subs[e] = subs[e] || []).push(f); }, off: function (e, f) { subs[e] = (subs[e] || []).filter(function (x) { return x !== f; }); },
    isUnlocked: function (g) { return !GAMES[g] || GAMES[g].unlock <= lvl(); },
    haptic: function (k) { if (S.settings.haptics && navigator.vibrate) try { navigator.vibrate({ light: 10, medium: 20, heavy: 40, success: [15, 40, 25], fail: [40, 30, 40] }[k] || 10); } catch (e) {} },
    setSetting: function (k, v) { S.settings[k] = v; save(); },
    consumePending: function () { var p = S.pending; S.pending = []; save(); return p; },
    rewarded: function () { return overlay(); }, interstitial: function () { return Promise.resolve(); },
    xpToNext: need,
    reportRun: function (r) {
      tick(); var acc = newAcc(), g = S.games[r.game], stars = Math.max(0, Math.min(3, r.stars | 0)), step0 = g ? Math.floor(g.pts / 3) : 0;
      S.lifeRuns++; if (g) { g.runs++; g.best = Math.max(g.best, +r.score || 0); g.pts += stars; }
      if (S.todayGames.indexOf(r.game) < 0) S.todayGames.push(r.game);
      grant(acc, { xp: 8 + 4 * stars, coins: 5 + 3 * stars });
      if (stars) { S.meter++; if (S.meter >= 3) { S.meter = 0; addChest(['wooden', 'silver', 'gold'][rnd(0, 2)], acc); } }
      S.quests.forEach(function (q) { if (q.done) return;
        if ((q.kind === 'runs' && q.game === r.game)) q.p++; else if (q.kind === 'stars' && q.game === r.game || q.kind === 'starsAny') q.p += stars; else if (q.kind === 'games') q.p = S.todayGames.length;
        if (q.p >= q.n) { q.p = q.n; q.done = true; acc.quests.push(q); grant(acc, q.reward); S.pending.push({ kind: 'quest', id: q.id });
          if (S.streak.last !== day()) { S.streak.n++; S.streak.best = Math.max(S.streak.best, S.streak.n); S.streak.last = day(); grant(acc, CAL[(S.streak.n - 1) % 7]); S.pending.push({ kind: 'streak', n: S.streak.n }); } } });
      var res = { game: r.game, xp: acc.xp, coins: acc.coins, gems: acc.gems, stars: stars, crownLevel: lvl(), crownUp: acc.crownUp, questsCompleted: acc.quests, unlocks: acc.unlocks,
        chest: acc.chests.length ? { tier: acc.chests[0] } : null, road: g ? { game: r.game, step: Math.floor(g.pts / 3), stepsGained: Math.floor(g.pts / 3) - step0 } : null };
      S.pending.push({ kind: 'run', result: clone(res) }); save(); return res;
    },
    getRoad: function (game) {
      var c = GAMES[game]; if (!c) return null; var g = S.games[game], step = Math.min(50, Math.floor(g.pts / 3)), rewards = [];
      for (var i = 1; i <= 50; i++) { var k = (i - 1) % 10 + 1, r = { step: i, zone: Math.ceil(i / 10), claimed: i <= step, xp: 10 };
        if (k === 5) r.chest = 'silver'; else if (k === 10) { r.chest = i === 50 ? 'royal' : 'gold'; r.gems = 10; } else r.coins = [40, 60, 80, 120, 0, 60, 80, 100, 140][k - 1];
        rewards.push(r); }
      return { game: game, name: c.name, pts: g.pts, step: step, steps: 50, ptsPerStep: 3, ptsToNext: step >= 50 ? 0 : (step + 1) * 3 - g.pts, zone: Math.min(5, Math.floor(step / 10) + 1), zoneNames: c.zones.slice(), best: g.best, rewards: rewards };
    },
    openChest: function (i) { tick(); var c = S.slots[i]; if (status(c) !== 'ready') return null; var out = roll(c.t), acc = newAcc();
      grant(acc, { coins: out.coins, gems: out.gems, xp: out.xp }); S.slots[i] = null; out.crownUp = acc.crownUp; out.unlocks = acc.unlocks; S.lastOpen = out; save(); return out; },
    speedupChest: function (i) { return overlay().then(function () { tick(); var c = S.slots[i]; if (!c || c.ads >= 3) return false; if (c.ready == null) c.ready = Date.now() + CH[c.t][0];
      c.ready = Math.max(Date.now(), c.ready - H); c.ads++; save(); return true; }); },
    skipChestGems: function (i) { var c = S.slots[i]; if (!c) return false; var left = c.ready == null ? CH[c.t][0] : c.ready - Date.now(), cost = Math.ceil(left / 6e5);
      if (S.gems < cost) return false; S.gems -= cost; c.ready = Date.now(); save(); return cost; },
    extraSpin: function () { return overlay().then(function () { var w = Math.random() < 0.25; if (w && S.lastOpen) { S.coins += Math.round(S.lastOpen.coins / 3); save(); } return w; }); },
    claimGift: function () { if (Date.now() < S.gift) return null; var c = roll('wooden'); S.coins += c.coins; S.xp += c.xp; S.gift = Date.now() + 4 * H; save(); return c; },
    claimGiftDouble: function () { return overlay().then(function () { var c = roll('silver'); S.coins += c.coins; S.gems += c.gems; S.xp += c.xp; S.gift = Date.now() + 4 * H; save(); return c; }); },
    buyFreeze: function () { if (S.coins < 300 || S.streak.freezes >= 2) return false; S.coins -= 300; S.streak.freezes++; save(); return true; },
    repairStreak: function () { return Promise.resolve(false); },
    debug: {
      reset: function () { S = fresh(); save(); return getState(); },
      grant: function (r) { r = r || {}; var acc = newAcc(); tick();
        if (r.roadPts) Object.keys(r.roadPts).forEach(function (g) { if (S.games[g]) S.games[g].pts += r.roadPts[g]; });
        grant(acc, { xp: r.xp, coins: r.coins, gems: r.gems, chest: r.chest }); save(); return acc; },
      advance: function (ms) { S.slots.forEach(function (c) { if (c && c.ready) c.ready -= ms; }); S.gift -= ms; save(); }
    }
  };
  Object.defineProperty(NA, 'settings', { get: function () { return clone(S.settings); } });
  window.NA = NA;
  if (window.console) console.info('[hub] progression.js missing: using the in-page NA mock');
})();
