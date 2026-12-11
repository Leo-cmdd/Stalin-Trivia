/* Roarcade in-game UI, shared by the 6 games (load after ui.js). Markup classes live in ui/game.css.
   GUI.banner({ kicker, title, sub, img, tone, ms, now, keep, group })  slim in-play banner under the HUD; queued, one at a time.
       now: jump the queue (and cut a current banner short unless it is marked keep); group: a newer banner of the same group replaces the older
   GUI.announce({ kicker, title, sub, ms })            big ribbon in the middle (level start, stage clear); same queue
   GUI.card({ ribbon, img, title, text, cta, onClose }) a shared modal card; joins the card queue
   GUI.sound(btn)                                       turns a HUD button into the shared sound toggle (NA 'sound' setting)
   GUI.bump(el)                                         a quick pop on a HUD number
   Card discipline: only one .overlay card is open at a time. A card that opens by itself while another is up
   (not from the player's tap) waits in a queue and opens when the screen is clear. */
(function () {
  'use strict';
  var s = document.currentScript, base = s && s.src ? s.src.replace(/game\.js(\?.*)?$/, '') : 'ui/';
  function ki(n, c) { return '<img class="ki' + (c ? ' ' + c : '') + '" src="' + base + 'kit/' + n + '.webp" alt="">'; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var GUI = window.GUI = { ki: ki };

  /* ---------- banners: one at a time, never on top of each other ---------- */
  var Q = [], cur = null, timer = 0, held = false;
  function next() {
    if (cur || held || !Q.length) return;
    var o = Q.shift(), el = document.createElement('div');
    el.className = (o.big ? 'g-ann' : 'g-ban') + (o.tone ? ' ' + o.tone : '') + ' in';
    var pic = o.img ? '<img src="' + o.img + '" alt="">' : o.icon ? ki(o.icon) : '';
    el.innerHTML = o.big
      ? (o.kicker ? '<em>' + esc(o.kicker) + '</em>' : '') + '<b>' + esc(o.title) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '')
      : pic + '<div>' + (o.kicker ? '<em>' + esc(o.kicker) + '</em>' : '') + '<b>' + esc(o.title) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</div>';
    document.body.appendChild(el);
    cur = { el: el, o: o };
    timer = setTimeout(done, o.ms || (o.big ? 1500 : 2000));
  }
  function done() {
    if (!cur) return; var el = cur.el, o = cur.o; cur = null; clearTimeout(timer);
    el.classList.remove('in'); el.classList.add('out');
    setTimeout(function () { el.remove(); if (o.then) try { o.then(); } catch (e) {} next(); }, 200);
  }
  GUI.banner = function (o) {
    if (typeof o === 'string') o = { title: o };
    if (cur && cur.o.title === o.title && cur.o.sub === o.sub) return;               // same message already up
    if (Q.some(function (q) { return q.title === o.title && q.sub === o.sub; })) return;
    if (o.group) for (var i = Q.length - 1; i >= 0; i--) if (Q[i].group === o.group) Q.splice(i, 1); // a newer one of its kind replaces the older
    var swap = cur && o.group && cur.o.group === o.group;
    if (o.now || swap) { Q.unshift(o); if (cur && (swap || !cur.o.keep)) done(); } else Q.push(o);
    while (Q.length > 4) Q.splice(Q.findIndex(function (q) { return !q.keep; }) >>> 0, 1); // drop the oldest small news
    next();
  };
  GUI.announce = function (o) { o = typeof o === 'string' ? { title: o } : o; o.big = true; GUI.banner(o); };
  GUI.banner.clear = function () { Q.length = 0; if (cur) { cur.el.remove(); cur = null; clearTimeout(timer); } };
  GUI.banner.busy = function () { return !!cur || Q.length > 0; };
  // while a card is open the banners wait; they carry on when the screen is clear again
  function hold(on) { held = on; if (on && cur) { cur.el.remove(); Q.unshift(cur.o); cur = null; clearTimeout(timer); } if (!on) next(); }

  GUI.bump = function (el) { if (!el) return; el.classList.remove('g-bump'); void el.offsetWidth; el.classList.add('g-bump'); };

  /* ---------- the card queue ---------- */
  var lastTap = 0, open = [], waiting = [], quiet = false, mo = null;
  ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend'].forEach(function (t) { addEventListener(t, function () { lastTap = Date.now(); }, true); });
  function shown(ov) { return ov.isConnected && getComputedStyle(ov).display !== 'none' && getComputedStyle(ov).visibility !== 'hidden'; }
  function park(ov) {
    quiet = true;
    if (ov.classList.contains('show')) { ov.classList.remove('show'); ov._gWay = 'show'; }
    else if (ov.classList.contains('hidden') || ov.hasAttribute('data-hid')) { ov.classList.add('hidden'); ov._gWay = 'hidden'; }
    else { ov.style.display = 'none'; ov._gWay = 'style'; }
    quiet = false; waiting.push(ov); if (mo) mo.takeRecords(); // our own change is not the game's
  }
  function unpark(ov) {
    quiet = true;
    if (ov._gWay === 'show') ov.classList.add('show'); else if (ov._gWay === 'hidden') ov.classList.remove('hidden'); else ov.style.display = '';
    quiet = false; if (mo) mo.takeRecords();
  }
  function settle() {
    var all = [].slice.call(document.querySelectorAll('.overlay'));
    open = open.filter(function (ov) { return all.indexOf(ov) >= 0 && shown(ov); });
    all.forEach(function (ov) {
      if (open.indexOf(ov) >= 0 || waiting.indexOf(ov) >= 0 || !shown(ov)) return;
      if (open.length && Date.now() - lastTap > 700 && !ov.hasAttribute('data-gstack')) park(ov);
      else open.push(ov);
    });
    if (!open.length && waiting.length) { var ov = waiting.shift(); unpark(ov); open.push(ov); }
    document.body.classList.toggle('g-card-open', open.length > 0);
    hold(open.length > 0);
  }
  var pend = false;
  function isOv(n) { return n && n.nodeType === 1 && (n.classList.contains('overlay') || (n.querySelector && n.querySelector('.overlay'))); }
  function soon(recs) {
    if (quiet) return;
    var hit = !recs;
    // the game itself touched a waiting card: it changed its mind, so that card leaves the queue
    if (recs) recs.forEach(function (r) {
      if (r.type === 'attributes') { if (!r.target.classList.contains('overlay')) return; hit = true; var i = waiting.indexOf(r.target); if (i >= 0) waiting.splice(i, 1); }
      else if ([].some.call(r.addedNodes, isOv) || [].some.call(r.removedNodes, isOv)) hit = true;
    });
    if (!hit) return;
    if (pend) return; pend = true;
    Promise.resolve().then(function () { pend = false; settle(); });
  }
  function watch() {
    mo = new MutationObserver(soon);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style'] });
    settle();
  }
  GUI.cards = { open: function () { return open.slice(); }, waiting: function () { return waiting.slice(); } };

  /* a shared modal card made on the fly (NEW BALL, NEW ENEMY between rounds, tips). Returns a promise for the close. */
  GUI.card = function (o) {
    return new Promise(function (res) {
      var ov = document.createElement('div'); ov.className = 'overlay g-modal show';
      ov.innerHTML = '<div class="card u-start' + (o.cls ? ' ' + o.cls : '') + '"><div class="hd">' + esc(o.ribbon || 'New!') + '</div>' +
        (o.img ? '<img class="g-mimg" src="' + o.img + '" alt="">' : '') +
        (o.title ? '<div class="g-mtitle">' + esc(o.title) + '</div>' : '') + (o.text ? '<div class="g-mtext">' + esc(o.text) + '</div>' : '') +
        '<button type="button" class="btn g-mgo">' + esc(o.cta || 'Got it!') + '</button></div>';
      ov.dataset.ui = '1';
      function close(e) { if (e) { e.preventDefault(); e.stopPropagation(); } if (!ov.isConnected) return; ov.classList.add('g-out'); setTimeout(function () { ov.remove(); }, 160); if (o.onClose) try { o.onClose(); } catch (er) {} res(); }
      ov.querySelector('.g-mgo').addEventListener('click', close);
      if (o.tapAnywhere !== false) ov.addEventListener('click', function (e) { if (e.target === ov) close(e); });
      GUI.card.close = close;
      document.body.appendChild(ov);
    });
  };

  /* ---------- the shared sound toggle (for games without their own) ---------- */
  var muted = false, ctxs = [];
  function readSound() { try { if (window.NA && NA.settings) return NA.settings.sound !== false; } catch (e) {} try { return localStorage.getItem('na_sound') !== '0'; } catch (e) { return true; } }
  function apply() { ctxs.forEach(function (c) { try { muted ? c.__gSuspend() : c.__gResume(); } catch (e) {} }); }
  function wrapAudio() {
    ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
      var C = window[k]; if (!C || C.__gWrapped) return;
      var P = C.prototype, sus = P.suspend, resu = P.resume;
      P.__gSuspend = sus; P.__gResume = resu;
      P.resume = function () { if (ctxs.indexOf(this) < 0) ctxs.push(this); return muted ? Promise.resolve() : resu.apply(this, arguments); };
      var W = function () { var c = new (Function.prototype.bind.apply(C, [null].concat([].slice.call(arguments))))(); ctxs.push(c); if (muted) try { sus.call(c); } catch (e) {} return c; };
      W.prototype = P; W.__gWrapped = 1; window[k] = W;
    });
  }
  GUI.sound = function (btn) {
    wrapAudio(); muted = !readSound();
    function paint() { btn.innerHTML = ki('sound'); btn.classList.toggle('off', muted); btn.setAttribute('aria-pressed', muted ? 'false' : 'true'); btn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation(); muted = !muted; apply(); paint();
      try { if (window.NA && NA.setSetting) NA.setSetting('sound', !muted); localStorage.setItem('na_sound', muted ? '0' : '1'); } catch (er) {}
    });
    paint(); apply();
  };
  GUI.muted = function () { return muted; };
  /* games with their own mute: paint their button with the kit icon */
  GUI.paintSound = function (btn, on) { if (!btn) return; btn.innerHTML = ki('sound'); btn.classList.toggle('off', !on); btn.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
