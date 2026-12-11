/* Roarcade shared UI helpers (tiny). Load after ui.css.
   UI.ki(name)      -> <img> markup for a kit icon (ui/kit/<name>.webp)
   UI.game(accent, deep) -> sets the per-game accent colour used by the shared chrome
   On pages with .overlay .card (the 5 games) it also upgrades the cards: ribbon first, red X top-right,
   emoji/glyph stars and hearts -> kit icons. */
(function () {
  'use strict';
  var s = document.currentScript, base = s && s.src ? s.src.replace(/ui\.js(\?.*)?$/, '') : 'ui/';
  var UI = window.UI = {
    base: base,
    ki: function (n, cls) { return '<img class="ki' + (cls ? ' ' + cls : '') + '" src="' + base + 'kit/' + n + '.webp" alt="">'; },
    game: function (accent, deep) {
      var r = document.documentElement.style; r.setProperty('--accent', accent); if (deep) r.setProperty('--accent-deep', deep);
    }
  };
  var MAP = { '★': 'star', '☆': 'star-empty', '🔒': 'lock', '🏆': 'trophy', '⚡': 'bolt', '🔥': 'flame', '🎁': 'gift', '💎': 'gem', '🪙': 'coin' };
  var RE = /[★☆🔒🏆⚡🔥🎁💎🪙❤♥▶✓]\uFE0F?/g;
  function frag(txt, off, cls) {
    var f = document.createDocumentFragment(), last = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(txt))) {
      if (m.index > last) f.appendChild(document.createTextNode(txt.slice(last, m.index)));
      var c = m[0].charAt(0), e;
      if (c === '❤' || c === '♥') { e = document.createElement('i'); e.className = 'u-heart' + (off ? ' off' : ''); }
      else if (c === '▶' || c === '✓') e = document.createTextNode('');
      else { e = document.createElement('img'); e.className = 'ki u-g'; e.alt = ''; e.src = base + 'kit/' + MAP[c] + '.webp'; }
      f.appendChild(e); last = m.index + m[0].length;
    }
    if (last < txt.length) f.appendChild(document.createTextNode(txt.slice(last)));
    return f;
  }
  var busy = false;
  function glyphs(root) {
    if (busy || !root) return; busy = true;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { RE.lastIndex = 0; if (RE.test(n.nodeValue) && !/^(SCRIPT|STYLE|BUTTON)$/.test('') ) list.push(n); }
    list.forEach(function (t) { var p = t.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return; p.replaceChild(frag(t.nodeValue, p.classList.contains('off')), t); });
    busy = false;
  }
  function watch(root) {
    glyphs(root);
    new MutationObserver(function () { glyphs(root); }).observe(root, { childList: true, characterData: true, subtree: true });
  }
  function numbers(card) {
    card.querySelectorAll('.how i, .rules .ic').forEach(function (e, i) { e.textContent = i + 1; e.classList.add('u-num'); });
  }
  function leave() { var b = document.querySelector('.lobby-btn') || document.querySelector('.lobby-pill'); if (b) b.click(); else location.href = 'index.html'; }
  /* start cards: game name in the ribbon, the game's art as the hero, ONE short line, PLAY. No rule lists. */
  var SLUG = { 'slip-lines': ['slip-lines', 'Tap a line to slide it out'], 'brick-blitz': ['brick-blitz', 'Aim, fire, beat the clock'], 'river-run': ['neon-river', 'Drag to steer, auto-fire'],
    'morro-bootcamp': ['morro', 'Paint the suspects, not the civilians'], 'smash-fest': ['smash-fest', 'Knock every can off the stand'] };
  function startCard(card) {
    var page = (location.pathname.split('/').pop() || '').replace('.html', ''), info = SLUG[page];
    card.classList.add('u-start'); card.dataset.ribbon = document.title || 'Get ready!'; if (card.dataset.ribbon.length > 12) card.classList.add('u-long');
    if (!info) return;
    var hero = document.createElement('div'); hero.className = 'u-hero' + (card.querySelector('#secScroll') ? ' small' : '');
    hero.innerHTML = '<img src="' + base + '../hub/thumbs/' + info[0] + '.webp" alt=""><img class="u-logo" src="' + base + '../hub/thumbs/logo-' + info[0] + '.webp" alt="' + (document.title || '') + '">';
    card.dataset.ribbon = "Let's play!"; card.classList.remove('u-long');
    var line = document.createElement('div'); line.className = 'u-line'; line.textContent = info[1];
    var logo = card.querySelector('.logo'); logo.parentNode.insertBefore(hero, logo); logo.parentNode.insertBefore(line, logo);
  }
  function cards() {
    document.querySelectorAll('.overlay .card').forEach(function (card) {
      if (card.dataset.ui) return; card.dataset.ui = '1';
      var hd = card.querySelector('.hd');
      if (!hd && card.querySelector('.logo')) startCard(card);
      hd = card.querySelector('.hd');
      if (!hd) { // start cards: a ribbon above the big title
        hd = document.createElement('div'); hd.className = 'hd'; hd.textContent = card.dataset.ribbon || 'Get ready!'; card.insertBefore(hd, card.firstChild);
      } else if (card.firstElementChild !== hd) card.insertBefore(hd, card.firstChild);
      var x = document.createElement('button'); x.type = 'button'; x.className = 'u-x'; x.setAttribute('aria-label', 'Close');
      x.addEventListener('click', function (e) {
        e.stopPropagation();
        var resume = card.querySelector('#resumeBtn');
        if (resume) resume.click(); else leave();
      });
      card.appendChild(x);
    });
    document.querySelectorAll('.overlay .card, #hearts, #hud, .hud, #banner').forEach(function (r) { if (r.matches('.card')) numbers(r); watch(r); });
  }
  /* secondary card actions become icon-only buttons (like the bottom nav); the label stays for screen readers */
  var ICONS = [[/LOBBY/, 'home'], [/REPLAY|RETRY|RESTART|AGAIN/, 'replay'], [/SECTOR|MAP/, 'tab-road'], [/OPTION/, 'gear']];
  function iconize() {
    document.querySelectorAll('.overlay .card .btn.alt, .overlay .card .btn.ghost, .overlay .card .btn.cyan, .overlay .card .lobby-btn').forEach(function (b) {
      if (b.dataset.ic) { if (!b.querySelector('.ki')) paint(b); return; }
      var t = (b.textContent || '').toUpperCase(), hit = ICONS.filter(function (m) { return m[0].test(t); })[0];
      if (!hit) return; b.dataset.ic = hit[1]; b.setAttribute('aria-label', (b.textContent || '').trim().toLowerCase()); paint(b);
      new MutationObserver(function () { if (!b.querySelector('.ki')) paint(b); }).observe(b, { childList: true });
    });
  }
  function paint(b) { b.classList.add('u-ic'); b.innerHTML = UI.ki(b.dataset.ic);
    var p = b.previousElementSibling; if (p && !p.classList.contains('u-ic') && !p.classList.contains('u-break')) { var br = document.createElement('i'); br.className = 'u-break'; b.parentNode.insertBefore(br, b); } }
  UI.iconize = iconize;

  /* result screens: Leo reacts, the stars are the hero, and the rewards from this run are shown. No X (the home icon is the exit). */
  try { if (window.NA && NA.reportRun && !NA.__uiWrapped) { var orig = NA.reportRun; NA.reportRun = function () { var r = orig.apply(NA, arguments); UI.last = { r: r, t: Date.now(), won: arguments[0] && arguments[0].won }; return r; }; NA.__uiWrapped = 1; } } catch (e) {}
  var RESULT = /^(winOv|resultOv|clearOv|failOv|reviveOv)$/;
  function decorate(ov) {
    var card = ov.querySelector('.card'); if (!card || !RESULT.test(ov.id)) return;
    card.classList.add('u-result');
    var stars = card.querySelector('.stars'), full = stars ? stars.querySelectorAll('img[src*="star.webp"]').length : 0;
    var lose = /fail|revive/i.test(ov.id) || (UI.last && Date.now() - UI.last.t < 4000 && UI.last.won === false) || (stars && !full && stars.textContent.indexOf('★') < 0 && stars.children.length);
    var leo = card.querySelector('.u-leo'); if (!leo) { leo = document.createElement('img'); leo.className = 'u-leo'; leo.alt = ''; card.appendChild(leo); }
    leo.src = base + '../brand/leo-' + (lose ? 'sad' : 'happy') + '.webp';
    var row = card.querySelector('.u-rew'); if (row) row.remove();
    var L = UI.last && Date.now() - UI.last.t < 6000 ? UI.last.r : null;
    if (L && (L.xp || L.coins)) {
      var meter = 0; try { meter = (NA.getState().chests || {}).meter || 0; } catch (e) {}
      row = document.createElement('div'); row.className = 'u-rew';
      row.innerHTML = (L.xp ? '<span>' + UI.ki('crown') + '<b>+' + L.xp + '</b></span>' : '') + (L.coins ? '<span>' + UI.ki('coin') + '<b>+' + L.coins + '</b></span>' : '') +
        '<span>' + UI.ki('chest-wood') + '<b>' + Math.min(meter, 3) + '/3</b></span>';
      var first = card.querySelector('.btn'); card.insertBefore(row, first);
    }
  }
  function watchResults() {
    document.querySelectorAll('.overlay').forEach(function (ov) {
      if (!RESULT.test(ov.id)) return;
      new MutationObserver(function () { var on = ov.classList.contains('show') || (!ov.classList.contains('hidden') && getComputedStyle(ov).display !== 'none'); if (on && !ov.dataset.dec) { ov.dataset.dec = 1; setTimeout(function () { decorate(ov); }, 30); } if (!on) ov.dataset.dec = ''; })
        .observe(ov, { attributes: true, attributeFilter: ['class', 'style'] });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchResults); else watchResults();
  function later() { setTimeout(iconize, 60); setTimeout(iconize, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(cards, 0); }); else setTimeout(cards, 0);
})();
