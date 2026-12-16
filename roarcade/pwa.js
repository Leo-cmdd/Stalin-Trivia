/* Registers the offline service worker on the web build. Does nothing inside the native app (files are local). */
(function () {
  'use strict';
  var native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (native || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      // An installed app can stay open for days: look for a new version whenever it comes back to the front.
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
    }).catch(function () { /* offline play is a bonus, never an error */ });
    // Once a version is in control, download the rest of the game in the background for offline play.
    navigator.serviceWorker.ready.then(function (reg) { if (reg.active) reg.active.postMessage('fill'); });
    // A new version finished downloading and took over: on the hub, reload once so it shows straight away.
    // Inside a game we don't interrupt play; the next page opened comes from the new version anyway.
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('fill');
      if (!had) { had = true; return; } // first install, nothing old on screen
      if (/\/(index\.html)?$/.test(location.pathname)) location.reload();
    });
  });
})();
