/* Shared by every game page: adds a way back to the lobby (index.html).
   Games built on the neon template get a LOBBY button inside each menu card
   (start, pause, results), so nothing covers the play area. Pages without
   those cards get a small floating pill instead.
   Going back to the lobby is a natural break, so it asks window.NA (progression.js) for an
   interstitial first; NA applies every frequency cap and usually shows nothing. If NA is missing
   or the ad hangs, the player still gets home within a few seconds. */
(function () {
  var HOME = window.LOBBY_HOME || 'index.html';

  var css = document.createElement('style');
  css.textContent =
    '.lobby-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin-top:12px;padding:11px;border-radius:14px;cursor:pointer;' +
    'font-family:"Lilita One",Rubik,sans-serif;font-size:17px;letter-spacing:1px;color:#e9e3ff;touch-action:manipulation;' +
    'background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.22);box-shadow:none;text-decoration:none}' +
    '.lobby-btn:active{transform:translateY(2px)}' +
    '.lobby-btn svg,.lobby-pill svg{width:18px;height:18px;flex:none}' +
    '.lobby-pill{direction:ltr;position:fixed;z-index:9999;top:calc(env(safe-area-inset-top,0px) + 10px);left:calc(env(safe-area-inset-left,0px) + 10px);' +
    'display:flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:999px;font:700 14px Rubik,Heebo,sans-serif;color:#fff;text-decoration:none;' +
    'background:rgba(12,4,30,.88);border:1px solid rgba(255,255,255,.3)}';
  document.head.appendChild(css);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
  var leaving = false;
  function goHome(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (leaving) return; leaving = true;
    var NA = window.NA, go = function () { location.href = HOME; };
    try { if (NA && NA.haptic) NA.haptic('light'); } catch (err) {}
    if (!NA || !NA.interstitial) return go();
    var done = false, fin = function () { if (!done) { done = true; go(); } };
    setTimeout(fin, 4000);
    try { Promise.resolve(NA.interstitial('between_runs')).then(fin, fin); } catch (err) { fin(); }
  }

  function init() {
    var cards = document.querySelectorAll('.overlay .card');
    var added = 0;
    cards.forEach(function (card) {
      var btns = card.querySelectorAll('.btn');
      if (!btns.length || card.querySelector('.lobby-btn')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lobby-btn';
      b.innerHTML = ICON + 'LOBBY';
      b.addEventListener('click', goHome);
      btns[btns.length - 1].after(b);
      added++;
    });
    if (!added) {
      var a = document.createElement('a');
      a.className = 'lobby-pill';
      a.href = HOME;
      a.innerHTML = ICON + 'Lobby';
      a.addEventListener('click', goHome);
      document.body.appendChild(a);
    }
  }
  // the page may be restored from the back/forward cache after leaving
  window.addEventListener('pageshow', function () { leaving = false; });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
