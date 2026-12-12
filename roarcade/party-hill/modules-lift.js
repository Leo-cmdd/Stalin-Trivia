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
    'rink/torch': [270, 105], 'rink/lever': [66, 400], 'rink/changer': [220, 404], 'rink/coin': [198, 201], 'rink/quad': [311, 355],
    // District 3, Karaoke Club (party-hill/karaoke/)
    'karaoke/plate': [94, 283], 'karaoke/plate-lit': [94, 283], 'karaoke/socket': [127, 132], 'karaoke/plug': [146, 224],
    'karaoke/tv': [272, 194], 'karaoke/knob': [202, 209], 'karaoke/mic': [89, 296], 'karaoke/spot': [260, 207], 'karaoke/sensor': [144, 155] };
  const PANEL = [810, 830]; // where the call plate hangs, right of the doors (image px)
  const PW = 156, RW = 120; // call plate widths (image px): 1.45x the first cut, so they read on a phone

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
      const el = prop(art[0], ix, iy, o.w || PW, 'panel ' + (o.cls || ''));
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
          ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor(); ctx.good(el, true);
          ctx.after(450, ctx.done);
        },
        async solve() { await ctx.ghostTap(el, () => api.press()); },
      };
      ctx.tap(el, () => api.press());
      return api;
    }
    return { prop, callPanel, inventory: () => inventory(ctx, prop) };
  }

  /* Inventory: a labelled tray of 3 slots in the top-right corner. give() flies a prop into the next slot.
     Use an item by dragging it onto something in the room, or tap it (it glows) and then tap the target.
     o.use(x, y) returns true when the item was used up; otherwise it goes back to its slot. */
  function inventory(ctx, prop) {
    const SL = 3, sw = 46, y = 30, x0 = ctx.VW - 12 - sw * SL / 2;
    ctx.add('<b>BAG</b><i></i><i></i><i></i>', x0, y, sw * SL + 8, sw + 6, 'inv');
    const slots = [];
    const slotX = (i) => x0 - sw * (SL - 1) / 2 + i * sw;
    let sel = null;
    const stage = document.getElementById('stage');
    function deselect() { if (sel) sel.classList.remove('sel'); sel = null; }
    // tap-then-target: the next tap in the room tries the selected item there
    ctx.on(stage, 'pointerdown', (e) => {
      if (!sel || !ctx.alive()) return;
      if (e.target.closest && e.target.closest('.item')) return;
      const q = ctx.pt(e), el = sel; deselect();
      if (el._use && el._use(q.x, q.y, el)) { e.stopPropagation(); e.preventDefault(); api.take(el); }
      else { ctx.wiggle(el); ctx.say('Not there, darling.', 1400); }
    }, true);
    const api = {
      items: slots,
      give(name, o) {
        o = o || {};
        const i = slots.findIndex((s) => !s); const k = i < 0 ? slots.length : i;
        if (k >= SL) return null;
        const from = o.from ? ctx.center(o.from) : null;
        const el = ctx.add(`<img src="party-hill/${name}.webp" alt="" draggable="false">`, from ? from.x : slotX(k), from ? from.y : y, o.w || 34, o.h || 34, 'rp item');
        el.dataset.ph = name.replace('rink/', '').replace('retro/', '');
        el._use = o.use;
        slots[k] = el; el._slot = k;
        ctx.sfx('pop'); ctx.progress();
        if (from && !ctx.fast) { el.classList.add('fly'); requestAnimationFrame(() => requestAnimationFrame(() => { ctx.move(el, slotX(k), y); setTimeout(() => el.classList.remove('fly'), 500); })); }
        else { ctx.move(el, slotX(k), y); el.classList.add('got'); }
        ctx.drag(el, {
          quiet: true,
          onStart() { deselect(); },
          onEnd(px, py) {
            if (Math.hypot(px - slotX(el._slot), py - y) < 10) { ctx.move(el, slotX(el._slot), y); sel = el; el.classList.add('sel'); ctx.sfx('tap'); return; }
            if (o.use && o.use(px, py, el)) { api.take(el); return; }
            ctx.move(el, slotX(el._slot), y);
          },
        });
        return el;
      },
      take(el) { slots[el._slot] = null; if (sel === el) sel = null; el.remove(); },
      // ghost: drag an item onto a target element, then call use
      async put(el, target, use) { const c = ctx.center(target); await ctx.ghostDrag(el, c.x, c.y); if (use()) api.take(el); },
    };
    return api;
  }
  const near = (ctx, el, x, y, rx, ry) => { const c = ctx.center(el); return Math.abs(x - c.x) < rx && Math.abs(y - c.y) < (ry || rx); };
  const RINK = ['rink/plate', 'rink/plate-lit'];

  const V = {};

  /* 1 Hello Button: it's right there. The paw points at it until you press it. */
  V.hello = (ctx) => {
    const { callPanel } = rig(ctx);
    const pan = callPanel(...PANEL);
    if (!ctx.solving) ctx.after(1500, () => ctx.ghostPoint(pan.el));
    return { nudge: () => pan.el, solve: () => pan.solve() };
  };

  /* 2 Behind the Picture: no button; the crooked picture hides it. Drag it aside. */
  V.picture = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const P2 = [835, 840];
    const pan = callPanel(...P2, { w: 124 });
    const pic = prop('picture', P2[0], P2[1] - 4, 270, 'crooked');
    let moved = false;
    const home = { x: pic._x, y: pic._y };
    ctx.tap(pan.el, () => {}); // (covered until the picture moves)
    ctx.drag(pic, {
      enabled: () => !moved,
      onEnd(x, y) {
        const d = Math.hypot(x - home.x, y - home.y);
        if (d > 30) { moved = true; pic.classList.add('aside'); ctx.move(pic, home.x - 8, home.y + 96); ctx.sfx('whoosh'); ctx.good(pan.el); ctx.say('Ooh, a secret button. How royal.', 2200); }
        else { ctx.move(pic, home.x, home.y); ctx.wiggle(pic); ctx.say('It moves! Slide it right off the wall, darling.', 2200); }
      },
    });
    return {
      nudge: () => (moved ? pan.el : pic),
      async solve() {
        if (!moved) { await ctx.ghostDrag(pic, home.x - 8, home.y + 96); moved = true; pic.classList.add('aside'); ctx.good(pan.el, true); await ctx.wait(300); }
        await pan.solve();
      },
    };
  };

  /* 3 Loose Plate: a blank brass plate hangs crooked over the button. Shake it off. */
  V.loose = (ctx, p) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL);
    const cov = prop('cover', PANEL[0], PANEL[1], 222, 'cover tilt1');
    const need = p.shakes || 3;
    let n = 0;
    ctx.tap(cov, () => { if (n >= need) return; ctx.wrong(cov); ctx.sfx('click'); if (S1(cov)) ctx.say('It rattles... it is loose! Shake the phone, darling.', 2600); });
    function shake() {
      if (n >= need) return;
      n++; ctx.sfx('click'); ctx.haptic('light'); ctx.wiggle(cov); ctx.progress();
      cov.classList.remove('tilt1', 'tilt2'); cov.classList.add(n === 1 ? 'tilt1' : 'tilt2');
      if (n < need) ctx.say(n === 1 ? 'It wobbled! Again!' : 'Almost! One more!', 1400);
      if (n >= need) { cov.classList.add('fall'); ctx.sfx('whoosh'); ctx.after(700, () => cov.remove()); ctx.good(pan.el, true); ctx.say('Clatter! There it is.', 1800); }
    }
    ctx.shakeButton(shake);
    return {
      nudge: () => (n >= need ? pan.el : document.querySelector('.shakeBtn')),
      async solve() { while (n < need) { shake(); await ctx.wait(260); } await ctx.wait(700); await pan.solve(); },
    };
  };
  const S1 = (el) => { el._t = (el._t || 0) + 1; return el._t === 1; };

  /* 4 Hammer Time: the button is behind glass. The hammer sticks out of the plant pot. */
  V.hammer = (ctx) => {
    const { prop, callPanel, inventory } = rig(ctx);
    const inv = inventory();
    const pan = callPanel(...PANEL, { live: false, dead: () => { ctx.wrong(glass); } });
    const glass = prop('glass', PANEL[0], PANEL[1], 250, 'glass');
    const peek = prop('hammer', 935, 1025, 240, 'hammerPeek'); // the handle sticks out of the pot
    const plant = prop('plant', 870, 1170, 300, 'plant');
    let ham = null, item = null, broken = false;
    ctx.tap(glass, () => { if (!broken) { ctx.wrong(glass); } });
    function takeHammer() {
      if (ham || item || broken) { ctx.wiggle(plant); return; }
      ctx.sfx('pop'); ctx.wiggle(plant);
      ham = true; peek.remove();
      item = inv.give('retro/hammer', { from: peek, w: 40, h: 18, use: (x, y) => near(ctx, glass, x, y, 50, 60) && smash() });
      ctx.say('A hammer! Now, where is something to break?', 2400);
    }
    function smash() {
      if (broken) return false;
      broken = true; pan.live = true; ctx.progress();
      ctx.sfx('boop'); ctx.haptic('heavy');
      const g = ctx.center(glass); ctx.burst(g.x, g.y, 18, ['#e8f6f2', '#bfe3dc', '#ffffff', '#d9c27a']);
      glass.remove();
      ctx.say('Smashing! Literally. Now press it.', 2000);
      return true;
    }
    ctx.tap(plant, takeHammer); ctx.tap(peek, takeHammer);
    return {
      nudge: () => (broken ? pan.el : item ? glass : peek),
      async solve() {
        if (!item && !broken) { await ctx.ghostTap(plant, takeHammer); await ctx.wait(500); }
        if (!broken) { await inv.put(item, glass, smash); await ctx.wait(400); }
        await pan.solve();
      },
    };
  };

  /* 5 Lights Out: the plate by the doors is a fake. The big switch box turns the lights off,
     and the real button glows on the other wall. */
  V.dark = (ctx) => {
    const { prop } = rig(ctx);
    const fake = prop('panel', ...PANEL, PW, 'fake');
    let dark = false, done = false;
    ctx.tap(fake, () => { if (dark) return; ctx.wrong(fake); ctx.say('Click. Nothing. This one is a FAKE!', 2400); });
    const box = prop('rink/breaker', 930, 572, 128, 'breaker');
    const lever = prop('rink/lever', 930, 574, 23, 'lever');
    const shade = ctx.shade();
    const real = prop('panel-lit', 196, 820, PW, 'glow');
    function lightsOff() {
      if (dark) { if (!done) ctx.say('Over there! The glowing one.', 1600); return; }
      dark = true; ctx.progress();
      ctx.sfx('clunk'); ctx.haptic('medium'); lever.classList.add('down');
      shade.classList.add('on'); real.classList.add('on');
      ctx.after(600, () => ctx.say('Lights off... and look, something glows on the left wall!', 2600));
    }
    ctx.tap(box, lightsOff); ctx.tap(lever, lightsOff);
    function pressReal() {
      if (!dark || done) return;
      done = true; ctx.sfx('good'); ctx.unlockDoor(); ctx.good(real);
      ctx.after(350, () => { shade.classList.remove('on'); lever.classList.remove('down'); ctx.after(350, ctx.done); });
    }
    ctx.tap(real, pressReal);
    return {
      nudge: () => (dark ? real : box),
      async solve() {
        if (!dark) { await ctx.ghostTap(box, lightsOff); await ctx.wait(500); }
        await ctx.ghostTap(real, pressReal);
      },
    };
  };

  /* 6 Upside Down: the plate and the picture hang upside down. Turn the phone over, then press. */
  V.upside = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    prop('picture', 220, 760, 230, 'deco flipped');
    let flipped = false;
    const pan = callPanel(...PANEL, { live: false, cls: 'flipped', dead: () => { ctx.wrong(pan.el); ctx.say('Wrong way up! Turn the whole phone over, darling.', 2600); } });
    const room = document.getElementById('room');
    function flip(src, on) {
      const want = src === 'device' ? !!on : !flipped;
      if (want === flipped) return;
      flipped = want; pan.live = flipped;
      room.classList.toggle('flipped', flipped);
      ctx.sfx('whoosh'); ctx.haptic('light');
      if (flipped) { ctx.progress(); ctx.say('Much better. Now press it!', 1800); }
    }
    ctx.rotateButton(flip);
    ctx.dispose(() => room.classList.remove('flipped'));
    return {
      nudge: () => (flipped ? pan.el : document.querySelector('.rotBtn')),
      async solve() { if (!flipped) { flip('button'); await ctx.wait(700); } await pan.solve(); },
    };
  };

  /* 7 Copy the Tune: three coloured buttons blink a little tune on their own. Play it back. */
  V.copy = (ctx, p) => {
    const { prop } = rig(ctx);
    const plate = prop('cover', PANEL[0], PANEL[1] + 6, 210, 'deco');
    const order = p.order || ['red', 'sea', 'sun'];
    const layout = p.layout || ['sun', 'red', 'sea'];
    const tone = { sun: 'pad1', red: 'pad2', sea: 'pad3' };
    let pos = 0, playing = false, lastIn = 0; const btns = {};
    layout.forEach((c, i) => {
      const b = prop('button', PANEL[0], PANEL[1] - 98 + i * 104, 96, 'cap c-' + c);
      btns[c] = b;
      ctx.tap(b, () => press(c));
    });
    const lightAll = (v) => Object.values(btns).forEach((x) => x.classList.toggle('on', v));
    async function demo() {
      if (playing || ctx.fast) return; playing = true;
      for (const c of order) { if (!ctx.alive() || pos > 0) break; btns[c].classList.add('on'); ctx.sfx(tone[c]); await ctx.wait(420); btns[c].classList.remove('on'); await ctx.wait(200); }
      playing = false;
    }
    ctx.after(1400, demo);
    ctx.every(4600, () => { if (pos === 0 && performance.now() - lastIn > 3000 && !ctx.solving) demo(); });
    function press(c) {
      if (pos >= order.length) return;
      lastIn = performance.now();
      const b = btns[c];
      if (c === order[pos]) {
        pos++; b.classList.add('on'); ctx.sfx(tone[c]); ctx.progress();
        if (pos === order.length) { ctx.unlockDoor(); ctx.good(plate); ctx.after(450, ctx.done); }
      } else {
        ctx.wrong(b); pos = 0; ctx.after(300, () => lightAll(false));
        ctx.after(1300, demo);
      }
    }
    return {
      nudge: () => btns[order[pos] || order[0]],
      clue() { demo(); },
      async solve() { pos = 0; lightAll(false); for (const c of order) await ctx.ghostTap(btns[c], () => press(c)); },
    };
  };

  /* 8 Runaway Button: the button cap rolled under the chair. Tilt to roll it out, drag it back. */
  V.tilt = (ctx) => {
    const { prop } = rig(ctx);
    const plate = prop('cover', ...PANEL, 170, 'deco');
    const K = PH.IK;
    const [, floorY] = PH.IMG(0, 1262);
    const capW = 84 * K;
    const [cx0] = PH.IMG(292, 0);
    const cap = prop('button', 292, 1262, 84, 'cap rolling');
    const chair = prop('chair', 175, 1130, 330, 'chair');
    const [chairRight] = PH.IMG(330, 0);
    let x = cx0, v = 0, tilt = 0, out = false, placed = false;
    ctx.tiltSlider((g) => { tilt = g; });
    ctx.loop((dt) => {
      if (out || placed) return;
      v += tilt * 260 * dt; v *= 0.96;
      x = Math.max(capW / 2, Math.min(ctx.VW - capW / 2, x + v * dt));
      ctx.move(cap, x, floorY);
      cap.style.transform = `rotate(${(x * 3) % 360}deg)`;
      if (x > chairRight + capW / 2) {
        out = true; ctx.sfx('good'); ctx.haptic('light'); cap.classList.add('free', 'drop'); ctx.progress();
        ctx.say('There it is! Drag it back onto the plate.', 2400);
      }
    });
    ctx.tap(chair, () => { ctx.wiggle(chair); if (!out) ctx.say('Something rolled under there... tip the phone to roll it out!', 2400); });
    ctx.tap(plate, () => { if (!placed) { ctx.wrong(plate); } });
    ctx.drag(cap, {
      quiet: true,
      enabled: () => out && !placed,
      onEnd(px, py) {
        const c = ctx.center(plate);
        if (Math.abs(px - c.x) < 44 && Math.abs(py - c.y) < 56) place();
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

  /* 9 Patience: the lift is already on its way; the dial bulbs light one by one. Any touch scares it off. */
  V.patience = (ctx, p) => {
    const { callPanel } = rig(ctx);
    const secs = p.secs || 8;
    const B = ctx.bulbs();
    let k = 0, arrived = false, tick = 0;
    const pan = callPanel(...PANEL, { live: false, dead: () => scare(pan.el, true) });
    function scare(where, panel) {
      if (arrived) return;
      if (k === 0 && panel) { ctx.wiggle(pan.el); ctx.say('Shh... listen. Something is coming. Watch above the doors.', 2600); }
      if (k > 0) { ctx.wrong(where); ctx.say(k > 3 ? 'Nooo, it was nearly here! Hands off, darling.' : 'Shh! You scared it back up.', 2400); }
      k = 0; B.set(0); clearInterval(tick); arm();
    }
    function arm() {
      clearInterval(tick);
      tick = ctx.every(ctx.fast ? 1 : secs * 1000 / 8, () => {
        if (arrived) return;
        k++; B.set(k); ctx.sfx('tick');
        if (k === 3) ctx.say('Ooh, the lights above the doors... it is coming!', 2400);
        if (k >= 8) arrive();
      });
    }
    function arrive() { arrived = true; clearInterval(tick); ctx.progress(); ctx.unlockDoor(); ctx.say('Ding! Patience is so regal.', 2000); ctx.after(500, ctx.done); }
    const stage = document.getElementById('stage');
    ctx.on(stage, 'pointerdown', (e) => scare(e.target.closest('.obj') || null));
    ctx.on(document.getElementById('porch'), 'pointerdown', (e) => { if (e.target.closest('.ctl')) scare(null); });
    ctx.after(1200, arm);
    ctx.dispose(() => clearInterval(tick));
    return {
      nudge: () => B.els[Math.min(7, k)],
      async solve() { ctx.ghostHide(); if (ctx.fast) { k = 8; B.set(8); arrive(); return; } while (!arrived && ctx.alive()) await new Promise((r) => setTimeout(r, 100)); },
    };
  };


  /* ================= District 2: Roller Rink (direction B, dusty rose + mustard, olive doors) ================= */

  /* 11 Token Please: the plate has a coin slot. The token hides in the roller skate. */
  V.token = (ctx) => {
    const { prop, callPanel, inventory } = rig(ctx);
    const inv = inventory();
    const pan = callPanel(...PANEL, { art: RINK, w: RW, live: false, dead: () => { ctx.wrong(pan.el); ctx.say('It wants paying, darling. See the coin slot?', 2400); } });
    const skate = prop('rink/skate', 250, 1290, 270, 'skate');
    let tok = null, floorTok = null, paid = false;
    function tip() {
      if (floorTok || tok || paid) { ctx.wiggle(skate); return; }
      ctx.sfx('click'); skate.classList.add('tipped');
      floorTok = prop('rink/token', 400, 1372, 74, 'drop');
      ctx.tap(floorTok, pick); ctx.progress();
      ctx.say('Something fell out of the skate! Pick it up.', 2200);
    }
    function pick() {
      if (!floorTok) return;
      const ft = floorTok; floorTok = null;
      tok = inv.give('rink/token', { from: ft, use: (x, y) => near(ctx, pan.el, x, y, 44, 70) && pay() });
      ft.remove(); ctx.say('Into the bag. Now pay the button: drag it to the slot.', 2600);
    }
    function pay() { paid = true; pan.live = true; ctx.sfx('click'); ctx.good(pan.el, true); ctx.say('Clink! Now press it.', 1800); return true; }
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
      ctx.after(500, () => { ctx.sfx('boop'); ctx.haptic('heavy'); ctx.say('Stuck! Grab a door and pull it open, darling.', 2600); });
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
      hits[i]._open = true; L.set(i, 1, true); ctx.sfx('whoosh'); opened++; ctx.progress();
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
    const el = prop(art[0], o.x, o.y, o.w || PW, 'panel hold');
    const glow = prop(art[1], o.x, o.y, o.w || PW, 'holdGlow');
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
      t0 = performance.now(); ctx.sfx('tap'); ctx.progress(); raf = requestAnimationFrame(tick);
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

  /* 14 Turn It Down: the jukebox is so loud the button dances on the wall and hops away from your finger.
     Stop the music and it settles. */
  V.music = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const juke = prop('rink/jukebox', 215, 1100, 230, 'juke on');
    let music = true, hops = 0;
    const pan = callPanel(...PANEL, { art: RINK, w: RW, cls: 'dance', live: false, dead: () => {
      hops++; ctx.wrong(pan.el); ctx.sfx('whoosh');
      pan.el.classList.remove('hop'); void pan.el.offsetWidth; pan.el.classList.add('hop');
      if (hops === 1) ctx.say('It hopped away! It cannot stop dancing to that music.', 2600);
    } });
    let beat = 0;
    ctx.every(460, () => { if (music && !ctx.fast) { ctx.sfx(++beat % 2 ? 'pad0' : 'pad2'); } });
    function stop() {
      if (!music) { ctx.wiggle(juke); return; }
      music = false; ctx.sfx('click'); ctx.progress();
      juke.classList.remove('on'); pan.el.classList.remove('dance'); pan.live = true;
      ctx.say('Ahh, silence. And the button sits still. Press it!', 2400);
    }
    ctx.tap(juke, stop);
    return {
      nudge: () => (music ? juke : pan.el),
      async solve() { if (music) { await ctx.ghostTap(juke, stop); await ctx.wait(400); } await pan.solve(); },
    };
  };

  /* 15 Dusty Panel: four buttons under a layer of dust. Rub it clean; the one people use is shiny. */
  V.dust = (ctx, p) => {
    const { prop } = rig(ctx);
    const real = p.real != null ? p.real : 2;
    const QW = 250;
    const quad = prop('rink/quad', 850, 800, QW, 'quad');
    const K = QW / 311;
    const bpos = [[94, 117], [213, 117], [94, 225], [213, 225]];
    let clean = false, done = false;
    const btns = bpos.map(([bx, by], i) => {
      const [x, y] = PH.IMG(850 - 95 + bx * K, 800 - 355 * K / 2 + by * K);
      const b = ctx.add('', x, y, 34, 34, 'qbtn');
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
      if (rubbed % 12 === 0) { ctx.sfx('tap'); ctx.progress(); check(); }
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
      ctx.say('Clean! One button is shiny and worn. Everyone presses that one.', 2600);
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
    const plate = prop('cover', ...PANEL, 170, 'deco');
    const grate = prop('rink/grate', 300, 1330, 270, 'grate');
    const mag = prop('rink/magnet', 200, 700, 130, 'wallMag');
    let magItem = null, cap = null, capItem = null, pan = null, fished = false;
    ctx.tap(plate, () => { if (!pan) { ctx.wrong(plate); ctx.say('The button is gone. It fell... down there?', 2400); } });
    ctx.tap(grate, () => { ctx.wiggle(grate); ctx.say(fished ? 'Nothing else down there.' : 'Something shiny down the drain. Out of reach.', 2200); });
    function takeMag() {
      if (magItem || fished) return;
      magItem = inv.give('rink/magnet', { from: mag, use: (x, y) => near(ctx, grate, x, y, 70, 50) && fish() }); mag.remove();
      ctx.say('A big magnet. What is shiny and out of reach?', 2400);
    }
    ctx.tap(mag, takeMag);
    function fish() {
      fished = true; ctx.sfx('click'); ctx.haptic('light');
      cap = prop('button', 300, 1290, 70, 'cap drop'); ctx.progress();
      ctx.tap(cap, pickCap);
      ctx.say('Got it! Magnetic personality, like me.', 2200);
      return true;
    }
    function pickCap() {
      if (!cap) return; const c0 = cap; cap = null;
      capItem = inv.give('retro/button', { from: c0, use: (x, y) => near(ctx, plate, x, y, 50, 70) && place() }); c0.remove();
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
    const pan = callPanel(...spot, { art: RINK, w: 104 });
    const shade = ctx.shade('on night');
    const torch = prop('rink/torch', 720, 1350, 170, 'torch');
    let beam = false, bx = 0, by = 0;
    const stage = document.getElementById('stage');
    function aim(x, y) {
      bx = x; by = y;
      const m = `radial-gradient(circle at ${x + ctx.VW}px ${y + ctx.VH}px, transparent 0, transparent 52px, #000 92px)`;
      shade.style.webkitMaskImage = m; shade.style.maskImage = m;
    }
    function take() {
      if (beam) return;
      beam = true; torch.remove(); ctx.sfx('click'); shade.classList.add('beam'); ctx.progress();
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
    ctx.on(stage, 'pointerdown', () => { if (!beam && ++t === 2) ctx.say('I cannot see a thing. Something glints on the floor...', 2600); });
    return {
      nudge: () => (beam ? pan.el : torch),
      async solve() {
        if (!beam) { await ctx.ghostTap(torch, take); await ctx.wait(300); }
        const c = ctx.center(pan.el); aim(c.x, c.y);
        await ctx.ghostTap(pan.el, () => real());
      },
    };
  };

  /* 18 Change Please: a token plate again, but the skate only holds a coin. The change machine swaps it. */
  V.change = (ctx) => {
    const { prop, callPanel, inventory } = rig(ctx);
    const inv = inventory();
    const mach = prop('rink/changer', 215, 760, 170, 'changer');
    const skate = prop('rink/skate', 250, 1290, 250, 'skate');
    const h = callPanel(...PANEL, { art: RINK, w: RW, live: false,
      dead: () => { ctx.wrong(h.el); ctx.say('Tokens only. Coins are no good here.', 2400); } });
    let coin = null, coinItem = null, tok = null, tokItem = null, step = 0;
    function tip() {
      if (step > 0) { ctx.wiggle(skate); return; }
      step = 1; ctx.sfx('click'); skate.classList.add('tipped'); ctx.progress();
      coin = prop('rink/coin', 390, 1380, 66, 'drop'); ctx.tap(coin, pickCoin);
    }
    function pickCoin() {
      if (!coin) return; const c0 = coin; coin = null;
      coinItem = inv.give('rink/coin', { from: c0, use: (x, y) => {
        if (near(ctx, mach, x, y, 54, 90)) return feed();
        if (near(ctx, h.el, x, y, 44, 70)) { ctx.wrong(h.el); ctx.say('A coin? The slot says TOKENS. Who swaps coins for tokens?', 2800); }
        return false;
      } }); c0.remove();
    }
    ctx.tap(mach, () => { if (!tok) { ctx.wiggle(mach); ctx.say(step >= 2 ? 'Take the token, darling.' : 'Coins in, tokens out. Very modern.', 2000); } });
    function feed() {
      step = 2; ctx.sfx('click'); ctx.progress();
      ctx.after(400, () => { ctx.sfx('pop'); tok = prop('rink/token', 215, 880, 58, 'drop'); ctx.tap(tok, pickTok); });
      return true;
    }
    function pickTok() {
      if (!tok) return; const t0 = tok; tok = null;
      tokItem = inv.give('rink/token', { from: t0, use: (x, y) => near(ctx, h.el, x, y, 44, 70) && pay() }); t0.remove();
    }
    function pay() { step = 3; h.live = true; ctx.sfx('click'); ctx.good(h.el, true); ctx.say('Clink! Press away.', 1600); return true; }
    ctx.tap(skate, tip);
    return {
      nudge: () => (step >= 3 ? h.el : tokItem || tok || (step >= 2 ? mach : coinItem ? mach : coin || skate)),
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
      ctx.after(500, () => { ctx.sfx('boop'); ctx.haptic('heavy'); ctx.say('Stuck again, and HEAVY. Tilt the phone left, then right!', 2800); });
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
        if (p >= 1) { latched[i] = true; ctx.progress(); ctx.sfx('click'); ctx.haptic('light'); if (latched[0] && latched[1]) ctx.after(300, ctx.done); else ctx.say('Click! It stays. Now the other one.', 2000); }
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

  /* ================= District 3: Karaoke Club (direction B, plum walls, coral stripe, teal doors) ================= */
  const KP = ['karaoke/plate', 'karaoke/plate-lit'], KW = 112;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // an SVG layer over the stage, for cables and light beams (no pointer events)
  function svgLayer(ctx) {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', `0 0 ${ctx.VW} ${ctx.VH}`); s.setAttribute('width', ctx.VW); s.setAttribute('height', ctx.VH);
    s.style.overflow = 'visible'; s.style.display = 'block';
    const el = ctx.add(s, ctx.VW / 2, ctx.VH / 2, ctx.VW, ctx.VH, 'ksvg');
    return { el, mk(tag, a) { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); s.appendChild(n); return n; } };
  }
  // a cable drawn from point a down to point b (b = the top of a plug)
  function cable(L) {
    const o = L.mk('path', { class: 'kco' }), c = L.mk('path', { class: 'kc' });
    return (a, b, bend) => {
      const k = bend || 0;
      const d = `M ${a.x} ${a.y} C ${a.x + k} ${a.y + 70}, ${b.x - k} ${b.y - 80}, ${b.x} ${b.y}`;
      o.setAttribute('d', d); c.setAttribute('d', d);
    };
  }
  const plugTop = (pl) => ({ x: pl._x - pl._w * 0.3, y: pl._y - pl._h * 0.47 });
  const plateBottom = (ctx, el) => { const c = ctx.center(el); return { x: c.x, y: c.y + el._h / 2 - 4 }; };
  const SOCKET = [930, 1062];

  /* 21 Unplugged: the plate is dead because its plug lies on the floor. Drag it into the wall socket. */
  V.plug = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => { ctx.wrong(pan.el); if (S1(pan.el)) ctx.say('Nothing. Not even a click. Is it plugged in?', 2400); } });
    const sock = prop('karaoke/socket', ...SOCKET, 96, 'socket');
    const L = svgLayer(ctx), wire = cable(L);
    const plug = prop('karaoke/plug', 745, 1340, 92, 'plug');
    const home = { x: plug._x, y: plug._y };
    let plugged = false;
    const draw = () => wire(plateBottom(ctx, pan.el), plugTop(plug), -30);
    draw();
    ctx.tap(sock, () => { if (!plugged) { ctx.wiggle(sock); ctx.say('An empty socket. Something wants plugging in...', 2200); } });
    function plugIn() {
      plugged = true; ctx.move(plug, sock._x + plug._w * 0.18, sock._y - 2); plug.classList.add('in'); draw();
      pan.live = true; ctx.sfx('clunk'); ctx.haptic('light'); ctx.good(pan.el, true);
      ctx.say('Plugged in! Now press it.', 1800);
    }
    ctx.drag(plug, {
      enabled: () => !plugged,
      onMove: draw,
      onEnd(x, y) {
        if (near(ctx, sock, x, y, 46, 46)) plugIn();
        else { ctx.move(plug, home.x, home.y); draw(); if (S1(plug)) ctx.say('Into the socket on the wall, darling.', 2000); }
      },
    });
    return {
      nudge: () => (plugged ? pan.el : plug),
      async solve() {
        if (!plugged) { await ctx.ghostDrag(plug, sock._x, sock._y); plugIn(); await ctx.wait(300); }
        await pan.solve();
      },
    };
  };

  // the karaoke TV on the left wall, with a screen layer for dots, words and the bouncing ball
  function karaokeTV(ctx, prop, html, cls, w) {
    const tv = prop('karaoke/tv', 215, 735, w || 330, 'tv');
    const scr = ctx.add(html + '<b class="ball"></b>', tv._x - tv._w * 0.09, tv._y - tv._h * 0.035, tv._w * 0.68, tv._h * 0.67, 'kscreen ' + (cls || ''));
    const ball = scr.querySelector('.ball');
    return {
      tv, scr,
      hop(i, n) { ball.classList.add('show'); ball.style.left = ((i + 0.5) / n * 100) + '%'; ball.classList.remove('hop'); void ball.offsetWidth; ball.classList.add('hop'); },
      hide() { ball.classList.remove('show'); },
    };
  }

  /* 22 Follow the Ball: three coloured caps, and the karaoke screen's bouncing ball hops over the colours in order. */
  V.ball = (ctx, p) => {
    const { prop } = rig(ctx);
    const layout = ['sun', 'red', 'sea'];
    const order = p.order || ['sea', 'sun', 'red'];
    const T = karaokeTV(ctx, prop, layout.map((c) => `<i class="d c-${c}"></i>`).join(''), 'dots');
    const dots = T.scr.querySelectorAll('.d');
    prop('cover', PANEL[0], PANEL[1] + 6, 210, 'deco');
    const tone = { sun: 'pad1', red: 'pad2', sea: 'pad3' };
    const btns = {};
    layout.forEach((c, i) => {
      const b = prop('button', PANEL[0], PANEL[1] - 98 + i * 104, 96, 'cap c-' + c);
      btns[c] = b; ctx.tap(b, () => press(c));
    });
    let pos = 0, playing = false;
    async function demo() {
      if (playing || ctx.fast) return; playing = true;
      for (const c of order) {
        if (!ctx.alive() || pos > 0) break;
        const i = layout.indexOf(c); T.hop(i, 3); dots[i].classList.add('on'); ctx.sfx('tick');
        await ctx.wait(620); dots[i].classList.remove('on');
      }
      T.hide(); playing = false;
    }
    ctx.after(1200, demo); ctx.every(4600, () => { if (pos === 0) demo(); });
    function press(c) {
      if (pos >= order.length) return;
      const b = btns[c];
      b.classList.add('on'); ctx.sfx(tone[c]); setTimeout(() => b.classList.remove('on'), 220);
      if (c === order[pos]) {
        pos++; ctx.progress();
        if (pos === order.length) { Object.values(btns).forEach((x) => x.classList.add('lit')); ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor(); ctx.after(450, ctx.done); }
      } else {
        pos = 0; ctx.wrong(b);
        if (S1(T.scr)) ctx.say('Watch the screen! The ball hops over the colours in order.', 2600);
        ctx.after(700, demo);
      }
    }
    return {
      nudge: () => btns[order[pos] || order[0]],
      clue() { demo(); },
      async solve() { for (const c of order.slice(pos)) { await ctx.ghostTap(btns[c], () => press(c)); await ctx.wait(200); } },
    };
  };

  /* 23 Applause, Please: the plate only works for a crowd. Clap fast to fill the applause meter before it drains. */
  V.applause = (ctx) => {
    const { callPanel } = rig(ctx);
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => { ctx.wrong(pan.el); if (S1(pan.el)) ctx.say('No applause, no lift. CLAP, darling!', 2400); } });
    const [mx, my] = PH.IMG(940, 830);
    const meter = ctx.add('<i></i><b>APPLAUSE</b>', mx, my, 26, 96, 'kmeter');
    const fill = meter.querySelector('i');
    let v = 0, full = false, said = false;
    function clap() {
      if (full) return;
      v = Math.min(1, v + 0.14); ctx.sfx(Math.random() < 0.5 ? 'tap' : 'click'); ctx.haptic('light'); ctx.progress();
      ctx.burst(meter._x, meter._y - 40 + (1 - v) * 40, 3, ['#ffd36a', '#ff7a59', '#ffffff']);
      if (!said && v > 0.4) { said = true; ctx.say('More! Faster! The crowd wants MORE!', 1800); }
      if (v >= 1) win();
    }
    function win() {
      full = true; v = 1; fill.style.height = '100%'; meter.classList.add('full');
      pan.live = true; ctx.sfx('win'); ctx.good(pan.el, true); ctx.confetti && ctx.confetti();
      ctx.say('What a crowd! Now press the button.', 2200);
    }
    const btn = ctx.control('<svg viewBox="0 0 32 32" width="30" height="30"><path d="M9 20 L15 9 a2 2 0 0 1 3.4 2 L14 19 M14 22 L21 11 a2 2 0 0 1 3.4 2 L18 22 a7 7 0 0 1 -11 -1 Z" fill="#ffd36a" stroke="#1a0f3a" stroke-width="2" stroke-linejoin="round"/><path d="M24 5 l1 -3 M28 8 l3 -1 M27 4 l2 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg><span>CLAP</span>', 'clapBtn gest');
    ctx.pressable(btn, () => { ctx.wiggle(btn); clap(); });
    ctx.tap(meter, clap);
    ctx.loop((dt) => { if (full) return; v = Math.max(0, v - (ctx.fast ? 0 : 0.26) * dt); fill.style.height = (v * 100) + '%'; });
    return {
      nudge: () => (full ? pan.el : btn),
      async solve() {
        if (!full) { if (ctx.fast) win(); else { await ctx.ghostTap(btn); while (!full && ctx.alive()) { clap(); await ctx.wait(90); } } await ctx.wait(400); }
        await pan.solve();
      },
    };
  };

  /* 24 Crank It Up: the bell is too quiet for the lift to hear. Turn the volume knob all the way up. */
  V.knob = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const knob = prop('karaoke/knob', 215, 760, 175, 'knob');
    const img = knob.querySelector('img');
    const bar = ctx.add('<i></i>'.repeat(8), knob._x, knob._y + knob._h / 2 + 12, knob._w * 1.15, 10, 'kvol');
    const segs = bar.querySelectorAll('i');
    let ang = -135, maxed = false, quiet = 0;
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => {
      quiet++; ctx.wrong(pan.el); ctx.sfx('tick');
      ctx.say(quiet === 1 ? 'ding... Did you hear that? Neither did the lift.' : 'Way too quiet. Turn the volume UP.', 2600);
    } });
    function set(a) {
      const prev = Math.floor((ang + 135) / 34);
      ang = clamp(a, -135, 135); img.style.transform = `rotate(${ang}deg)`;
      const n = Math.round((ang + 135) / 270 * 8);
      segs.forEach((s, i) => s.classList.toggle('on', i < n));
      if (Math.floor((ang + 135) / 34) !== prev) ctx.sfx('tick');
      if (ang >= 128 && !maxed) max();
    }
    function max() {
      maxed = true; set(135); pan.live = true; bar.classList.add('max'); ctx.progress(); ctx.good(knob, true);
      ctx.say('LOUD! Now the lift will hear it. Press!', 2000);
    }
    set(-135);
    const angleOf = (p) => { const c = ctx.center(knob); return Math.atan2(p.x - c.x, -(p.y - c.y)) * 180 / Math.PI; };
    let last = 0, turned = 0;
    ctx.drag(knob, {
      noMove: true, quiet: true, enabled: () => !maxed,
      onStart(p) { last = angleOf(p); turned = 0; },
      onMove(nx, ny, p) { const a = angleOf(p); let d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a; turned += Math.abs(d); set(ang + d); },
      onEnd() { if (turned < 6 && !maxed) { set(ang + 45); if (S1(knob)) ctx.say('Turn it! Round and round, clockwise.', 2000); } },
    });
    return {
      nudge: () => (maxed ? pan.el : knob),
      async solve() { if (!maxed) { await ctx.ghostTap(knob); set(135); await ctx.wait(400); } await pan.solve(); },
    };
  };

  /* 25 Spotlight: the button runs on light. Tilt to steer a spot of light onto the little eye above it. */
  V.spot = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => { ctx.wrong(pan.el); if (S1(pan.el)) ctx.say('It runs on light. See the little eye above it?', 2400); } });
    const eye = prop('karaoke/sensor', PANEL[0], 640, 104, 'sensor');
    const [, ey] = PH.IMG(0, 640);
    const dot = ctx.add('', PH.IMG(200, 0)[0], ey, 54, 54, 'kdot');
    let tilt = 0, hold = 0, lit = false;
    ctx.tiltSlider((g) => { tilt = g; });
    ctx.tap(eye, () => { if (!lit) { ctx.wiggle(eye); ctx.say('A little eye. It wants to see the light.', 2000); } });
    function light() {
      lit = true; eye.classList.add('lit'); dot.classList.add('gone'); pan.live = true;
      ctx.sfx('ding'); ctx.good(eye, true); ctx.say('Ping! The eye saw the light. Press the button!', 2200);
    }
    ctx.loop((dt) => {
      if (lit) return;
      const x = clamp(dot._x + tilt * 170 * dt, 16, ctx.VW - 16); ctx.move(dot, x, ey);
      const on = Math.abs(x - eye._x) < 16;
      hold = on ? hold + dt : Math.max(0, hold - dt * 2);
      eye.style.filter = hold > 0 ? `drop-shadow(0 0 ${4 + hold * 14}px #ffe28a)` : '';
      if (hold >= 0.8) light();
    });
    return {
      nudge: () => (lit ? pan.el : document.querySelector('.tiltSlider')),
      async solve() {
        if (!lit) {
          if (ctx.fast) { ctx.move(dot, eye._x, ey); light(); }
          else { tilt = 1; while (ctx.alive() && dot._x < eye._x - 4) await new Promise((r) => setTimeout(r, 20)); tilt = 0; while (!lit && ctx.alive()) await new Promise((r) => setTimeout(r, 50)); }
          await ctx.wait(300);
        }
        await pan.solve();
      },
    };
  };

  /* 26 Duet: two plates, one each side of the doors. One alone only lights for a moment. Press both together. */
  V.duet = (ctx) => {
    const { prop } = rig(ctx);
    const spots = [[214, PANEL[1]], PANEL];
    let won = false, alone = 0;
    const pl = spots.map(([x, y]) => {
      const el = prop(KP[0], x, y, KW, 'panel');
      const o = { el, on: false, t: 0 };
      ctx.tap(el, () => press(o));
      return o;
    });
    const show = (o, v) => { o.on = v; o.el.querySelector('img').src = 'party-hill/' + KP[v ? 1 : 0] + '.webp'; o.el.classList.toggle('lit', v); };
    function press(o) {
      if (won) return;
      clearTimeout(o.t); show(o, true); ctx.sfx('pad1'); ctx.progress();
      if (pl.every((q) => q.on)) { won = true; ctx.sfx('good'); ctx.haptic('medium'); ctx.unlockDoor(); pl.forEach((q) => ctx.good(q.el, true)); ctx.after(450, ctx.done); return; }
      o.t = setTimeout(() => {
        if (won || !ctx.alive()) return; show(o, false); ctx.sfx('boop'); alone++;
        if (alone === 1) ctx.say('It needs a partner! Both buttons at the same time.', 2600);
        else if (alone === 3) ctx.wrong(o.el);
      }, ctx.fast ? 2000 : 900);
    }
    ctx.dispose(() => pl.forEach((q) => clearTimeout(q.t)));
    return {
      nudge: () => pl[pl[0].on ? 1 : 0].el,
      async solve() { await ctx.ghostTap(pl[0].el, () => press(pl[0])); press(pl[1]); },
    };
  };

  /* 27 On the Beat: the plate only listens on the beat. The karaoke ball bounces along the words; press when it
     lands on LIFT (the plate glows on that beat). */
  V.beat = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const words = ['LA', 'LA', 'LIFT', 'LA'], gold = 2;
    const T = karaokeTV(ctx, prop, words.map((w, i) => `<span class="${i === gold ? 'g' : ''}">${w}</span>`).join(''), 'words', 380);
    const spans = T.scr.querySelectorAll('span');
    let misses = 0;
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => {
      misses++; ctx.wrong(pan.el);
      ctx.say(misses === 1 ? 'Off beat! Press when the ball lands on LIFT.' : 'Wait for the glow... NOW!', 2200);
    } });
    let i = -1;
    ctx.every(600, () => {
      i = (i + 1) % words.length; T.hop(i, words.length);
      spans.forEach((s, k) => s.classList.toggle('on', k === i));
      const on = i === gold; pan.live = on; pan.el.classList.toggle('beat', on);
      ctx.sfx(on ? 'pad2' : 'tick');
    });
    return {
      nudge: () => pan.el,
      async solve() { await ctx.ghostTap(pan.el, () => { pan.live = true; pan.press(); }); },
    };
  };

  /* 28 Tangled Cables: three plugs on the floor, one socket. Follow the button's cable to the right plug.
     A wrong plug switches on the TV or the spotlight instead, then pops out. */
  V.cables = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => { ctx.wrong(pan.el); if (S1(pan.el)) ctx.say('No power. Which of those plugs is mine?', 2400); } });
    const tv = prop('karaoke/tv', 215, 735, 280, 'tv');
    const spot = prop('karaoke/spot', 930, 470, 150, 'spot');
    const sock = prop('karaoke/socket', ...SOCKET, 96, 'socket');
    const L = svgLayer(ctx);
    const starts = {
      pan: () => plateBottom(ctx, pan.el),
      tv: () => ({ x: tv._x + 6, y: tv._y + tv._h / 2 - 3 }),
      spot: () => ({ x: spot._x + spot._w * 0.32, y: spot._y - spot._h * 0.05 }),
    };
    // plug homes (image px), left to right; the button's cable runs to the far-left one
    const homes = [[330, 1335, 'pan', 60], [520, 1370, 'spot', -50], [705, 1335, 'tv', 70]];
    const plugs = homes.map(([x, y, dev, bend]) => {
      const el = prop('karaoke/plug', x, y, 84, 'plug');
      const o = { el, dev, bend, home: { x: el._x, y: el._y }, wire: cable(L), busy: false };
      o.draw = () => o.wire(starts[dev](), plugTop(el), bend);
      o.draw();
      ctx.drag(el, { enabled: () => !done && !o.busy, onMove: o.draw, onEnd(px, py) { if (near(ctx, sock, px, py, 46, 46)) plugIn(o); else back(o); } });
      return o;
    });
    let done = false;
    function back(o) { ctx.move(o.el, o.home.x, o.home.y); o.el.classList.remove('in'); o.draw(); }
    function plugIn(o) {
      ctx.move(o.el, sock._x + o.el._w * 0.18, sock._y - 2); o.el.classList.add('in'); o.draw(); ctx.sfx('clunk');
      if (o.dev === 'pan') { done = true; pan.live = true; ctx.good(pan.el, true); ctx.say('That is the one! Press it.', 1800); return; }
      o.busy = true;
      const dev = o.dev === 'tv' ? tv : spot; dev.classList.add('on'); ctx.wrong(o.el);
      ctx.say(o.dev === 'tv' ? 'That switched on the TV. Wrong cable!' : 'That lit the spotlight. Not the lift!', 2200);
      ctx.after(1300, () => { dev.classList.remove('on'); o.busy = false; back(o); });
    }
    return {
      nudge: () => (done ? pan.el : plugs[0].el),
      async solve() { if (!done) { await ctx.ghostDrag(plugs[0].el, sock._x, sock._y); plugIn(plugs[0]); await ctx.wait(300); } await pan.solve(); },
    };
  };

  /* 29 Stage Fright: the spotlight shines right on the plate and the shy button ducks away from your finger.
     Swing the spotlight onto the microphone (it loves attention), then press. */
  V.shy = (ctx) => {
    const { prop, callPanel } = rig(ctx);
    const mic = prop('karaoke/mic', 290, 1250, 74, 'mic');
    const spot = prop('karaoke/spot', 945, 500, 160, 'spot on');
    const L = svgLayer(ctx);
    const beam = L.mk('polygon', { class: 'kbeam' }), pool = L.mk('ellipse', { class: 'kpool', rx: 34, ry: 12 });
    let swung = false, ducks = 0;
    const pan = callPanel(...PANEL, { art: KP, w: KW, live: false, dead: () => {
      ducks++; ctx.wrong(pan.el); ctx.sfx('whoosh');
      pan.el.classList.remove('duck'); void pan.el.offsetWidth; pan.el.classList.add('duck');
      if (ducks === 1) ctx.say('It ducked! Too much spotlight. The poor thing has stage fright.', 2600);
    } });
    const mouth = () => ({ x: spot._x - spot._w * 0.34, y: spot._y + spot._h * 0.32 });
    let tgt = ctx.center(pan.el);
    function draw() {
      const m = mouth(), r = 34;
      beam.setAttribute('points', `${m.x - 6},${m.y - 6} ${m.x + 8},${m.y + 6} ${tgt.x + r},${tgt.y} ${tgt.x - r},${tgt.y}`);
      pool.setAttribute('cx', tgt.x); pool.setAttribute('cy', tgt.y);
    }
    draw();
    function swing() {
      if (swung) { ctx.wiggle(spot); return; }
      swung = true; ctx.sfx('click'); spot.querySelector('img').style.transform = 'rotate(-28deg)';
      const a = { ...tgt }, b = ctx.center(mic), t0 = performance.now(), D = ctx.fast ? 1 : 600;
      ctx.loop(() => { const k = Math.min(1, (performance.now() - t0) / D); tgt = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; draw(); });
      pan.live = true; ctx.progress(); mic.classList.add('star');
      ctx.say('There. The mic loves attention, and the button can relax. Press it!', 2600);
    }
    ctx.tap(spot, swing);
    ctx.drag(mic, { noMove: true, quiet: true, onEnd() { ctx.wiggle(mic); if (!swung && S1(mic)) ctx.say('Now THIS one wants to be in the spotlight.', 2200); } });
    return {
      nudge: () => (swung ? pan.el : spot),
      async solve() { if (!swung) { await ctx.ghostTap(spot, swing); await ctx.wait(700); } await pan.solve(); },
    };
  };

  M.lift = function (ctx, p) {
    const f = V[p.v];
    if (!f) { console.warn('lift: unknown variant', p.v); ctx.done(); return {}; }
    return f(ctx, p);
  };
})();
