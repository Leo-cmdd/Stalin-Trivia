/* Disco Tower, District 1 reboot (100 Floors rule): every floor is about finding the lift's call button
   and getting it to work. Pressing the working button opens the doors. One module, one variant per floor.
   Props are generated art in party-hill/retro/, placed by image pixels on the 1024x1536 lobby (PH.IMG). */
(function () {
  'use strict';
  const PH = window.PH = window.PH || {};
  const M = PH.modules = PH.modules || {};
  const R = 'party-hill/retro/';
  // natural sizes of the keyed props (px), for aspect ratios
  const SZ = { panel: [136, 266], 'panel-lit': [137, 266], picture: [238, 231], chair: [202, 293], plant: [249, 293],
    hammer: [301, 137], glass: [227, 227], button: [155, 163], cover: [179, 254],
    // District 2, Roller Rink (party-hill/rink/)
    'rink/plate': [90, 248], 'rink/plate-lit': [91, 248], 'rink/skate': [238, 230], 'rink/token': [151, 154],
    'rink/jukebox': [166, 268], 'rink/breaker': [166, 236], 'rink/magnet': [175, 173], 'rink/grate': [265, 120],
    'rink/torch': [270, 105], 'rink/lever': [66, 400], 'rink/changer': [220, 404], 'rink/coin': [198, 201], 'rink/quad': [311, 355] };
  const PANEL = [800, 830]; // where the call plate hangs, right of the doors (image px)

  function rig(ctx) {
    const K = PH.IK;
    // add a prop centred on image point (ix, iy), iw image px wide
    function prop(name, ix, iy, iw, cls) {
      const [w0, h0] = SZ[name]; const w = iw * K, h = iw * h0 / w0 * K;
      const [x, y] = PH.IMG(ix, iy);
      const src = name.includes('/') ? 'party-hill/' + name : R + name;
      const el = ctx.add(`<img src="${src}.webp" alt="" draggable="false">`, x, y, w, h, 'rp ' + (cls || ''));
      el.dataset.ph = name.replace('rink/', '');
      return el;
    }
    // the call plate: press() lights it and finishes the step
    function callPanel(ix, iy, o) {
      o = o || {};
      const art = o.art || ['panel', 'panel-lit'];
      const el = prop(art[0], ix, iy, o.w || 108, 'panel ' + (o.cls || ''));
      let live = o.live !== false, pressed = false;
      const api = {
        el,
        set live(v) { live = v; }, get live() { return live; },
        press() {
          if (pressed) return;
          if (!live) { if (o.dead) o.dead(); else ctx.wrong(el); return; }
          pressed = true;
          el.querySelector('img').src = art[1].includes('/') ? 'party-hill/' + art[1] + '.webp' : R + art[1] + '.webp';
          el.classList.add('lit');
          ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor();
          ctx.after(450, ctx.done);
        },
        async solve() { await ctx.ghostTap(el, () => api.press()); },
      };
      ctx.tap(el, () => api.press());
      return api;
    }
    return { prop, callPanel, inventory: () => inventory(ctx, prop) };
  }

  /* Inventory: up to 3 slots in the top-right corner. give() puts a prop in the next slot; drag it out onto
     something in the room. use(x, y) returns true when the item was used up, otherwise it flies back. */
  function inventory(ctx, prop) {
    const SL = 3, sw = 46, y = 28, x0 = ctx.VW - 12 - sw * SL / 2;
    ctx.add('<i></i><i></i><i></i>', x0, y, sw * SL + 8, sw + 6, 'inv');
    const slots = [];
    const slotX = (i) => x0 - sw * (SL - 1) / 2 + i * sw;
    const api = {
      items: slots,
      give(name, o) {
        o = o || {};
        const i = slots.findIndex((s) => !s); const k = i < 0 ? slots.length : i;
        if (k >= SL) return null;
        const el = ctx.add(`<img src="party-hill/${name}.webp" alt="" draggable="false">`, slotX(k), y, o.w || 34, o.h || 34, 'rp item');
        el.dataset.ph = name.replace('rink/', '');
        slots[k] = el; el._slot = k;
        ctx.sfx('pop'); el.classList.add('got');
        ctx.drag(el, {
          onEnd(px, py) {
            if (o.use && o.use(px, py, el)) { api.take(el); return; }
            ctx.move(el, slotX(el._slot), y);
          },
        });
        return el;
      },
      take(el) { slots[el._slot] = null; el.remove(); },
      // ghost: drag an item onto a target element, then call use
      async put(el, target, use) { const c = ctx.center(target); await ctx.ghostDrag(el, c.x, c.y); if (use()) api.take(el); },
    };
    return api;
  }
  const near = (ctx, el, x, y, rx, ry) => { const c = ctx.center(el); return Math.abs(x - c.x) < rx && Math.abs(y - c.y) < (ry || rx); };
  const RINK = ['rink/plate', 'rink/plate-lit'];

  const V = {};

  /* 1 Hello Button: it's right there. */
  V.hello = (ctx) => {
    const { callPanel } = rig(ctx);
    const pan = callPanel(...PANEL);
    return { nudge: () => pan.el, solve: () => pan.solve() };
  };

  /* 2 Behind the Picture: no button; the crooked picture hides it. */
  V.picture = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL);
    const pic = prop('picture', PANEL[0], PANEL[1] - 6, 190, 'crooked');
    let moved = false;
    const home = { x: pic._x, y: pic._y };
    ctx.drag(pic, {
      enabled: () => !moved,
      onEnd(x, y) {
        const d = Math.hypot(x - home.x, y - home.y);
        if (d > 34) { moved = true; pic.classList.add('aside'); ctx.sfx('whoosh'); ctx.good(pan.el); ctx.say('Ooh, a secret button. How royal.', 2200); }
        else ctx.move(pic, home.x, home.y);
      },
    });
    return {
      nudge: () => (moved ? pan.el : pic),
      async solve() {
        if (!moved) { await ctx.ghostDrag(pic, home.x - 6, home.y + 74); moved = true; pic.classList.add('aside'); }
        await pan.solve();
      },
    };
  };

  /* 3 Loose Plate: a blank brass plate hangs crooked over the button. Shake it off. */
  V.loose = (ctx, p) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL);
    const cov = prop('cover', PANEL[0], PANEL[1], 136, 'cover tilt1');
    const need = p.shakes || 3;
    let n = 0;
    ctx.tap(cov, () => { ctx.wrong(cov); if (n === 0) ctx.say('It rattles... it is loose, darling.', 2200); });
    function shake() {
      if (n >= need) return;
      n++; ctx.sfx('click'); ctx.haptic('light'); ctx.wiggle(cov);
      cov.classList.remove('tilt1', 'tilt2'); cov.classList.add(n === 1 ? 'tilt1' : 'tilt2');
      if (n >= need) { cov.classList.add('fall'); ctx.sfx('whoosh'); ctx.after(700, () => cov.remove()); ctx.good(pan.el, true); }
    }
    ctx.shakeButton(shake);
    return {
      nudge: () => (n >= need ? pan.el : document.querySelector('.shakeBtn')),
      async solve() { while (n < need) { shake(); await ctx.wait(260); } await ctx.wait(700); await pan.solve(); },
    };
  };

  /* 4 Colour Code: three buttons; the sunset picture reads top to bottom: sun, red band, sea. */
  V.colours = (ctx, p) => {
    const { prop } = rig(ctx);
    prop('picture', 236, 770, 200, 'deco');
    const plate = prop('cover', PANEL[0], PANEL[1] + 6, 176, 'deco');
    const order = p.order || ['sun', 'red', 'sea'];
    const layout = p.layout || ['sea', 'sun', 'red'];
    let pos = 0; const btns = {};
    layout.forEach((c, i) => {
      const b = prop('button', PANEL[0], PANEL[1] - 74 + i * 80, 76, 'cap c-' + c);
      btns[c] = b;
      ctx.tap(b, () => press(c));
    });
    function press(c) {
      if (pos >= order.length) return;
      const b = btns[c];
      if (c === order[pos]) {
        pos++; b.classList.add('on'); ctx.sfx('pad' + pos);
        if (pos === order.length) { ctx.unlockDoor(); ctx.good(plate); ctx.after(450, ctx.done); }
      } else {
        ctx.wrong(b); pos = 0; ctx.after(300, () => Object.values(btns).forEach((x) => x.classList.remove('on')));
      }
    }
    return {
      nudge: () => btns[order[pos] || order[0]],
      async solve() { pos = 0; Object.values(btns).forEach((x) => x.classList.remove('on')); for (const c of order) await ctx.ghostTap(btns[c], () => press(c)); },
    };
  };

  /* 5 Lights Out: the plate by the doors is a fake. Tap the disco ball to kill the lights;
     the real button glows on the other wall. */
  V.dark = (ctx) => {
    const { prop } = rig(ctx);
    const fake = prop('panel', ...PANEL, 108, 'fake');
    let dark = false, done = false;
    ctx.tap(fake, () => { ctx.wrong(fake); ctx.say('Click. Nothing. Is this thing even wired?', 2400); });
    const [bx, by] = PH.IMG(160, 245);
    const ball = ctx.add('', bx, by, 70, 70, 'ballHit');
    ball.dataset.ph = 'ball';
    const shade = ctx.add('', ctx.VW / 2, ctx.VH / 2, ctx.VW, ctx.VH, 'shade');
    const real = prop('panel-lit', 196, 830, 108, 'glow');
    function lightsOff() {
      if (dark) return; dark = true;
      ctx.sfx('click'); ctx.haptic('light');
      shade.classList.add('on'); real.classList.add('on');
      ctx.after(600, () => ctx.say('Ooh, mood lighting. And look over there!', 2400));
    }
    ctx.tap(ball, lightsOff);
    function pressReal() {
      if (!dark || done) return;
      done = true; ctx.sfx('good'); ctx.unlockDoor(); ctx.good(real);
      ctx.after(350, () => { shade.classList.remove('on'); ctx.after(350, ctx.done); });
    }
    ctx.tap(real, pressReal);
    return {
      nudge: () => (dark ? real : ball),
      async solve() {
        if (!dark) { await ctx.ghostTap(ball, lightsOff); await ctx.wait(500); }
        await ctx.ghostTap(real, pressReal);
      },
    };
  };

  /* 6 Upside Down: the plate and the picture hang upside down. Turn the phone over, then press. */
  V.upside = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    prop('picture', 236, 770, 200, 'deco flipped');
    let flipped = false;
    const pan = callPanel(...PANEL, { live: false, cls: 'flipped', dead: () => { ctx.wrong(pan.el); ctx.say('Wrong way up, darling. Like my sunglasses after a party.', 2600); } });
    const room = document.getElementById('room');
    function flip(src, on) {
      const want = src === 'device' ? !!on : !flipped;
      if (want === flipped) return;
      flipped = want; pan.live = flipped;
      room.classList.toggle('flipped', flipped);
      ctx.sfx('whoosh'); ctx.haptic('light');
    }
    ctx.rotateButton(flip);
    ctx.dispose(() => room.classList.remove('flipped'));
    return {
      nudge: () => (flipped ? pan.el : document.querySelector('.rotBtn')),
      async solve() { if (!flipped) { flip('button'); await ctx.wait(700); } await pan.solve(); },
    };
  };

  /* 7 Hammer Time: the button is behind glass. The hammer hides in the plant pot. */
  V.hammer = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL, { live: false, dead: () => { ctx.wrong(glass); } });
    const glass = prop('glass', PANEL[0], PANEL[1], 176, 'glass');
    const plant = prop('plant', 852, 1140, 230, 'plant');
    let ham = null, broken = false;
    ctx.tap(glass, () => { if (!broken) { ctx.wrong(glass); ctx.say('Locked behind glass. Something heavy, perhaps?', 2400); } });
    function takeHammer() {
      if (ham) return;
      ctx.sfx('pop'); ctx.wiggle(plant);
      ham = prop('hammer', 852, 990, 190, 'hammer');
      ham.classList.add('rise');
      ctx.drag(ham, {
        onEnd(x, y) {
          const g = ctx.center(glass);
          if (!broken && Math.abs(x - g.x) < 44 && Math.abs(y - g.y) < 50) smash();
        },
      });
    }
    function smash() {
      broken = true; pan.live = true;
      ctx.sfx('boop'); ctx.haptic('heavy');
      const g = ctx.center(glass); ctx.burst(g.x, g.y, 16, ['#e8f6f2', '#bfe3dc', '#ffffff', '#d9c27a']);
      glass.remove(); ham.classList.add('fall'); ctx.after(600, () => ham && ham.remove());
      ctx.say('Smashing! Literally.', 1800);
    }
    ctx.tap(plant, takeHammer);
    return {
      nudge: () => (broken ? pan.el : ham || plant),
      async solve() {
        if (!ham) { await ctx.ghostTap(plant, takeHammer); await ctx.wait(400); }
        if (!broken) { const g = ctx.center(glass); await ctx.ghostDrag(ham, g.x, g.y); smash(); await ctx.wait(400); }
        await pan.solve();
      },
    };
  };

  /* 8 Tilt: the button cap fell off and rolled under the chair. Tilt to roll it out, drag it back. */
  V.tilt = (ctx) => {
    const { prop } = rig(ctx);
    const plate = prop('cover', ...PANEL, 120, 'deco');
    const K = PH.IK;
    const [, floorY] = PH.IMG(0, 1262);
    const capW = 64 * K;
    const [cx0] = PH.IMG(292, 0);
    const cap = prop('button', 292, 1262, 64, 'cap rolling');
    const chair = prop('chair', 175, 1140, 290, 'chair');
    const [chairRight] = PH.IMG(310, 0);
    let x = cx0, v = 0, tilt = 0, out = false, placed = false;
    ctx.tiltSlider((g) => { tilt = g; });
    ctx.loop((dt) => {
      if (out || placed) return;
      v += tilt * 260 * dt; v *= 0.96;
      x = Math.max(capW / 2, Math.min(ctx.VW - capW / 2, x + v * dt));
      ctx.move(cap, x, floorY);
      cap.style.transform = `rotate(${(x * 3) % 360}deg)`;
      if (x > chairRight + capW / 2) {
        out = true; ctx.sfx('good'); ctx.haptic('light'); cap.classList.add('free');
        ctx.say('There it is! Put it back where it belongs.', 2400);
      }
    });
    ctx.tap(chair, () => { ctx.wiggle(chair); if (!out) ctx.say('Something rolled under there...', 2000); });
    ctx.drag(cap, {
      enabled: () => out && !placed,
      onEnd(px, py) {
        const c = ctx.center(plate);
        if (Math.abs(px - c.x) < 36 && Math.abs(py - c.y) < 46) place();
        else ctx.move(cap, px, Math.min(py, floorY));
      },
    });
    let pan = null;
    function place() {
      placed = true; cap.remove(); plate.remove();
      ctx.sfx('click');
      pan = rig(ctx).callPanel(...PANEL);
    }
    return {
      nudge: () => (pan ? pan.el : out ? cap : document.querySelector('.tiltSlider')),
      async solve() {
        if (!out) { tilt = 1; while (!out && ctx.alive()) await new Promise((r) => setTimeout(r, ctx.fast ? 5 : 30)); tilt = 0; if (ctx.fast) await ctx.wait(0); }
        if (!placed) { const c = ctx.center(plate); await ctx.ghostDrag(cap, c.x, c.y); place(); await ctx.wait(300); }
        await pan.solve();
      },
    };
  };

  /* 9 Patience: pressing the button sends the lift away. Wait without touching anything. */
  V.patience = (ctx, p) => {
    const { callPanel } = rig(ctx);
    const secs = p.secs || 10;
    let timer = 0;
    const pan = callPanel(...PANEL, { live: false, dead: () => { ctx.wrong(pan.el); ctx.say('You scared it away! A king waits, darling.', 2600); arm(); } });
    function arm() { clearTimeout(timer); timer = ctx.after(secs * 1000, arrive); }
    function arrive() { ctx.sfx('step'); ctx.unlockDoor(); ctx.say('Ding! Patience is so regal.', 2000); ctx.after(500, ctx.done); }
    const stage = document.getElementById('stage');
    ctx.on(stage, 'pointerdown', () => arm());
    arm();
    return {
      nudge: () => pan.el,
      clue() { arm(); },
      async solve() { ctx.ghostHide(); arm(); },
    };
  };


  /* ================= District 2: Roller Rink (direction B, dusty rose + mustard, olive doors) ================= */

  /* 11 Token Please: the plate has a coin slot. The token hides in the roller skate. */
  V.token = (ctx) => {
    const { prop, callPanel, inventory } = rig(ctx);
    const inv = inventory();
    const pan = callPanel(...PANEL, { art: RINK, w: 84, live: false, dead: () => { ctx.wrong(pan.el); ctx.say('It wants paying, darling. A slot, see?', 2400); } });
    const skate = prop('rink/skate', 250, 1300, 220, 'skate');
    let tok = null, floorTok = null, paid = false;
    function tip() {
      if (floorTok || tok || paid) { ctx.wiggle(skate); return; }
      ctx.sfx('click'); skate.classList.add('tipped');
      floorTok = prop('rink/token', 370, 1372, 54, 'drop');
      ctx.tap(floorTok, pick);
      ctx.say('Something fell out of the skate!', 2000);
    }
    function pick() {
      if (!floorTok) return;
      floorTok.remove(); floorTok = null;
      tok = inv.give('rink/token', { use: (x, y) => near(ctx, pan.el, x, y, 34, 60) && pay() });
    }
    function pay() { paid = true; pan.live = true; ctx.sfx('click'); ctx.good(pan.el, true); ctx.say('Clink! Now we are talking.', 1800); return true; }
    ctx.tap(skate, tip);
    return {
      nudge: () => (paid ? pan.el : tok || floorTok || skate),
      async solve() {
        if (!paid) {
          if (!tok) { if (!floorTok) { await ctx.ghostTap(skate, tip); await ctx.wait(300); } await ctx.ghostTap(floorTok, pick); await ctx.wait(300); }
          await inv.put(tok, pan.el, pay); await ctx.wait(300);
        }
        await pan.solve();
      },
    };
  };

  /* Doors helper: the two leaves of the elevator, moved by hand (p = 0 closed, 1 open). */
  function leaves(ctx) {
    const d = document.getElementById('door');
    const lf = d.querySelector('.lf'), rt = d.querySelector('.rt');
    const pos = [0, 0];
    function set(i, p, anim) {
      pos[i] = Math.max(0, Math.min(1, p));
      const el = i ? rt : lf;
      el.style.transition = anim ? 'transform .5s cubic-bezier(.3,1.3,.5,1)' : 'none';
      el.style.transform = `translateX(${(i ? 1 : -1) * pos[i] * 100}%)`;
    }
    ctx.dispose(() => { /* keep the open leaves open for the win animation */ });
    return { pos, set, lf, rt, rect: d.getBoundingClientRect() };
  }

  /* 12 Stuck Doors: the button works, but the doors stick after an inch. Pull them apart by hand. */
  V.jam = (ctx) => {
    const { callPanel } = rig(ctx);
    const L = leaves(ctx);
    let jammed = false;
    const pan = callPanel(...PANEL, { live: false, dead: () => {
      if (jammed) { ctx.say('It already rang. The doors are the problem.', 2200); ctx.wiggle(pan.el); return; }
      jammed = true; ctx.sfx('good'); ctx.unlockDoor();
      pan.el.querySelector('img').src = R + 'panel-lit.webp'; pan.el.classList.add('lit');
      L.set(0, 0.07, true); L.set(1, 0.07, true);
      ctx.after(500, () => { ctx.sfx('boop'); ctx.haptic('heavy'); ctx.say('Stuck! Give them a pull, darling.', 2400); });
    } });
    // grab areas over the two leaves
    const [x0, y0] = PH.IMG(392, 544), [x2, y1] = PH.IMG(680, 1204), [xs] = PH.IMG(534, 0);
    const mk = (i) => ctx.add('', i ? (xs + x2) / 2 : (x0 + xs) / 2, (y0 + y1) / 2, i ? x2 - xs : xs - x0, y1 - y0, 'leafHit');
    const hits = [mk(0), mk(1)];
    const lw = xs - x0;
    let opened = 0;
    hits.forEach((h, i) => {
      let base = 0;
      ctx.drag(h, {
        noMove: true,
        enabled: () => jammed && L.pos[i] < 1,
        onStart() { base = L.pos[i]; },
        onMove(nx) { const dx = (nx - h._x) * (i ? 1 : -1); L.set(i, base + dx / lw); },
        onEnd() { if (L.pos[i] > 0.55) openLeaf(i); else { L.set(i, 0.07, true); ctx.wiggle(h); } },
      });
      // the drag helper moves by pointer delta; keep the hit box in place
    });
    function openLeaf(i) {
      if (L.pos[i] >= 1 && hits[i]._open) return;
      hits[i]._open = true; L.set(i, 1, true); ctx.sfx('whoosh'); opened++;
      if (opened === 2) ctx.after(350, ctx.done);
    }
    return {
      nudge: () => (jammed ? hits[L.pos[0] < 1 ? 0 : 1] : pan.el),
      async solve() {
        if (!jammed) { await ctx.ghostTap(pan.el, () => pan.press()); await ctx.wait(700); }
        for (const i of [0, 1]) {
          if (hits[i]._open) continue;
          await ctx.ghostTap(hits[i]); openLeaf(i); await ctx.wait(400);
        }
      },
    };
  };

  /* hold-to-work plate: a short press only warms it up. */
  function holdPanel(ctx, prop, o) {
    const art = o.art || ['panel', 'panel-lit'];
    const el = prop(art[0], o.x, o.y, o.w || 108, 'panel hold');
    const glow = prop(art[1], o.x, o.y, o.w || 108, 'holdGlow');
    glow.style.pointerEvents = 'none';
    let live = o.live !== false, t0 = 0, raf = 0, done = false, tries = 0;
    const need = (o.secs || 1.6) * 1000;
    function tick() {
      if (!t0 || done) return;
      const k = Math.min(1, (performance.now() - t0) / need);
      glow.style.opacity = k;
      if (k >= 1) finish(); else raf = requestAnimationFrame(tick);
    }
    function finish() {
      done = true; t0 = 0; glow.style.opacity = 1; el.classList.add('lit');
      ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor(); ctx.after(450, ctx.done);
    }
    function down(e) {
      if (done) return;
      if (!live) { if (o.dead) o.dead(); else ctx.wrong(el); return; }
      t0 = performance.now(); ctx.sfx('tap'); raf = requestAnimationFrame(tick);
    }
    function up() {
      if (!t0 || done) return;
      t0 = 0; cancelAnimationFrame(raf);
      glow.style.transition = 'opacity .6s'; glow.style.opacity = 0; setTimeout(() => { glow.style.transition = ''; }, 650);
      tries++; ctx.sfx('boop');
      ctx.say(tries === 1 ? 'It warms up... then gives up.' : 'Keep your finger on it, darling. Like a long note.', 2400);
    }
    ctx.tap(el, down);
    ctx.on(window, 'pointerup', up); ctx.on(window, 'pointercancel', up);
    ctx.dispose(() => cancelAnimationFrame(raf));
    return {
      el, set live(v) { live = v; }, get live() { return live; },
      async solve() {
        await ctx.ghostTap(el);
        if (ctx.fast) { finish(); return; }
        t0 = performance.now(); raf = requestAnimationFrame(tick);
        await new Promise((r) => setTimeout(r, need + 120));
      },
    };
  }

  /* 13 Hold It: a short press does nothing. Hold the button down until it glows. */
  V.hold = (ctx, p) => {
    const { prop } = rig(ctx);
    const h = holdPanel(ctx, prop, { x: PANEL[0], y: PANEL[1], secs: p.secs || 1.6 });
    return { nudge: () => h.el, solve: () => h.solve() };
  };

  /* 14 Power Cut: the jukebox and the lift can't run at once. Pressing trips the breaker. */
  V.breaker = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const juke = prop('rink/jukebox', 215, 1110, 170, 'juke on');
    const box = prop('rink/breaker', 860, 610, 120, 'breaker');
    const lever = prop('rink/lever', 860, 612, 22, 'lever');
    const shade = ctx.add('', ctx.VW / 2, ctx.VH / 2, ctx.VW, ctx.VH, 'shade half');
    let music = true, power = true, trips = 0;
    const pan = callPanel(...PANEL, { live: false, dead: () => {
      if (!power) { ctx.wrong(pan.el); ctx.say('No power at all now. Check the fuse box?', 2400); return; }
      trip();
    } });
    function trip() {
      power = false; trips++;
      ctx.sfx('boop'); ctx.haptic('heavy');
      shade.classList.add('on'); lever.classList.add('down'); juke.classList.remove('on');
      ctx.say(trips === 1 ? 'Pop! The lights went. Too much going on?' : 'Pop again! The music AND the lift is too much.', 2600);
    }
    function reset() {
      if (power) { ctx.wiggle(box); return; }
      power = true; ctx.sfx('click'); lever.classList.remove('down'); shade.classList.remove('on');
      if (music) juke.classList.add('on');
      pan.live = !music;
    }
    function toggleMusic() {
      music = !music; ctx.sfx(music ? 'pad1' : 'click');
      juke.classList.toggle('on', music && power);
      pan.live = power && !music;
      if (!music) ctx.say('Ahh. Silence. How royal.', 1800);
    }
    ctx.tap(lever, reset); ctx.tap(box, reset); ctx.tap(juke, toggleMusic);
    return {
      nudge: () => (!power ? lever : music ? juke : pan.el),
      async solve() {
        if (!power) { await ctx.ghostTap(lever, reset); await ctx.wait(300); }
        if (music) { await ctx.ghostTap(juke, toggleMusic); await ctx.wait(300); }
        await pan.solve();
      },
    };
  };

  /* 15 Dusty Panel: four buttons under a layer of dust. Rub it clean; the one people use is shiny. */
  V.dust = (ctx, p) => {
    const { prop } = rig(ctx);
    const real = p.real != null ? p.real : 2;
    const quad = prop('rink/quad', 850, 800, 190, 'quad');
    const K = 190 / 311;
    const bpos = [[94, 117], [213, 117], [94, 225], [213, 225]];
    let clean = false, done = false;
    const btns = bpos.map(([bx, by], i) => {
      const [x, y] = PH.IMG(850 - 95 + bx * K, 800 - 355 * K / 2 + by * K);
      const b = ctx.add('', x, y, 26, 26, 'qbtn');
      ctx.tap(b, () => press(i));
      return b;
    });
    // dust layer: a canvas over the plate, erased where you rub
    const w = quad._w, h = quad._h;
    const cv = document.createElement('canvas'); cv.width = Math.round(w * 2); cv.height = Math.round(h * 2);
    const dust = ctx.add(cv, quad._x, quad._y, w, h, 'dust');
    const g = cv.getContext('2d');
    g.fillStyle = 'rgba(172,158,138,.86)'; g.fillRect(0, 0, cv.width, cv.height);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${120 + rnd() * 80 | 0},${110 + rnd() * 70 | 0},${95 + rnd() * 60 | 0},${0.25 + rnd() * 0.4})`; g.fillRect(rnd() * cv.width, rnd() * cv.height, 1 + rnd() * 4, 1 + rnd() * 4); }
    g.globalCompositeOperation = 'destination-out';
    const total = cv.width * cv.height;
    let rubbed = 0;
    function rub(x, y) {
      if (clean) return;
      const lx = (x - (dust._x - w / 2)) * 2, ly = (y - (dust._y - h / 2)) * 2;
      g.beginPath(); g.arc(lx, ly, 26, 0, Math.PI * 2); g.fill();
      rubbed++;
      if (rubbed % 12 === 0) { ctx.sfx('tap'); check(); }
    }
    function check() {
      const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0;
      for (let i = 3; i < d.length; i += 32) if (d[i] < 60) n++;
      if (n * 8 / total > 0.6) wipe();
    }
    function wipe() {
      if (clean) return; clean = true;
      dust.classList.add('gone'); ctx.after(500, () => dust.remove());
      btns[real].classList.add('shiny'); ctx.good(btns[real]);
      ctx.say('One of them is shiny. Someone uses that one!', 2400);
    }
    let rubbing = false;
    ctx.on(dust, 'pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); rubbing = true; const q = ctx.pt(e); rub(q.x, q.y); });
    ctx.on(dust, 'pointermove', (e) => { if (!rubbing && !(e.buttons & 1)) return; const q = ctx.pt(e); rub(q.x, q.y); });
    ctx.on(window, 'pointerup', () => { rubbing = false; });
    let taps = 0;
    ctx.on(dust, 'pointerup', () => { taps++; if (taps === 3 && !clean) ctx.say('Ew, dusty. Give it a good rub, darling.', 2400); });
    function press(i) {
      if (done) return;
      if (i !== real || !clean) { ctx.wrong(btns[i]); return; }
      done = true; btns[i].classList.add('lit'); ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor(); ctx.after(450, ctx.done);
    }
    return {
      nudge: () => (clean ? btns[real] : dust),
      async solve() {
        if (!clean) {
          await ctx.ghostTap(dust); await ctx.ghostTap(dust);
          wipe(); await ctx.wait(500);
        }
        await ctx.ghostTap(btns[real], () => press(real));
      },
    };
  };

  /* 16 Down the Drain: the button cap fell through the floor grate. The magnet on the wall is not decoration. */
  V.magnet = (ctx) => {
    const { prop, callPanel, inventory } = rig(ctx);
    const inv = inventory();
    const plate = prop('cover', ...PANEL, 120, 'deco');
    const grate = prop('rink/grate', 300, 1330, 210, 'grate');
    const mag = prop('rink/magnet', 200, 700, 96, 'wallMag');
    let magItem = null, cap = null, capItem = null, pan = null, fished = false;
    ctx.tap(plate, () => { if (!pan) { ctx.wrong(plate); ctx.say('The button is gone. It fell... down there?', 2400); } });
    ctx.tap(grate, () => { ctx.wiggle(grate); ctx.say(fished ? 'Nothing else down there.' : 'Something shiny down the drain. Out of reach.', 2200); });
    function takeMag() {
      if (magItem || fished) return;
      mag.remove(); magItem = inv.give('rink/magnet', { use: (x, y) => near(ctx, grate, x, y, 60, 40) && fish() });
    }
    ctx.tap(mag, takeMag);
    function fish() {
      fished = true; ctx.sfx('click'); ctx.haptic('light');
      cap = prop('button', 300, 1300, 48, 'cap drop');
      ctx.tap(cap, pickCap);
      ctx.say('Got it! Magnetic personality, like me.', 2200);
      return true;
    }
    function pickCap() {
      if (!cap) return; cap.remove(); cap = null;
      capItem = inv.give('retro/button', { use: (x, y) => near(ctx, plate, x, y, 40, 60) && place() });
    }
    function place() {
      plate.remove(); ctx.sfx('click');
      pan = callPanel(...PANEL);
      return true;
    }
    return {
      nudge: () => (pan ? pan.el : capItem || cap || (fished ? null : magItem || mag)),
      async solve() {
        if (!pan) {
          if (!fished) { if (!magItem) { await ctx.ghostTap(mag, takeMag); await ctx.wait(300); } await inv.put(magItem, grate, fish); await ctx.wait(300); }
          if (!capItem) { await ctx.ghostTap(cap, pickCap); await ctx.wait(300); }
          await inv.put(capItem, plate, place); await ctx.wait(300);
        }
        await pan.solve();
      },
    };
  };

  /* 17 Night Skate: the rink is dark. Pick up the torch and sweep the walls; the real button is low on the left. */
  V.night = (ctx, p) => {
    const { prop, callPanel } = rig(ctx);
    const spot = p.spot || [176, 1090];
    const pan = callPanel(...spot, { art: RINK, w: 76 });
    const shade = ctx.add('', ctx.VW / 2, ctx.VH / 2, ctx.VW, ctx.VH, 'shade on night');
    const torch = prop('rink/torch', 700, 1350, 120, 'torch');
    let beam = false, bx = 0, by = 0;
    const stage = document.getElementById('stage');
    function aim(x, y) {
      bx = x; by = y;
      const m = `radial-gradient(circle at ${x}px ${y}px, transparent 0, transparent 46px, #000 82px)`;
      shade.style.webkitMaskImage = m; shade.style.maskImage = m;
    }
    function take() {
      if (beam) return;
      beam = true; torch.remove(); ctx.sfx('click'); shade.classList.add('beam');
      const c = ctx.center(torch); aim(c.x, c.y - 60);
      ctx.say('Light! Now sweep it around, darling.', 2200);
    }
    ctx.tap(torch, take);
    ctx.on(stage, 'pointermove', (e) => { if (beam) { const q = ctx.pt(e); aim(q.x, q.y); } });
    ctx.on(stage, 'pointerdown', (e) => { if (beam) { const q = ctx.pt(e); aim(q.x, q.y); } }, true);
    const real = pan.press;
    pan.el.addEventListener('pointerdown', (e) => { if (!beam || !near(ctx, pan.el, bx, by, 70)) e.stopImmediatePropagation(); }, true);
    const finish = () => { shade.classList.remove('on'); };
    ctx.dispose(finish);
    let t = 0;
    ctx.on(stage, 'pointerdown', () => { if (!beam && ++t === 3) ctx.say('I cannot see a thing. Something glints on the floor...', 2600); });
    return {
      nudge: () => (beam ? pan.el : torch),
      async solve() {
        if (!beam) { await ctx.ghostTap(torch, take); await ctx.wait(300); }
        const c = ctx.center(pan.el); aim(c.x, c.y);
        await ctx.ghostTap(pan.el, () => real());
      },
    };
  };

  /* 18 Change Please: a token plate again, but only coins in the skate. Coin -> change machine -> token,
     and then the plate wants a long press. */
  V.change = (ctx, p) => {
    const { prop, inventory } = rig(ctx);
    const inv = inventory();
    const mach = prop('rink/changer', 215, 760, 130, 'changer');
    const skate = prop('rink/skate', 230, 1310, 210, 'skate');
    const h = holdPanel(ctx, prop, { x: PANEL[0], y: PANEL[1], w: 84, art: RINK, secs: p.secs || 1.6, live: false,
      dead: () => { ctx.wrong(h.el); ctx.say('Tokens only. My coins are no good here.', 2400); } });
    let coin = null, coinItem = null, tok = null, tokItem = null, step = 0;
    function tip() {
      if (step > 0) { ctx.wiggle(skate); return; }
      step = 1; ctx.sfx('click'); skate.classList.add('tipped');
      coin = prop('rink/coin', 350, 1380, 48, 'drop'); ctx.tap(coin, pickCoin);
    }
    function pickCoin() {
      if (!coin) return; coin.remove(); coin = null;
      coinItem = inv.give('rink/coin', { use: (x, y) => near(ctx, mach, x, y, 44, 70) && feed() });
    }
    ctx.tap(mach, () => { if (!tok) { ctx.wiggle(mach); ctx.say(step >= 2 ? 'Take the token, darling.' : 'Coins in, tokens out. Very modern.', 2000); } });
    function feed() {
      step = 2; ctx.sfx('click');
      ctx.after(400, () => { ctx.sfx('pop'); tok = prop('rink/token', 215, 846, 40, 'drop'); ctx.tap(tok, pickTok); });
      return true;
    }
    function pickTok() {
      if (!tok) return; tok.remove(); tok = null;
      tokItem = inv.give('rink/token', { use: (x, y) => near(ctx, h.el, x, y, 34, 60) && pay() });
    }
    function pay() { step = 3; h.live = true; ctx.sfx('click'); ctx.good(h.el, true); return true; }
    ctx.tap(skate, tip);
    return {
      nudge: () => (step >= 3 ? h.el : tokItem || tok || (step >= 2 ? mach : coinItem || coin || skate)),
      async solve() {
        if (step < 1) { await ctx.ghostTap(skate, tip); await ctx.wait(300); }
        if (step < 2) { if (!coinItem) { await ctx.ghostTap(coin, pickCoin); await ctx.wait(300); } await inv.put(coinItem, mach, feed); await ctx.wait(600); }
        if (step < 3) { while (!tok && !tokItem) await new Promise((r) => setTimeout(r, 20)); if (!tokItem) { await ctx.ghostTap(tok, pickTok); await ctx.wait(300); } await inv.put(tokItem, h.el, pay); await ctx.wait(300); }
        await h.solve();
      },
    };
  };

  /* 19 Heavy Doors: the doors jam again and are too heavy to pull. Tilt the phone: each leaf slides open
     with gravity and latches at the end. */
  V.heavy = (ctx) => {
    const { callPanel } = rig(ctx);
    const L = leaves(ctx);
    let jammed = false, tilt = 0;
    const latched = [false, false];
    const pan = callPanel(...PANEL, { live: false, dead: () => {
      if (jammed) { ctx.wiggle(pan.el); return; }
      jammed = true; ctx.sfx('good'); ctx.unlockDoor();
      pan.el.querySelector('img').src = R + 'panel-lit.webp'; pan.el.classList.add('lit');
      L.set(0, 0.05, true); L.set(1, 0.05, true);
      ctx.after(500, () => { ctx.sfx('boop'); ctx.haptic('heavy'); ctx.say('Stuck again. And these are HEAVY.', 2400); });
    } });
    const [x0, y0] = PH.IMG(392, 544), [x2, y1] = PH.IMG(680, 1204);
    const hit = ctx.add('', (x0 + x2) / 2, (y0 + y1) / 2, x2 - x0, y1 - y0, 'leafHit');
    let pulls = 0;
    ctx.drag(hit, { noMove: true, enabled: () => jammed, onEnd() {
      ctx.wiggle(hit); ctx.sfx('boop');
      ctx.say(++pulls === 1 ? 'Too heavy to pull. Let gravity do the work.' : 'Tip the whole tower, darling. Gently.', 2400);
    } });
    let slider = null;
    ctx.loop((dt) => {
      if (!jammed) return;
      if (!slider) slider = ctx.tiltSlider((g) => { tilt = g; });
      for (const i of [0, 1]) {
        if (latched[i]) continue;
        const dir = i ? 1 : -1; // left leaf opens when tilted left
        const v = tilt * dir * (ctx.fast ? 6 : 0.9) * dt;
        const p = Math.max(0.05, L.pos[i] + v);
        L.set(i, p);
        if (p >= 1) { latched[i] = true; ctx.sfx('click'); ctx.haptic('light'); if (latched[0] && latched[1]) ctx.after(300, ctx.done); else ctx.say('Click! It stays. Now the other one.', 2000); }
      }
    });
    return {
      nudge: () => (jammed ? document.querySelector('.tiltSlider') : pan.el),
      async solve() {
        if (!jammed) { await ctx.ghostTap(pan.el, () => pan.press()); await ctx.wait(700); }
        for (const g of [-1, 1]) {
          const i = g < 0 ? 0 : 1;
          tilt = g; while (!latched[i] && ctx.alive()) await new Promise((r) => setTimeout(r, ctx.fast ? 5 : 30));
          tilt = 0;
        }
      },
    };
  };

  M.lift = function (ctx, p) {
    const f = V[p.v];
    if (!f) { console.warn('lift: unknown variant', p.v); ctx.done(); return {}; }
    return f(ctx, p);
  };
})();
