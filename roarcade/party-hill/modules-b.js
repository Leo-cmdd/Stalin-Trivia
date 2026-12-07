/* Party Hill puzzle modules (part B). */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};
  const M = PH.modules = PH.modules || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = (s) => PH.rng(s);
  const fire = (el) => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));

  /* ============ untangle: drag the plugs so no wires cross ============ */
  function segX(a, b, c, d) {
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && d1 * d2 !== 0 && d3 * d4 !== 0;
  }
  PH.crossings = function (nodes, edges) {
    let n = 0; const bad = new Set();
    for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
      const [a, b] = edges[i], [c, d] = edges[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (segX(nodes[a], nodes[b], nodes[c], nodes[d])) { n++; bad.add(i); bad.add(j); }
    }
    return { n, bad };
  };
  M.untangle = function (ctx, p) {
    const E = ctx.elev;
    // in the elevator scenes the board is squashed onto a console (an affine map keeps every crossing)
    const fit = E ? (q) => [Math.round(180 + (q[0] - 150) * 1.2), Math.round(424 + (q[1] - 250) * 0.46)] : (q) => q.slice();
    const pos = p.start.map(fit), sol = p.sol.map(fit);
    const edges = p.edges;
    let buzzer, bulbs = [];
    if (E) { ctx.console(180, 424, 350, 196); bulbs = ctx.liftBulbs(); buzzer = bulbs[1]; } else {
      ctx.add(PH.art.svg(40, 300, '<rect x="14" y="0" width="12" height="300" fill="#8a5a2a"/><rect x="0" y="20" width="40" height="8" fill="#6a3a1a"/>'), 340, 180, 40, 300, 'deco');
      buzzer = ctx.add(PH.art.svg(60, 60, '<circle cx="30" cy="30" r="26" fill="#2b2350"/><circle class="bz" cx="30" cy="30" r="17" fill="#555"/>'), 300, 300, 54, 54, 'deco buzzer');
    }
    const lines = ctx.add('<svg viewBox="0 0 360 520" width="360" height="520"></svg>', 180, 260, 360, 520, 'wires');
    const svg = lines.firstChild;
    const ls = edges.map(() => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('stroke-width', '7'); l.setAttribute('stroke-linecap', 'round'); svg.appendChild(l); return l; });
    const cs = ['#ff3dbb', '#ffd84a', '#2ff3ff', '#ff9a2e', '#7dff6a', '#b893ff', '#ff4d5e', '#3a7bff'];
    const nodes = pos.map((q, i) => {
      const el = ctx.add(PH.art.svg(40, 40, `<circle cx="20" cy="20" r="16" fill="${cs[i % cs.length]}" stroke="#2b2350" stroke-width="4"/><circle cx="20" cy="20" r="5" fill="#2b2350"/>`), q[0], q[1], E ? 38 : 46, E ? 38 : 46, 'node');
      el.dataset.ph = 'node' + i;
      ctx.drag(el, { bounds: E ? [26, 340, 334, 508] : [24, 70, 280, 430], onMove: (x, y) => { pos[i] = [x, y]; draw(); }, onEnd: (x, y) => { pos[i] = [x, y]; draw(); check(); } });
      return el;
    });
    let finished = false;
    function draw() {
      const { bad } = PH.crossings(pos, edges);
      edges.forEach(([a, b], i) => {
        const l = ls[i];
        l.setAttribute('x1', pos[a][0]); l.setAttribute('y1', pos[a][1]); l.setAttribute('x2', pos[b][0]); l.setAttribute('y2', pos[b][1]);
        l.setAttribute('stroke', bad.has(i) ? '#ff4d5e' : '#2fcf6a');
      });
    }
    function check() {
      if (finished) return;
      if (PH.crossings(pos, edges).n === 0) {
        finished = true; if (E) bulbs.forEach((b) => b.classList.add('lit')); else { buzzer.querySelector('.bz').setAttribute('fill', '#ffd84a'); buzzer.classList.add('lit'); }
        ctx.good(buzzer); ctx.unlockDoor(); ctx.after(600, ctx.done);
      } else ctx.sfx('click');
    }
    draw();
    return {
      nudge: () => { const { bad } = PH.crossings(pos, edges); const e = edges[[...bad][0] || 0]; return [nodes[e[0]], nodes[e[1]]]; },
      async solve() {
        for (let i = 0; i < nodes.length; i++) {
          if (Math.hypot(pos[i][0] - sol[i][0], pos[i][1] - sol[i][1]) < 2) continue;
          await ctx.ghostDrag(nodes[i], sol[i][0], sol[i][1]);
          pos[i] = sol[i].slice(); draw();
        }
        check();
      },
    };
  };

  /* ============ catnap: a cat sleeps on the key. Fridge -> fish -> cat -> key -> door ============ */
  M.catnap = function (ctx, p) {
    const A = ctx.P, E = ctx.elev;
    const FX = E ? 60 : 66, FY = E ? 318 : 300, KX = E ? 200 : 210, KY = E ? 476 : 446, SX = E ? 306 : 280, SY = E ? 300 : 140;
    const fridge = ctx.add(A.fridge(), FX, FY, E ? 92 : 110, E ? 168 : 200, 'fridge');
    fridge.dataset.ph = 'fridge';
    ctx.add(PH.art.svg(160, 30, '<rect x="2" y="4" width="156" height="22" rx="8" fill="#ff3dbb" stroke="#2b2350" stroke-width="3"/><path d="M20 15 H140" stroke="#ffd84a" stroke-width="4" stroke-dasharray="8 6"/>'), KX, KY + 6, 160, 30, 'deco');
    const key = ctx.add(E ? A.G.key() : ctx.P.key(), KX, KY, 50, 25, 'key');
    key.dataset.ph = 'key';
    const cat = ctx.add(A.cat(), KX - 5, KY - 28, 150, 90, 'cat');
    cat.dataset.ph = 'cat';
    const sock = ctx.add(A.sock(), SX, SY, 50, 50, 'item'); sock.dataset.ph = 'sock';
    let fish = null, open = false, catGone = false, finished = false;
    if (!E) ctx.add(PH.art.svg(80, 70, '<rect x="5" y="20" width="70" height="46" rx="6" fill="#ff9a2e" stroke="#2b2350" stroke-width="3"/><path d="M10 20 Q40 -6 70 20" stroke="#2b2350" stroke-width="3" fill="none"/>'), 300, 200, 70, 60, 'deco');
    ctx.tap(fridge, () => {
      if (open) return; open = true; ctx.sfx('click');
      fridge.classList.add('open');
      fridge.innerHTML = PH.art.svg(110, 200, '<rect x="4" y="4" width="102" height="192" rx="12" fill="#bfefff" stroke="#2b2350" stroke-width="4"/><rect x="14" y="80" width="82" height="4" fill="#9aa4b8"/><rect x="14" y="140" width="82" height="4" fill="#9aa4b8"/><rect x="20" y="20" width="22" height="50" rx="4" fill="#ff4d5e"/><rect x="50" y="34" width="30" height="36" rx="6" fill="#ffd84a"/>');
      fish = ctx.add(A.fish(), FX, FY + 20, 76, 42, 'item'); fish.dataset.ph = 'fish';
      ctx.drag(fish, { onEnd: (x, y) => {
        if (!catGone && Math.hypot(x - cat._x, y - cat._y) < 90) feed();
        else { fish.style.transition = 'left .3s, top .3s'; ctx.move(fish, FX, FY + 20); ctx.after(320, () => { fish.style.transition = ''; }); }
      } });
    });
    ctx.drag(sock, { onEnd: (x, y) => {
      if (!catGone && Math.hypot(x - cat._x, y - cat._y) < 90) ctx.wrong(cat);
      sock.style.transition = 'left .3s, top .3s'; ctx.move(sock, SX, SY); ctx.after(320, () => { sock.style.transition = ''; });
    } });
    function feed() {
      catGone = true; ctx.good(cat);
      fish.style.transition = 'left 1.2s, top 1.2s, opacity 1.2s'; cat.style.transition = 'left 1.2s';
      cat.innerHTML = A.cat().replace('z z', '♥');
      ctx.after(200, () => { ctx.move(cat, -140, cat._y); ctx.move(fish, -120, cat._y - 18); });
      ctx.drag(key, { onEnd: (x, y) => {
        if (Math.hypot(x - ctx.DOOR.x, y - ctx.DOOR.y) < 60) unlock();
        else { key.style.transition = 'left .3s, top .3s'; ctx.move(key, KX, KY); ctx.after(320, () => { key.style.transition = ''; }); }
      }, enabled: () => catGone });
    }
    function unlock() { if (finished) return; finished = true; ctx.move(key, ctx.DOOR.x, ctx.DOOR.y); ctx.good(key); ctx.unlockDoor(); ctx.after(500, ctx.done); }
    return {
      nudge: () => (!open ? fridge : !catGone ? [fish, cat] : key),
      async solve() {
        if (!open) { await ctx.ghostTap(fridge); fire(fridge); await ctx.wait(300); }
        if (!catGone) { await ctx.ghostDrag(fish, cat._x, cat._y); feed(); await ctx.wait(1300); }
        await ctx.ghostDrag(key, ctx.DOOR.x, ctx.DOOR.y); unlock();
      },
    };
  };

  /* ============ slideMaze: tilt (or swipe / arrows) to roll the marble; it slides until it hits a wall ============ */
  M.slideMaze = function (ctx, p) {
    const g = p.grid.map((r) => r.split(''));
    const H = g.length, W = g[0].length;
    const E = ctx.elev;
    const cell = E ? Math.min(34, Math.floor(172 / H), Math.floor(300 / W)) : Math.min(40, Math.floor(290 / W));
    const ox = (E ? 180 : 172) - (W * cell) / 2, oy = E ? 426 - (H * cell) / 2 : 70;
    if (E) ctx.console(180, 426, W * cell + 34, H * cell + 38);
    let start = null, cup = null;
    let html = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = g[y][x];
      if (c === 'S') start = [x, y];
      if (c === 'C') cup = [x, y];
      const X = x * cell, Y = y * cell;
      if (c === '#') html += `<rect x="${X}" y="${Y}" width="${cell}" height="${cell}" fill="#e07446" stroke="#a5492a" stroke-width="2"/><rect x="${X + 3}" y="${Y + 3}" width="${cell / 2 - 4}" height="${cell / 2 - 5}" fill="#f08a5a" opacity=".6"/>`;
      else html += `<rect x="${X}" y="${Y}" width="${cell}" height="${cell}" fill="${(x + y) % 2 ? '#ffe9c7' : '#fff3dc'}"/>`;
      if (c === 'o') html += `<circle cx="${X + cell / 2}" cy="${Y + cell / 2}" r="${cell * 0.36}" fill="#1c1446"/>`;
    }
    const board = ctx.add(PH.art.svg(W * cell, H * cell, html), ox + W * cell / 2, oy + H * cell / 2, W * cell, H * cell, 'board');
    board.dataset.ph = 'board';
    const cupEl = ctx.add(ctx.P.cup(), ox + cup[0] * cell + cell / 2, oy + cup[1] * cell + cell / 2, cell * 0.9, cell * 0.9, 'deco');
    const ball = ctx.add(ctx.P.marble(), 0, 0, cell * 0.8, cell * 0.8, 'marble');
    ball.dataset.ph = 'marble';
    let at = start.slice(), moving = false, finished = false;
    const place = () => ctx.move(ball, ox + at[0] * cell + cell / 2, oy + at[1] * cell + cell / 2);
    place();
    const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const wall = (x, y) => x < 0 || y < 0 || x >= W || y >= H || g[y][x] === '#';
    function sim(pos, d) {
      const [dx, dy] = D[d]; let [x, y] = pos; const path = [];
      while (!wall(x + dx, y + dy)) { x += dx; y += dy; path.push([x, y]); if (g[y][x] === 'C') return { end: [x, y], path, win: true }; if (g[y][x] === 'o') return { end: start.slice(), path, hole: true }; }
      return { end: [x, y], path };
    }
    async function go(d) {
      if (moving || finished) return;
      const r = sim(at, d);
      if (!r.path.length) { ctx.wiggle(ball); return; }
      moving = true; ctx.sfx('whoosh');
      ball.style.transition = `left ${r.path.length * 70}ms linear, top ${r.path.length * 70}ms linear`;
      const last = r.path[r.path.length - 1];
      ctx.move(ball, ox + last[0] * cell + cell / 2, oy + last[1] * cell + cell / 2);
      await ctx.wait(r.path.length * 70 + 40);
      ball.style.transition = '';
      if (r.win) { finished = true; ball.classList.add('sink'); ctx.good(cupEl); ctx.unlockDoor(); ctx.after(500, ctx.done); }
      else if (r.hole) { ball.classList.add('sink'); ctx.wrong(ball); await ctx.wait(400); ball.classList.remove('sink'); at = start.slice(); place(); }
      else at = r.end;
      moving = false;
    }
    PH._mazeGo = go;
    ctx.arrows((d) => go(d));
    let armed = true;
    ctx.motion.tilt((gx, gy) => {
      const m = Math.max(Math.abs(gx), Math.abs(gy));
      if (m < 0.25) { armed = true; return; }
      if (!armed || m < 0.6) return;
      armed = false;
      go(Math.abs(gx) > Math.abs(gy) ? (gx > 0 ? 'right' : 'left') : (gy > 0 ? 'down' : 'up'));
    });
    let sw = null;
    ctx.on(board, 'pointerdown', (e) => { e.preventDefault(); sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
    ctx.on(window, 'pointerup', (e) => {
      if (!sw || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    function bfs() {
      const key = (q) => q[0] + ',' + q[1];
      const seen = new Map([[key(at), null]]); const qu = [at.slice()];
      while (qu.length) {
        const c = qu.shift();
        for (const d of Object.keys(D)) {
          const r = sim(c, d); if (!r.path.length || r.hole) continue;
          if (r.win) { const out = [d]; let k = key(c); while (seen.get(k)) { out.unshift(seen.get(k).d); k = seen.get(k).from; } return out; }
          const k = key(r.end); if (seen.has(k)) continue;
          seen.set(k, { from: key(c), d }); qu.push(r.end);
        }
      }
      return [];
    }
    return {
      nudge: () => ball,
      solution: bfs,
      async solve() {
        const path = bfs();
        for (const d of path) {
          const b = document.querySelector('.arrows .' + d);
          await ctx.ghostTap(b || ball);
          await go(d); await ctx.wait(80);
        }
      },
    };
  };

  /* ============ clock: drag the hands to the party time shown by the clue ============ */
  M.clock = function (ctx, p) {
    const A = ctx.P;
    const E = ctx.elev;
    const cx = 180, cy = E ? 410 : 190, R = E ? 94 : 110, k = R / 110;
    let hh = p.startH != null ? p.startH : 3, mm = p.startM != null ? p.startM : 40;
    let face = '';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; face += `<text x="${(110 + Math.cos(a) * 86).toFixed(1)}" y="${(118 + Math.sin(a) * 86).toFixed(1)}" text-anchor="middle" font-family="Lilita One" font-size="24" fill="#2b2350">${i}</text>`; }
    ctx.add(PH.art.svg(220, 220, `<circle cx="110" cy="110" r="106" fill="#fff6e8" stroke="${E ? '#d9a630' : '#8a4a24'}" stroke-width="8"/>${face}`), cx, cy, R * 2, R * 2, 'clockface');
    const hand = (len, w, col) => PH.art.svg(20, 220, `<rect x="${10 - w / 2}" y="${110 - len}" width="${w}" height="${len + 10}" rx="${w / 2}" fill="${col}"/><circle cx="10" cy="${110 - len + 6}" r="${w}" fill="${col}"/>`);
    const hEl = ctx.add(hand(58, 10, '#2b2350'), cx, cy, 20 * k, 220 * k, 'hand hourHand');
    const mEl = ctx.add(hand(92, 7, '#ff3dbb'), cx, cy, 20 * k, 220 * k, 'hand minHand');
    hEl.dataset.ph = 'hour'; mEl.dataset.ph = 'minute';
    ctx.add(PH.art.svg(30, 30, '<circle cx="15" cy="15" r="11" fill="#ffd84a" stroke="#2b2350" stroke-width="3"/>'), cx, cy, 26, 26, 'deco pin');
    // clue
    let clue;
    if (p.clue === 'cake') {
      const n = p.h; let candles = '';
      for (let i = 0; i < n; i++) candles += `<rect x="${22 + i * (96 / Math.max(1, n - 1)) - 3}" y="18" width="7" height="26" fill="#2ff3ff" stroke="#2b2350" stroke-width="2"/><path d="M${22 + i * (96 / Math.max(1, n - 1)) + 0.5} 6 q5 7 0 12 q-5 -5 0 -12Z" fill="#ffb02e"/>`;
      const eaten = p.m === 30 ? '<path d="M70 44 L70 100 L136 100 L136 44Z" fill="#fff6e8"/>' : p.m === 15 ? '<path d="M100 44 L100 100 L136 100 L136 44Z" fill="#fff6e8"/>' : '';
      clue = ctx.add(A.frame(`<rect x="14" y="44" width="114" height="56" rx="8" fill="#ff7bb5" stroke="#2b2350" stroke-width="3"/><path d="M14 60 H128" stroke="#fff" stroke-width="6"/>${eaten}${candles}`, 142, 116), E ? 62 : 90, E ? 250 : 400, E ? 108 : 136, E ? 86 : 112, 'deco clue');
    } else {
      clue = ctx.add(A.frame('<rect x="8" y="8" width="126" height="96" rx="4" fill="#1c1446"/><path d="M8 104 Q70 60 134 104Z" fill="#2fa84f"/><path d="M78 16 a16 16 0 1 0 18 20 a13 13 0 1 1 -18 -20Z" fill="#ffd84a"/><circle cx="30" cy="30" r="2" fill="#fff"/><circle cx="110" cy="70" r="2" fill="#fff"/><circle cx="50" cy="56" r="1.6" fill="#fff"/>', 142, 112), E ? 62 : 90, E ? 250 : 400, E ? 108 : 136, E ? 82 : 108, 'deco clue');
    }
    clue.dataset.ph = 'clue';
    let finished = false;
    function paint() {
      hEl.style.transform = `rotate(${(hh % 12) * 30}deg)`;
      mEl.style.transform = `rotate(${mm * 6}deg)`;
    }
    paint();
    function ang(pp) { let a = Math.atan2(pp.x - cx, -(pp.y - cy)) * 180 / Math.PI; if (a < 0) a += 360; return a; }
    function grab(el, isMin) {
      el.classList.add('hit');
      let id = null;
      ctx.on(el, 'pointerdown', (e) => { if (finished) return; e.preventDefault(); e.stopPropagation(); id = e.pointerId; try { el.setPointerCapture(id); } catch (er) { /* ignore */ } });
      ctx.on(el, 'pointermove', (e) => {
        if (e.pointerId !== id) return;
        const a = ang(ctx.pt(e));
        if (isMin) { const nm = (Math.round(a / 30) * 5) % 60; if (nm !== mm) { mm = nm; ctx.sfx('click'); } }
        else { const nh = Math.round(a / 30) % 12; if (nh !== hh % 12) { hh = nh; ctx.sfx('click'); } }
        paint();
      });
      const up = (e) => { if (e.pointerId !== id) return; id = null; check(); };
      ctx.on(el, 'pointerup', up); ctx.on(el, 'pointercancel', up);
    }
    grab(mEl, true); grab(hEl, false);
    function check() {
      if (finished) return;
      if (hh % 12 === p.h % 12 && mm === p.m) { finished = true; ctx.good(clue); ctx.say('Party time, darling!', 1600); ctx.unlockDoor(); ctx.after(600, ctx.done); }
    }
    return {
      nudge: () => clue,
      async solve() {
        const tipOf = (len0, deg, len = len0 * k) => ({ x: cx + Math.sin(deg * Math.PI / 180) * len, y: cy - Math.cos(deg * Math.PI / 180) * len });
        if (!ctx.fast) {
          const g = document.getElementById('ghost');
          let t = tipOf(80, mm * 6); g.style.opacity = 1; g.style.transition = 'transform .45s'; g.style.transform = `translate(${t.x}px,${t.y}px)`; await ctx.wait(500);
          mm = p.m; paint(); t = tipOf(80, mm * 6); g.style.transform = `translate(${t.x}px,${t.y}px)`; await ctx.wait(600);
          t = tipOf(50, (hh % 12) * 30); g.style.transform = `translate(${t.x}px,${t.y}px)`; await ctx.wait(500);
          hh = p.h; paint(); t = tipOf(50, (hh % 12) * 30); g.style.transform = `translate(${t.x}px,${t.y}px)`; await ctx.wait(600);
        } else { mm = p.m; hh = p.h; paint(); }
        check();
      },
      _set(h, m) { hh = h; mm = m; paint(); check(); },
    };
  };

  /* ============ sunset: drag the sun behind the hill; glow paint shows the loose brick ============ */
  M.sunset = function (ctx, p) {
    const A = ctx.P, E = ctx.elev;
    // E: a tall window on the left wall; the sun sets behind its hill. Otherwise the big picture window.
    const W = E ? { x: 66, y: 268, w: 116, h: 196, sun: [64, 214], sz: 56, set: 346, f0: 214, fr: 120, b: [30, 190, 102, 370] }
      : { x: 160, y: 200, w: 300, h: 270, sun: [120, 120], sz: 90, set: 300, f0: 120, fr: 180, b: [30, 40, 290, 330] };
    const win = ctx.add(PH.art.svg(W.w, W.h, `<rect x="0" y="0" width="${W.w}" height="${W.h}" rx="${E ? 10 : 14}" fill="${E ? '#d9a630' : '#8a4a24'}" stroke="${E ? '#6a4210' : 'none'}" stroke-width="3"/><rect class="sky" x="${E ? 8 : 10}" y="${E ? 8 : 10}" width="${W.w - (E ? 16 : 20)}" height="${W.h - (E ? 16 : 20)}" rx="8" fill="#6fd0ff"/>`), W.x, W.y, W.w, W.h, 'skywin');
    const sun = ctx.add(A.sun(), W.sun[0], W.sun[1], W.sz, W.sz, 'sun');
    sun.dataset.ph = 'sun';
    const hill = E ? ctx.add(A.hill(), W.x, W.y + W.h / 2 - 30, W.w - 16, 44, 'deco hillfront') : ctx.add(A.hill(), 160, 290, 280, 117, 'deco hillfront');
    hill.style.clipPath = 'inset(0 0 0 0 round 0 0 8px 8px)';
    const dark = ctx.add('', 180, 260, 360, 520, 'nightveil');
    const by = E ? 480 : p.brick ? p.brick[1] : 400;
    const goodI = Math.round(((p.brick ? p.brick[0] : 70) - 40) / 52);
    const bxOf = (i) => (E ? 64 + i * 58 : 40 + i * 52);
    const bx = bxOf(goodI);
    const arrow = ctx.add(PH.art.svg(120, 60, '<path d="M8 30 H90 M70 10 L100 30 L70 50" stroke="#7dff6a" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'), bx + 20, by - 70, 110, 55, 'glow');
    arrow.style.transform = 'rotate(110deg)';
    const bricks = [];
    for (let i = 0; i < 5; i++) {
      const el = ctx.add(PH.art.svg(50, 26, '<rect x="1" y="1" width="48" height="24" rx="3" fill="#d0683c" stroke="#8f3f1f" stroke-width="2"/>'), bxOf(i), by, 48, 24, 'brick');
      el.dataset.ph = 'brick' + i; el._good = i === goodI;
      bricks.push(el);
    }
    let night = false, finished = false;
    ctx.drag(sun, {
      bounds: W.b,
      onMove: (x, y) => { const f = clamp((y - W.f0) / W.fr, 0, 1); dark.style.opacity = (f * 0.85).toFixed(2); win.querySelector('.sky').setAttribute('fill', f > 0.5 ? '#2b2a6a' : '#6fd0ff'); },
      onEnd: (x, y) => { if (y > W.set) setNight(); else { sun.style.transition = 'top .4s, left .4s'; ctx.move(sun, W.sun[0], W.sun[1]); dark.style.opacity = 0; win.querySelector('.sky').setAttribute('fill', '#6fd0ff'); ctx.after(420, () => { sun.style.transition = ''; }); } },
    });
    function setNight() {
      if (night) return; night = true;
      ctx.move(sun, sun._x, W.b[3]); dark.style.opacity = 0.85; win.querySelector('.sky').setAttribute('fill', '#2b2a6a');
      arrow.classList.add('on'); bricks.forEach((b) => b.classList.add('lifted')); ctx.sfx('good');
    }
    bricks.forEach((b) => ctx.tap(b, () => {
      if (finished) return;
      if (!night) { ctx.wiggle(b); ctx.sfx('boop'); return; }
      if (b._good) { finished = true; b.innerHTML = A.key(); ctx.good(b); b.style.transition = 'left .7s, top .7s'; ctx.move(b, ctx.DOOR.x, ctx.DOOR.y); ctx.unlockDoor(); ctx.after(800, ctx.done); }
      else ctx.wrong(b);
    }));
    return {
      nudge: () => (night ? bricks.find((b) => b._good) : sun),
      async solve() {
        if (!night) { await ctx.ghostDrag(sun, sun._x, W.b[3]); setNight(); await ctx.wait(400); }
        const g = bricks.find((b) => b._good); await ctx.ghostTap(g); fire(g);
      },
    };
  };

  /* ============ timing: tap at the right moment (selfie when all smile / stop the bus at the stop) ============ */
  M.timing = function (ctx, p) {
    const A = ctx.P;
    let finished = false;
    if (p.mode === 'selfie') {
      const cols = ['#ffc94a', '#c98a5a', '#f2b3a0'];
      const E = ctx.elev;
      const faces = cols.map((c, i) => ctx.add(A.face(c, 'frown'), E ? 62 + i * 118 : 80 + i * 100, E ? (i === 1 ? 344 : 314) : 170, E ? 80 : 86, E ? 80 : 86, 'face'));
      faces.forEach((f, i) => { f.dataset.ph = 'face' + i; });
      if (!E) ctx.add(PH.art.svg(330, 60, '<rect x="0" y="20" width="330" height="40" rx="10" fill="#6b2bd9"/>'), 180, 240, 330, 60, 'deco');
      const cam = ctx.add(A.camera(), E ? 180 : 140, E ? 448 : 380, E ? 104 : 120, E ? 76 : 88, 'camera');
      cam.dataset.ph = 'camera';
      const R = rng(p.seed || 5);
      const period = p.period || 3.6, win = p.win || 1.1;
      let t = 0, moods = ['frown', 'frown', 'frown'], allSmile = false, shots = 0;
      const need = p.need || 1;
      const lamps = []; for (let i = 0; i < need; i++) lamps.push(ctx.add('', (E ? 180 : 140) - (need - 1) * 14 + i * 28, E ? 504 : 450, 20, 20, 'lamp small'));
      ctx.every(260, () => {
        if (finished) return;
        t = (t + 0.26) % period;
        const w = t > period - win;
        if (w) moods = ['smile', 'smile', 'smile'];
        else {
          moods = moods.map(() => ['smile', 'blink', 'frown', 'smile'][Math.floor(R() * 4)]);
          if (moods.every((m) => m === 'smile')) moods[Math.floor(R() * 3)] = 'blink';
        }
        allSmile = w;
        faces.forEach((f, i) => { if (f.dataset.mood !== moods[i]) { f.innerHTML = A.face(cols[i], moods[i]); f.dataset.mood = moods[i]; } });
        cam.dataset.ready = w ? '1' : '';
      });
      const snap = () => {
        if (finished) return;
        const flash = ctx.add('', 180, 260, 360, 520, 'flash'); ctx.after(300, () => flash.remove());
        ctx.sfx('click');
        if (allSmile) {
          lamps[shots].classList.add('mine'); shots++; t = 0;
          if (shots >= need) { finished = true; ctx.good(cam); ctx.say('Say CROWN!', 1400); ctx.unlockDoor(); ctx.after(500, ctx.done); }
          else ctx.good(cam);
        } else ctx.wrong(cam);
      };
      ctx.tap(cam, snap);
      return {
        nudge: () => faces,
        async solve() {
          while (!finished && ctx.alive()) {
            if (ctx.fast) { allSmile = true; snap(); continue; }
            await new Promise((r) => { const c = () => (allSmile || !ctx.alive() ? r() : setTimeout(c, 40)); c(); });
            await ctx.ghostTap(cam, () => { allSmile = true; snap(); });
            await ctx.wait(300);
          }
        },
      };
    }
    // bus mode: the bus drives back and forth; tap STOP when its door lines up with the stop
    const E = ctx.elev, ry = E ? 470 : 255, busY = E ? 448 : 210, bs = E ? 0.7 : 1;
    ctx.add(PH.art.svg(360, 70, '<rect x="0" y="30" width="360" height="40" fill="#3a3a5a"/><path d="M0 50 H360" stroke="#ffd84a" stroke-width="4" stroke-dasharray="20 14"/>'), 180, ry, 360, 70, 'deco');
    const stopX = p.stopX || 210;
    const stop = ctx.add(PH.art.svg(40, 140, '<rect x="17" y="30" width="6" height="110" fill="#2b2350"/><circle cx="20" cy="24" r="18" fill="#2f6fd6" stroke="#fff" stroke-width="4"/><rect x="11" y="18" width="18" height="12" rx="2" fill="#fff"/>'), stopX, E ? 400 : 150, 40 * bs, 140 * bs, 'deco');
    const ghostDoor = ctx.add('', stopX, busY + 5, 30 * bs, 56 * bs, 'stopzone');
    const bus = ctx.add(A.bus(), 0, busY, 170 * bs, 90 * bs, 'bus');
    const btn = ctx.add(A.button('red'), E ? 302 : 140, E ? 290 : 370, E ? 84 : 96, E ? 84 : 96, 'stopBtn');
    btn.dataset.ph = 'stopBtn';
    const need = p.need || 2; let hits = 0; let x = -60, v = p.speed || 150; let parked = 0;
    const lamps = []; for (let i = 0; i < need; i++) lamps.push(ctx.add('', (E ? 302 : 140) - (need - 1) * 14 + i * 28, E ? 350 : 440, 20, 20, 'lamp small'));
    const doorOff = 59 * bs; // bus door relative to bus centre
    ctx.loop((dt) => {
      if (finished) return;
      if (parked > 0) { parked -= dt; return; }
      x += v * dt;
      if (x > 330) { x = 330; v = -Math.abs(v); } if (x < 10) { x = 10; v = Math.abs(v); }
      ctx.move(bus, x, busY);
    });
    const aligned = () => Math.abs(x + doorOff - stopX) < (p.tol || 16);
    const press = () => {
      if (finished || parked > 0) return;
      btn.classList.remove('pressed'); void btn.offsetWidth; btn.classList.add('pressed');
      if (aligned()) {
        parked = 0.9; lamps[hits].classList.add('mine'); hits++; ctx.good(bus);
        v *= 1.25;
        if (hits >= need) { finished = true; ctx.unlockDoor(); ctx.after(600, ctx.done); }
      } else ctx.wrong(btn);
    };
    ctx.tap(btn, press);
    void ghostDoor;
    return {
      nudge: () => [btn, ghostDoor],
      async solve() {
        while (!finished && ctx.alive()) {
          if (ctx.fast) { x = stopX - doorOff; parked = 0; press(); parked = 0; continue; }
          await new Promise((r) => { const c = () => (parked <= 0 && Math.abs(x + doorOff + v * 0.05 - stopX) < 8 || !ctx.alive() ? r() : setTimeout(c, 10)); c(); });
          press(); await ctx.wait(1000);
        }
      },
    };
  };

  /* ============ lights: every window toggles itself and its neighbours; light them all ============ */
  M.lights = function (ctx, p) {
    const N = p.size || 3;
    const E = ctx.elev;
    const cell = E ? (N === 3 ? 54 : 41) : N === 3 ? 82 : 66;
    const cxm = E ? 180 : 166;
    const ox = cxm - (N * cell) / 2, oy = E ? 426 - (N * cell) / 2 : 90;
    if (E) ctx.console(cxm, 426, N * cell + 40, N * cell + 40);
    else ctx.add(PH.art.svg(N * cell + 30, N * cell + 30, `<rect x="0" y="0" width="${N * cell + 30}" height="${N * cell + 30}" rx="10" fill="#e07446" stroke="#a5492a" stroke-width="6"/>`), 166, oy + N * cell / 2, N * cell + 30, N * cell + 30, 'deco');
    const on = new Array(N * N).fill(true);
    (p.presses || [0]).forEach((i) => toggle(i, true));
    const els = on.map((_, i) => {
      const el = ctx.add(ctx.P.win(on[i]), ox + (i % N) * cell + cell / 2, oy + Math.floor(i / N) * cell + cell / 2, cell - 10, cell - 6, 'window');
      el.dataset.ph = 'win' + i;
      ctx.tap(el, () => press(i));
      return el;
    });
    let finished = false;
    function toggle(i, silent) {
      const x = i % N, y = Math.floor(i / N);
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) return;
        on[ny * N + nx] = !on[ny * N + nx];
      });
      if (!silent) paint();
    }
    function paint() { els.forEach((el, i) => { el.innerHTML = ctx.P.win(on[i]); el.classList.toggle('lit', on[i]); }); }
    function press(i) {
      if (finished) return;
      toggle(i); ctx.sfx('click');
      if (on.every(Boolean)) { finished = true; ctx.good(); ctx.burst(cxm, oy + N * cell / 2, 20); ctx.unlockDoor(); ctx.after(600, ctx.done); }
    }
    paint();
    function solution() {
      const T = N * N;
      for (let k = 0; k <= T; k++) {
        // try combos of size k (small boards): gray-code over all masks is fine for <= 16 cells
      }
      let best = null;
      for (let mask = 0; mask < (1 << T); mask++) {
        let bits = 0; for (let m = mask; m; m &= m - 1) bits++;
        if (best && bits >= best.length) continue;
        const s = on.slice();
        for (let i = 0; i < T; i++) if (mask & (1 << i)) {
          const x = i % N, y = Math.floor(i / N);
          [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N) s[ny * N + nx] = !s[ny * N + nx]; });
        }
        if (s.every(Boolean)) { best = []; for (let i = 0; i < T; i++) if (mask & (1 << i)) best.push(i); }
      }
      return best || [];
    }
    return {
      nudge: () => { const s = solution(); return s.length ? els[s[0]] : els[0]; },
      solution,
      async solve() { for (const i of solution()) await ctx.ghostTap(els[i], () => press(i)); },
    };
  };

  /* ============ zoom: the tiny label says which jar. Pinch (or double-tap / magnifier) to read it ============ */
  M.zoom = function (ctx, p) {
    const A = ctx.P;
    const jars = p.jars; const ans = p.answer;
    const sym = jars[ans];
    const E = ctx.elev;
    const NX = E ? 300 : 230, NY = E ? 250 : 150, nk = E ? 0.8 : 1; // the note, and where its tiny label sits
    const LV = [E ? 302 : 250, E ? 262 : 190];
    ctx.add(A.frame('<rect x="8" y="8" width="104" height="134" fill="#fff3d6"/><path d="M20 30 H100 M20 44 H90 M20 58 H96 M20 72 H70" stroke="#c9b9a0" stroke-width="5"/>', 120, 150), NX, NY, 120 * nk, 150 * nk, 'deco');
    const label = ctx.add(PH.art.svg(40, 40, `<rect x="1" y="1" width="38" height="38" rx="4" fill="#fffef6" stroke="#c9b9a0" stroke-width="2"/>${PH.art.shapePath(sym.shape, 20, 20, 13, PH.art.COLORS[sym.color], '#2b2350')}`), NX + 32 * nk, NY + 46 * nk, 9, 9, 'tinylabel');
    label.dataset.ph = 'label';
    let cover = null;
    if (p.leaf) { cover = ctx.add(A.leaf(), LV[0], LV[1], 150 * nk, 120 * nk, 'cover'); cover.dataset.ph = 'leaf'; ctx.drag(cover, {}); }
    if (E) ctx.add(A.G.table(344), 180, 486, 344, 60, 'deco'); else ctx.add(A.table(320), 170, 345, 320, 60, 'deco');
    const jarEls = jars.map((j, i) => {
      const n = jars.length; const w = n > 5 ? 52 : 60;
      const el = ctx.add(A.jar(j), (E ? 180 : 170) - (n - 1) * (w + 4) / 2 + i * (w + 4), E ? 446 : 300, w, w * 1.28, 'jar');
      el.dataset.ph = 'jar' + i;
      ctx.tap(el, () => pick(i, el));
      return el;
    });
    let finished = false, z = 1;
    function setZoom(v) { z = clamp(v, 1, 9); label.style.transform = `scale(${z.toFixed(2)})`; label.classList.toggle('zoomed', z > 1.5); }
    function pick(i, el) {
      if (finished) return;
      if (i === ans) { finished = true; el.classList.add('opened'); ctx.good(el); const k = ctx.add(A.key(), el._x, el._y - 20, 50, 25, 'deco'); k.style.transition = 'left .7s, top .7s'; ctx.after(50, () => ctx.move(k, ctx.DOOR.x, ctx.DOOR.y)); ctx.unlockDoor(); ctx.after(800, ctx.done); }
      else ctx.wrong(el);
    }
    // pinch anywhere on the stage zooms the label; double-tap the label also zooms; a magnifier button as fallback
    const stage = document.getElementById('stage');
    const pts = new Map(); let base = 0, z0 = 1;
    ctx.on(stage, 'pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; base = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = z; } }, true);
    ctx.on(stage, 'pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2 && base > 0) { const [a, b] = [...pts.values()]; setZoom(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / base); } }, true);
    const lift = (e) => { pts.delete(e.pointerId); if (pts.size < 2) base = 0; };
    ctx.on(stage, 'pointerup', lift, true); ctx.on(stage, 'pointercancel', lift, true);
    ctx.on(stage, 'wheel', (e) => { e.preventDefault(); setZoom(z * (e.deltaY < 0 ? 1.25 : 0.8)); }, { passive: false });
    let lastTap = 0;
    ctx.on(label, 'pointerdown', (e) => { const n = performance.now(); if (n - lastTap < 350) setZoom(z > 2 ? 1 : 7); lastTap = n; });
    const mag = ctx.control('<svg viewBox="0 0 40 40" width="30" height="30"><circle cx="16" cy="16" r="11" fill="#bfefff" stroke="#2b2350" stroke-width="4"/><path d="M24 24 L36 36" stroke="#2b2350" stroke-width="6" stroke-linecap="round"/></svg><span>ZOOM</span>', 'magBtn');
    ctx.pressable(mag, () => setZoom(z > 2 ? 1 : 7));
    return {
      nudge: () => (cover && Math.hypot(cover._x - LV[0], cover._y - LV[1]) < 60 ? cover : label),
      async solve() {
        if (cover && Math.hypot(cover._x - LV[0], cover._y - LV[1]) < 60) await ctx.ghostDrag(cover, E ? 200 : 90, E ? 110 : 120);
        await ctx.ghostTap(label); setZoom(7); await ctx.wait(1200); setZoom(1);
        await ctx.ghostTap(jarEls[ans], () => pick(ans, jarEls[ans]));
      },
    };
  };

  /* ============ pipes: rotate tiles so water flows from the tank to the flowers ============ */
  // tile openings at rotation 0: N=1 E=2 S=4 W=8
  const BASE = { I: 1 | 4, L: 1 | 2, T: 1 | 2 | 4, X: 15, '.': 0 };
  const rot = (m, r) => { for (let i = 0; i < r; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
  M.pipes = function (ctx, p) {
    const rows = p.tiles.map((r) => r.split(' '));
    const H = rows.length, W = rows[0].length;
    const E = ctx.elev;
    const cell = E ? Math.min(52, Math.floor(166 / H), Math.floor(240 / W)) : Math.min(64, Math.floor(260 / W));
    const ox = (E ? 180 : 190) - (W * cell) / 2, oy = E ? 424 - (H * cell) / 2 : 90;
    if (E) ctx.console(180, 424, 350, H * cell + 40);
    const R = rng(p.seed || 9);
    const T = rows.map((r) => r.map((s) => ({ t: s[0], sol: +s[1] || 0, r: 0 })));
    T.forEach((r) => r.forEach((c) => { const per = c.t === 'I' ? 2 : c.t === 'X' || c.t === '.' ? 1 : 4; c.r = (c.sol + 1 + Math.floor(R() * (per > 1 ? per - 1 : 1))) % 4; if (per === 1) c.r = c.sol; }));
    const src = p.src || 0, dst = p.dst != null ? p.dst : H - 1;
    ctx.add(E ? ctx.P.G.tank(1) : ctx.P.tank(1), ox - (E ? 30 : 34), oy + src * cell + cell / 2 - (E ? 12 : 20), E ? 52 : 64, E ? 48 : 58, 'deco');
    const flower = ctx.add(PH.art.svg(60, 60, '<rect x="14" y="30" width="32" height="28" rx="4" fill="#d0683c"/>' + PH.art.shapePath('flower', 30, 20, 16, '#ff5fb8', '#2b2350')), ox + W * cell + (E ? 24 : 26), oy + dst * cell + cell / 2, E ? 44 : 50, E ? 44 : 50, 'deco flower');
    ctx.add(PH.art.svg(W * cell + 12, H * cell + 12, `<rect x="0" y="0" width="${W * cell + 12}" height="${H * cell + 12}" rx="10" fill="#2b2350"/>`), ox + W * cell / 2, oy + H * cell / 2, W * cell + 12, H * cell + 12, 'deco');
    const tileSvg = (t, wet) => {
      const c = wet ? '#2ff3ff' : '#9aa4b8';
      const arm = { 1: '<rect x="40" y="0" width="20" height="54" fill="C"/>', 2: '<rect x="46" y="40" width="54" height="20" fill="C"/>', 4: '<rect x="40" y="46" width="20" height="54" fill="C"/>', 8: '<rect x="0" y="40" width="54" height="20" fill="C"/>' };
      let s = '<rect x="3" y="3" width="94" height="94" rx="10" fill="#ffe9c7"/>';
      [1, 2, 4, 8].forEach((b) => { if (BASE[t] & b) s += arm[b].replace('C', c); });
      if (BASE[t]) s += `<circle cx="50" cy="50" r="13" fill="${c}"/>`;
      return PH.art.svg(100, 100, s);
    };
    const els = T.map((r, y) => r.map((c, x) => {
      const el = ctx.add(tileSvg(c.t, false), ox + x * cell + cell / 2, oy + y * cell + cell / 2, cell - 4, cell - 4, 'tile');
      el.dataset.ph = `tile${y}_${x}`;
      el.style.transform = `rotate(${c.r * 90}deg)`; el._deg = c.r * 90;
      if (c.t !== '.' && c.t !== 'X') ctx.tap(el, () => turn(x, y));
      return el;
    }));
    let finished = false;
    function flow() {
      const wet = new Set(); const q = [];
      const open = (x, y) => rot(BASE[T[y][x].t], T[y][x].r);
      if (open(0, src) & 8) { q.push([0, src]); wet.add('0,' + src); }
      const dirs = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]];
      const opp = { 1: 4, 4: 1, 2: 8, 8: 2 };
      while (q.length) {
        const [x, y] = q.shift(); const m = open(x, y);
        for (const [b, dx, dy] of dirs) {
          if (!(m & b)) continue; const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          if (!(open(nx, ny) & opp[b])) continue;
          const k = nx + ',' + ny; if (wet.has(k)) continue; wet.add(k); q.push([nx, ny]);
        }
      }
      T.forEach((r, y) => r.forEach((c, x) => { const w = wet.has(x + ',' + y); if (els[y][x]._wet !== w) { els[y][x].innerHTML = tileSvg(c.t, w); els[y][x]._wet = w; } }));
      return wet.has((W - 1) + ',' + dst) && (open(W - 1, dst) & 2);
    }
    function turn(x, y) {
      if (finished) return;
      const c = T[y][x]; c.r = (c.r + 1) % 4; const el = els[y][x]; el._deg += 90; el.style.transform = `rotate(${el._deg}deg)`;
      ctx.sfx('click');
      if (flow()) { finished = true; flower.classList.add('bloom'); ctx.good(flower); ctx.unlockDoor(); ctx.after(700, ctx.done); }
    }
    flow();
    const needed = () => { const out = []; T.forEach((r, y) => r.forEach((c, x) => { if (c.t === '.' || c.t === 'X') return; const per = c.t === 'I' ? 2 : 4; let k = (c.sol - c.r + 4) % 4; if (per === 2) k = k % 2; for (let i = 0; i < k; i++) out.push([x, y]); })); return out; };
    return {
      nudge: () => { const n = needed(); return n.length ? els[n[0][1]][n[0][0]] : flower; },
      async solve() { for (const [x, y] of needed()) { if (finished) break; await ctx.ghostTap(els[y][x], () => turn(x, y)); } },
    };
  };

  /* ============ flip: topsy-turvy room. Flip the phone so the key falls out of the hanging lamp ============ */
  M.flip = function (ctx, p) {
    const A = ctx.P;
    const room = document.getElementById('room');
    const E = ctx.elev, BX = E ? 62 : 180, BY = E ? 180 : 150, FLOOR = E ? 470 : 440;
    ctx.add(PH.art.svg(10, 120, `<rect x="3" y="0" width="4" height="120" fill="${E ? '#d9a630' : '#2b2350'}"/>`), BX, BY - 90, 10, 120, 'deco');
    const bowl = ctx.add(PH.art.svg(140, 70, `<path d="M4 6 Q70 110 136 6Z" fill="#ffd84a" stroke="${E ? '#6a4210' : '#2b2350'}" stroke-width="4"/><path d="M4 6 H136" stroke="${E ? '#6a4210' : '#2b2350'}" stroke-width="4"/>`), BX, BY, E ? 110 : 140, E ? 55 : 70, 'deco bowl');
    const key = ctx.add(E ? A.G.key() : A.key(), BX, BY - 22, 54, 27, 'key');
    key.dataset.ph = 'key';
    if (!E) {
      ctx.add(A.frame('<path d="M20 70 L60 20 L100 70Z" fill="#35cdbd"/><circle cx="90" cy="30" r="10" fill="#ffd84a"/>', 120, 90), 70, 290, 100, 76, 'deco swing');
      ctx.add(A.lamp(), 270, 380, 50, 100, 'deco');
    }
    const vase = ctx.add(PH.art.svg(50, 80, '<path d="M14 4 H36 L40 20 Q50 50 36 76 H14 Q0 50 10 20Z" fill="#ff7bb5" stroke="#2b2350" stroke-width="3"/>'), E ? 300 : 120, E ? 440 : 410, 44, 70, 'deco');
    let where = 'bowl', flipped = false, finished = false;
    const fall = (y, ms) => { key.style.transition = `top ${ms || 600}ms cubic-bezier(.5,0,.9,1)`; ctx.move(key, key._x, y); ctx.after((ms || 600) + 20, () => { key.style.transition = ''; ctx.sfx('click'); }); };
    function setFlip(f, viaButton) {
      if (f === flipped) return;
      flipped = f;
      if (viaButton) { room.classList.add('turning'); room.style.transform = f ? 'rotate(180deg)' : ''; }
      ctx.sfx('whoosh');
      ctx.after(viaButton ? 650 : 100, () => {
        if (f) { if (where === 'bowl') { where = 'ceiling'; key.style.transform = 'rotate(180deg)'; fall(36); } else if (where === 'floor') { where = 'ceiling'; fall(36); } }
        else if (where === 'ceiling') { where = 'floor'; key.style.transform = ''; fall(FLOOR); }
        vase.style.transform = f ? 'rotate(180deg)' : '';
      });
    }
    ctx.rotateButton((src, f) => { if (src === 'button') setFlip(!flipped, true); else setFlip(!!f, false); });
    ctx.dispose(() => { room.style.transform = ''; room.classList.remove('turning'); });
    ctx.tap(key, () => {
      if (finished) return;
      if (where !== 'floor' || flipped) { ctx.wiggle(key); ctx.sfx('boop'); return; }
      finished = true; ctx.good(key); key.style.transition = 'left .6s, top .6s'; ctx.move(key, ctx.DOOR.x, ctx.DOOR.y); ctx.unlockDoor(); ctx.after(700, ctx.done);
    });
    return {
      nudge: () => (where === 'floor' ? key : document.querySelector('.rotBtn') || bowl),
      async solve() {
        const b = document.querySelector('.rotBtn');
        const pause = (ms) => new Promise((r) => setTimeout(r, ctx.fast ? 40 : ms));
        if (where !== 'floor') {
          if (!flipped) { await ctx.ghostTap(b); setFlip(true, true); await pause(1400); }
          await ctx.ghostTap(b); setFlip(false, true); await pause(1400);
        }
        await ctx.ghostTap(key); fire(key);
      },
    };
  };

  /* ============ hidden: find the little crowns (some hide under cushions) ============ */
  M.hidden = function (ctx, p) {
    const A = ctx.P, E = ctx.elev;
    // E: the crowns hide in the painted scene itself (p.espots / p.ecovers), no extra furniture
    if (!E) {
    ctx.add(PH.art.svg(300, 130, '<rect x="10" y="20" width="280" height="80" rx="20" fill="#6b2bd9" stroke="#2b2350" stroke-width="4"/><rect x="0" y="50" width="40" height="70" rx="12" fill="#5420ad" stroke="#2b2350" stroke-width="4"/><rect x="260" y="50" width="40" height="70" rx="12" fill="#5420ad" stroke="#2b2350" stroke-width="4"/><rect x="30" y="90" width="240" height="30" rx="8" fill="#5420ad"/>'), 150, 360, 290, 125, 'deco');
    ctx.add(A.palm(), 312, 250, 90, 130, 'deco');
    ctx.add(A.frame('<circle cx="45" cy="40" r="22" fill="#ff9a2e"/><path d="M10 80 Q45 40 80 80Z" fill="#2fa84f"/>', 90, 90), 90, 150, 86, 86, 'deco');
    ctx.add(A.frame('<rect x="12" y="12" width="66" height="66" fill="#2ff3ff"/><circle cx="45" cy="45" r="16" fill="#ff3dbb"/>', 90, 90), 230, 130, 80, 80, 'deco');
    }
    const spots = E && p.espots ? p.espots : p.spots; // [[x,y,size,coverIdx|null]]
    const cov = E && p.ecovers ? p.ecovers : p.covers || [];
    const crowns = spots.map(([x, y, s], i) => { const el = ctx.add(A.crown(['#ffd84a', '#ffe680'][i % 2]), x, y, s, s * 0.73, 'crownHidden'); el.dataset.ph = 'crown' + i; return el; });
    const covers = cov.map(([x, y, c], i) => { const el = ctx.add(A.cushion(c || '#ff3dbb'), x, y, 100, 56, 'cover'); el.dataset.ph = 'cushion' + i; ctx.drag(el, { bounds: [20, 60, 340, 470] }); return el; });
    const tray = spots.map((_, i) => ctx.add(A.crown('#5a4b9c'), (E ? 180 : 150) - (spots.length - 1) * 17 + i * 34, E ? 504 : 470, 28, 20, 'trayCrown'));
    let found = 0, finished = false;
    crowns.forEach((el) => ctx.tap(el, () => {
      if (el._found || finished) return;
      el._found = true; el.classList.add('found');
      tray[found].innerHTML = A.crown(); found++;
      ctx.good(el);
      if (found === crowns.length) { finished = true; ctx.unlockDoor(); ctx.after(600, ctx.done); }
    }));
    return {
      nudge: () => { const c = crowns.find((e) => !e._found); const ci = c ? spots[crowns.indexOf(c)][3] : null; return ci != null && Math.hypot(covers[ci]._x - cov[ci][0], covers[ci]._y - cov[ci][1]) < 30 ? covers[ci] : c; },
      async solve() {
        for (let i = 0; i < crowns.length; i++) {
          const el = crowns[i]; if (el._found) continue;
          const ci = spots[i][3];
          if (ci != null && Math.hypot(covers[ci]._x - cov[ci][0], covers[ci]._y - cov[ci][1]) < 40) await ctx.ghostDrag(covers[ci], covers[ci]._x, covers[ci]._y - 80);
          await ctx.ghostTap(el); fire(el);
        }
      },
    };
  };
})();
