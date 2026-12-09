#!/usr/bin/env node
/* Applies the owner's IDs and the release hardening to the generated Capacitor platforms. Safe to run repeatedly.
 *
 *   node scripts/configure-native.js --prepare   before `cap add`: write appId/appName into capacitor.config.json
 *   node scripts/configure-native.js             after `cap add`/`cap sync`: patch android/ and ios/ if they exist
 *
 * Reads ../app/roarcade.config.json (+ roarcade.config.local.json). Firebase files come from app/firebase/ or from the
 * env vars GOOGLE_SERVICES_JSON_B64 / GOOGLE_SERVICE_INFO_PLIST_B64 (CI secrets). They are never committed.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const APP = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(p, 'utf8');
const exists = (p) => fs.existsSync(p);
const deep = (a, b) => { for (const k of Object.keys(b)) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) a[k] = deep(a[k] || {}, b[k]); else a[k] = b[k]; } return a; };
const cfg = JSON.parse(read(path.join(APP, 'roarcade.config.json')));
if (exists(path.join(APP, 'roarcade.config.local.json'))) deep(cfg, JSON.parse(read(path.join(APP, 'roarcade.config.local.json'))));
const log = (m) => console.log('[configure-native] ' + m);

function firebaseFile(name, envVar) {
  const f = path.join(APP, 'firebase', name);
  if (exists(f)) return fs.readFileSync(f);
  if (process.env[envVar]) return Buffer.from(process.env[envVar], 'base64');
  return null;
}

/* --- capacitor.config.json --- */
const capPath = path.join(APP, 'capacitor.config.json');
const cap = JSON.parse(read(capPath));
cap.appId = cfg.appId; cap.appName = cfg.appName;
fs.writeFileSync(capPath, JSON.stringify(cap, null, 2) + '\n');
if (process.argv.includes('--prepare')) { log(`capacitor.config.json: appId=${cfg.appId}`); process.exit(0); }

/* --- Android --- */
const man = path.join(APP, 'android/app/src/main/AndroidManifest.xml');
if (exists(man)) {
  let x = read(man);
  x = x.replace(/android:allowBackup="true"/, 'android:allowBackup="false"');
  if (!/usesCleartextTraffic/.test(x)) x = x.replace('<application', '<application\n        android:usesCleartextTraffic="false"');
  if (!/screenOrientation/.test(x)) x = x.replace('android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:screenOrientation="portrait"');
  x = x.replace(/\s*<meta-data android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/, '');
  x = x.replace('</application>', `    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${cfg.admob.android.appId}" />\n    </application>`);
  if (!/permission\.AD_ID/.test(x)) x = x.replace('</manifest>', '    <uses-permission android:name="com.google.android.gms.permission.AD_ID" />\n</manifest>');
  fs.writeFileSync(man, x);
  const gs = firebaseFile('google-services.json', 'GOOGLE_SERVICES_JSON_B64');
  if (gs) { fs.writeFileSync(path.join(APP, 'android/app/google-services.json'), gs); log('android: google-services.json installed'); }
  else log('android: NO google-services.json (analytics will not report until the owner adds it, see docs/RELEASE.md)');
  const g = path.join(APP, 'android/app/build.gradle');
  if (exists(g) && !new RegExp(`applicationId "${cfg.appId.replace(/\./g, '\\.')}"`).test(read(g))) log(`android: WARNING applicationId in build.gradle differs from ${cfg.appId}; delete app/android and re-run android:add`);
  log('android: manifest patched (AdMob app id, AD_ID, portrait, no backup, no cleartext)');
}

/* --- iOS --- */
const plist = path.join(APP, 'ios/App/App/Info.plist');
if (exists(plist)) {
  let x = read(plist);
  const set = (key, valueXml) => {
    const re = new RegExp(`\\s*<key>${key}</key>\\s*(<array>[\\s\\S]*?</array>|<[a-z]+/>|<[a-z]+>[^<]*</[a-z]+>)`);
    x = x.replace(re, '');
    x = x.replace(/<\/dict>\s*<\/plist>/, `\t<key>${key}</key>\n\t${valueXml}\n</dict>\n</plist>`);
  };
  set('GADApplicationIdentifier', `<string>${cfg.admob.ios.appId}</string>`);
  set('NSUserTrackingUsageDescription', `<string>${cfg.iosAttMessage.replace(/[<&>]/g, '')}</string>`);
  set('ITSAppUsesNonExemptEncryption', '<false/>');
  // Google's SKAdNetwork id. The owner pastes Google's full list here before release (docs/RELEASE.md, "Needs the owner").
  set('SKAdNetworkItems', '<array>\n\t\t<dict><key>SKAdNetworkIdentifier</key><string>cstr6suwn9.skadnetwork</string></dict>\n\t</array>');
  // portrait only (phone)
  x = x.replace(/(<key>UISupportedInterfaceOrientations<\/key>\s*<array>)[\s\S]*?(<\/array>)/, '$1\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t$2');
  fs.writeFileSync(plist, x);
  const gi = firebaseFile('GoogleService-Info.plist', 'GOOGLE_SERVICE_INFO_PLIST_B64');
  if (gi) { fs.writeFileSync(path.join(APP, 'ios/App/App/GoogleService-Info.plist'), gi); log('ios: GoogleService-Info.plist installed (add it to the Xcode target if building by hand)'); }
  else log('ios: NO GoogleService-Info.plist (analytics will not report until the owner adds it)');
  log('ios: Info.plist patched (GADApplicationIdentifier, ATT text, SKAdNetwork, portrait)');
}
