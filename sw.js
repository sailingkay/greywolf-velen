/* 灰狼：霧沼之獸 — offline service worker (v1.0.1 icons)
 * Bump VERSION on every release (and copy pwa/* to the Pages site root).
 * Strategy: navigations = network-first with cached shell fallback;
 * static assets = cache-first, then network + cache.
 */
const VERSION = 'ww-v1.0.1';
const SHELL = ['index.html', 'manifest.webmanifest', 'favicon.ico', 'favicon-16.png', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  if (isNav) {
    event.respondWith(
      fetch(req).then((res) => {
        try { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('index.html', copy)); } catch (e) {}
        return res;
      }).catch(() => caches.match('index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && (url.pathname.indexOf('/assets/') >= 0 || /\.(png|ico|webmanifest|html|css|js)$/.test(url.pathname))) {
          try { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } catch (e) {}
        }
        return res;
      });
    })
  );
});
