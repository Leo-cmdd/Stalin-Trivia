/* Analytics: one module, Firebase Analytics behind it. Native app only; the web build collects nothing.
 *
 *   NA_Analytics.log('run_end', { game: 'slip-lines', won: true })
 *
 * No personal data: no user id, no names, no free text. Event and param names are checked, values are numbers,
 * booleans or short strings. Collection stays OFF until consent.js says it is allowed.
 */
(function () {
  'use strict';
  var cfg = window.NA_NATIVE_CONFIG || {};
  var enabled = false;
  var queue = [];
  function plug() { return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.FirebaseAnalytics; }
  function clean(params) {
    var out = {};
    Object.keys(params || {}).slice(0, 20).forEach(function (k) {
      if (!/^[a-z][a-z0-9_]{0,39}$/.test(k)) return;
      var v = params[k];
      if (typeof v === 'number') { if (isFinite(v)) out[k] = Math.round(v * 100) / 100; }
      else if (typeof v === 'boolean') out[k] = v ? 1 : 0;
      else if (typeof v === 'string') out[k] = v.slice(0, 60);
    });
    return out;
  }
  function send(name, params) {
    var p = plug();
    if (p) { try { p.logEvent({ name: name, params: params }).catch(function () {}); } catch (e) {} }
  }
  var A = {
    log: function (name, params) {
      if (!/^[a-z][a-z0-9_]{0,39}$/.test(name || '')) return;
      var p = clean(params);
      if (enabled) send(name, p); else if (queue.length < 50) queue.push([name, p]);
    },
    /* Called by consent.js. true = Firebase may collect and send; false = switched off and the queue is dropped. */
    setCollection: function (on) {
      enabled = !!on && cfg.analytics !== false;
      var p = plug();
      if (p) { try { p.setEnabled({ enabled: enabled }).catch(function () {}); } catch (e) {} }
      var q = queue; queue = [];
      if (enabled) q.forEach(function (e) { send(e[0], e[1]); });
    }
  };
  window.NA_Analytics = A;

  /* Wire the progression module's events. Names follow Firebase's recommended events where one exists. */
  function wire() {
    var NA = window.NA;
    if (!NA || NA.__analytics) return;
    NA.__analytics = true;
    // one per app launch, not per page
    try {
      if (!sessionStorage.getItem('na_an_session')) {
        sessionStorage.setItem('na_an_session', '1');
        A.log('session_begin', { crown: (NA.getState() || {}).crown ? NA.getState().crown.level : 0 });
      }
    } catch (e) {}
    var origReport = NA.reportRun;
    NA.reportRun = function (o) {
      var r = origReport.apply(this, arguments);
      try {
        o = o || {};
        A.log('run_end', { game: String(o.game || ''), won: !!o.won, stars: o.stars | 0, level: o.level == null ? -1 : o.level | 0, duration_s: Math.round((o.durationMs || 0) / 1000), score: o.score | 0 });
        if (o.level != null) A.log('level_end', { level_name: String(o.game || ''), level: o.level | 0, success: !!o.won });
      } catch (e) {}
      return r;
    };
    NA.on('ad', function (d) { A.log('ad_impression', { ad_format: d && d.kind, ad_unit_name: (d && d.placement) || '' }); });
    NA.on('crownUp', function (d) { A.log('level_up', { level: d && d.level != null ? d.level : (NA.getState().crown || {}).level }); });
  }
  A.wire = wire;
})();
