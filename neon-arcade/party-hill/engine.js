/* Party Hill engine: screens, floor runner, hints, stars, saving, motion input, King Leo. */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};
  PH.modules = PH.modules || {};
  const VW = 360, VH = 520;
  const DOOR = { x: 320, y: 395, w: 64, h: 110 };
  PH.VW = VW; PH.VH = VH; PH.DOOR = DOOR;
  /* Generated elevator scenes are 1024x1536 images drawn to cover the 360x520 stage:
     IMG maps a point in the image's pixels to stage units. */
  const IK = VW / 1024, IOY = (1536 * IK - VH) / 2;
  const IMG = (x, y) => [x * IK, y * IK - IOY];
  PH.IMG = IMG; PH.IK = IK;
  /* One painted scene per district. rect: elevator opening in image pixels; lf: left leaf width (%);
     bulbs: the floor-indicator lamps above the doors (image pixels). */
  const STD = [348, 530, 676, 1139], STDB = [[433, 418], [512, 418], [590, 418]];
  const E = (k, rect, lf, bulbs) => ({ bg: `party-hill/bg/${k}-elev.webp`, ins: 'party-hill/elev/lobby-inside.webp', l: `party-hill/elev/${k}-leaf-l.webp`, r: `party-hill/elev/${k}-leaf-r.webp`, rect: rect || STD, lf: lf || 50.91, bulbs: bulbs || STDB });
  const ELEV = {
    lobby: E('lobby', STD, 50.6),
    rink: E('rink'), karaoke: E('karaoke'), sky: E('sky'),
    pool: E('pool', [400, 515, 716, 1126], 49.68, [[468, 412], [552, 412], [634, 412]]),
    arcade: E('arcade'), cinema: E('cinema'), ballroom: E('ballroom'),
    runway: E('runway', [352, 504, 686, 1112], 51.2, [[442, 412], [519, 412], [596, 412]]),
    penthouse: E('penthouse'), party: E('party'),
  };
  PH.ELEV = ELEV;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------- NA (progression.js) with inline stub fallback ---------------- */
  const NA_STUB = {
    version: 'stub',
    reportRun() { return { xp: 0, coins: 0, crownLevel: 1, crownUp: false, road: null, questsCompleted: [], chest: null, unlocks: [] }; },
    rewarded() {
      return new Promise((res) => {
        const o = $('adOv'); o.classList.remove('hidden');
        setTimeout(() => { o.classList.add('hidden'); res(true); }, 1500);
      });
    },
    interstitial() { return Promise.resolve(); },
    haptic(kind) {
      if (!navigator.vibrate) return;
      const m = { light: 10, medium: 20, heavy: 40, success: [20, 40, 30], fail: [40, 30, 40] };
      try { navigator.vibrate(m[kind] || 15); } catch (e) { /* ignore */ }
    },
    getState() { return {}; }, on() {}, off() {}, consumePending() { return []; }, isUnlocked() { return true; },
    settings: { sound: true, music: true, haptics: true, leftHanded: false, reducedMotion: false }, setSetting() {},
  };
  const NA = window.NA || NA_STUB;
  const setting = (k, d) => { try { const s = NA.settings; return s && k in s ? s[k] : d; } catch (e) { return d; } };
  const haptic = (k) => { try { if (setting('haptics', true)) NA.haptic(k); } catch (e) { /* ignore */ } };

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
  };
  const prog = Object.assign({ v: 1, reached: 1, stars: {}, best: {} }, store.get('ph_prog', {}));
  const saveProg = () => store.set('ph_prog', prog);

  /* ---------------- sound ---------------- */
  const Snd = {
    ac: null,
    init() {
      if (this.ac) return;
      try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ac = null; }
    },
    tone(freq, dur, type, vol, to, delay) {
      if (!this.ac || !setting('sound', true)) return;
      const t = this.ac.currentTime + (delay || 0);
      const o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ac.destination); o.start(t); o.stop(t + dur + 0.02);
    },
    play(k) {
      switch (k) {
        case 'tap': this.tone(660, 0.07, 'triangle', 0.09); break;
        case 'good': this.tone(880, 0.12, 'triangle', 0.1, 1320); break;
        case 'boop': this.tone(220, 0.18, 'square', 0.06, 140); break;
        case 'step': [660, 990].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.1, null, i * 0.09)); break;
        case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.11, null, i * 0.1)); break;
        case 'pop': this.tone(900, 0.08, 'square', 0.08, 200); break;
        case 'pad0': this.tone(392, 0.25, 'sine', 0.14); break;
        case 'pad1': this.tone(494, 0.25, 'sine', 0.14); break;
        case 'pad2': this.tone(587, 0.25, 'sine', 0.14); break;
        case 'pad3': this.tone(784, 0.25, 'sine', 0.14); break;
        case 'pour': this.tone(300 + Math.random() * 200, 0.06, 'sine', 0.03); break;
        case 'whoosh': this.tone(180, 0.3, 'sawtooth', 0.04, 900); break;
        case 'click': this.tone(1200, 0.03, 'square', 0.05); break;
      }
    },
  };

  /* ---------------- King Leo ---------------- */
  const LINES = {
    enter: ['My party is at the TOP, darling. Up we go!', 'Another floor! I make every doorway look good.', 'Open it for me. Royally.', 'I would do it myself, but my mane.'],
    win: ['Naturally. You were trained by royalty.', 'That was almost as gorgeous as my mane.', 'Fabulous! One step closer to MY party.', 'Bravo! I shall allow you a selfie.'],
    fail: ['Hmm. Not that, darling.', 'The crown says: try again.', 'We do not speak of that one.', 'Close! Ish.'],
    hint: ['Psst... look over there.', 'A king always points the way.', 'Even royalty needs a hint.'],
    idle: ['Need a royal hint? Tap the bulb.', '*yawn* Take your time, I am gorgeous anyway.'],
    motion: ['Let me feel the beat, darling!'],
    party: ['PARTY FLOOR! Make it fabulous!', 'This is MY kind of floor!'],
  };
  function line(kind) {
    let arr = null;
    try {
      const B = window.BRAND && window.BRAND.lines;
      const k = { win: 'win', party: 'win', fail: 'lose' }[kind];
      if (B && k && Array.isArray(B[k]) && B[k].length) arr = B[k].concat(LINES[kind]);
    } catch (e) { arr = null; }
    arr = arr || LINES[kind] || LINES.win;
    const x = arr[Math.floor(Math.random() * arr.length)];
    const t = typeof x === 'string' ? x : (x && (x.text || x.line)) || '';
    const B = window.BRAND || {};
    return t.replace(/\{APP\}/g, B.APP_NAME || 'Roarcade').replace(/\{MASCOT\}/g, B.MASCOT_NAME || 'King Leo');
  }
  const leoMissing = {};
  function leoSrc(pose) { return leoMissing[pose] ? PH.art.leoFallback(pose) : 'brand/leo-' + pose + '.webp'; }
  function setLeoImg(img, pose) {
    img.dataset.pose = pose;
    img.onerror = () => { leoMissing[pose] = true; img.onerror = null; img.src = PH.art.leoFallback(pose); };
    img.src = leoSrc(pose);
  }
  const Leo = {
    pose(p) { setLeoImg($('leoImg'), p); },
    say(text, ms, html) {
      const b = $('bubble');
      if (html) b.innerHTML = html; else b.textContent = text;
      b.classList.add('show');
      clearTimeout(this._t);
      if (ms !== 0) this._t = setTimeout(() => b.classList.remove('show'), ms || 3200);
    },
    hush() { $('bubble').classList.remove('show'); },
    hop() { const el = $('leo'); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); },
  };
  PH.leoSprite = (pose) => { const img = document.createElement('img'); img.alt = ''; img.draggable = false; setLeoImg(img, pose || 'idle'); return img; };
  PH.setLeoImg = setLeoImg;

  /* ---------------- motion input ---------------- */
  const Motion = {
    needsPermission: typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function',
    granted: false, started: false, subs: { tilt: [], shake: [], flip: [] },
    gx: 0, gy: 0, flipped: false, lastAcc: null, lastShake: 0,
    start() {
      if (this.started) return; this.started = true;
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma == null || e.beta == null) return;
        this.gx = clamp(e.gamma / 35, -1, 1);
        this.gy = clamp((e.beta - 45) / 35, -1, 1);
        this.emit('tilt', this.gx, this.gy, 'device');
        const f = e.beta < -35 && e.beta > -150;
        if (f !== this.flipped) { this.flipped = f; this.emit('flip', f, 'device'); }
      });
      window.addEventListener('devicemotion', (e) => {
        const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
        if (this.lastAcc) {
          const d = Math.abs(a.x - this.lastAcc.x) + Math.abs(a.y - this.lastAcc.y) + Math.abs(a.z - this.lastAcc.z);
          const now = performance.now();
          if (d > 28 && now - this.lastShake > 380) { this.lastShake = now; this.emit('shake', 'device'); }
        }
        this.lastAcc = { x: a.x, y: a.y, z: a.z };
      });
    },
    async request() {
      try {
        const r = await DeviceMotionEvent.requestPermission();
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try { await DeviceOrientationEvent.requestPermission(); } catch (e) { /* ignore */ }
        }
        this.granted = r === 'granted';
      } catch (e) { this.granted = false; }
      if (this.granted) this.start();
      return this.granted;
    },
    emit(k, ...a) { this.subs[k].slice().forEach((f) => f(...a)); },
  };
  if (!Motion.needsPermission) Motion.start();

  /* ---------------- run state ---------------- */
  const S = {
    floor: null, n: 0, stepIdx: 0, steps: [], api: null, ctx: null,
    t0: 0, wrong: 0, hintLevel: 0, won: false, fast: false, solvingAll: false,
    idleTimer: 0, busy: false,
  };
  let scale = 1;
  let playStart = performance.now(); let floorsSinceAd = 0;

  function floors() { return PH.floors || []; }
  function floorDef(n) { return floors().find((f) => f.n === n); }

  /* ---------------- layout ---------------- */
  function layout() {
    const wrap = $('stageWrap'); if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    scale = Math.min(r.width / VW, r.height / VH);
    const st = $('stage');
    st.style.transform = `translate(${((r.width - VW * scale) / 2).toFixed(1)}px, ${((r.height - VH * scale) / 2).toFixed(1)}px) scale(${scale})`;
  }
  window.addEventListener('resize', layout);

  function pt(e) {
    const r = $('stage').getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  }
  function centerOf(el) {
    if (el && el._x != null) return { x: el._x, y: el._y };
    const r = el.getBoundingClientRect(), s = $('stage').getBoundingClientRect();
    return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + r.height / 2 - s.top) / scale };
  }

  /* ---------------- FX ---------------- */
  function burst(x, y, n, colors) {
    const fx = $('fx');
    colors = colors || ['#ff3dbb', '#ffd84a', '#2ff3ff', '#ff9a2e', '#7dff6a'];
    for (let i = 0; i < (n || 14); i++) {
      const p = document.createElement('i');
      p.className = 'spark';
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
      p.style.setProperty('--dy', (Math.sin(a) * d - 30).toFixed(0) + 'px');
      fx.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }
  function confetti() {
    const fx = $('fx');
    const cs = ['#ff3dbb', '#ffd84a', '#2ff3ff', '#ff9a2e', '#7dff6a', '#b893ff'];
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('i');
      p.className = 'conf';
      p.style.left = (Math.random() * VW) + 'px';
      p.style.background = cs[i % cs.length];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      fx.appendChild(p);
      setTimeout(() => p.remove(), 2200);
    }
  }
  function wiggle(el) { if (!el) return; el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); }

  /* ---------------- ghost hand (solve hint) ---------------- */
  const Ghost = {
    to(x, y, ms) {
      const g = $('ghost');
      g.style.transition = `transform ${ms || 450}ms ease, opacity .2s`;
      g.style.opacity = 1;
      g.style.transform = `translate(${x}px, ${y}px)`;
    },
    hide() { const g = $('ghost'); g.style.opacity = 0; },
  };

  /* ---------------- step context given to modules ---------------- */
  function makeCtx(step) {
    const disp = [];
    let alive = true;
    const layer = $('layer');
    const ctx = {
      VW, VH, layer, step, floor: S.floor, art: PH.art, P: PH.art.P,
      get DOOR() { return S.doorPt || DOOR; },
      get elev() { return !!S.doorPt; },
      get scene() { return S.scene; },
      get fast() { return S.fast; },
      get solving() { return S.solvingAll || S.hintLevel >= 3; },
      alive: () => alive,
      add(html, x, y, w, h, cls, parent) {
        const el = document.createElement('div');
        el.className = 'obj' + (cls ? ' ' + cls : '');
        el._w = w; el._h = h;
        el.style.width = w + 'px'; el.style.height = h + 'px';
        if (typeof html === 'string') el.innerHTML = html; else if (html) el.appendChild(html);
        ctx.move(el, x, y);
        (parent || layer).appendChild(el);
        return el;
      },
      move(el, x, y) { el._x = x; el._y = y; el.style.left = (x - el._w / 2) + 'px'; el.style.top = (y - el._h / 2) + 'px'; },
      on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); disp.push(() => el.removeEventListener(ev, fn, opt)); },
      tap(el, fn) {
        el.classList.add('hit');
        ctx.on(el, 'pointerdown', (e) => {
          if (S.busy || !alive) return;
          e.preventDefault(); e.stopPropagation();
          Snd.init(); fn(e);
        });
      },
      drag(el, o) {
        o = o || {};
        el.classList.add('hit', 'dragg');
        let id = null, sx = 0, sy = 0, ox = 0, oy = 0;
        ctx.on(el, 'pointerdown', (e) => {
          if (S.busy || !alive || id !== null || (o.enabled && !o.enabled())) return;
          e.preventDefault(); e.stopPropagation(); Snd.init();
          id = e.pointerId; try { el.setPointerCapture(id); } catch (er) { /* ignore */ }
          const p = pt(e); sx = p.x; sy = p.y; ox = el._x; oy = el._y;
          el.classList.add('held');
          if (o.onStart) o.onStart(p);
        });
        ctx.on(el, 'pointermove', (e) => {
          if (e.pointerId !== id) return;
          const p = pt(e);
          let nx = ox + p.x - sx, ny = oy + p.y - sy;
          const b = o.bounds || [0, 0, VW, VH];
          nx = clamp(nx, b[0], b[2]); ny = clamp(ny, b[1], b[3]);
          if (o.axis === 'x') ny = oy; if (o.axis === 'y') nx = ox;
          if (!o.noMove) ctx.move(el, nx, ny);
          if (o.onMove) o.onMove(nx, ny, p);
        });
        const end = (e) => {
          if (e.pointerId !== id) return;
          id = null; el.classList.remove('held');
          if (o.onEnd) o.onEnd(el._x, el._y, pt(e));
        };
        ctx.on(el, 'pointerup', end); ctx.on(el, 'pointercancel', end);
      },
      after(ms, fn) { const t = setTimeout(() => { if (alive) fn(); }, S.fast ? Math.min(ms, 5) : ms); disp.push(() => clearTimeout(t)); return t; },
      every(ms, fn) { const t = setInterval(() => { if (alive) fn(); }, ms); disp.push(() => clearInterval(t)); return t; },
      loop(fn) {
        let last = performance.now(), id = 0;
        const f = (t) => { if (!alive) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; fn(dt, t); id = requestAnimationFrame(f); };
        id = requestAnimationFrame(f); disp.push(() => cancelAnimationFrame(id));
      },
      wait(ms) { return sleep(S.fast ? 0 : ms); },
      dispose(fn) { disp.push(fn); },
      done() {
        if (!alive) return; alive = false;
        disp.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); disp.length = 0;
        Ghost.hide();
        stepDone();
      },
      kill() { alive = false; disp.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); disp.length = 0; },
      wrong(el) {
        S.wrong++; Snd.play('boop'); haptic('fail'); wiggle(el);
        if (S.wrong % 3 === 1) { Leo.pose('idle'); Leo.say(line('fail'), 1800); }
        resetIdle();
      },
      good(el, quiet) { if (!quiet) Snd.play('good'); haptic('light'); if (el) { const c = centerOf(el); burst(c.x, c.y, 8); } resetIdle(); },
      sfx(k) { Snd.play(k); },
      haptic,
      say(t, ms) { Leo.say(t, ms); },
      pose(p) { Leo.pose(p); },
      burst, confetti, wiggle, center: centerOf, pt,
      unlockDoor() {
        $('door').classList.add('unlocked');
        if (S.scene && !layer.querySelector('.lamp.bulb')) ctx.liftBulbs().forEach((b, i) => setTimeout(() => b.classList.add('lit'), S.fast ? 0 : i * 120));
      },
      /* elevator scenes: the floor-indicator bulbs above the doors, and a console for board puzzles */
      liftBulbs() {
        const E = S.scene; if (!E) return [];
        const bs = 68 * IK;
        return E.bulbs.map(([bx, by]) => { const [x, y] = IMG(bx, by); return ctx.add('', x, y, bs, bs, 'lamp bulb'); });
      },
      console(x, y, w, h) { return ctx.add(PH.art.P.G.console(w, h), x, y, w, h, 'deco console'); },
      hideDoor() { $('door').classList.add('gone'); },
      /* porch controls */
      control(html, cls) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ctl ' + (cls || ''); b.innerHTML = html;
        $('controls').appendChild(b); disp.push(() => b.remove());
        return b;
      },
      pressable(btn, fn) { ctx.on(btn, 'pointerdown', (e) => { e.preventDefault(); if (S.busy || !alive) return; Snd.init(); fn(e); }); },
      tiltSlider(fn) {
        const w = document.createElement('div');
        w.className = 'tiltSlider';
        w.innerHTML = '<span class="tl">' + PH.art.icon('tilt', 26) + '</span><div class="track"><div class="knob"></div></div>';
        $('controls').appendChild(w); disp.push(() => w.remove());
        const track = w.querySelector('.track'), knob = w.querySelector('.knob');
        let id = null; let v = 0;
        const set = (nv, src) => { v = clamp(nv, -1, 1); knob.style.left = ((v + 1) / 2 * 100) + '%'; fn(v, src || 'slider'); };
        const fromE = (e) => { const r = track.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 2 - 1; };
        ctx.on(track, 'pointerdown', (e) => { if (S.busy) return; e.preventDefault(); Snd.init(); id = e.pointerId; try { track.setPointerCapture(id); } catch (er) { /* ignore */ } set(fromE(e)); });
        ctx.on(track, 'pointermove', (e) => { if (e.pointerId === id) set(fromE(e)); });
        const up = (e) => { if (e.pointerId === id) { id = null; set(0); } };
        ctx.on(track, 'pointerup', up); ctx.on(track, 'pointercancel', up);
        ctx.motion.tilt((gx) => { if (id === null) { v = gx; knob.style.left = ((gx + 1) / 2 * 100) + '%'; fn(gx, 'device'); } });
        w._set = set;
        return w;
      },
      shakeButton(fn) {
        const b = ctx.control(PH.art.icon('shake', 34) + '<span>SHAKE</span>', 'shakeBtn');
        ctx.pressable(b, () => { wiggle(b); fn('button'); });
        ctx.motion.shake(() => fn('device'));
        return b;
      },
      rotateButton(fn) {
        const b = ctx.control(PH.art.icon('flip', 34) + '<span>FLIP</span>', 'rotBtn');
        ctx.pressable(b, () => fn('button'));
        ctx.motion.flip((f) => fn('device', f));
        return b;
      },
      arrows(fn) {
        const w = document.createElement('div'); w.className = 'arrows';
        ['up', 'left', 'down', 'right'].forEach((d) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'arr ' + d; b.dataset.dir = d;
          b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 5 L19 15 H5Z" fill="currentColor"/></svg>';
          w.appendChild(b); ctx.pressable(b, () => fn(d, 'button'));
        });
        $('controls').appendChild(w); disp.push(() => w.remove());
        return w;
      },
      motion: {
        tilt(fn) { ensureMotionUI(); Motion.subs.tilt.push(fn); disp.push(() => { Motion.subs.tilt = Motion.subs.tilt.filter((f) => f !== fn); }); },
        shake(fn) { ensureMotionUI(); Motion.subs.shake.push(fn); disp.push(() => { Motion.subs.shake = Motion.subs.shake.filter((f) => f !== fn); }); },
        flip(fn) { ensureMotionUI(); Motion.subs.flip.push(fn); disp.push(() => { Motion.subs.flip = Motion.subs.flip.filter((f) => f !== fn); }); },
      },
      /* ghost hand helpers for the "solve" hint */
      async ghostTap(el, fire) {
        if (!S.fast) { const c = centerOf(el); Ghost.to(c.x, c.y); await sleep(480); $('ghost').classList.add('press'); await sleep(160); $('ghost').classList.remove('press'); }
        if (fire) fire();
      },
      async ghostDrag(el, x, y) {
        if (!S.fast) {
          const c = centerOf(el); Ghost.to(c.x, c.y); await sleep(480);
          el.style.transition = 'left .65s ease, top .65s ease';
          Ghost.to(x, y, 650); ctx.move(el, x, y); await sleep(700); el.style.transition = '';
        } else ctx.move(el, x, y);
      },
      ghostHide() { Ghost.hide(); },
      keypad(o) { return keypad(ctx, o); },
    };
    ctx._disp = disp;
    return ctx;
  }

  /* ---------------- keypad widget (shared by code floors) ---------------- */
  function keypad(ctx, o) {
    const len = o.code.length;
    const panel = document.createElement('div'); panel.className = 'keypad' + (o.brass ? ' brass' : '');
    panel.style.left = (o.x != null ? o.x : 8) + 'px'; panel.style.top = (o.y != null ? o.y : 338) + 'px';
    let html = '<div class="kdisp">';
    for (let i = 0; i < len; i++) html += '<span class="slot"></span>';
    html += '<button type="button" class="kclr" data-k="clr">&#x232B;</button></div><div class="kgrid">';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach((k) => { html += `<button type="button" class="key" data-k="${k}">${k}</button>`; });
    panel.innerHTML = html + '</div>';
    ctx.layer.appendChild(panel);
    let typed = '';
    const slots = panel.querySelectorAll('.slot');
    const paint = () => slots.forEach((s, i) => { s.textContent = typed[i] || ''; s.classList.toggle('on', !!typed[i]); });
    const api = {
      el: panel,
      press(k) {
        if (k === 'clr') { typed = typed.slice(0, -1); paint(); ctx.sfx('click'); return; }
        if (typed.length >= len) return;
        typed += k; paint(); ctx.sfx('tap');
        if (typed.length === len) {
          if (typed === o.code) { panel.classList.add('ok'); ctx.good(panel.querySelector('.kdisp')); ctx.after(350, () => o.onOk && o.onOk()); }
          else { ctx.wrong(panel.querySelector('.kdisp')); ctx.after(450, () => { typed = ''; paint(); }); }
        }
      },
      key(k) { return panel.querySelector(`[data-k="${k}"]`); },
      async solve() {
        typed = ''; paint();
        for (const ch of o.code) await ctx.ghostTap(api.key(ch), () => api.press(ch));
      },
    };
    panel.querySelectorAll('button').forEach((b) => ctx.tap(b, () => api.press(b.dataset.k)));
    return api;
  }

  function ensureMotionUI() {
    if (!Motion.needsPermission || Motion.granted || $('controls').querySelector('.motionBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ctl motionBtn';
    b.innerHTML = PH.art.icon('tilt', 30) + '<span>MOTION</span>';
    b.addEventListener('click', async () => { const ok = await Motion.request(); b.remove(); if (!ok) Leo.say('No motion? Use the buttons, darling.', 2600); });
    $('controls').prepend(b);
    Leo.say(line('motion'), 3000);
  }

  /* ---------------- floor runner ---------------- */
  function clearStage() {
    $('layer').innerHTML = ''; $('fx').innerHTML = ''; $('controls').innerHTML = '';
    $('room').style.transform = ''; $('room').className = '';
    Ghost.hide();
  }

  function startFloor(n) {
    const f = floorDef(n);
    if (!f) return showMap();
    if (S.ctx) S.ctx.kill();
    S.floor = f; S.n = n; S.stepIdx = 0; S.steps = f.steps;
    S.t0 = performance.now(); S.wrong = 0; S.hintLevel = 0; S.won = false; S.solvingAll = false; S.busy = false;
    S.clueShown = false;
    hideOverlays();
    show('play');
    layout();
    clearStage();
    const theme = f.theme || 'pink';
    const d = $('door'), E = ELEV[f.elevator];
    if (E) {
      $('backdrop').innerHTML = `<img alt="" draggable="false" src="${E.bg}" style="position:absolute;left:0;top:${-IOY}px;width:${VW}px;height:${1536 * IK}px;display:block">`;
      const [x0, y0] = IMG(E.rect[0], E.rect[1]), [x1, y1] = IMG(E.rect[2], E.rect[3]);
      d.className = 'elev';
      Object.assign(d.style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' });
      d.innerHTML = `<img class="ins" src="${E.ins}" alt=""><img class="lf" src="${E.l}" alt="" style="width:${E.lf}%"><img class="rt" src="${E.r}" alt="" style="width:${100 - E.lf}%">`;
      S.scene = E;
      S.doorPt = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    } else {
      $('backdrop').innerHTML = PH.art.paintedBackdrop(n, !!f.party, theme, f.bg || {});
      d.className = f.door === false ? 'gone' : '';
      const dp = Object.assign({}, DOOR, f.door || {});
      Object.assign(d.style, { left: (dp.x - DOOR.w / 2) + 'px', top: (dp.y - DOOR.h / 2) + 'px', width: '', height: '' });
      d.innerHTML = PH.art.door(theme);
      S.doorPt = null; S.scene = null;
    }
    $('ftNum').textContent = (f.party ? 'PARTY FLOOR ' : 'FLOOR ') + n;
    $('ftName').textContent = f.name;
    $('play').classList.toggle('party', !!f.party);
    $('play').classList.toggle('night', !!(f.bg && f.bg.night));
    renderPips();
    Leo.pose(f.party ? 'wow' : 'idle');
    Leo.say(f.party ? line('party') : (f.lion || line('enter')), 2600);
    const u = new URL(location.href); u.searchParams.set('floor', n); history.replaceState(null, '', u);
    resetIdle();
    runStep();
  }

  function renderPips() {
    const p = $('pips');
    if (S.steps.length < 2) { p.innerHTML = ''; return; }
    p.innerHTML = S.steps.map((_, i) => `<i class="${i < S.stepIdx ? 'done' : i === S.stepIdx ? 'cur' : ''}"></i>`).join('');
  }

  function runStep() {
    const step = S.steps[S.stepIdx];
    const mod = PH.modules[step.type];
    if (!step.keep) $('layer').innerHTML = '';
    $('controls').innerHTML = '';
    const ctx = makeCtx(step);
    S.ctx = ctx;
    if (!mod) { console.warn('Party Hill: missing module', step.type); ctx.done(); return; }
    S.api = mod(ctx, step.p || {}) || {};
    renderPips();
    if (S.solvingAll) setTimeout(() => solveCurrent(), S.fast ? 0 : 400);
  }

  function stepDone() {
    S.stepIdx++;
    renderPips();
    if (S.stepIdx < S.steps.length) {
      Snd.play('step'); haptic('medium');
      burst(VW / 2, VH / 2, 18);
      Leo.pose('happy'); Leo.hop();
      setTimeout(() => { if (S.floor) { Leo.pose('idle'); runStep(); } }, S.fast ? 0 : 700);
    } else win();
  }

  async function solveCurrent() {
    if (!S.api || !S.api.solve || S.won) return;
    S.busy = false;
    try { await S.api.solve(); } catch (e) { console.warn('solve failed', e); }
  }

  function win() {
    if (S.won) return;
    S.won = true; S.busy = true;
    const durationMs = Math.round(performance.now() - S.t0);
    const f = S.floor;
    const paid = S.hintLevel >= 2;
    let stars = 1;
    if (!paid) { stars = 2; if (S.wrong === 0 && durationMs / 1000 <= (f.par || 45)) stars = 3; }
    const score = stars * 100 + Math.max(0, Math.round(((f.par || 45) - durationMs / 1000) * 4)) + (f.party ? 150 : 0);
    prog.stars[f.n] = Math.max(prog.stars[f.n] || 0, stars);
    prog.best[f.n] = Math.max(prog.best[f.n] || 0, score);
    prog.reached = Math.max(prog.reached || 1, Math.min(f.n + 1, floors().length));
    if (f.n === floors().length) prog.summit = true;
    saveProg();
    let res = null;
    try { res = NA.reportRun({ game: 'party-hill', score, stars, level: f.n, durationMs, won: true, extra: { wrong: S.wrong, hints: S.hintLevel, party: !!f.party } }); } catch (e) { res = null; }
    haptic('success'); Snd.play('win');
    $('door').classList.add('unlocked', 'open');
    confetti();
    Leo.pose('happy'); Leo.hop(); Leo.say(line('win'), 2400);
    Ghost.hide();
    floorsSinceAd++;
    S.lastResult = { stars, score, durationMs, res };
    setTimeout(() => showWin(stars, score, durationMs, res), S.fast ? 50 : 1300);
  }

  function showWin(stars, score, durationMs, res) {
    const f = S.floor;
    $('winTitle').textContent = f.party ? 'PARTY FLOOR' : 'FLOOR ' + f.n;
    $('winName').textContent = f.name;
    const st = $('winStars');
    st.innerHTML = [0, 1, 2].map((i) => `<span class="wstar ${i < stars ? 'on' : ''}" style="animation-delay:${0.15 + i * 0.22}s">${PH.art.icon('star', 54)}</span>`).join('');
    const why = [];
    why.push('<li class="on">' + PH.art.icon('star', 16) + ' Solved</li>');
    why.push(`<li class="${S.hintLevel < 2 ? 'on' : ''}">${PH.art.icon('star', 16)} No paid hint</li>`);
    why.push(`<li class="${stars === 3 ? 'on' : ''}">${PH.art.icon('star', 16)} Perfect: under ${f.par}s, no misses</li>`);
    $('winWhy').innerHTML = why.join('');
    $('winScore').textContent = score;
    $('winTime').textContent = (durationMs / 1000).toFixed(1) + 's';
    const coins = res && res.coins ? res.coins : 0;
    $('winCoins').textContent = coins ? '+' + coins : '';
    $('winCoinsRow').style.display = coins ? '' : 'none';
    const last = f.n >= floors().length;
    $('nextBtn').textContent = last ? 'SUMMIT PARTY!' : 'NEXT FLOOR';
    setLeoImg($('winLeo'), 'happy');
    $('winOv').classList.remove('hidden');
  }

  async function nextFloor() {
    Snd.init();
    const n = S.floor ? S.floor.n + 1 : prog.reached;
    if (n > floors().length) { showMap(true); return; }
    if (n > 10 && floorsSinceAd >= 4 && performance.now() - playStart > 180000) {
      floorsSinceAd = 0;
      try { await NA.interstitial('between_runs'); } catch (e) { /* ignore */ }
    }
    startFloor(n);
  }

  /* ---------------- hints ---------------- */
  let idleT = 0;
  function resetIdle() {
    clearTimeout(idleT);
    $('leo').classList.remove('yawn');
    idleT = setTimeout(() => {
      if (!S.floor || S.won || $('play').classList.contains('hidden')) return;
      $('leo').classList.add('yawn');
      Leo.pose('idle');
      Leo.say('', 0, PH.art.icon('bulb', 34));
    }, 60000);
  }

  function openHints() {
    if (!S.floor || S.won) return;
    Snd.init(); Snd.play('tap');
    const rows = $('hintOv').querySelectorAll('.hrow');
    rows.forEach((r, i) => {
      const lvl = i + 1;
      r.classList.toggle('used', S.hintLevel >= lvl);
      r.classList.toggle('locked', S.hintLevel < lvl - 1);
    });
    $('hintOv').classList.remove('hidden');
  }
  function closeHints() { $('hintOv').classList.add('hidden'); }

  function doNudge() {
    S.hintLevel = Math.max(S.hintLevel, 1);
    Leo.pose('point'); Leo.say(line('hint'), 2600);
    let t = S.api && S.api.nudge;
    if (typeof t === 'function') t = t();
    pulse(t);
    setTimeout(() => { if (S.floor && !S.won) Leo.pose('idle'); }, 2600);
  }
  function pulse(t) {
    const list = !t ? [] : Array.isArray(t) ? t : (t instanceof NodeList ? Array.from(t) : [t]);
    list.forEach((el) => {
      if (!el) return;
      const c = el.nodeType ? centerOf(el) : el;
      const r = document.createElement('div'); r.className = 'nudge';
      r.style.left = c.x + 'px'; r.style.top = c.y + 'px';
      $('fx').appendChild(r); setTimeout(() => r.remove(), 3200);
    });
  }
  function showClue() {
    const f = S.floor;
    const icons = (f.clue || ['eye']).map((k) => PH.art.icon(k, 44)).join('');
    Leo.pose('point');
    Leo.say('', 7000, '<div class="clueIcons">' + icons + '</div>');
    if (S.api && S.api.clue) { try { S.api.clue(); } catch (e) { /* ignore */ } }
    let t = S.api && S.api.nudge; if (typeof t === 'function') t = t(); pulse(t);
  }
  async function hintRow(lvl) {
    if (S.hintLevel < lvl - 1 || !S.floor || S.won) return;
    closeHints();
    resetIdle();
    if (lvl === 1) { doNudge(); return; }
    if (S.hintLevel >= lvl) { if (lvl === 2) showClue(); return; }
    let ok = false;
    try { ok = await NA.rewarded('hint'); } catch (e) { ok = false; }
    if (!ok) { Leo.say('No hint this time, darling.', 2000); return; }
    S.hintLevel = Math.max(S.hintLevel, lvl);
    if (lvl === 2) showClue();
    if (lvl === 3) { Leo.pose('point'); Leo.say('Watch the royal paw...', 2400); S.solvingAll = true; solveCurrent(); }
  }

  /* ---------------- screens ---------------- */
  function show(id) {
    ['map', 'play'].forEach((s) => $(s).classList.toggle('hidden', s !== id));
  }
  function hideOverlays() { ['winOv', 'hintOv'].forEach((o) => $(o).classList.add('hidden')); }

  function showMap(scrollTop) {
    if (S.ctx) S.ctx.kill();
    S.floor = null; S.api = null; S.ctx = null;
    hideOverlays(); show('map');
    const u = new URL(location.href); u.searchParams.delete('floor'); history.replaceState(null, '', u);
    PH.renderMap({ prog, floors: floors(), districts: PH.districts || [], onPick: (n) => { Snd.init(); Snd.play('tap'); startFloor(n); }, scrollTop });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    $('backBtn').addEventListener('click', () => { Snd.init(); showMap(); });
    $('hintBtn').addEventListener('click', openHints);
    $('leo').addEventListener('click', () => { if ($('leo').classList.contains('yawn')) openHints(); else if (S.floor && !S.won) { Leo.hop(); if (S.hintLevel >= 2) showClue(); } });
    $('bubble').addEventListener('click', () => { if ($('leo').classList.contains('yawn')) openHints(); });
    $('hintClose').addEventListener('click', closeHints);
    $('hintOv').addEventListener('click', (e) => { if (e.target.id === 'hintOv') closeHints(); });
    $('hintOv').querySelectorAll('.hrow').forEach((r) => r.addEventListener('click', () => hintRow(+r.dataset.lvl)));
    $('nextBtn').addEventListener('click', nextFloor);
    $('mapBtn').addEventListener('click', () => showMap());
    document.addEventListener('pointerdown', () => Snd.init(), { once: true });
    $('mapStars').textContent = '';
    const q = new URLSearchParams(location.search);
    const fq = parseInt(q.get('floor'), 10);
    if (fq && floorDef(fq)) startFloor(fq); else showMap();
  }

  /* ---------------- test hook ---------------- */
  window.__PH_TEST = {
    get floorCount() { return floors().length; },
    get current() { return S.floor ? S.floor.n : null; },
    get step() { return S.stepIdx; },
    get won() { return S.won; },
    get wrong() { return S.wrong; },
    get last() { return S.lastResult; },
    get api() { return S.api; },
    prog: () => JSON.parse(JSON.stringify(prog)),
    go(n) { startFloor(n); return !!floorDef(n); },
    map() { showMap(); },
    /* Solve the current floor programmatically. fast=true skips animations. */
    solve(fast = true) {
      if (!S.floor) return Promise.resolve(false);
      S.fast = !!fast; S.solvingAll = true;
      solveCurrent();
      return new Promise((res) => {
        const t0 = performance.now();
        const chk = () => { if (!$('winOv').classList.contains('hidden')) { S.fast = false; res(true); } else if (performance.now() - t0 > 30000) { S.fast = false; res(false); } else setTimeout(chk, 30); };
        chk();
      });
    },
    reset() { localStorage.removeItem('ph_prog'); },
  };

  PH.boot = boot; PH.Leo = Leo; PH.Motion = Motion; PH.Snd = Snd; PH.store = store; PH.prog = prog; PH.line = line;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
