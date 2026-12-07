/* Party Hill puzzle modules (part A). Each module: (ctx, params) -> { nudge, solve, clue? }.
   Scene coordinates are virtual px in a 360 x 520 room; the door sits at PH.DOOR. */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};
  const M = PH.modules = PH.modules || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const svgIn = (s) => s; // readability alias

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  PH.rng = rng;

  /* ============ knock: tap the bell in the rhythm the lamps blink ============ */
  M.knock = function (ctx, p) {
    const gaps = p.gaps || [1, 1];
    const beat = p.beat || 420;
    const n = gaps.length + 1;
    const A = ctx.P;
    const lamps = [];
    let bell;
    if (ctx.elev) { // elevator floor: the call button on the wall, the indicator bulbs above the doors blink the rhythm
      const [px, py] = PH.IMG(...(p.panel || [903, 791]));
      bell = ctx.add('<img src="party-hill/elev/callpanel.webp" alt="" draggable="false">', px, py, 56, 108, 'bell callpanel');
      const bulbs = p.bulbs || ctx.scene.bulbs;
      if (bulbs.length === n) {
        const bs = (p.bulbR || 34) * 2 * PH.IK;
        bulbs.forEach(([bx, by]) => { const [x, y] = PH.IMG(bx, by); lamps.push(ctx.add('', x, y, bs, bs, 'lamp bulb')); });
      } else { // more beats than painted bulbs: a row of small bulbs on the lintel
        const [, by] = PH.IMG(0, bulbs[0][1]);
        for (let i = 0; i < n; i++) lamps.push(ctx.add('', 180 - (n - 1) * 13 + i * 26, by, 20, 20, 'lamp bulb'));
      }
    } else {
      bell = ctx.add(A.bell(), 150, 300, 110, 134, 'bell');
      const lw = 34, span = (n - 1) * 44;
      for (let i = 0; i < n; i++) lamps.push(ctx.add('', 150 - span / 2 + i * 44, 150, lw, lw, 'lamp'));
      // a little lion portrait so the room has a host
      ctx.add(PH.art.P.frame('<circle cx="40" cy="44" r="24" fill="#ff9a2e"/><circle cx="40" cy="46" r="15" fill="#ffc94a"/><path d="M26 22 L30 10 L36 18 L40 6 L44 18 L50 10 L54 22Z" fill="#ffd84a"/>', 80, 80), 300, 140, 70, 70, 'deco');
    }
    bell.dataset.ph = 'bell';
    let demoOn = true;
    function demo() {
      let t = 0;
      lamps.forEach((l, i) => {
        ctx.after(t, () => { if (!demoOn) return; l.classList.add('lit'); ctx.sfx('click'); });
        ctx.after(t + 220, () => l.classList.remove('lit'));
        if (i < gaps.length) t += gaps[i] * beat;
      });
      ctx.after(t + 1700, demo);
    }
    ctx.after(700, demo);
    let taps = [];
    let finished = false;
    function check() {
      if (!p.strict) return true;
      const iv = []; for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
      const unit = iv.reduce((a, b) => a + b, 0) / gaps.reduce((a, b) => a + b, 0);
      return iv.every((v, i) => Math.abs(v / unit - gaps[i]) <= 0.42 * Math.max(1, gaps[i] * 0.8));
    }
    function press(t) {
      if (finished) return;
      if (taps.length && t - taps[taps.length - 1] > beat * Math.max(...gaps) * 2.6 + 300) taps = [];
      taps.push(t);
      ctx.sfx('tap'); ctx.wiggle(bell);
      lamps.forEach((l, i) => l.classList.toggle('mine', i < taps.length));
      if (taps.length === n) {
        if (check()) { finished = true; demoOn = false; ctx.good(bell); ctx.unlockDoor(); bell.classList.add('lit'); lamps.forEach((l) => { l.classList.remove('mine'); l.classList.add('lit'); }); ctx.after(400, ctx.done); }
        else { ctx.wrong(bell); taps = []; ctx.after(500, () => lamps.forEach((l) => l.classList.remove('mine'))); }
      }
      ctx.after(beat * Math.max(...gaps) * 2.6 + 400, () => { if (!finished && taps.length && performance.now() - taps[taps.length - 1] > beat * Math.max(...gaps) * 2.6 + 300) { taps = []; lamps.forEach((l) => l.classList.remove('mine')); } });
    }
    ctx.tap(bell, () => press(performance.now()));
    return {
      nudge: () => bell,
      async solve() {
        taps = [];
        let t = 0; const times = [0]; gaps.forEach((g) => { t += g * beat; times.push(t); });
        for (let i = 0; i < n; i++) {
          if (!ctx.fast && i > 0) await ctx.wait((times[i] - times[i - 1]) - 480 - 160 > 0 ? (times[i] - times[i - 1]) - 640 : 0);
          await ctx.ghostTap(bell, () => press(100000 + times[i]));
        }
      },
    };
  };

  /* ============ order: press coloured buttons in the order a clue in the room shows ============ */
  M.order = function (ctx, p) {
    const A = ctx.P;
    const seq = p.seq;
    const clueEls = [];
    if (p.clue === 'laundry') {
      ctx.add(PH.art.svg(360, 120, '<path d="M14 30 Q180 80 346 30" stroke="#2b2350" stroke-width="3" fill="none"/>'), 180, 110, 360, 120, 'deco');
      const xs = seq.map((_, i) => 60 + i * (240 / (seq.length - 1)));
      if (ctx.elev) ctx.add(PH.art.svg(360, 60, '<path d="M0 14 Q180 66 360 14" stroke="#f2e6c8" stroke-width="3" fill="none"/><circle cx="6" cy="14" r="6" fill="#d9a630" stroke="#6a4210" stroke-width="2"/><circle cx="354" cy="14" r="6" fill="#d9a630" stroke="#6a4210" stroke-width="2"/>'), 180, 104, 360, 60, 'deco');
      seq.forEach((c, i) => {
        const y = ctx.elev ? 78 + Math.sin(xs[i] / 360 * Math.PI) * 22 : 88 + Math.sin((xs[i] - 14) / 332 * Math.PI) * 26;
        const el = ctx.add(A.shirt(c), xs[i], y + 34, 62, 62, 'deco sway');
        el.style.animationDelay = (i * 0.3) + 's';
        clueEls.push(el);
      });
    } else if (p.clue === 'icecream' && ctx.elev) { // a menu board on the wall
      ctx.add(A.frame('', 100, 168), 60, 270, 100, 168, 'deco');
      const ice = ctx.add(A.icecream(seq), 60, 274, 66, 116, 'deco');
      clueEls.push(ice);
    } else if (p.clue === 'icecream') {
      ctx.add(A.frame('', 120, 200), 75, 170, 120, 200, 'deco');
      const ice = ctx.add(A.icecream(seq), 75, 175, 80, 140, 'deco');
      clueEls.push(ice);
      ctx.add(A.table(220), 190, 300, 220, 60, 'deco');
    }
    const btns = [];
    const order = p.buttons || seq.slice().reverse();
    const bw = order.length > 4 ? 60 : 72;
    const by = ctx.elev ? 444 : p.clue === 'icecream' ? 260 : 290;
    const startX = ctx.elev ? 180 - (order.length - 1) * (bw + 8) / 2 : p.clue === 'icecream' ? 190 - (order.length - 1) * (bw + 4) / 2 : 145 - (order.length - 1) * (bw + 8) / 2 + 10;
    order.forEach((c, i) => {
      const el = ctx.add(p.clue === 'icecream' ? A.bucket(c) : A.button(c), startX + i * (bw + (p.clue === 'icecream' ? 4 : 8)), by, bw, bw, 'btnc');
      el.dataset.color = c; el.dataset.ph = 'btn-' + c;
      btns.push(el);
      ctx.tap(el, () => press(c, el));
    });
    // progress lamps
    const prog = [];
    seq.forEach((_, i) => prog.push(ctx.add('', (ctx.elev ? 180 : 155) - (seq.length - 1) * 15 + i * 30, ctx.elev ? 500 : by + 62, 20, 20, 'lamp small')));
    let k = 0;
    function press(c, el) {
      el.classList.remove('pressed'); void el.offsetWidth; el.classList.add('pressed');
      if (c === seq[k]) {
        prog[k].classList.add('mine'); k++; ctx.sfx('tap');
        if (k === seq.length) { ctx.good(el); ctx.unlockDoor(); ctx.after(400, ctx.done); }
      } else {
        k = 0; prog.forEach((l) => l.classList.remove('mine')); ctx.wrong(el);
      }
    }
    const btnOf = (c) => btns.find((b) => b.dataset.color === c);
    return {
      nudge: () => [clueEls[0], btnOf(seq[k])],
      async solve() { k = 0; prog.forEach((l) => l.classList.remove('mine')); for (const c of seq) await ctx.ghostTap(btnOf(c), () => press(c, btnOf(c))); },
    };
  };

  /* ============ simon: watch the DJ pads, repeat them (rounds get longer) ============ */
  M.simon = function (ctx, p) {
    const A = ctx.P;
    const cols = p.pads || ['red', 'blue', 'yellow', 'green'];
    const R = rng(p.seed || 7);
    const full = []; const maxLen = Math.max(...p.rounds);
    for (let i = 0; i < maxLen; i++) { let c; do { c = Math.floor(R() * cols.length); } while (i > 0 && c === full[i - 1] && R() < 0.7); full.push(c); }
    const E = ctx.elev;
    const two = cols.length <= 4;
    if (E) ctx.console(180, two ? 432 : 412, two ? 344 : 262, two ? 112 : 172); // the DJ deck in front of the lift
    else {
      ctx.add(A.speaker(), 34, 220, 56, 84, 'deco bounce');
      ctx.add(A.speaker(), 326, 220, 56, 84, 'deco bounce');
      ctx.add(A.disco(), 180, 70, 70, 80, 'deco spin');
    }
    const pads = [];
    cols.forEach((c, i) => {
      const x = E ? (two ? 180 + (i - 1.5) * 80 : 110 + (i % 3) * 70) : two ? 125 + (i % 2) * 110 : 90 + (i % 3) * 90;
      const y = E ? (two ? 428 : 374 + Math.floor(i / 3) * 74) : two ? 175 + Math.floor(i / 2) * 110 : 170 + Math.floor(i / 3) * 100;
      const el = ctx.add(A.pad(c, false), x, y, E ? (two ? 72 : 64) : 96, E ? (two ? 72 : 64) : 96, 'padc');
      el.dataset.ph = 'pad' + i; el.dataset.i = i;
      pads.push(el);
      ctx.tap(el, () => input(i));
    });
    const eye = ctx.add(PH.art.icon('eye', 50), E ? 306 : 60, E ? 300 : 400, 64, 58, 'replay');
    eye.dataset.ph = 'replay';
    const bulbs = E ? ctx.liftBulbs() : [];
    if (E) bulbs.slice(p.rounds.length).forEach((b) => b.remove());
    const roundLamps = E && p.rounds.length <= bulbs.length ? bulbs.slice(0, p.rounds.length) : p.rounds.map((_, i) => ctx.add('', 150 - (p.rounds.length - 1) * 16 + i * 32, 380, 22, 22, 'lamp small'));
    let round = 0, pos = 0, demoing = false, token = 0;
    function light(i, on) { pads[i].innerHTML = A.pad(cols[i], on); pads[i].classList.toggle('lit', on); pads[i].dataset.lit = on ? '1' : ''; }
    async function demo() {
      const my = ++token;
      demoing = true; pos = 0;
      await ctx.wait(650);
      const len = p.rounds[round];
      for (let j = 0; j < len; j++) {
        if (my !== token || !ctx.alive()) return;
        light(full[j], true); ctx.sfx('pad' + (full[j] % 4));
        await ctx.wait(430);
        light(full[j], false);
        await ctx.wait(170);
      }
      if (my === token) demoing = false;
    }
    function input(i) {
      if (demoing) return;
      light(i, true); ctx.after(180, () => light(i, false));
      ctx.sfx('pad' + (i % 4));
      if (i === full[pos]) {
        pos++;
        if (pos === p.rounds[round]) {
          roundLamps[round].classList.add('mine');
          round++;
          if (round === p.rounds.length) { ctx.good(); ctx.after(300, ctx.done); return; }
          ctx.sfx('good'); demo();
        }
      } else { ctx.wrong(pads[i]); demo(); }
    }
    ctx.tap(eye, () => { if (!demoing) demo(); });
    demo();
    return {
      nudge: () => eye,
      async solve() {
        while (round < p.rounds.length && ctx.alive()) {
          while (demoing) await new Promise((r) => setTimeout(r, 30));
          const len = p.rounds[round];
          for (let j = pos; j < len; j++) await ctx.ghostTap(pads[full[j]], () => input(full[j]));
          await ctx.wait(100);
        }
      },
      _seq: () => full.slice(0, p.rounds[round]),
    };
  };

  /* ============ codeLock: find the digits in the room, type them on the keypad ============ */
  M.codeLock = function (ctx, p) {
    const A = ctx.P;
    const code = p.code;
    let cover = null, coverGone = false;
    const big = (txt, rot) => PH.art.svg(150, 90, `<g transform="rotate(${rot || 0} 75 45)"><text x="75" y="66" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="60" fill="#ff3dbb" stroke="#2b2350" stroke-width="3" letter-spacing="4">${txt}</text></g>`);
    let poster = null;
    const extra = {};
    if (ctx.elev && (p.clue === 'curtain' || p.clue === 'plain')) {
      poster = ctx.add(A.G.codeFrame(code, p.upside ? 180 : 0), 62, 250, 104, 76, 'deco');
      poster.dataset.ph = 'codeArt';
      if (p.clue === 'curtain') {
        const home = [62, 252];
        cover = ctx.add(A.G.beadCurtain(), home[0], home[1], 124, 180, 'cover');
        cover.dataset.ph = 'curtain';
        ctx.drag(cover, {
          axis: 'x', bounds: [-80, 0, 440, 520],
          onEnd: (x) => { if (Math.abs(x - home[0]) > 70) { coverGone = true; cover.style.transition = 'left .35s'; ctx.move(cover, -40, home[1]); cover.classList.add('parked'); ctx.sfx('whoosh'); } else { cover.style.transition = 'left .3s'; ctx.move(cover, home[0], home[1]); ctx.after(320, () => { cover.style.transition = ''; }); } },
        });
      }
    } else if (p.clue === 'curtain' || p.clue === 'plain') {
      const wallArt = ctx.add(PH.art.svg(170, 120, '<rect x="4" y="4" width="162" height="112" rx="10" fill="#fff6e8" stroke="#8a4a24" stroke-width="6" opacity=".95"/>'), 120, 175, 170, 120, 'deco');
      poster = ctx.add(big(code, p.upside ? 180 : 0), 120, 175, 150, 90, 'deco');
      wallArt.dataset.ph = 'codeArt';
      if (p.clue === 'curtain') {
        cover = ctx.add(A.curtain(), 120, 185, 176, 214, 'cover');
        cover.dataset.ph = 'curtain';
        ctx.drag(cover, {
          axis: 'x', bounds: [-60, 0, 420, 520],
          onEnd: (x) => { if (Math.abs(x - 120) > 100) { coverGone = true; cover.classList.add('parked'); ctx.sfx('whoosh'); } else { cover.style.transition = 'left .3s'; ctx.move(cover, 120, 185); ctx.after(320, () => { cover.style.transition = ''; }); } },
        });
      }
      ctx.add(A.palm(), 300, 200, 100, 140, 'deco');
    }
    if (p.clue === 'upside' || p.upside) {
      if (p.clue === 'upside' && ctx.elev) {
        poster = ctx.add(A.G.codeFrame(code, 180), 62, 250, 112, 82, 'deco');
        poster.dataset.ph = 'poster';
      } else if (p.clue === 'upside') {
        ctx.add(A.frame('<rect x="10" y="10" width="160" height="40" rx="6" fill="#6b2bd9"/><circle cx="40" cy="30" r="10" fill="#ffd84a"/><circle cx="140" cy="30" r="10" fill="#2ff3ff"/>', 180, 200), 120, 180, 180, 200, 'deco');
        poster = ctx.add(big(code, 180), 120, 200, 150, 90, 'deco');
        poster.dataset.ph = 'poster';
        ctx.add(A.lamp(), 290, 180, 50, 100, 'deco');
      }
      let turned = false;
      ctx.rotateButton((src) => {
        if (src !== 'button') return; // a real flip needs no help: the player reads it upside down
        turned = !turned;
        poster.style.transition = 'transform .6s';
        poster.style.transform = turned ? 'rotate(180deg)' : '';
        ctx.sfx('whoosh');
      });
    }
    if (p.clue === 'count') {
      // a mural of balloons; slot icons on the keypad say which shape to count
      const R = rng(p.seed || 3);
      const kinds = p.kinds; // [{color, n}]
      const spots = [];
      if (ctx.elev) { for (let gx = 0; gx < 3; gx++) for (let gy = 0; gy < 5; gy++) spots.push([24 + gx * 36 + (gy % 2) * 8, 168 + gy * 50]); }
      else for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 4; gy++) spots.push([40 + gx * 54 + (gy % 2) * 14, 75 + gy * 58]);
      for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
      let s = 0;
      kinds.forEach((k) => {
        for (let i = 0; i < k.n; i++) {
          const [x, y] = spots[s++];
          const el = ctx.add(PH.art.svg(40, 40, PH.art.shapePath(PH.art.SHAPE_OF[k.color], 20, 20, 16, PH.art.COLORS[k.color], '#2b2350')), x, y, ctx.elev ? 30 : 36, ctx.elev ? 30 : 36, 'deco');
          el.dataset.count = k.color;
        }
      });
      if (p.leaf) {
        const lf = ctx.elev ? [70, 300] : p.leaf;
        cover = ctx.add(A.leaf(), lf[0], lf[1], ctx.elev ? 124 : 170, ctx.elev ? 100 : 136, 'cover');
        cover.dataset.ph = 'leaf';
        ctx.drag(cover, { onEnd: (x, y) => { if (Math.hypot(x - lf[0], y - lf[1]) > (ctx.elev ? 70 : 90)) coverGone = true; } });
      }
      extra.kinds = kinds;
    }
    const pad = ctx.keypad(ctx.elev ? { code, brass: true, x: 252, y: 150, onOk: () => { ctx.unlockDoor(); ctx.done(); } } : { code, onOk: () => { ctx.unlockDoor(); ctx.done(); } });
    if (p.clue === 'count') {
      pad.el.querySelectorAll('.slot').forEach((s, i) => { const c = extra.kinds[i].color; s.style.setProperty('--slotIcon', `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(PH.art.svg(40, 40, PH.art.shapePath(PH.art.SHAPE_OF[c], 20, 20, 16, PH.art.COLORS[c], '#2b2350')).replace('width="100%" height="100%"', 'width="40" height="40"'))}")`); s.classList.add('iconSlot'); });
    }
    return {
      nudge: () => cover && !coverGone ? cover : poster || pad.el.querySelector('.kdisp'),
      async solve() {
        if (cover && !coverGone) { await ctx.ghostDrag(cover, p.clue === 'curtain' ? -20 : ctx.elev ? 180 : 60, p.clue === 'curtain' ? (ctx.elev ? 252 : 185) : 470); coverGone = true; cover.classList.add('parked'); }
        await ctx.wait(300);
        await pad.solve();
      },
    };
  };

  /* ============ tiltPour: tilt the phone (or slider) to pour water into a pot/bowl ============ */
  M.tiltPour = function (ctx, p) {
    const A = ctx.P;
    const need = p.need || 2.2;
    const dir = p.dir || 1;
    const punch = p.target === 'punch';
    const E = ctx.elev;
    const tkx = E ? 56 : dir > 0 ? 95 : 265, tky = E ? 120 : 140;
    ctx.add(E ? A.G.table(120) : PH.art.svg(150, 20, '<rect x="0" y="0" width="150" height="14" rx="4" fill="#8a4a24"/><rect x="10" y="14" width="8" height="10" fill="#6a3a1a"/><rect x="132" y="14" width="8" height="10" fill="#6a3a1a"/>'), tkx, E ? 198 : 196, E ? 120 : 150, E ? 60 : 20, 'deco');
    const tank = ctx.add(punch ? A.jug() : E ? A.G.tank(1) : A.tank(1), tkx, tky + (E ? (punch ? 30 : 46) : 0), punch && E ? 84 : 110, punch && E ? 120 : 100, 'tank');
    tank.dataset.ph = 'tank';
    if (dir < 0) tank.style.transform = 'scaleX(-1)';
    const tx = E ? 112 : punch ? 190 : 200;
    const potY = E ? 440 : punch ? 380 : 410;
    const stream = E ? ctx.add('', tx, 316, 12, 210, 'stream') : ctx.add('', tx, 280, 14, 220, 'stream');
    let vine = null, bowl = null;
    if (punch) {
      bowl = ctx.add(A.punch(0), E ? 130 : tx, potY, E ? 150 : 160, E ? 94 : 100, 'pot');
    } else {
      vine = ctx.add(E ? A.G.vine() : PH.art.svg(60, 300, '<path d="M30 300 Q10 250 30 200 Q50 150 30 100 Q10 50 30 0" stroke="#2fa84f" stroke-width="8" fill="none"/>' + [40, 90, 140, 190, 240].map((y, i) => `<ellipse cx="${i % 2 ? 46 : 14}" cy="${y}" rx="14" ry="8" fill="#43c766"/>`).join('')), tx, E ? potY - 150 : potY - 160, 60, E ? 270 : 300, 'vine');
      vine.style.clipPath = 'inset(100% 0 0 0)';
      ctx.add(E ? A.G.pot() : A.pot(), tx, potY, 90, 70, 'pot');
    }
    const meter = ctx.add('<i></i>', E ? 22 : 40, E ? 360 : 360, 22, 120, 'meter');
    let tilt = 0, fill = 0, finished = false;
    ctx.tiltSlider((v) => { tilt = v; });
    ctx.loop((dt) => {
      const ang = clamp(tilt * dir, -1, 1);
      tank.style.transform = `${dir < 0 ? 'scaleX(-1) ' : ''}rotate(${(ang * 40).toFixed(1)}deg)`;
      const pouring = ang > 0.45 && !finished;
      stream.classList.toggle('on', pouring);
      if (pouring) {
        fill = Math.min(need, fill + dt * (0.6 + ang));
        if (Math.random() < 0.3) ctx.sfx('pour');
        const f = fill / need;
        meter.firstChild.style.height = (f * 100) + '%';
        if (vine) vine.style.clipPath = `inset(${(100 - f * 100).toFixed(1)}% 0 0 0)`;
        if (bowl) bowl.innerHTML = A.punch(f);
        if (fill >= need) { finished = true; stream.classList.remove('on'); ctx.good(vine || bowl); ctx.unlockDoor(); ctx.after(500, ctx.done); }
      }
    });
    return {
      nudge: () => tank,
      async solve() {
        const sl = document.querySelector('.tiltSlider');
        if (!ctx.fast) { await ctx.ghostTap(sl ? sl.querySelector('.knob') : tank); }
        if (sl) sl._set(1, 'ghost'); else tilt = 1;
        if (ctx.fast) { fill = need - 0.001; }
        await new Promise((r) => { const c = () => (finished || !ctx.alive() ? r() : setTimeout(c, 50)); c(); });
        if (sl && sl.isConnected) sl._set(0, 'ghost');
      },
    };
  };

  /* ============ mirror: King Leo won't go in until he sees how fabulous he is ============ */
  M.mirror = function (ctx, p) {
    const A = ctx.P;
    const E = ctx.elev;
    const leoBox = ctx.add(PH.leoSprite('idle'), E ? 292 : 215, E ? 372 : 330, 130, 150, 'leoInRoom');
    leoBox.dataset.ph = 'leo';
    const items = (E ? [
      { id: 'mirror', art: A.G.mirror(), x: 62, y: 246, w: 64, h: 100 },
      { id: 'sock', art: A.sock(), x: 180, y: 462, w: 56, h: 56 },
      { id: 'fish', art: A.fish(), x: 300, y: 150, w: 76, h: 42 },
    ] : [
      { id: 'mirror', art: A.mirror(), x: 70, y: 150, w: 64, h: 100 },
      { id: 'sock', art: A.sock(), x: 70, y: 410, w: 56, h: 56 },
      { id: 'fish', art: A.fish(), x: 170, y: 120, w: 76, h: 42 },
    ]).concat(p.extra || []);
    ctx.add(E ? A.G.table(110) : A.table(110), E ? 62 : 70, E ? 318 : 225, 110, 60, 'deco');
    const els = {};
    let finished = false;
    items.forEach((it) => {
      const el = ctx.add(it.art, it.x, it.y, it.w, it.h, 'item');
      el.dataset.ph = it.id; els[it.id] = el;
      ctx.drag(el, {
        onEnd: (x, y) => {
          const near = Math.hypot(x - leoBox._x, y - (leoBox._y - 20)) < 80;
          if (near && it.id === 'mirror') win(el);
          else {
            if (near) ctx.wrong(leoBox);
            el.style.transition = 'left .35s, top .35s'; ctx.move(el, it.x, it.y); ctx.after(360, () => { el.style.transition = ''; });
          }
        },
      });
    });
    function win(el) {
      if (finished) return; finished = true;
      ctx.move(el, leoBox._x - 70, leoBox._y - 30);
      PH.setLeoImg(leoBox.firstChild, 'wow');
      ctx.say('Ooh! Who is THAT gorgeous creature?', 2200);
      ctx.after(900, () => { PH.setLeoImg(leoBox.firstChild, 'happy'); ctx.good(leoBox); ctx.unlockDoor(); });
      ctx.after(1400, ctx.done);
    }
    return {
      nudge: () => els.mirror,
      async solve() { await ctx.ghostDrag(els.mirror, leoBox._x - 70, leoBox._y - 30); win(els.mirror); },
    };
  };

  /* ============ shake: shake the phone (or button) ============ */
  M.shake = function (ctx, p) {
    const A = ctx.P;
    if (p.mode === 'meter') {
      // "the drop": shake N times to fill the hype meter
      const need = p.need || 6;
      const art = p.art === 'confetti' ? A.confetti() : A.speaker();
      const E = ctx.elev, mx = E ? 64 : 180, my = E ? 300 : 230;
      const main = ctx.add(art, mx, my, (p.art === 'confetti' ? 110 : 120) * (E ? 0.75 : 1), (p.art === 'confetti' ? 170 : 180) * (E ? 0.75 : 1), 'shaker');
      main.dataset.ph = 'shaker';
      const meter = ctx.add('<i></i>', E ? 306 : 300, E ? 300 : 230, 26, E ? 160 : 180, 'meter tall');
      let c = 0, finished = false;
      ctx.shakeButton(() => {
        if (finished) return;
        c++; ctx.wiggle(main); ctx.sfx('pop'); ctx.haptic('light');
        meter.firstChild.style.height = (c / need * 100) + '%';
        ctx.burst(mx, my - 70, 6);
        if (c >= need) { finished = true; ctx.confetti(); ctx.good(main); ctx.unlockDoor(); ctx.after(600, ctx.done); }
      });
      return {
        nudge: () => document.querySelector('.shakeBtn') || main,
        async solve() { const b = document.querySelector('.shakeBtn'); while (!finished && ctx.alive()) { await ctx.ghostTap(b, () => b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await ctx.wait(60); } },
      };
    }
    // mango tree
    const R = rng(p.seed || 11);
    const E = ctx.elev;
    const TX = E ? 70 : 160, TY = E ? 150 : 130;
    const tree = E ? ctx.add(A.G.tree(), 70, 262, 160, 185, 'tree') : ctx.add(A.tree(), 160, 200, 290, 290, 'tree');
    tree.dataset.ph = 'tree';
    const total = p.fruits || 7, keyAt = p.keyOn || 3, per = p.perShake || 2;
    const fruits = [];
    for (let i = 0; i < total; i++) {
      const a = R() * Math.PI * 2, r = 30 + R() * 80;
      const f = E ? ctx.add(A.G.mango(false), TX + Math.cos(a) * r * 0.62, TY + 72 + Math.sin(a) * r * 0.42, 32, 37, 'fruit') : ctx.add(A.mango(false), TX + Math.cos(a) * r * 1.1, TY + Math.sin(a) * r * 0.6, 40, 46, 'fruit');
      f._isKey = false; fruits.push(f);
    }
    const keyIdx = Math.min(total - 1, (keyAt - 1) * per);
    fruits[keyIdx]._isKey = true;
    let shakes = 0, dropped = 0, finished = false;
    const fallen = [];
    // fallen fruit land in separate slots on the floor so none hides another
    const slots = []; const ns = Math.max(total, 7);
    for (let i = 0; i < ns; i++) slots.push(E ? 24 + i * (312 / (ns - 1)) : 28 + i * (244 / (ns - 1)));
    for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
    function drop(f) {
      const x = slots[fallen.length % slots.length], y = 418 + (fallen.length % 2) * 22;
      if (f._isKey) f.style.zIndex = 7;
      f.style.transition = 'left .6s cubic-bezier(.5,0,.8,1), top .6s cubic-bezier(.5,0,.8,1)';
      ctx.move(f, x, y);
      ctx.after(650, () => { f.style.transition = ''; if (f._isKey) f.innerHTML = E ? A.G.mango(true) : A.mango(true); });
      f.dataset.ph = f._isKey ? 'keyfruit' : 'fruit';
      fallen.push(f);
      ctx.tap(f, () => {
        if (finished) return;
        if (f._isKey) {
          finished = true; ctx.good(f);
          f.innerHTML = E ? A.G.key() : A.key(); f.style.transition = 'left .7s, top .7s, transform .7s';
          ctx.move(f, ctx.DOOR.x, ctx.DOOR.y); ctx.unlockDoor(); ctx.after(800, ctx.done);
        } else ctx.wrong(f);
      });
    }
    ctx.shakeButton(() => {
      if (finished) return;
      shakes++; ctx.wiggle(tree); ctx.sfx('whoosh'); ctx.haptic('medium');
      for (let i = 0; i < per && dropped < total; i++) drop(fruits[dropped++]);
    });
    return {
      nudge: () => (fruits[keyIdx]._x > 400 || fallen.includes(fruits[keyIdx]) ? fruits[keyIdx] : (document.querySelector('.shakeBtn') || tree)),
      async solve() {
        const b = document.querySelector('.shakeBtn');
        while (!fallen.includes(fruits[keyIdx]) && ctx.alive()) { await ctx.ghostTap(b); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await ctx.wait(200); }
        await ctx.wait(700);
        await ctx.ghostTap(fruits[keyIdx]);
        fruits[keyIdx].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      },
    };
  };

  /* ============ multiHold: hold every button at the same time (two/three thumbs) ============ */
  M.multiHold = function (ctx, p) {
    const A = ctx.P;
    const pos = p.pos || [[62, 90], [240, 410]];
    const latch = p.latch != null ? p.latch : 350; // short grace so a mouse can still do it quickly
    if (p.lift !== false && !ctx.elev) {
      ctx.add(PH.art.svg(150, 260, '<rect x="2" y="2" width="146" height="256" rx="8" fill="#9aa4b8" stroke="#2b2350" stroke-width="4"/><rect x="12" y="30" width="60" height="222" fill="#c9d3e6" stroke="#2b2350" stroke-width="3"/><rect x="78" y="30" width="60" height="222" fill="#c9d3e6" stroke="#2b2350" stroke-width="3"/><rect x="50" y="6" width="50" height="18" rx="4" fill="#1c1446"/><path d="M62 20 L75 10 L88 20Z" fill="#2ff3ff"/>'), 160, 250, 150, 260, 'deco lift');
    }
    const cols = ['red', 'blue', 'yellow', 'green'];
    const held = new Map();
    const btns = pos.map(([x, y], i) => {
      const el = ctx.elev && p.panels ? ctx.add('<img src="party-hill/elev/callpanel.webp" alt="" draggable="false">', x, y, 58, 112, 'holdBtn callpanel') : ctx.add(A.button(cols[i]), x, y, 92, 92, 'holdBtn');
      el.dataset.ph = 'hold' + i;
      el._ids = new Set(); el._until = 0;
      return el;
    });
    let finished = false;
    function isOn(el) { return el._ids.size > 0 || performance.now() < el._until; }
    function check() {
      btns.forEach((b) => b.classList.toggle('on', isOn(b)));
      if (!finished && btns.every(isOn)) {
        finished = true; ctx.good(); ctx.unlockDoor();
        ctx.say('Going UP, darling!', 1500);
        ctx.after(500, ctx.done);
      }
    }
    btns.forEach((el) => {
      el.classList.add('hit');
      ctx.on(el, 'pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { el.releasePointerCapture(e.pointerId); } catch (er) { /* ignore */ } el._ids.add(e.pointerId); ctx.sfx('tap'); check(); });
      const up = (e) => { if (el._ids.delete(e.pointerId)) { el._until = performance.now() + latch; check(); ctx.after(latch + 20, check); } };
      ctx.on(el, 'pointerup', up); ctx.on(el, 'pointercancel', up); ctx.on(el, 'pointerleave', up);
    });
    held.clear();
    return {
      nudge: () => btns,
      async solve() {
        for (const b of btns) await ctx.ghostTap(b, () => { b._ids.add('ghost' + Math.random()); });
        check();
      },
    };
  };

  /* ============ gauge: long-press the pump, release in the green zone ============ */
  M.gauge = function (ctx, p) {
    const A = ctx.P;
    const count = p.count || 1;
    const zone = p.zone || [0.6, 0.82];
    const rate = p.rate || 0.42;
    const cols = ['pink', 'cyan', 'yellow', 'green'];
    const E = ctx.elev;
    const pumpArt = (v) => (E ? A.G.pump(v) : A.pump(v));
    const pump = ctx.add(pumpArt(0), E ? 62 : 80, E ? 420 : 380, 96, 136, 'pump');
    pump.dataset.ph = 'pump';
    ctx.add(PH.art.svg(150, 60, '<path d="M4 50 Q60 60 90 30 T146 10" stroke="#2b2350" stroke-width="5" fill="none"/>'), E ? 172 : 150, E ? 430 : 380, E ? 200 : 150, 60, 'deco');
    const bar = ctx.add(`<div class="zone" style="bottom:${zone[0] * 100}%;height:${(zone[1] - zone[0]) * 100}%"></div><i></i>`, E ? 24 : 330, E ? 240 : 220, 24, E ? 200 : 220, 'meter gaugebar');
    let idx = 0, lvl = 0, holding = false, finished = false, done = 0;
    let balloon = null, keyEl = null;
    const tray = [];
    for (let i = 0; i < count; i++) tray.push(ctx.add('', E ? 150 + i * 30 : 120 + i * 30, E ? 500 : 470, 20, 20, 'lamp small'));
    function newBalloon() {
      lvl = 0;
      balloon = ctx.add(A.balloon(cols[idx % cols.length]), E ? 292 : 220, E ? 300 : 300, E ? 116 : 140, E ? 146 : 175, 'balloon');
      balloon.style.transform = 'scale(.2)';
      keyEl = ctx.add(E ? A.G.key() : A.key(), E ? 292 : 220, E ? 400 : 410, 54, 27, 'deco');
    }
    newBalloon();
    function paint() { balloon.style.transform = `scale(${(0.2 + lvl * 0.8).toFixed(3)})`; bar.lastChild.style.height = (Math.min(1, lvl) * 100) + '%'; pump.innerHTML = pumpArt(holding ? (Math.sin(performance.now() / 90) * 0.5 + 0.5) : 0); }
    let id = null;
    pump.classList.add('hit');
    ctx.on(pump, 'pointerdown', (e) => { if (finished || id !== null) return; e.preventDefault(); id = e.pointerId; try { pump.setPointerCapture(id); } catch (er) { /* ignore */ } holding = true; });
    const up = (e) => { if (e.pointerId !== id) return; id = null; release(); };
    ctx.on(pump, 'pointerup', up); ctx.on(pump, 'pointercancel', up);
    function release() {
      if (!holding) return; holding = false;
      if (lvl >= zone[0] && lvl <= zone[1]) {
        // float up with the key, through the hatch
        const b = balloon, k = keyEl;
        b.style.transition = 'top 1.2s ease-in'; k.style.transition = 'top 1.2s ease-in';
        ctx.move(b, b._x, -120); ctx.move(k, k._x, -10);
        ctx.good(b); tray[done].classList.add('mine'); done++; idx++;
        if (done >= count) { finished = true; ctx.unlockDoor(); ctx.after(900, ctx.done); }
        else ctx.after(900, newBalloon);
      } else {
        ctx.wrong(balloon);
        balloon.style.transition = 'transform .5s'; lvl = 0; ctx.after(10, paint); ctx.after(520, () => { if (balloon) balloon.style.transition = ''; });
      }
    }
    ctx.loop((dt) => {
      if (finished) return;
      if (holding) {
        lvl += rate * dt;
        if (Math.random() < 0.2) ctx.sfx('pour');
        if (lvl > 1.02) { holding = false; id = null; ctx.sfx('pop'); ctx.burst(balloon._x, balloon._y, 16); ctx.wrong(balloon); lvl = 0; }
      }
      paint();
    });
    return {
      nudge: () => [pump, bar],
      async solve() {
        while (!finished && ctx.alive()) {
          await ctx.ghostTap(pump);
          if (ctx.fast) { lvl = (zone[0] + zone[1]) / 2; holding = true; release(); await ctx.wait(10); continue; }
          holding = true;
          const target = (zone[0] + zone[1]) / 2;
          await new Promise((r) => { const c = () => (lvl >= target || !holding ? r() : setTimeout(c, 16)); c(); });
          release(); await ctx.wait(1000);
        }
      },
    };
  };

  /* ============ wait: the King arrives fashionably late. Don't touch anything. ============ */
  M.wait = function (ctx, p) {
    const A = ctx.P;
    const secs = p.secs || 6;
    const E = ctx.elev;
    const HX = E ? 300 : 120, HY = E ? 270 : 175;
    const sign = E ? null : ctx.add(A.frame('', 150, 170), 120, 180, 150, 170, 'deco');
    const hg = ctx.add(E ? A.G.hourglass() : A.hourglass(), HX, HY, E ? 56 : 76, E ? 70 : 96, 'hourglass');
    hg.dataset.ph = 'hourglass';
    const crown = E ? null : ctx.add(A.crown(), 120, 112, 50, 36, 'deco');
    ctx.add(E ? A.G.clock() : PH.art.svg(60, 60, '<circle cx="30" cy="30" r="26" fill="#fff" stroke="#2b2350" stroke-width="4"/><path d="M30 30 V12 M30 30 L42 36" stroke="#2b2350" stroke-width="4" stroke-linecap="round"/>'), E ? 60 : 280, E ? 150 : 120, 56, 56, 'deco');
    const ring = ctx.add('<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="rgba(42,14,63,.55)" stroke="rgba(255,255,255,.25)" stroke-width="8"/><circle class="rp" cx="50" cy="50" r="44" fill="none" stroke="#ffd84a" stroke-width="8" stroke-dasharray="276.5" stroke-dashoffset="276.5" transform="rotate(-90 50 50)"/></svg>', HX, HY + 4, E ? 100 : 190, E ? 100 : 190, 'ring');
    let tempt = null;
    if (p.tempt) {
      tempt = ctx.add(A.button('red'), E ? 180 : 240, E ? 452 : 330, E ? 92 : 100, E ? 92 : 100, 'tempt');
      tempt.dataset.ph = 'tempt';
    }
    let t = 0, finished = false;
    const rp = ring.querySelector('.rp');
    const stage = document.getElementById('stage');
    ctx.on(stage, 'pointerdown', (e) => {
      if (finished) return;
      if (tempt && (e.target === tempt || tempt.contains(e.target))) { ctx.wrong(tempt); }
      else { ctx.sfx('boop'); ctx.wiggle(hg); }
      t = 0;
    }, true);
    ctx.loop((dt) => {
      if (finished) return;
      t += dt;
      rp.setAttribute('stroke-dashoffset', (276.5 * (1 - Math.min(1, t / secs))).toFixed(1));
      hg.style.transform = `rotate(${Math.min(1, t / secs) * 180}deg)`;
      if (t >= secs) { finished = true; ctx.good(hg); ctx.say('Fashionably late. PERFECT.', 2000); ctx.unlockDoor(); ctx.after(600, ctx.done); }
    });
    void sign; void crown;
    return {
      nudge: () => hg,
      async solve() { if (ctx.fast) { t = secs; } },
    };
  };
})();
