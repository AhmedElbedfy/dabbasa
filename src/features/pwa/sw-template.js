/* Offline service worker. Generated at build time from src/features/pwa/sw-template.js:
   the file list and cache name are filled in by vite.config.ts. It only ever answers
   same-origin GET requests from its own cache, and makes no other network calls. */
const CACHE_NAME = __CACHE_NAME__;
const PRECACHE = __PRECACHE__;

// "reload" asks the server for every file. Without it, a browser that opened the app minutes before an
// update can hand over its own older copy of a page, which then stays here until the next update.
self.addEventListener('install', (event) => {
  const files = PRECACHE.map((path) => new Request(path, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(files)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      if (request.mode === 'navigate') {
        return fetch(request).catch(() => caches.match('./index.html'));
      }
      return fetch(request);
    }),
  );
});
