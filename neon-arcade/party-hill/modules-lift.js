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
    hammer: [301, 137], glass: [227, 227], button: [155, 163], cover: [179, 254] };
  const PANEL = [800, 830]; // where the call plate hangs, right of the doors (image px)

  function rig(ctx) {
    const K = PH.IK;
    // add a prop centred on image point (ix, iy), iw image px wide
    function prop(name, ix, iy, iw, cls) {
      const [w0, h0] = SZ[name]; const w = iw * K, h = iw * h0 / w0 * K;
      const [x, y] = PH.IMG(ix, iy);
      const el = ctx.add(`<img src="${R}${name}.webp" alt="" draggable="false">`, x, y, w, h, 'rp ' + (cls || ''));
      el.dataset.ph = name;
      return el;
    }
    // the call plate: press() lights it and finishes the step
    function callPanel(ix, iy, o) {
      o = o || {};
      const el = prop('panel', ix, iy, o.w || 108, 'panel ' + (o.cls || ''));
      let live = o.live !== false, pressed = false;
      const api = {
        el,
        set live(v) { live = v; }, get live() { return live; },
        press() {
          if (pressed) return;
          if (!live) { if (o.dead) o.dead(); else ctx.wrong(el); return; }
          pressed = true;
          el.querySelector('img').src = R + 'panel-lit.webp';
          el.classList.add('lit');
          ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor();
          ctx.after(450, ctx.done);
        },
        async solve() { await ctx.ghostTap(el, () => api.press()); },
      };
      ctx.tap(el, () => api.press());
      return api;
    }
    return { prop, callPanel };
  }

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

  M.lift = function (ctx, p) {
    const f = V[p.v];
    if (!f) { console.warn('lift: unknown variant', p.v); ctx.done(); return {}; }
    return f(ctx, p);
  };
})();
