/* Native boot: runs on every page of the app after progression.js. Order matters:
 * consent (UMP, then ATT) -> analytics on/off -> ads adapter -> Remove Ads purchase -> haptics.
 * The adapter is installed immediately, but each ad call waits for consent, so no ad request can precede it. */
(function () {
  'use strict';
  if (!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())) return;
  window.NA_Native = true;
  function start() {
    var NA = window.NA;
    if (!NA) return;
    if (window.NA_Analytics) NA_Analytics.wire();
    NA_Consent.ready.then(function (ok) { if (window.NA_Analytics) NA_Analytics.setCollection(ok); });
    NA.setAdAdapter({ rewarded: NA_Ads.rewarded, interstitial: NA_Ads.interstitial });
    var H = Capacitor.Plugins && Capacitor.Plugins.Haptics;
    if (H) {
      var base = NA.haptic;
      NA.haptic = function (kind) {
        var st = NA.getState && NA.getState();
        if (st && st.settings && st.settings.haptics === false) return;
        try {
          if (kind === 'success') H.notification({ type: 'SUCCESS' });
          else if (kind === 'fail') H.notification({ type: 'ERROR' });
          else H.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'light' ? 'LIGHT' : 'MEDIUM' });
        } catch (e) { base && base(kind); }
      };
    }
    // The app is a closed set of local pages: never navigate to another site inside the WebView.
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin) { e.preventDefault(); }
    }, true);
  }
  start();
})();
