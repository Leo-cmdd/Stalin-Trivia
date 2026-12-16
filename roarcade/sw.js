/* Roarcade service worker: full offline play after the first load.
 *
 * VERSION is stamped by tools/gen-precache.js (a hash of every shipped file), so any change to the game gives a new
 * cache name; the old cache is deleted on activate. In the source tree it stays 'dev' and only caches what was visited.
 * precache.json (also written by the tool) lists every file; the lobby's files are fetched at install, the rest after.
 *
 * Strategy: cache-first for same-origin GET requests (a version's files never change), query strings ignored
 * (?daily=, ?splash). Navigations fall back to the cached index.html when offline. Nothing cross-origin is cached.
 */
'use strict';
const VERSION = '1d91bc3b6b33';
const CACHE = 'roarcade-' + VERSION;
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'progression.js', 'pwa.js'];

// Install is kept small on purpose: only the files the home lobby needs, so a new version takes over within seconds
// instead of after a ~30 MB download (on a phone the old lobby used to stay on screen until all of it had arrived).
// The rest of precache.json is fetched afterwards, when the page asks for it ('fill'), and anything missing in the
// meantime comes from the network and is cached on the way.
async function cacheAll(list) {
  const cache = await caches.open(CACHE);
  const todo = Array.from(new Set(list));
  let i = 0;
  async function worker() {
    while (i < todo.length) {
      const url = todo[i++];
      try {
        if (await cache.match(url, { ignoreSearch: true })) continue;
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) await cache.put(new Request(url), res);
      } catch (e) { /* offline or removed since the manifest was written: runtime caching will fill the gap */ }
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
}

async function manifest() {
  try {
    const r = await fetch('precache.json', { cache: 'no-store' });
    if (r.ok) return await r.json();
  } catch (e) { /* no manifest in dev */ }
  return [];
}

const LOBBY = /^(hub\/|ui\/kit\/|ui\/ui\.|brand\/brand\.js|brand\/icon-gen-1[89]|[^/]+\.(js|css|webmanifest)$)/;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const all = await manifest();
    await cacheAll(CORE.concat(all.filter((u) => LOBBY.test(u))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('roarcade-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  if (e.data === 'fill') e.waitUntil(manifest().then(cacheAll)); // the rest of the game, for offline play
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const home = await cache.match('index.html', { ignoreSearch: true });
        if (home) return home;
      }
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});
