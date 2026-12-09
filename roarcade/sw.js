/* Roarcade service worker: full offline play after the first load.
 *
 * VERSION is stamped by tools/gen-precache.js (a hash of every shipped file), so any change to the game gives a new
 * cache name; the old cache is deleted on activate. In the source tree it stays 'dev' and only caches what was visited.
 * precache.json (also written by the tool) lists every file to download at install time.
 *
 * Strategy: cache-first for same-origin GET requests (a version's files never change), query strings ignored
 * (?daily=, ?splash). Navigations fall back to the cached index.html when offline. Nothing cross-origin is cached.
 */
'use strict';
const VERSION = '391248d20b0d';
const CACHE = 'roarcade-' + VERSION;
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'progression.js', 'pwa.js'];

async function precache() {
  const cache = await caches.open(CACHE);
  let list = CORE;
  try {
    const r = await fetch('precache.json', { cache: 'no-store' });
    if (r.ok) list = CORE.concat(await r.json());
  } catch (e) { /* no manifest in dev: core only */ }
  // One failed file must not abort the install (e.g. a file removed since the manifest was written).
  const todo = Array.from(new Set(list));
  let i = 0;
  async function worker() {
    while (i < todo.length) {
      const url = todo[i++];
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) await cache.put(new Request(url), res);
      } catch (e) { /* offline during install: runtime caching will fill the gap */ }
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
}

self.addEventListener('install', (e) => { e.waitUntil(precache().then(() => self.skipWaiting())); });

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('roarcade-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });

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
