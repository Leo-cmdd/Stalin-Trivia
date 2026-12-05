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
  var EMOJI = { '★': 'star', '☆': 'star-empty' };
  function glyphs(el) {
    if (!el || el.dataset.uig === '1') return;
    var h = el.innerHTML;
    if (!/[★☆❤♥]/.test(h)) return;
    el.dataset.uig = '1';
    el.innerHTML = h.replace(/[★☆]/g, function (c) { return UI.ki(EMOJI[c]); })
      .replace(/<span class="off">[❤♥]️?<\/span>/g, '<i class="u-heart off"></i>').replace(/[❤♥]️?/g, '<i class="u-heart"></i>');
    el.dataset.uig = '';
  }
  function watch(sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      glyphs(el);
      new MutationObserver(function () { glyphs(el); }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }
  function leave() { var b = document.querySelector('.lobby-btn') || document.querySelector('.lobby-pill'); if (b) b.click(); else location.href = 'index.html'; }
  function cards() {
    document.querySelectorAll('.overlay .card').forEach(function (card) {
      if (card.dataset.ui) return; card.dataset.ui = '1';
      var hd = card.querySelector('.hd');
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
    watch('.stars, #hearts, [data-glyphs]');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(cards, 0); }); else setTimeout(cards, 0);
})();
