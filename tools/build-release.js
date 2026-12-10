#!/usr/bin/env node
/* Release build for Roarcade.
 *
 *   node tools/build-release.js --target=web|native [--out=DIR] [--store]
 *
 *   web     PWA build: offline service worker (sw.js + precache.json), no native code.
 *   native  Capacitor build for app/: no service worker, adds native/na-native.js (ads, consent, analytics, IAP).
 *   --stamp=DIR  only stamp sw.js version + precache.json inside an existing folder (used by tools/deploy-pages.sh)
 *   --store refuse to build while the owner's config still holds Google test ids or EXAMPLE placeholders.
 *
 * Both targets: copy neon-arcade/ without dev files, strip every debug switch, drop remote font links, add a strict
 * Content-Security-Policy to every page (inline scripts allowed by SHA-256 hash, never 'unsafe-inline'), then VERIFY the
 * result and fail the build if a debug hook, remote URL or syntax error is left. No dependencies beyond Node 18+.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const cp = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'neon-arcade');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : []; }));
const TARGET = args.target || 'web';
if (!['web', 'native'].includes(TARGET)) die('--target must be web or native');
const OUT = path.resolve(process.cwd(), args.out || path.join('dist', TARGET));
const STORE = !!args.store;

function die(msg) { console.error('BUILD FAILED: ' + msg); process.exit(1); }
const log = (m) => console.log(m);

/* ---------- 1. config (native) ---------- */
function loadConfig() {
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'roarcade.config.json'), 'utf8'));
  const localPath = path.join(ROOT, 'app', 'roarcade.config.local.json');
  if (fs.existsSync(localPath)) {
    const deep = (a, b) => { for (const k of Object.keys(b)) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = deep(a[k] || {}, b[k]); } else a[k] = b[k]; } return a; };
    deep(base, JSON.parse(fs.readFileSync(localPath, 'utf8')));
  }
  return base;
}
function storeCheck(cfg) {
  const bad = [];
  const flat = JSON.stringify(cfg);
  if (/EXAMPLE|example\.(com|invalid)/i.test(flat)) bad.push('EXAMPLE placeholder (bundle id / privacy policy url)');
  if (flat.includes('3940256099942544')) bad.push('Google test ad ids');
  if (bad.length) die('--store build blocked, owner values missing: ' + bad.join('; ') + '. Edit app/roarcade.config.json or app/roarcade.config.local.json.');
}

/* ---------- 2. copy ---------- */
const EXCLUDE = [
  /^dev(\/|$)/, /^ui\/board(\/|$)/, /^brand\/_src(\/|$)/, /^brand\/_contact-sheet/,
  /\.(md|psd|ai|map)$/i, /(^|\/)\.DS_Store$/, /(^|\/)Thumbs\.db$/,
];
if (TARGET === 'native') EXCLUDE.push(/^sw\.js$/, /^pwa\.js$/);
function copyTree(from, to, rel = '') {
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const r = rel ? rel + '/' + name : name;
    if (EXCLUDE.some((re) => re.test(r))) continue;
    const f = path.join(from, name), t = path.join(to, name);
    const st = fs.lstatSync(f);
    if (st.isDirectory()) copyTree(f, t, r); else if (st.isFile()) fs.copyFileSync(f, t);
  }
}
function walk(dir, rel = '') {
  let out = [];
  for (const name of fs.readdirSync(dir)) {
    const r = rel ? rel + '/' + name : name;
    const st = fs.statSync(path.join(dir, name));
    if (st.isDirectory()) out = out.concat(walk(path.join(dir, name), r)); else out.push(r);
  }
  return out;
}

