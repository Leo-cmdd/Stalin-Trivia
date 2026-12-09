/* Remove Ads: one non-consumable in-app purchase (cordova-plugin-purchase v13). Sets noAds in progression.js.
 * Product id and fallback price come from app/roarcade.config.json; create the same product id in Play Console and
 * App Store Connect. Purchases are trusted on the device (no receipt server): fine for a one-off $3-5 unlock.
 * Rewarded ads stay after the purchase (players choose them), interstitials stop; progression.js does that.
 */
(function () {
  'use strict';
  var cfg = (window.NA_NATIVE_CONFIG || {}).removeAds || {};
  var id = cfg.productId || 'remove_ads';
  var listeners = [], pending = null;
  var I = { available: false, owned: false, price: cfg.fallbackPrice || '', onChange: function (fn) { listeners.push(fn); } };
  function emit() { listeners.forEach(function (f) { try { f(I); } catch (e) {} }); }
  function grant() {
    var first = !I.owned;
    I.owned = true;
    if (window.NA && NA.setNoAds) NA.setNoAds(true);
    if (first && window.NA_Analytics) NA_Analytics.log('purchase', { item_id: id });
    if (pending) { pending(true); pending = null; }
    emit();
  }
  function readPrice(store) {
    try { var p = store.get(id); var o = p && p.getOffer(); if (o && o.pricing && o.pricing.price) I.price = o.pricing.price; } catch (e) {}
  }
  function init() {
    var CP = window.CdvPurchase;
    if (!CP || !window.Capacitor || !Capacitor.isNativePlatform()) return;
    var store = CP.store;
    var platform = Capacitor.getPlatform() === 'ios' ? CP.Platform.APPLE_APPSTORE : CP.Platform.GOOGLE_PLAY;
    store.register([{ id: id, type: CP.ProductType.NON_CONSUMABLE, platform: platform }]);
    store.when().approved(function (tr) {
      if (tr.products.some(function (p) { return p.id === id; })) grant();
      tr.finish();
    });
    store.when().productUpdated(function () { readPrice(store); if (store.owned(id)) grant(); else emit(); });
    store.initialize([platform]).then(function () { I.available = true; readPrice(store); if (store.owned(id)) grant(); else emit(); });
    I.buy = function () {
      var offer = store.get(id) && store.get(id).getOffer();
      if (!offer) return Promise.resolve(false);
      return new Promise(function (resolve) {
        pending = resolve;
        offer.order().then(function (err) { if (err) { pending = null; resolve(false); } }).catch(function () { pending = null; resolve(false); });
      });
    };
    I.restore = function () { return store.restorePurchases().then(function () { return I.owned; }).catch(function () { return false; }); };
  }
  window.NA_Iap = I;
  document.addEventListener('deviceready', init, false);
  // Capacitor fires deviceready for Cordova plugins; if it already fired, start anyway.
  setTimeout(function () { if (!I.buy) init(); }, 1500);
})();
