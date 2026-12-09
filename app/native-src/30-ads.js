/* Ads: AdMob rewarded + interstitial behind progression.js's adapter hook (NA.setAdAdapter).
 * progression.js decides WHEN (caps, cooldowns, no-ads); this file only shows the ad.
 * Ad unit ids come from app/roarcade.config.json. Google's test ids are the default, and test mode switches on by
 * itself whenever an id is a Google test id, so a real id can never be shown as a test ad by mistake or the reverse.
 */
(function () {
  'use strict';
  var cfg = window.NA_NATIVE_CONFIG || {};
  var plat = (window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform()) === 'ios' ? 'ios' : 'android';
  var ids = (cfg.admob && cfg.admob[plat]) || {};
  function AdMob() { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AdMob; }
  function isTest(id) { return !id || String(id).indexOf('ca-app-pub-3940256099942544') === 0; }
  var initP = null;
  function init() {
    return initP || (initP = NA_Consent.ready.then(function (ok) {
      if (!ok) return false;
      return AdMob().initialize({ initializeForTesting: isTest(ids.rewarded) || isTest(ids.interstitial) }).then(function () { return true; });
    }).catch(function () { return false; }));
  }
  // Show one full-screen ad. kind: 'rewarded' | 'interstitial'. Resolves true when the player earned the reward
  // (rewarded) or the ad was shown and closed (interstitial).
  function show(kind, placement) {
    return init().then(function (ok) {
      if (!ok) return false;
      var P = AdMob(), rw = kind === 'rewarded';
      var ev = rw
        ? { fail: 'onRewardedVideoAdFailedToLoad', failShow: 'onRewardedVideoAdFailedToShow', showed: 'onRewardedVideoAdShowed', dismissed: 'onRewardedVideoAdDismissed', reward: 'onRewardedVideoAdReward' }
        : { fail: 'interstitialAdFailedToLoad', failShow: 'interstitialAdFailedToShow', showed: 'interstitialAdShowed', dismissed: 'interstitialAdDismissed' };
      var adId = rw ? ids.rewarded : ids.interstitial;
      return new Promise(function (resolve) {
        var handles = [], earned = false, settled = false, loadTimer = null;
        function finish(v) {
          if (settled) return; settled = true; clearTimeout(loadTimer);
          handles.forEach(function (h) { try { h.remove(); } catch (e) {} });
          resolve(v);
        }
        function on(name, fn) { return P.addListener(name, fn).then(function (h) { handles.push(h); }); }
        var subs = [
          on(ev.fail, function () { finish(false); }),
          on(ev.failShow, function () { finish(false); }),
          on(ev.showed, function () { clearTimeout(loadTimer); if (window.NA_Analytics) NA_Analytics.log('ad_shown', { ad_format: kind, ad_unit_name: placement || '' }); }),
          on(ev.dismissed, function () { finish(rw ? earned : true); })
        ];
        if (rw) subs.push(on(ev.reward, function () { earned = true; }));
        Promise.all(subs).then(function () {
          loadTimer = setTimeout(function () { finish(false); }, 25000);   // never leave the game waiting on a slow load
          var opts = { adId: adId, isTesting: isTest(adId) };
          return rw ? P.prepareRewardVideoAd(opts).then(function () { return P.showRewardVideoAd(); })
                    : P.prepareInterstitial(opts).then(function () { return P.showInterstitial(); });
        }).catch(function () { finish(false); });
      });
    });
  }
  window.NA_Ads = {
    rewarded: function (placement) { return show('rewarded', placement); },
    interstitial: function (placement) { return show('interstitial', placement).then(function () {}); }
  };
})();