/* ---------- 3. debug stripping ---------- */
// A tiny JS scanner: finds the end of a statement or block while skipping strings, template literals and comments.
function skipString(s, i) { const q = s[i]; i++; while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; } return i + 1; }
function skipTemplate(s, i) {
  i++;
  while (i < s.length && s[i] !== '`') {
    if (s[i] === '\\') { i += 2; continue; }
    if (s[i] === '$' && s[i + 1] === '{') { i = skipBalanced(s, i + 1, '{', '}'); continue; }
    i++;
  }
  return i + 1;
}
function skipBalanced(s, i, open, close) { // s[i] === open; returns index just after the matching close
  let d = 0;
  for (; i < s.length;) {
    const c = s[i];
    if (c === '\'' || c === '"') { i = skipString(s, i); continue; }
    if (c === '`') { i = skipTemplate(s, i); continue; }
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2) + 2; continue; }
    if (c === open) d++;
    else if (c === close) { d--; if (d === 0) return i + 1; }
    i++;
  }
  throw new Error('unbalanced ' + open);
}
function statementEnd(s, i) { // first ';' at depth 0, starting at i
  let d = 0;
  for (; i < s.length;) {
    const c = s[i];
    if (c === '\'' || c === '"') { i = skipString(s, i); continue; }
    if (c === '`') { i = skipTemplate(s, i); continue; }
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2) + 2; continue; }
    if ('({['.includes(c)) d++;
    else if (')}]'.includes(c)) d--;
    else if (c === ';' && d === 0) return i + 1;
    i++;
  }
  throw new Error('no statement end');
}
// Rule kinds: stmt (from the match to the end of the statement), block (from the match to the closing brace of the '{'
// that the match ends with), line (the whole line), replace (literal text swap).
const RULES = [
  { file: 'progression.js',    kind: 'block', re: /,\s*debug:\s*\{/, what: 'NA.debug (test + cheat helpers)' },
  { file: 'hub/na-mock.js',   kind: 'block', re: /,\s*debug:\s*\{/, what: 'NA.debug in the fallback mock' },
  { file: 'hub/hub.js',        kind: 'stmt',  re: /h \+= '<div class="sec-t u-txt u-h3">DEVELOPER<\/div>/, what: 'developer buttons in ME tab' },
  { file: 'hub/hub.js',        kind: 'block', re: /function devAction\(k\) \{/, what: 'developer actions' },
  { file: 'hub/hub.js',        kind: 'line',  re: /closest\('\[data-dev\]'\)/, what: 'developer click handler' },
  { file: 'hub/hub.js',        kind: 'stmt',  re: /window\.__venueFor = /, what: 'test global' },
  { file: 'hub/hub.js',        kind: 'stmt',  re: /window\.__hub = /, what: 'test global' },
  { file: 'party-hill/engine.js', kind: 'stmt', re: /window\.__PH_TEST = \{/, what: '__PH_TEST' },
  { file: 'party-hill/engine.js', kind: 'line', re: /const q = new URLSearchParams\(location\.search\);/, what: '?floor= parse' },
  { file: 'party-hill/engine.js', kind: 'line', re: /const fq = parseInt\(q\.get\('floor'\), 10\);/, what: '?floor= parse' },
  { file: 'party-hill/engine.js', kind: 'replace', from: 'if (fq && floorDef(fq)) startFloor(fq); else showMap();', to: 'showMap();', what: '?floor= start' },
  { file: 'party-hill/engine.js', kind: 'line', re: /searchParams\.set\('floor', n\)/, what: '?floor= write' },
  { file: 'party-hill/engine.js', kind: 'line', re: /searchParams\.delete\('floor'\)/, what: '?floor= write', partial: true },
  { file: 'brick-blitz.html',  kind: 'line',  re: /id="skipBtn" data-dev=/, what: 'skip-level button' },
  { file: 'brick-blitz.html',  kind: 'line',  re: /\$\('skipBtn'\)\.addEventListener/, what: 'skip-level handler' },
  { file: 'brick-blitz.html',  kind: 'stmt',  re: /if \(\/\[\?&\]debug\\b\/\.test\(location\.search\)\) window\.__bb = /, what: '?debug hook' },
  { file: 'river-run.html',    kind: 'stmt',  re: /window\.__rr = /, what: 'test/god-mode hook' },
  { file: 'smash-fest.html',   kind: 'stmt',  re: /window\.__SF = /, what: 'test hook' },
  { file: 'smash-fest.html',   kind: 'line',  re: /id="skipBtn" data-dev=/, what: 'skip-level button' },
  { file: 'smash-fest.html',   kind: 'line',  re: /\$\('skipBtn'\)\.onclick = /, what: 'skip-level handler' },
  { file: 'morro-bootcamp.html', kind: 'stmt', re: /window\.__nsr = /, what: 'test hook' },
];
function applyRule(text, rule) {
  if (rule.kind === 'replace') {
    if (!text.includes(rule.from)) return null;
    return text.replace(rule.from, rule.to);
  }
  const m = rule.re.exec(text);
  if (!m) return null;
  if (rule.kind === 'line') {
    const a = text.lastIndexOf('\n', m.index) + 1;
    let b = text.indexOf('\n', m.index); b = b < 0 ? text.length : b + 1;
    if (rule.partial) { // the delete() call sits inside a longer line: cut just the statement 'const u = ...; u.searchParams.delete(...); history.replaceState(...);'
      return text.slice(0, a) + text.slice(a, b).replace(/const u = new URL\(location\.href\);\s*u\.searchParams\.delete\('floor'\);\s*history\.replaceState\(null, '', u\);/, '') + text.slice(b);
    }
    return text.slice(0, a) + text.slice(b);
  }
  if (rule.kind === 'stmt') {
    const a = text.lastIndexOf('\n', m.index) + 1;
    const end = statementEnd(text, m.index);
    let b = end; while (text[b] === ' ' || text[b] === '\t') b++; if (text[b] === '\n') b++;
    return text.slice(0, m.index === a ? a : m.index) + text.slice(b);
  }
  if (rule.kind === 'block') {
    const open = m.index + m[0].length - 1;
    const end = skipBalanced(text, open, '{', '}');
    return text.slice(0, m.index) + text.slice(end);
  }
  return null;
}
function stripDebug(out) {
  for (const rule of RULES) {
    const p = path.join(out, rule.file);
    if (!fs.existsSync(p)) die(`strip rule for ${rule.file} (${rule.what}) but the file is missing: update tools/build-release.js`);
    const before = fs.readFileSync(p, 'utf8');
    const after = applyRule(before, rule);
    if (after === null) die(`strip rule not found in ${rule.file}: ${rule.what}. The source changed; update RULES in tools/build-release.js so the debug switch is still removed.`);
    fs.writeFileSync(p, after);
  }
}

/* Inline event handler attributes (onerror="...") cannot run under the CSP. The only ones in the code are image-load
 * fallbacks (party-hill art); in a packaged build every image ships, so the attribute is dropped. */
function stripInlineHandlers(out) {
  let n = 0;
  for (const f of walk(out)) {
    if (!/\.(js|html)$/.test(f) || f.startsWith('vendor/') || f.startsWith('native/')) continue;
    const p = path.join(out, f), t = fs.readFileSync(p, 'utf8');
    const u = t.replace(/\s+on(error|load|click|input|change)=(\\?)"[^"]*\2"/g, () => { n++; return ''; });
    if (u !== t) fs.writeFileSync(p, u);
  }
  return n;
}

/* ---------- 4. HTML processing + CSP ---------- */
const sha = (s) => 'sha256-' + crypto.createHash('sha256').update(s, 'utf8').digest('base64');
function inlineScripts(html) {
  const out = []; const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(html))) { if (!/\bsrc\s*=/.test(m[1]) && m[2].trim()) out.push({ attrs: m[1], body: m[2] }); }
  return out;
}
function csp(html) {
  const hashes = inlineScripts(html).map((s) => `'${sha(s.body)}'`);
  const d = [
    "default-src 'none'",
    `script-src 'self' ${hashes.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",   // games set inline style="" attributes; styles cannot run code
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self' data: blob:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'", "frame-src 'none'", "base-uri 'none'", "form-action 'none'",
  ];
  return d.join('; ');
}
function processHtml(file, injectNative) {
  let html = fs.readFileSync(file, 'utf8');
  // remote fonts: the fonts ship in hub/fonts and ui/ui.css already declares them
  html = html.replace(/<link[^>]+(fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>\s*/gi, '');
  if (injectNative) {
    html = html.replace(/<script src="pwa\.js"><\/script>\s*/g, '');   // the app has no service worker
    if (!/<script src="progression\.js"><\/script>/.test(html)) {
      if (/progression/.test(html)) die(path.basename(file) + ': progression.js tag has an unexpected form');
    } else {
      html = html.replace('<script src="progression.js"></script>', '<script src="progression.js"></script>\n<script src="native/na-native.js"></script>');
    }
  }
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp(html)}">`;
  if (!/<head[^>]*>/i.test(html)) die(path.basename(file) + ' has no <head>');
  // right after <meta charset> (it must stay within the first 1024 bytes), else straight after <head>
  html = /<meta charset[^>]*>/i.test(html) ? html.replace(/<meta charset[^>]*>/i, (c) => c + '\n' + meta) : html.replace(/<head[^>]*>/i, (h) => h + '\n' + meta);
  fs.writeFileSync(file, html);
}

/* ---------- 5. native bundle ---------- */
function buildNative(out, cfg) {
  const dir = path.join(out, 'native'); fs.mkdirSync(dir, { recursive: true });
  const pub = { admob: { android: {}, ios: {} }, removeAds: cfg.removeAds, analytics: cfg.analytics !== false, appName: cfg.appName };
  for (const p of ['android', 'ios']) for (const k of ['rewarded', 'interstitial']) pub.admob[p][k] = cfg.admob[p][k];   // the app ids stay in the native manifests
  let js = `/* Roarcade native layer (generated by tools/build-release.js) */\nwindow.NA_NATIVE_CONFIG = ${JSON.stringify(pub)};\n`;
  const srcDir = path.join(ROOT, 'app', 'native-src');
  for (const f of fs.readdirSync(srcDir).filter((n) => n.endsWith('.js')).sort()) js += '\n' + fs.readFileSync(path.join(srcDir, f), 'utf8');
  fs.writeFileSync(path.join(dir, 'na-native.js'), js);
}

/* ---------- 6. PWA: precache list + version ---------- */
function stampPwa(out) {
  const files = walk(out).filter((f) => !['sw.js', 'precache.json'].includes(f)).sort();
  const h = crypto.createHash('sha256');
  for (const f of files) { h.update(f); h.update(fs.readFileSync(path.join(out, f))); }
  const version = h.digest('hex').slice(0, 12);
  fs.writeFileSync(path.join(out, 'precache.json'), JSON.stringify(files.filter((f) => f !== 'index.html'), null, 0));
  const swp = path.join(out, 'sw.js');
  const sw = fs.readFileSync(swp, 'utf8');
  if (!/const VERSION = '[^']*';/.test(sw)) die('sw.js: VERSION line not found');
  fs.writeFileSync(swp, sw.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`));
  return { version, count: files.length };
}

/* ---------- 7. verify ---------- */
const FORBIDDEN = [
  [/\bNA\.debug\b/, 'NA.debug'], [/__PH_TEST/, '__PH_TEST'], [/\bdebug:\s*\{/, 'debug block'],
  [/window\.__(bb|nsr|SF|sb|hub|venueFor|rr)\s*=/, 'window.__ test global'],
  [/get\('floor'\)/, '?floor= parameter'], [/searchParams\.(set|delete)\('floor'/, '?floor= writer'],
  [/[?&]debug\\b/, '?debug switch'], [/data-dev\b/, 'developer button'], [/\son(error|load|click|input|change)\s*=\s*\\?["']/, 'inline event handler (blocked by CSP)'],
];
function verify(out) {
  const problems = [];
  for (const d of ['dev', 'ui/board', 'brand/_src']) if (fs.existsSync(path.join(out, d))) problems.push('excluded folder present: ' + d);
  for (const f of walk(out)) {
    const full = path.join(out, f);
    if (!/\.(html|js|css|webmanifest|json)$/.test(f)) continue;
    const text = fs.readFileSync(full, 'utf8');
    if (!f.startsWith('vendor/')) {
      for (const [re, label] of FORBIDDEN) if (re.test(text)) problems.push(`${f}: ${label}`);
      if (/(src|href)\s*=\s*["']https?:/i.test(text) || /url\(\s*["']?https?:/i.test(text) || /@import/.test(text)) problems.push(`${f}: remote URL or @import`);
    }
    if (f.endsWith('.js') && !f.startsWith('vendor/')) {
      try { new vm.Script(text, { filename: f }); } catch (e) { if (!/import|export/.test(String(e.message))) problems.push(`${f}: syntax error ${e.message}`); }
    }
    if (f.endsWith('.html')) {
      let i = 0;
      for (const s of inlineScripts(text)) {
        i++;
        const mod = /type\s*=\s*["']module/.test(s.attrs);
        try { if (mod) { const tmp = path.join(require('os').tmpdir(), `na-${process.pid}-${i}.mjs`); fs.writeFileSync(tmp, s.body); cp.execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); fs.unlinkSync(tmp); } else new vm.Script(s.body, { filename: f + '#inline' + i }); }
        catch (e) { problems.push(`${f}: inline script ${i} does not parse: ${String(e.stderr || e.message).split('\n')[0]}`); }
      }
      const m = /Content-Security-Policy" content="([^"]*)"/.exec(text);
      if (!m) problems.push(`${f}: no Content-Security-Policy`);
      else for (const s of inlineScripts(text)) if (!m[1].includes(sha(s.body))) problems.push(`${f}: inline script not covered by CSP hash`);
      if (m && /script-src[^;]*unsafe-(inline|eval)/.test(m[1])) problems.push(`${f}: CSP allows unsafe script`);
    }
  }
  return problems;
}

/* ---------- main ---------- */
(function main() {
  if (args.stamp) { const d = path.resolve(args.stamp); const r = stampPwa(d); log(`stamped ${d}: cache roarcade-${r.version}, ${r.count} files`); return; }
  const cfg = loadConfig();
  if (STORE) storeCheck(cfg);
  if (path.resolve(OUT).startsWith(SRC)) die('--out must be outside neon-arcade/');
  fs.rmSync(OUT, { recursive: true, force: true });
  copyTree(SRC, OUT);
  stripDebug(OUT);
  const handlers = stripInlineHandlers(OUT);
  if (TARGET === 'native') buildNative(OUT, cfg);
  for (const f of walk(OUT).filter((n) => n.endsWith('.html'))) processHtml(path.join(OUT, f), TARGET === 'native');
  let extra = '';
  if (TARGET === 'web') { const s = stampPwa(OUT); extra = `, offline cache roarcade-${s.version} (${s.count} files)`; }
  const problems = verify(OUT);
  if (problems.length) { console.error(problems.map((p) => '  - ' + p).join('\n')); die(`${problems.length} problem(s) in ${OUT}`); }
  const size = walk(OUT).reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);
  log(`OK ${TARGET} build -> ${path.relative(process.cwd(), OUT) || '.'} (${(size / 1048576).toFixed(1)} MB${extra}${handlers ? `, ${handlers} inline handlers removed` : ''})${STORE ? ', store checks passed' : ''}`);
})();
