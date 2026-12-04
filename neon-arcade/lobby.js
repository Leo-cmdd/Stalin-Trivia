/* Shared by every game page: adds a way back to the lobby (index.html).
   Games built on the neon template get a LOBBY button inside each menu card
   (start, pause, results), so nothing covers the play area. Pages without
   those cards get a small floating pill instead. */
(function () {
  var HOME = window.LOBBY_HOME || 'index.html';

  var css = document.createElement('style');
  css.textContent =
    '.lobby-btn{display:block;width:100%;margin-top:12px;padding:11px;border-radius:14px;cursor:pointer;' +
    'font-family:"Lilita One",Rubik,sans-serif;font-size:17px;letter-spacing:1px;color:#e9e3ff;' +
    'background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.22);box-shadow:none;text-decoration:none}' +
    '.lobby-btn:active{transform:translateY(2px)}' +
    '.lobby-pill{direction:ltr;position:fixed;z-index:9999;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;' +
    'padding:8px 14px;border-radius:999px;font:700 14px Rubik,Heebo,sans-serif;color:#fff;text-decoration:none;' +
    'background:rgba(12,4,30,.72);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}';
  document.head.appendChild(css);

  function goHome() { location.href = HOME; }

  function init() {
    var cards = document.querySelectorAll('.overlay .card');
    var added = 0;
    cards.forEach(function (card) {
      var btns = card.querySelectorAll('.btn');
      if (!btns.length || card.querySelector('.lobby-btn')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lobby-btn';
      b.textContent = '⌂ LOBBY';
      b.addEventListener('click', function (e) { e.stopPropagation(); goHome(); });
      btns[btns.length - 1].after(b);
      added++;
    });
    if (!added) {
      var a = document.createElement('a');
      a.className = 'lobby-pill';
      a.href = HOME;
      a.textContent = '⌂ Lobby';
      document.body.appendChild(a);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
