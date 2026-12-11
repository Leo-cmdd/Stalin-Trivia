/* Registers the offline service worker on the web build. Does nothing inside the native app (files are local). */
(function () {
  'use strict';
  var native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (native || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline play is a bonus, never an error */ });
    // A new version finished downloading and took over: on the hub, reload once so it shows straight away.
    // Inside a game we don't interrupt play; the next page opened comes from the new version anyway.
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!had) { had = true; return; } // first install, nothing old on screen
      if (/\/(index\.html)?$/.test(location.pathname)) location.reload();
    });
  });
})();
