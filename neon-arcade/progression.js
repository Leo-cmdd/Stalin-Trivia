/* Roarcade / Neon Arcade: shared progression, economy and ads module.
   Plain ES2017, no build step, no dependencies. Sets window.NA (API in docs/CONTRACT.md,
   numbers and extra helpers in docs/PROGRESSION.md). All reward maths lives here, never in games. */
(function () {
  'use strict';
  if (window.NA && window.NA.__real) return; // loaded twice: keep the first instance

  /* ================= constants ================= */
  var KEY = 'na_prog', BAK = 'na_prog_bak', SALT = 'leo-roars-7', V = 1;
  var H = 3600e3, MIN = 60e3, DAY = 864e5;
  var LEGACY = ['sl_prog', 'rr_prog', 'mbc_best', 'bb_best', 'sb_best', 'sl_daily'];

  // type: puzzle = only new best stars per level count; score = stars vs a rising target; tower = floors climbed.
  // base = score target T at road step 0; sps = plausibility cap (max score per second).
  var GAMES = {
    'slip-lines':     { name: 'Slip Lines', type: 'puzzle', unlock: 1, sps: 1e4,
                        zones: ['Tangle Town', 'Knot Alley', 'Loop Lagoon', 'Spiral Peak', 'Gordian Throne'], item: 'neon_shades' },
    'brick-blitz':    { name: 'Brick Blitz', type: 'puzzle', unlock: 2, base: 2000, sps: 400,
                        zones: ['Sandbox', 'Building Site', 'Steel Yard', 'Skyscraper', 'Demolition Derby'], item: 'hard_hat' },
    'neon-river':     { name: 'Neon River', type: 'puzzle', unlock: 3, base: 3000, sps: 600,
                        zones: ['Canyon', 'Delta', 'Storm', 'Night', 'Volcano'], item: 'aviator_goggles' },
    'party-hill':     { name: 'Disco Tower', type: 'tower', unlock: 4, sps: 1e4,
                        zones: ['Lobby Lounge', 'Roller Rink', 'Karaoke Club', 'Sky Lounge', 'Rooftop Party'], item: 'climber_cape' },
    'morro-bootcamp': { name: 'Morro Boot Camp', type: 'score', unlock: 5, base: 4000, sps: 2500,
                        zones: ['Rookie Yard', 'Stairway', 'Market Square', 'Water Tank', 'Summit'], item: 'paintball_mask' },
    'smash-fest':     { name: 'Smash Fiesta', type: 'puzzle', unlock: 6, base: 2500, sps: 1e4,
                        zones: ['Snowy Square', 'Ice Rink', 'Lantern Lane', 'Frozen Lake', 'Aurora Stage'], item: 'snow_scarf' }
  };
  var GAME_IDS = Object.keys(GAMES);
  var STEPS = 50, PER_STEP = 3, ZONE = 10;
  var CHEST = {
    wooden: { ms: 0,     coins: [20, 40],   gems: [0, 0, 0],    cos: [0.05, 'common'], xp: 10 },
    silver: { ms: 1 * H, coins: [60, 120],  gems: [0.3, 1, 1],  cos: [0.15, 'common'], xp: 25 },
    gold:   { ms: 3 * H, coins: [200, 350], gems: [1, 2, 4],    cos: [0.40, 'rare'],   xp: 60 },
    royal:  { ms: 8 * H, coins: [600, 900], gems: [1, 8, 12],   cos: [1.00, 'epic'],   xp: 150 }
  };
  var TIERS = ['wooden', 'silver', 'gold', 'royal'];
  var COS_POOL = { common: 30, rare: 18, epic: 9 }, DUPE = { common: 100, rare: 300, epic: 800 };
  var SLOTS = 4, SPEEDUP_MAX = 3, GIFT_MS = 4 * H, FREEZE_COST = 300, FREEZE_MAX = 2;
  var STREAK_CAL = [{ coins: 100 }, { coins: 150 }, { chest: 'silver' }, { coins: 200 }, { gems: 10 }, { chest: 'gold' }, { chest: 'royal' }];
  var RW_CAP = { double_reward: 12, chest_speedup: 8, hint: 5, extra_spin: 20, revive: 20, refill: 20, streak_repair: 3 };
  var AD = { interAfterRuns: 6, interEvery: 3, interCooldown: 120e3, afterRewarded: 90e3, capEarly: 6, capLater: 12, sessionGap: 30 * MIN };
  var SKEW = 5 * MIN;

  /* ================= small helpers ================= */
  var clone = function (o) { return o == null ? o : JSON.parse(JSON.stringify(o)); };
  var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var round10 = function (x) { var q = x / 10, f = Math.floor(q); return 10 * (q - f === 0.5 ? (f % 2 ? f + 1 : f) : Math.round(q)); }; // half-to-even, matches research table
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayNum(k) { var p = k.split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / DAY); }
  function fnv(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
  function rid(n) { var s = ''; while (s.length < n) s += Math.random().toString(36).slice(2); return s.slice(0, n); }

  /* ================= clock (mockable, rollback guard) ================= */
  var mockNow = null;
  function rawNow() { return mockNow != null ? mockNow : Date.now(); }
  function now() { // never goes backwards past the max time ever seen
    var t = rawNow();
    if (!S) return t;
    if (t < S.seen - SKEW) { S.clockSkew = true; return S.seen; }
    if (t > S.seen) { S.seen = t; S.clockSkew = false; }
    return Math.max(t, S.seen - SKEW);
  }

  /* ================= storage ================= */
  var LS = null, volatile = false, lastRaw = null;
  try { LS = window.localStorage; LS.setItem('__na', '1'); LS.removeItem('__na'); } catch (e) { LS = null; volatile = true; }
  var mem = {};
  function rget(k) { if (!LS) return mem[k] == null ? null : mem[k]; try { return LS.getItem(k); } catch (e) { return null; } }
  function rset(k, v) { if (!LS) { mem[k] = v; return; } try { LS.setItem(k, v); } catch (e) { volatile = true; } }
  function rdel(k) { if (!LS) { delete mem[k]; return; } try { LS.removeItem(k); } catch (e) {} }
  function jget(k, d) { try { var v = rget(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function sign(s) { var c = Object.assign({}, s); delete c.sig; return fnv(JSON.stringify(c) + SALT); }

  function fresh() {
    var t = rawNow(), dev = rid(10), s = {
      v: V, uid: rid(22), dev: dev, rev: 0, created: t, updated: t, seen: t, day: dayKey(t), imported: false,
      crown: { xp: 0 }, cur: { coins: {}, gems: {} }, games: {},
      chests: { slots: [null, null, null, null], over: [], meter: 0, sinceGold: 0, lastOpened: null },
      quests: { day: '', list: [], allDone: false }, today: { games: [], runs: 0 },
      streak: { n: 0, best: 0, last: null, freezes: 0, broken: null, repairUsed: null },
      gift: { next: t }, cos: { own: [], eq: {} },
      ads: { day: dayKey(t), rw: {}, inter: 0, lastInter: 0, lastRw: 0, lifeRuns: 0, runsSinceInter: 0, noAds: false },
      session: { n: 1, last: t }, lastRun: null, runTimes: [],
      settings: { sound: true, music: true, haptics: true, leftHanded: false,
                  reducedMotion: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) },
      pending: [], log: [], tampered: false, clockSkew: false
    };
    s.cur.coins[dev] = { e: 0, s: 0 }; s.cur.gems[dev] = { e: 0, s: 0 };
    GAME_IDS.forEach(function (g) { s.games[g] = newGame(); });
    return s;
  }
  function newGame() { return { pts: 0, claimed: 0, best: 0, runs: 0, lastDay: null, meta: { stars: {} } }; }

  // migrations[v] upgrades a save from schema v to v+1. Add entries here; never edit old ones.
  var migrations = {
    0: function (s) { s.v = 1; return s; }
  };
  function migrate(s) {
    while ((s.v || 0) < V && migrations[s.v || 0]) s = migrations[s.v || 0](s);
    var f = fresh(); // fill any fields a newer module added
    Object.keys(f).forEach(function (k) { if (s[k] === undefined) s[k] = f[k]; });
    ['chests', 'quests', 'streak', 'ads', 'settings', 'session', 'gift', 'today'].forEach(function (k) {
      Object.keys(f[k]).forEach(function (kk) { if (s[k][kk] === undefined) s[k][kk] = f[k][kk]; });
    });
    GAME_IDS.forEach(function (g) { if (!s.games[g]) s.games[g] = newGame(); });
    if (!s.cur.coins[s.dev]) s.cur.coins[s.dev] = { e: 0, s: 0 };
    if (!s.cur.gems[s.dev]) s.cur.gems[s.dev] = { e: 0, s: 0 };
    return s;
  }
  function parse(raw) {
    if (!raw) return null;
    try { var s = JSON.parse(raw); if (!s || typeof s !== 'object' || !s.crown) return null;
      if (s.sig && s.sig !== sign(s)) s.tampered = true; return s; } catch (e) { return null; }
  }
  function load() {
    var raw = rget(KEY), s = parse(raw);
    var restored = false;
    if (!s) { var b = parse(rget(BAK)); if (b) { s = b; restored = true; } }
    if (!s) { s = fresh(); S = s; importLegacy(); s = S; }
    S = migrate(s);
    if (restored) log('restore', 'backup');
    lastRaw = raw;
  }
  function save() {
    S.rev++; S.updated = rawNow(); S.sig = sign(S);
    if (S.pending.length > 60) S.pending = S.pending.slice(-60);
    if (S.log.length > 100) S.log = S.log.slice(-100);
    var raw = JSON.stringify(S);
    rset(KEY, raw); rset(BAK, raw); lastRaw = raw;
    if (bc) try { bc.postMessage({ rev: S.rev }); } catch (e) {}
    emit('change', getState());
  }
  // pick up writes another page/tab made since we last read
  function sync() { var raw = rget(KEY); if (raw && raw !== lastRaw) { var s = parse(raw); if (s) { S = migrate(s); lastRaw = raw; } } }
  function log() { S.log.push([rawNow()].concat([].slice.call(arguments))); }

  /* ---- one-time import of the pre-hub keys (left in place: the games still read them) ---- */
  function importLegacy() {
    var sl = jget('sl_prog', null), sd = jget('sl_daily', null), rr = jget('rr_prog', null);
    var g = S.games;
    if (sl && sl.stars) { Object.keys(sl.stars).forEach(function (k) { g['slip-lines'].meta.stars[k] = Math.min(3, +sl.stars[k] || 0); });
      g['slip-lines'].best = +sl.best || 0; }
    if (sd && typeof sd === 'object') Object.keys(sd).forEach(function (d) { g['slip-lines'].meta.stars['d' + d] = Math.min(3, +sd[d] || 0); });
    if (rr && Array.isArray(rr.stars)) { rr.stars.forEach(function (n, i) { g['neon-river'].meta.stars[i + 1] = Math.min(3, +n || 0); });
      g['neon-river'].best = Math.max.apply(null, [0].concat((rr.best || []).map(Number).filter(isFinite))); }
    var mb = +jget('mbc_best', 0) || 0, bb = +jget('bb_best', 0) || 0, sb = +jget('sb_best', 0) || 0;
    g['morro-bootcamp'].best = mb; g['brick-blitz'].best = bb;
    if (sb) S.legacy = { sb_best: sb };
    var any = false;
    ['slip-lines', 'neon-river'].forEach(function (id) {
      var st = g[id].meta.stars, sum = 0; Object.keys(st).forEach(function (k) { sum += st[k]; });
      if (sum) { g[id].pts = sum; any = true; }
    });
    [['morro-bootcamp', mb], ['brick-blitz', bb]].forEach(function (p) { if (p[1]) { g[p[0]].pts = starsFor(p[0], p[1], 0); any = true; } });
    S.imported = true;
    if (any || LEGACY.some(function (k) { return rget(k) != null; })) log('import', 'legacy');
    var acc = newAcc();
    GAME_IDS.forEach(function (id) { claimSteps(id, acc); });
    if (acc.coins || acc.chests.length) S.pending.push({ kind: 'import', rewards: acc });
  }

  /* ================= wallet (per-device earned/spent counters, merge-friendly) ================= */
  function bal(c) { var t = 0, m = S.cur[c]; Object.keys(m).forEach(function (d) { t += m[d].e - m[d].s; }); return t; }
  function earn(c, n) { if (n > 0) S.cur[c][S.dev].e += Math.round(n); }
  function spend(c, n) { if (n <= 0) return true; if (bal(c) < n) return false; S.cur[c][S.dev].s += n; return true; }

  /* ================= crown ================= */
  var EARLY = [40, 60, 90, 130]; // gentle start: Crown 5 (every game open) after ~320 XP
  function xpToNext(L) { return L <= EARLY.length ? EARLY[L - 1] : round10(50 + 40 * (L - 1) + 3 * (L - 1) * (L - 1)); }
  function crownOf(xp) { var L = 1, need; while (xp >= (need = xpToNext(L))) { xp -= need; L++; } return { level: L, into: xp, need: need }; }
  function unlockedAt(L) { return GAME_IDS.filter(function (g) { return GAMES[g].unlock <= L; }); }

  // accumulator for one API call: every grant goes through here, so results report totals
  function newAcc() { return { xp: 0, coins: 0, gems: 0, chests: [], items: [], crownUp: false, unlocks: [], quests: [], steps: [] }; }
  function grant(acc, r, source) {
    var before = crownOf(S.crown.xp).level;
    if (r.coins) { earn('coins', r.coins); acc.coins += Math.round(r.coins); }
    if (r.gems) { earn('gems', r.gems); acc.gems += r.gems; }
    if (r.item) giveItem(r.item, acc);
    if (r.theme) giveItem(r.theme, acc);
    if (r.chest) addChest(r.chest, acc);
    if (r.xp) { S.crown.xp += Math.round(r.xp); acc.xp += Math.round(r.xp); }
    log('grant', source, r.coins || 0, r.gems || 0, r.xp || 0, r.chest || '');
    emit('reward', Object.assign({ source: source }, r));
    var after = crownOf(S.crown.xp).level;
    for (var L = before + 1; L <= after; L++) {
      acc.crownUp = true; emit('crownUp', { from: L - 1, to: L });
      S.pending.push({ kind: 'crownUp', level: L });
      var cr = crownReward(L);
      grant(acc, cr, 'crown');
      GAME_IDS.forEach(function (g) {
        if (GAMES[g].unlock === L) { acc.unlocks.push(g); emit('unlock', { game: g, level: L }); S.pending.push({ kind: 'unlock', game: g }); }
      });
    }
  }
  function crownReward(L) {
    var r = { coins: 100 + 20 * L };
    if (L % 5 === 0) { r.chest = 'gold'; r.gems = 10; r.item = 'lion_crown_' + L; }
    if (L % 10 === 0 && L <= 30) r.theme = 'theme_' + L / 10;
    return r;
  }
  function giveItem(id, acc) {
    if (S.cos.own.indexOf(id) >= 0) { var rar = id.split('_')[1]; var c = DUPE[rar] || 100; earn('coins', c); acc.coins += c; return; }
    S.cos.own.push(id); acc.items.push(id);
  }

  /* ================= roads ================= */
  function stepOf(pts) { return Math.min(STEPS, Math.floor(pts / PER_STEP)); }
  function target(game, step) { var c = GAMES[game]; return Math.round((c.base || 1000) * Math.pow(1.15, Math.floor(step / 5))); }
  function starsFor(game, score, step) {
    if (step == null) step = stepOf(S.games[game] ? S.games[game].pts : 0);
    var T = target(game, step); score = +score || 0;
    return score >= 1.6 * T ? 3 : score >= T ? 2 : score >= 0.5 * T ? 1 : 0;
  }
  function stepReward(game, step) { // step 1..50
    var z = Math.floor((step - 1) / ZONE), k = (step - 1) % ZONE + 1, m = 1 + 0.25 * z;
    var COINS = [40, 60, 80, 120, 0, 60, 80, 100, 140, 0], r = { xp: 10 };
    if (k === 5) r.chest = 'silver';
    else if (k === 10) { r.chest = z === 4 ? 'royal' : 'gold'; r.gems = 10; r.item = z === 4 ? game + '_master_crown' : GAMES[game].item + '_z' + (z + 1); }
    else r.coins = Math.round(COINS[k - 1] * m);
    if (k === 8) r.gems = 1;
    return r;
  }
  function claimSteps(game, acc) {
    var g = S.games[game], to = stepOf(g.pts), zoneDone = false;
    while (g.claimed < to) {
      g.claimed++; grant(acc, stepReward(game, g.claimed), 'road');
      acc.steps.push({ game: game, step: g.claimed });
      if (g.claimed % ZONE === 0) { zoneDone = true; S.pending.push({ kind: 'zone', game: game, zone: g.claimed / ZONE }); }
    }
    return zoneDone;
  }
  function getRoad(game) {
    var c = GAMES[game]; if (!c) return null;
    var g = S.games[game], step = stepOf(g.pts), rewards = [];
    for (var i = 1; i <= STEPS; i++) rewards.push(Object.assign({ step: i, zone: Math.ceil(i / ZONE), claimed: i <= g.claimed }, stepReward(game, i)));
    return { game: game, name: c.name, type: c.type, pts: g.pts, step: step, steps: STEPS, ptsPerStep: PER_STEP,
      ptsToNext: step >= STEPS ? 0 : (step + 1) * PER_STEP - g.pts, zone: Math.min(5, Math.floor(step / ZONE) + 1),
      zoneNames: c.zones.slice(), best: g.best, target: c.type === 'tower' ? null : target(game, step),
      thresholds: c.base ? [0.5, 1, 1.6].map(function (f) { return Math.round(f * target(game, step)); }) : null, rewards: rewards };
  }

  /* ================= chests ================= */
  function slotStatus(c, t) { return !c ? 'empty' : c.ready == null ? 'locked' : t >= c.ready ? 'ready' : 'unlocking'; }
  function addChest(tier, acc) {
    var i = S.chests.slots.indexOf(null);
    if (i < 0) { if (S.chests.over.length < 10) S.chests.over.push(tier); }
    else S.chests.slots[i] = { t: tier, got: now(), ready: null, ads: 0 };
    if (tier === 'gold' || tier === 'royal') S.chests.sinceGold = 0;
    if (acc) acc.chests.push(tier);
    emit('chest', { kind: 'new', tier: tier, slot: i });
    S.pending.push({ kind: 'chest', tier: tier });
    runChestQueue();
  }
  // One chest unlocks at a time; Wooden is ready at once. The next locked chest starts when the last finishes.
  function runChestQueue() {
    var t = now(), sl = S.chests.slots, busy = false, lastEnd = 0;
    sl.forEach(function (c) { if (!c || c.ready == null) return; if (c.ready > t) busy = true; else lastEnd = Math.max(lastEnd, c.ready); });
    sl.forEach(function (c) {
      if (!c || c.ready != null) return;
      if (CHEST[c.t].ms === 0) { c.ready = c.got; return; }
      if (busy) return;
      var st = Math.max(c.got, Math.min(lastEnd || t, t)); c.start = st; c.ready = st + CHEST[c.t].ms;
      if (c.ready > t) busy = true; else lastEnd = c.ready;
    });
  }
  function rollChest() {
    if (S.chests.sinceGold >= 10) return 'gold';
    var r = Math.random(); return r < 0.01 ? 'royal' : r < 0.10 ? 'gold' : r < 0.45 ? 'silver' : 'wooden';
  }
  function rollContents(tier) {
    var d = CHEST[tier], f = 1 + 0.1 * (crownOf(S.crown.xp).level - 1);
    var out = { tier: tier, coins: Math.round(rnd(d.coins[0], d.coins[1]) * f), gems: 0, xp: d.xp, cosmetic: null, spins: [] };
    if (d.gems[0] && Math.random() < d.gems[0]) out.gems = rnd(d.gems[1], d.gems[2]);
    if (Math.random() < d.cos[0]) {
      var rar = d.cos[1] === 'rare' && Math.random() < 0.5 ? 'common' : d.cos[1];
      if (tier === 'royal') rar = Math.random() < 0.3 ? 'epic' : 'rare';
      out.cosmetic = 'cos_' + rar + '_' + rnd(1, COS_POOL[rar]);
    }
    return out;
  }
  function spin(c) { // lucky spin: 25% to raise the contents one notch
    var win = Math.random() < (mockSpin != null ? mockSpin : 0.25);
    c.spins.push(win);
    if (win) { c.coins = Math.round(c.coins * 1.5); if (c.cosmetic) c.cosmetic = c.cosmetic.replace(/_common_|_rare_/, function (m) { return m === '_common_' ? '_rare_' : '_epic_'; }); }
    return win;
  }
  function payContents(c, acc, source) {
    grant(acc, { coins: c.coins, gems: c.gems, xp: c.xp }, source);
    if (c.cosmetic) giveItem(c.cosmetic, acc);
  }
  function openChest(slot) {
    return mutate(function () {
      var c = S.chests.slots[slot], t = now();
      if (!c || slotStatus(c, t) !== 'ready') return null;
      var acc = newAcc(), out = rollContents(c.t); spin(out);
      payContents(out, acc, 'chest');
      S.chests.slots[slot] = null;
      if (S.chests.over.length) { var tier = S.chests.over.shift(); S.chests.slots[slot] = { t: tier, got: t, ready: null, ads: 0 }; }
      S.chests.lastOpened = { tier: out.tier, base: out.coins, extra: false };
      runChestQueue();
      out.xp = acc.xp; out.coinsTotal = acc.coins; out.crownUp = acc.crownUp; out.unlocks = acc.unlocks;
      emit('chest', { kind: 'open', slot: slot, contents: out });
      return out;
    });
  }
  function speedup(slot) {
    var c = S.chests.slots[slot], t = now();
    if (!c || c.ads >= SPEEDUP_MAX || slotStatus(c, t) !== 'unlocking') return false;
    c.ready = Math.max(t, c.ready - H); c.ads++;
    runChestQueue(); emit('chest', { kind: 'speedup', slot: slot }); return true;
  }
  function firstSpeedable() {
    var t = now(), sl = S.chests.slots;
    for (var i = 0; i < sl.length; i++) if (slotStatus(sl[i], t) === 'unlocking' && sl[i].ads < SPEEDUP_MAX) return i;
    return -1;
  }

  /* ================= day rollover, quests, streak ================= */
  function tick() {
    var t = now(), dk = dayKey(t);
    if (S.session.last && t - S.session.last > AD.sessionGap) S.session.n++;
    S.session.last = t;
    if (S.day !== dk && !S.clockSkew) rollover(dk);
    if (S.quests.day !== S.day) makeQuests();
    runChestQueue();
  }
  function rollover(dk) {
    S.day = dk; S.today = { games: [], runs: 0 };
    S.ads.day = dk; S.ads.rw = {}; S.ads.inter = 0;
    var st = S.streak;
    if (st.last && st.n > 0) {
      var missed = dayNum(dk) - dayNum(st.last) - 1;
      if (missed > 0) {
        if (st.freezes >= missed) { st.freezes -= missed; st.last = prevDay(dk); log('freeze', missed); S.pending.push({ kind: 'freezeUsed', n: missed }); }
        else { st.broken = { n: st.n, at: now() }; st.n = 0; S.pending.push({ kind: 'streakBroken', n: st.broken.n }); }
      }
    }
  }
  function prevDay(dk) { var p = dk.split('-'); var d = new Date(+p[0], p[1] - 1, +p[2] - 1, 12); return dayKey(d.getTime()); }
  function makeQuests() {
    var L = crownOf(S.crown.xp).level, un = unlockedAt(L), list = [];
    var byRuns = un.slice().sort(function (a, b) { return S.games[a].runs - S.games[b].runs; });
    var recent = un.filter(function (g) { var d = S.games[g].lastDay; return d && dayNum(S.day) - dayNum(d) <= 3; });
    var a = recent.length ? recent[rnd(0, recent.length - 1)] : un[0];
    var b = byRuns.filter(function (g) { return g !== a; })[0] || a;
    function q(id, game, kind, n) {
      var nm = game ? GAMES[game].name : '';
      var text = kind === 'runs' ? 'Play ' + n + ' runs of ' + nm : kind === 'stars' ? (GAMES[game].type === 'tower' ? 'Climb ' + n + ' floors in ' + nm : 'Earn ' + n + '★ in ' + nm)
        : kind === 'games' ? 'Play ' + n + ' different games' : 'Earn ' + n + '★ in any game';
      return { id: S.day + ':' + id, slot: id, game: game, kind: kind, n: n, p: 0, done: false, text: text, reward: { coins: 50, xp: 30 } };
    }
    list.push(q('A', a, Math.random() < 0.5 ? 'runs' : 'stars', 3 + (Math.random() < 0.5 ? 0 : 2)));
    list.push(q('B', b, a === b ? (list[0].kind === 'runs' ? 'stars' : 'runs') : 'runs', a === b ? 5 : 2));
    list.push(un.length >= 2 ? q('C', null, 'games', Math.min(3, un.length)) : q('C', null, 'starsAny', 6));
    S.quests = { day: S.day, list: list, allDone: false };
  }
  function questProgress(game, stars, acc) {
    S.quests.list.forEach(function (q) {
      if (q.done) return;
      if (q.kind === 'runs' && q.game === game) q.p++;
      else if (q.kind === 'stars' && q.game === game) q.p += stars;
      else if (q.kind === 'starsAny') q.p += stars;
      else if (q.kind === 'games') q.p = S.today.games.length;
      if (q.p >= q.n) completeQuest(q, acc);
    });
  }
  function completeQuest(q, acc) {
    q.p = q.n; q.done = true; acc.quests.push(clone(q));
    grant(acc, q.reward, 'quest'); emit('questDone', clone(q)); S.pending.push({ kind: 'quest', id: q.id, text: q.text });
    countStreak(acc);
    if (!S.quests.allDone && S.quests.list.every(function (x) { return x.done; })) {
      S.quests.allDone = true;
      grant(acc, { xp: 60, chest: ((S.streak.n - 1) % 7) === 6 ? 'gold' : 'silver' }, 'questsAll');
    }
  }
  function countStreak(acc) {
    var st = S.streak; if (st.last === S.day) return;
    st.n = st.last === prevDay(S.day) ? st.n + 1 : 1;
    st.last = S.day; st.best = Math.max(st.best, st.n);
    grant(acc, STREAK_CAL[(st.n - 1) % 7], 'streak');
    if (st.n === 7 && st.freezes < FREEZE_MAX) st.freezes++;
    [7, 30, 100, 365].forEach(function (m) { if (st.n === m) giveItem('mane_streak_' + m, acc); });
    S.pending.push({ kind: 'streak', n: st.n });
  }

  /* ================= runs ================= */
  function plausible(r, c) {
    var dur = r.durationMs;
    if (dur != null) {
      var minMs = c && c.type !== 'score' && r.level != null ? 3000 : 5000;
      if (!(dur >= minMs)) return 'too_short';
      if (c && r.score > c.sps * Math.max(dur, 1000) / 1000) return 'score_rate';
    }
    var t = now(); S.runTimes = S.runTimes.filter(function (x) { return t - x < MIN; });
    if (S.runTimes.length >= 12) return 'too_many';
    return null;
  }
  function reportRun(r) {
    return mutate(function () {
      r = r || {};
      var game = String(r.game || ''), c = GAMES[game], acc = newAcc(), t = now();
      var res = { game: game, xp: 0, coins: 0, stars: 0, crownLevel: 0, crownUp: false, road: null,
                  questsCompleted: [], chest: null, unlocks: [], rejected: null };
      var score = Math.max(0, +r.score || 0);
      var bad = plausible({ score: score, durationMs: r.durationMs == null ? null : +r.durationMs, level: r.level }, c);
      S.runTimes.push(t);
      if (bad) { log('reject', game, bad, score); res.rejected = bad; res.crownLevel = crownOf(S.crown.xp).level; return res; }
      var stars = Math.max(0, Math.min(3, Math.floor(+r.stars || 0))), pts = 0;
      var g = c ? S.games[game] : null, step0 = g ? stepOf(g.pts) : 0, first = false, firstToday = false;
      if (g) {
        var key = r.extra && r.extra.daily ? 'd' + r.extra.daily : r.level;
        if (c.type === 'score' || (c.type === 'puzzle' && key == null && c.base)) { stars = starsFor(game, score, step0); pts = stars; }
        else if (c.type === 'puzzle') { if (key != null) { var old = g.meta.stars[key] || 0; if (stars > old) { pts = stars - old; g.meta.stars[key] = stars; } } }
        else if (c.type === 'tower') {
          var fl = Math.max(0, Math.floor(+r.level || 0)), prev = g.meta.floor || 0;
          if (fl > prev) { pts = fl - prev; g.meta.floor = fl; if (r.extra && r.extra.hints === 0) pts += Math.floor(pts / 5); }
          stars = Math.min(3, pts);
        }
        g.best = Math.max(g.best, c.type === 'tower' ? (g.meta.floor || 0) : score);
        first = g.runs === 0; firstToday = g.lastDay !== S.day;
        g.runs++; g.lastDay = S.day; g.pts += pts;
      }
      var xp = 8 + 4 * stars;
      if (first) xp += 40; else if (firstToday) xp *= 2;
      if (S.today.runs >= 40) xp = Math.round(xp / 2);
      var coins = 5 + 3 * stars;
      if (g && r.extra && +r.extra.bonusCoins > 0) { // bonus level coins (e.g. a piñata): capped, full only on the first clear
        var bm = g.meta.bonus || (g.meta.bonus = {}), bk = String(r.level);
        coins += Math.min(bm[bk] ? 10 : 60, Math.floor(+r.extra.bonusCoins)); bm[bk] = 1;
      }
      S.today.runs++; if (S.today.games.indexOf(game) < 0 && c) S.today.games.push(game);
      S.ads.lifeRuns++; S.ads.runsSinceInter++;
      grant(acc, { xp: xp, coins: coins }, 'run');
      S.lastRun = { coins: coins, doubled: false };
      if (g) {
        var zd = claimSteps(game, acc), st = stepOf(g.pts);
        res.road = { game: game, step: st, stepsGained: st - step0, pts: g.pts, zone: Math.min(5, Math.floor(st / ZONE) + 1), zoneDone: zd };
      }
      if (stars >= 1 && c) { // chest meter: 3 runs with >= 1 star
        if (S.chests.meter < 3) S.chests.meter++;
        if (S.chests.meter >= 3 && S.chests.slots.indexOf(null) >= 0) {
          S.chests.meter = 0; S.chests.sinceGold++; var tier = rollChest(); addChest(tier, acc); res.chest = { tier: tier };
        }
      }
      if (c) questProgress(game, c.type === 'tower' ? pts : stars, acc);
      if (!res.chest && acc.chests.length) res.chest = { tier: acc.chests[0] };
      log('run', game, score, stars, pts);
      Object.assign(res, { xp: acc.xp, coins: acc.coins, gems: acc.gems, stars: stars, roadPts: pts, crownLevel: crownOf(S.crown.xp).level,
        crownUp: acc.crownUp, questsCompleted: acc.quests, unlocks: acc.unlocks, items: acc.items, steps: acc.steps, firstToday: firstToday });
      S.pending.push({ kind: 'run', result: clone(res) });
      return res;
    });
  }

  /* ================= ads ================= */
  var adMs = 1500, mockSpin = null, adapter = null;
  function overlay(text, ms) {
    return new Promise(function (res) {
      var d = document.createElement('div');
      d.id = 'na-ad'; d.setAttribute('role', 'dialog');
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;' +
        'background:#14052b;color:#ffd84a;font:700 28px Rubik,system-ui,sans-serif;letter-spacing:.06em;text-align:center';
      d.textContent = text;
      (document.body || document.documentElement).appendChild(d);
      setTimeout(function () { d.remove(); res(); }, ms);
    });
  }
  function canInterstitial() {
    sync(); var t = now(), a = S.ads;
    if (a.noAds) return false;
    if (S.session.n <= 1) return false;                          // never in session 1
    if (a.lifeRuns < AD.interAfterRuns) return false;            // not before lifetime run 6
    if (a.runsSinceInter < AD.interEvery) return false;          // max 1 per 3 runs
    if (a.lastInter && t - a.lastInter < AD.interCooldown) return false;
    if (a.lastRw && t - a.lastRw < AD.afterRewarded) return false;
    var dayIdx = dayNum(S.day) - dayNum(dayKey(S.created));
    return a.inter < (dayIdx < 3 ? AD.capEarly : AD.capLater);
  }
  function interstitial(placement) {
    if (!S) return Promise.resolve();
    tick();
    if (!canInterstitial()) return Promise.resolve();
    var a = S.ads; a.inter++; a.lastInter = now(); a.runsSinceInter = 0; save();
    emit('ad', { kind: 'interstitial', placement: placement || 'between_runs' });
    return (adapter && adapter.interstitial ? Promise.resolve(adapter.interstitial(placement)) : overlay('AD (placeholder)', adMs)).then(function () {});
  }
  var adBusy = false;
  function rewarded(placement, opts) {
    placement = placement || 'reward';
    if (adBusy) return Promise.resolve(false);
    sync(); tick();
    var used = S.ads.rw[placement] || 0;
    if (used >= (RW_CAP[placement] || 20)) return Promise.resolve(false);
    if (placement === 'chest_speedup' && (opts && opts.slot != null ? !speedable(opts.slot) : firstSpeedable() < 0)) return Promise.resolve(false);
    adBusy = true;
    var show = adapter && adapter.rewarded ? Promise.resolve(adapter.rewarded(placement)) : overlay('AD (placeholder)', adMs).then(function () { return true; });
    return show.then(function (ok) {
      adBusy = false; if (!ok) return false;
      mutate(function () {
        S.ads.rw[placement] = (S.ads.rw[placement] || 0) + 1; S.ads.lastRw = now();
        applyAd(placement, opts || {});
      });
      emit('ad', { kind: 'rewarded', placement: placement });
      return true;
    }, function () { adBusy = false; return false; });
  }
  function speedable(slot) { var c = S.chests.slots[slot]; var st = slotStatus(c, now()); return st === 'unlocking' && c.ads < SPEEDUP_MAX; }
  function applyAd(p, o) { // central grants for placements the module owns; others (revive, hint, refill) are the game's
    var acc = newAcc();
    if (p === 'double_reward' && !o.gift && S.lastRun && !S.lastRun.doubled) { S.lastRun.doubled = true; grant(acc, { coins: S.lastRun.coins }, 'double'); }
    else if (p === 'chest_speedup') speedup(o.slot != null ? o.slot : firstSpeedable());
    else if (p === 'extra_spin') { var l = S.chests.lastOpened; if (l && !l.extra) { l.extra = true; var c = { coins: l.base, spins: [] };
      if (spin(c)) grant(acc, { coins: c.coins - l.base }, 'spin'); o.result = c.spins[0]; } }
    else if (p === 'streak_repair') doRepair();
    if (acc.coins || acc.gems) S.pending.push({ kind: 'ad', placement: p, coins: acc.coins });
  }
  function doRepair() {
    var st = S.streak, b = st.broken, t = now();
    if (!b || t - b.at > 48 * H) return false;
    if (st.repairUsed && t - st.repairUsed < 14 * DAY) return false;
    st.n = b.n + st.n; st.best = Math.max(st.best, st.n); st.broken = null; st.repairUsed = t;
    if (st.last !== S.day) st.last = prevDay(S.day);
    S.pending.push({ kind: 'streakRepaired', n: st.n }); return true;
  }

  /* ================= haptics, events, cross-tab ================= */
  var PAT = { light: 10, medium: 20, heavy: 40, success: [15, 40, 25], fail: [40, 30, 40] };
  function haptic(kind) {
    if (!S || !S.settings.haptics) return;
    var cap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    try {
      if (cap) { kind === 'success' || kind === 'fail' ? cap.notification({ type: kind === 'success' ? 'SUCCESS' : 'ERROR' }) : cap.impact({ style: (kind || 'light').toUpperCase() }); }
      else if (navigator.vibrate) navigator.vibrate(PAT[kind] || PAT.light);
    } catch (e) {}
  }
  var subs = {};
  function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); }
  function off(ev, fn) { subs[ev] = (subs[ev] || []).filter(function (f) { return f !== fn; }); }
  function emit(ev, data) { (subs[ev] || []).slice().forEach(function (f) { try { f(data); } catch (e) { setTimeout(function () { throw e; }); } }); }
  var bc = null;
  try { bc = new BroadcastChannel('na_prog'); bc.onmessage = function () { sync(); emit('change', getState()); }; } catch (e) { bc = null; }
  window.addEventListener('storage', function (e) { if (e.key === KEY && !bc) { sync(); emit('change', getState()); } });

  // run fn against fresh state, then save once
  function mutate(fn) { sync(); tick(); var out = fn(); save(); return out; }

  /* ================= read API ================= */
  function getState() {
    var t = now(), cr = crownOf(S.crown.xp), roads = {};
    GAME_IDS.forEach(function (g) { var x = S.games[g], st = stepOf(x.pts);
      roads[g] = { pts: x.pts, step: st, zone: Math.min(5, Math.floor(st / ZONE) + 1), zoneName: GAMES[g].zones[Math.min(4, Math.floor(st / ZONE))],
        best: x.best, runs: x.runs, unlocked: GAMES[g].unlock <= cr.level, unlockAt: GAMES[g].unlock }; });
    return clone({
      version: '1', crown: { level: cr.level, xp: S.crown.xp, xpInLevel: cr.into, xpToNext: cr.need },
      xp: S.crown.xp, coins: bal('coins'), gems: bal('gems'), roads: roads, quests: getQuests(),
      chests: { slots: S.chests.slots.map(function (c) { return c ? { tier: c.t, status: slotStatus(c, t), ready: c.ready,
        msLeft: c.ready == null ? CHEST[c.t].ms : Math.max(0, c.ready - t), ads: c.ads, adsLeft: SPEEDUP_MAX - c.ads } : null; }),
        meter: S.chests.meter, meterMax: 3, queued: S.chests.over.length },
      streak: { n: S.streak.n, best: S.streak.best, last: S.streak.last, freezes: S.streak.freezes, today: S.streak.last === S.day,
        repairable: !!(S.streak.broken && t - S.streak.broken.at <= 48 * H && !(S.streak.repairUsed && t - S.streak.repairUsed < 14 * DAY)),
        brokenN: S.streak.broken ? S.streak.broken.n : 0 },
      gift: { next: S.gift.next, ready: t >= S.gift.next, msLeft: Math.max(0, S.gift.next - t) },
      settings: S.settings, cosmetics: S.cos, unlocked: unlockedAt(cr.level),
      ads: { noAds: S.ads.noAds, lifeRuns: S.ads.lifeRuns, interToday: S.ads.inter, rewardedToday: S.ads.rw, session: S.session.n },
      day: S.day, volatile: volatile, tampered: !!S.tampered, clockSkew: !!S.clockSkew, pendingCount: S.pending.length
    });
  }
  function getQuests() {
    return clone(S.quests.list).map(function (q) { q.game = q.game || null; return q; });
  }

  /* ================= boot + public API ================= */
  var S = null;
  load(); tick(); save();

  var NA = {
    __real: true, version: '1', games: clone(GAMES),
    reportRun: reportRun, rewarded: rewarded, interstitial: interstitial, haptic: haptic,
    getState: function () { sync(); tick(); return getState(); },
    on: on, off: off,
    consumePending: function () { return mutate(function () { var p = S.pending; S.pending = []; return p; }); },
    isUnlocked: function (id) { sync(); return !GAMES[id] || GAMES[id].unlock <= crownOf(S.crown.xp).level; },
    setSetting: function (k, v) { mutate(function () { S.settings[k] = v; }); emit('settings', clone(S.settings)); },
    // ---- additions (see docs/PROGRESSION.md) ----
    starsFor: function (game, score) { sync(); return GAMES[game] && GAMES[game].base ? starsFor(game, score) : null; },
    getRoad: function (game) { sync(); return getRoad(game); },
    getQuests: function () { sync(); tick(); return getQuests(); },
    openChest: openChest,
    speedupChest: function (slot) { return rewarded('chest_speedup', { slot: slot }); },
    skipChestGems: function (slot) {
      return mutate(function () { var c = S.chests.slots[slot], t = now(); if (!c || slotStatus(c, t) === 'ready') return false;
        var left = c.ready == null ? CHEST[c.t].ms : c.ready - t, cost = Math.ceil(left / (10 * MIN));
        if (!spend('gems', cost)) return false; c.ready = t; runChestQueue(); return cost; });
    },
    extraSpin: function () { var o = {}; return rewarded('extra_spin', o).then(function (ok) { return ok ? !!o.result : false; }); },
    claimGift: function () {
      return mutate(function () { var t = now(); if (t < S.gift.next || S.clockSkew) return null;
        var acc = newAcc(), c = rollContents('wooden'); spin(c); payContents(c, acc, 'gift');
        S.gift.next = t + GIFT_MS; S.chests.lastOpened = { tier: 'wooden', base: c.coins, extra: false };
        c.crownUp = acc.crownUp; return c; });
    },
    claimGiftDouble: function () { // rewarded: the gift becomes a Silver chest, opened at once
      if (now() < S.gift.next) return Promise.resolve(null);
      return rewarded('double_reward', { gift: true }).then(function (ok) {
        if (!ok) return null;
        return mutate(function () { var acc = newAcc(), c = rollContents('silver'); spin(c); payContents(c, acc, 'gift');
          S.gift.next = now() + GIFT_MS; return c; });
      });
    },
    buyFreeze: function () { return mutate(function () { if (S.streak.freezes >= FREEZE_MAX || !spend('coins', FREEZE_COST)) return false; S.streak.freezes++; return true; }); },
    repairStreak: function () { return rewarded('streak_repair').then(function (ok) { return ok && !S.streak.broken; }); },
    canInterstitial: function () { tick(); return canInterstitial(); },
    setNoAds: function (v) { mutate(function () { S.ads.noAds = !!v; }); },
    setAdAdapter: function (a) { adapter = a; },
    spend: function (currency, n) { return mutate(function () { return spend(currency, n); }); },
    xpToNext: xpToNext,
    exportSave: function () { return rget(KEY); },
    importSave: function (json) { var s = parse(json); if (!s) return false; S = migrate(s); save(); return true; },
    debug: {
      reset: function (o) { rdel(KEY); rdel(BAK); S = fresh();
        if (o && o.importLegacy) importLegacy(); S.session.last = now(); tick(); save(); return getState(); },
      grant: function (r) { return mutate(function () { var acc = newAcc(); r = r || {};
        if (r.roadPts) Object.keys(r.roadPts).forEach(function (g) { if (S.games[g]) { S.games[g].pts += r.roadPts[g]; claimSteps(g, acc); } });
        grant(acc, { xp: r.xp, coins: r.coins, gems: r.gems, chest: r.chest, item: r.item }, 'debug'); return acc; }); },
      setNow: function (t) { mockNow = t == null ? null : +t; },
      advance: function (ms) { mockNow = (mockNow != null ? mockNow : Date.now()) + ms; },
      setAdMs: function (ms) { adMs = ms; },
      setSpinOdds: function (p) { mockSpin = p; },
      raw: function () { return clone(S); },
      reload: function () { S = null; load(); tick(); save(); return getState(); },
      XP_TABLE: function (n) { var o = [], cum = 0; for (var L = 1; L <= (n || 30); L++) { o.push([L, xpToNext(L), cum]); cum += xpToNext(L); } return o; },
      CHEST: clone(CHEST), RW_CAP: clone(RW_CAP), AD: clone(AD)
    }
  };
  Object.defineProperty(NA, 'settings', { enumerable: true, get: function () { return clone(S.settings); } });
  window.NA = NA;
})();
