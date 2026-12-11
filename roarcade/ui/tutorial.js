/* Roarcade first-play tutorial: before a game starts for the first time, King Leo shows the moves with a pointing paw.
   3 short steps per game, tap anywhere for the next one. Shown once per game; the "?" on the start card replays it. */
(function () {
  'use strict';
  var s = document.currentScript, base = s && s.src ? s.src.replace(/tutorial\.js(\?.*)?$/, '') : 'ui/';
  var page = (location.pathname.split('/').pop() || '').replace('.html', '');
  // a: tap | hold | drag (from x,y to x2,y2) | none ; positions in % of the screen
  var T = {
    'slip-lines': { start: '#playBtn', steps: [
      { a: 'tap', x: 50, y: 52, t: 'Tap a line' },
      { a: 'drag', x: 50, y: 52, x2: 50, y2: 22, t: 'It slides out the way its arrow points' },
      { a: 'none', icon: 'heart', t: 'Blocked? You lose a heart. Clear every line!' } ] },
    'brick-blitz': { start: '#playBtn', steps: [
      { a: 'drag', x: 50, y: 82, x2: 30, y2: 45, t: 'Drag to aim' },
      { a: 'tap', x: 30, y: 45, t: 'Let go to fire every ball' },
      { a: 'none', icon: 'bolt', t: 'Break bricks before they reach the red line. Beat the clock!' } ] },
    'river-run': { start: '#playBtn', steps: [
      { a: 'drag', x: 38, y: 76, x2: 62, y2: 76, back: 1, t: 'Drag anywhere to steer. One thumb!' },
      { a: 'none', icon: 'flame', t: 'Line up with an enemy: your jet fires by itself' },
      { a: 'none', icon: 'bolt', t: 'Fly over green fuel strips and grab ammo boxes' } ] },
    'morro-bootcamp': { start: '#playBtn', steps: [
      { a: 'tap', x: 55, y: 45, t: 'Tap a suspect to fire' },
      { a: 'none', icon: 'lock', t: "Blue boards are civilians. Don't paint them!" },
      { a: 'tap', x: 22, y: 88, t: 'Out of paint? Tap RELOAD' } ] },
    'smash-fest': { start: '#playBtn', steps: [
      { a: 'drag', x: 50, y: 62, x2: 38, y2: 44, t: 'Drag to aim. The dots show the flight' },
      { a: 'tap', x: 38, y: 44, t: 'Let go to fire' },
      { a: 'none', icon: 'trophy', t: 'Knock every can off the stand' } ] },
    'party-hill': { start: '.mnode', after: 1100, steps: [
      { a: 'tap', x: 50, y: 50, t: 'Tap things in the room' },
      { a: 'none', icon: 'star', t: 'Find the clues and solve the puzzle' },
      { a: 'tap', x: 88, y: 7, t: 'Stuck? Tap the bulb for a hint' } ] }
  };
  var G = T[page]; if (!G) return;
  var KEY = 'na_tut_' + page;
  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } }
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent =
    '.tut-on .overlay,.tut-on .u-x{visibility:hidden!important}.tut{position:fixed;inset:0;z-index:9000;background:rgba(18,6,42,.45);touch-action:none;animation:tutIn .25s ease}' +
    '@keyframes tutIn{from{opacity:0}}' +
    '.tut .coach{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;align-items:flex-end;gap:8px}' +
    '.tut .coach img.lh{width:92px;height:92px;flex:none;object-fit:contain;filter:drop-shadow(0 4px 0 rgba(26,8,48,.6))}' +
    '.tut .say{position:relative;flex:1;margin-bottom:22px;padding:12px 14px;border-radius:18px 18px 18px 4px;background:#fff;border:3px solid #2a0e3f;box-shadow:0 5px 0 #2a0e3f;' +
    'font:400 21px/1.15 "Lilita One",Rubik,sans-serif;color:#2a0e3f;letter-spacing:.01em}' +
    '.tut .say .ic{width:30px;height:30px;vertical-align:-7px;margin-right:6px}' +
    '.tut.top .coach{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 50px)}.tut.top .say{border-radius:18px 18px 18px 4px}.tut .dots{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 18px);display:flex;justify-content:center;gap:8px}' +
    '.tut .dots i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.3);border:2px solid #2a0e3f}.tut .dots i.on{background:#ffd84a}' +
    '.tut .skip{position:absolute;right:14px;top:calc(env(safe-area-inset-top,0px) + 10px);padding:8px 14px;border:0;background:none;color:#fff;font:400 16px "Lilita One",sans-serif;opacity:.8;-webkit-text-stroke:3px #2a0e3f;paint-order:stroke fill}' +
    '.tut .next{position:absolute;right:20px;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);font:800 12px Rubik,sans-serif;color:#e4d8ff;opacity:.85}' +
    '.tut .spot{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:radial-gradient(circle,rgba(255,216,74,.35),rgba(255,216,74,0) 70%);pointer-events:none}' +
    '.tut .hand{position:absolute;width:78px;height:auto;margin:-4px 0 0 -6px;pointer-events:none;filter:drop-shadow(0 6px 0 rgba(26,8,48,.5));transform-origin:8% 3%}' +
    '.tut .ring{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:4px solid #fff;opacity:0;pointer-events:none}' +
    '.tut.a-tap .hand{animation:tTap 1.2s ease-in-out infinite}.tut.a-tap .ring{animation:tRing 1.2s ease-out infinite}' +
    '@keyframes tTap{0%,100%{transform:translateY(14px)}35%,50%{transform:translateY(0) scale(.92)}}' +
    '@keyframes tRing{0%,30%{opacity:0;transform:scale(.4)}40%{opacity:1}90%,100%{opacity:0;transform:scale(1.5)}}' +
    '.tut.a-hold .hand{animation:tHold 1.6s ease-in-out infinite}.tut.a-hold .ring{animation:tHoldR 1.6s linear infinite}' +
    '@keyframes tHold{0%,100%{transform:translateY(14px)}15%,85%{transform:translateY(0) scale(.92)}}' +
    '@keyframes tHoldR{0%,15%{opacity:0;transform:scale(.4)}20%{opacity:1;transform:scale(.6)}25%,45%,65%{opacity:1;transform:scale(1.1)}35%,55%,75%{opacity:.6;transform:scale(.8)}85%,100%{opacity:0}}' +
    '.tut.a-drag .hand{animation:tDrag 1.8s ease-in-out infinite}' +
    '@keyframes tDrag{0%{transform:translate(0,14px);opacity:0}12%{transform:translate(0,0) scale(.92);opacity:1}70%{transform:translate(var(--dx),var(--dy)) scale(.92);opacity:1}90%,100%{transform:translate(var(--dx),var(--dy));opacity:0}}' +
    '.tut.a-drag.back .hand{animation:tDragB 1.6s ease-in-out infinite}' +
    '@keyframes tDragB{0%,100%{transform:translate(0,0) scale(.92)}50%{transform:translate(var(--dx),var(--dy)) scale(.92)}}' +
    '.tut .trail{position:absolute;height:6px;border-radius:3px;background:repeating-linear-gradient(90deg,#fff 0 10px,transparent 10px 18px);opacity:.7;transform-origin:0 50%;pointer-events:none}' +
    '.tut.a-none .hand,.tut.a-none .ring,.tut.a-none .spot{display:none}' +
    '@media (prefers-reduced-motion:reduce){.tut .hand,.tut .ring{animation:none!important}}';
  document.head.appendChild(css);

  function show(done) {
    var i = 0, el = document.createElement('div');
    function ki(n) { return '<img class="ic" src="' + base + 'kit/' + n + '.webp" alt="">'; }
    function draw() {
      var st = G.steps[i], W = innerWidth, H = innerHeight, x = st.x * W / 100, y = st.y * H / 100;
      el.className = 'tut a-' + st.a + (st.back ? ' back' : '') + (st.a !== 'none' && (st.y2 || st.y) > 66 ? ' top' : '');
      var trail = '';
      if (st.a === 'drag') { var dx = (st.x2 - st.x) * W / 100, dy = (st.y2 - st.y) * H / 100;
        el.style.setProperty('--dx', dx + 'px'); el.style.setProperty('--dy', dy + 'px');
        trail = '<i class="trail" style="left:' + x + 'px;top:' + (y - 3) + 'px;width:' + Math.hypot(dx, dy) + 'px;transform:rotate(' + Math.atan2(dy, dx) + 'rad)"></i>'; }
      el.innerHTML = '<div class="dots">' + G.steps.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
        '<button class="skip" type="button">Skip</button>' + trail +
        '<i class="spot" style="left:' + x + 'px;top:' + y + 'px"></i><i class="ring" style="left:' + x + 'px;top:' + y + 'px"></i>' +
        '<img class="hand" src="' + base + 'kit/hand.webp" alt="" style="left:' + x + 'px;top:' + y + 'px">' +
        '<div class="coach"><img class="lh" src="' + base + '../brand/leo-head.webp" alt=""><div class="say">' + (st.icon && st.icon !== 'heart' ? ki(st.icon) : '') + st.t + '</div></div>' +
        '<div class="next">' + (i < G.steps.length - 1 ? 'Tap to continue' : "Tap to play!") + '</div>';
    }
    function end() { mark(); el.remove(); document.body.classList.remove('tut-on'); if (done) done(); }
    el.addEventListener('click', function (e) {
      e.stopPropagation(); e.preventDefault();
      try { window.NA && NA.haptic && NA.haptic('light'); } catch (er) {}
      if (e.target.classList.contains('skip')) return end();
      if (++i >= G.steps.length) end(); else draw();
    });
    draw(); document.body.classList.add('tut-on'); document.body.appendChild(el);
  }
  window.Tutorial = { show: show, reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} } };

  // first play: intercept the start tap, show the tutorial, then start the game for real
  var bypass = false;
  document.addEventListener('click', function (e) {
    if (bypass || seen()) return;
    var t = e.target.closest && e.target.closest(G.start); if (!t) return;
    if (t.classList.contains('locked')) return;
    if (G.after) { mark(); setTimeout(function () { show(); }, G.after); return; } // let the floor open first, then teach inside the room
    e.stopImmediatePropagation(); e.preventDefault();
    show(function () { bypass = true; t.click(); bypass = false; });
  }, true);

  // a "?" on the start card replays it
  function addHelp() {
    var card = document.querySelector('.overlay .card.u-start'); if (!card || card.querySelector('.u-help')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn u-ic u-help'; b.setAttribute('aria-label', 'How to play');
    b.innerHTML = '<b style="font:400 30px \'Lilita One\',sans-serif;color:#fff;-webkit-text-stroke:5px #2a0e3f;paint-order:stroke fill">?</b>';
    b.addEventListener('click', function (e) { e.stopPropagation(); show(); });
    var home = card.querySelector('.u-ic'); if (home) home.parentNode.insertBefore(b, home); else card.appendChild(b);
  }
  setTimeout(addHelp, 700); setTimeout(addHelp, 1500);
})();
