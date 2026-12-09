/* Consent: Google UMP (GDPR / US state laws) first, then Apple ATT on iOS. Nothing asks for an ad before this resolves.
 *
 *   NA_Consent.ready  -> Promise<boolean>   true = ads may be requested
 *   NA_Consent.privacyOptions() / .privacyOptionsRequired   (the "Privacy choices" button in Settings)
 *
 * The UMP form text comes from your AdMob "Privacy & messaging" settings (owner task). In a region where no form is
 * required, UMP reports NOT_REQUIRED and this module just moves on.
 */
(function () {
  'use strict';
  var C = { privacyOptionsRequired: false, canRequestAds: false, status: 'UNKNOWN', att: 'n/a' };
  function admob() { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AdMob; }
  function platform() { return window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform(); }

  async function run() {
    var AdMob = admob();
    if (!AdMob) return false;
    var info;
    try {
      info = await AdMob.requestConsentInfo({ tagForUnderAgeOfConsent: false });
      if (info.status === 'REQUIRED' && info.isConsentFormAvailable) info = await AdMob.showConsentForm();
    } catch (e) { info = { status: 'UNKNOWN', canRequestAds: false }; }
    C.status = info.status; C.canRequestAds = !!info.canRequestAds;
    C.privacyOptionsRequired = info.privacyOptionsRequirementStatus === 'REQUIRED';
    if (platform() === 'ios') {
      try {
        var s = await AdMob.trackingAuthorizationStatus();
        if (s.status === 'notDetermined') { await AdMob.requestTrackingAuthorization(); s = await AdMob.trackingAuthorizationStatus(); }
        C.att = s.status;
      } catch (e) { C.att = 'error'; }
    }
    // Analytics only when the user is not in a region that requires a choice, or has given one.
    if (window.NA_Analytics) NA_Analytics.setCollection(C.canRequestAds);
    return C.canRequestAds;
  }

  var ready = null;
  window.NA_Consent = {
    state: C,
    get ready() { return ready || (ready = run().catch(function () { return false; })); },
    get privacyOptionsRequired() { return C.privacyOptionsRequired; },
    privacyOptions: function () {
      var AdMob = admob();
      return AdMob ? AdMob.showPrivacyOptionsForm().then(function () { return admob().requestConsentInfo().then(function (i) { C.canRequestAds = !!i.canRequestAds; if (window.NA_Analytics) NA_Analytics.setCollection(C.canRequestAds); }); }).catch(function () {}) : Promise.resolve();
    }
  };
})();
