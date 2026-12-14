// Siam Agent service worker
// Bump CACHE_VERSION on every release so old caches are cleared cleanly.
const CACHE_VERSION = 'v2';
const APP_CACHE = `siam-agent-app-${CACHE_VERSION}`;
const RUNTIME_CACHE = `siam-agent-runtime-${CACHE_VERSION}`;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon-maskable-512.png'
];

// External assets worth keeping for offline use (fonts). Online TTS audio
// endpoints are deliberately NOT cached: offline, the app falls back to the
// browser's built-in speechSynthesis.
const CACHEABLE_CROSS_ORIGIN_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => Promise.allSettled(APP_SHELL.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith('siam-agent-') && key !== APP_CACHE && key !== RUNTIME_CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function staleWhileRevalidate(request, cacheName) {
  return caches.open(cacheName).then(async cache => {
    const cached = await cache.match(request);
    const network = fetch(request)
      .then(response => {
        if (response && (response.ok || response.type === 'opaque')) {
          cache.put(request, response.clone());
        }
        return response;
      })
      .catch(() => cached);
    return cached || network;
  });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Page navigations: network first, fall back to the cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match('./index.html').then(cached => cached || caches.match('./'))
      )
    );
    return;
  }

  // Same-origin app shell / icons: cache-first via stale-while-revalidate.
  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(request, APP_CACHE));
    return;
  }

  // Cross-origin fonts/CDN assets: stale-while-revalidate runtime cache.
  if (CACHEABLE_CROSS_ORIGIN_HOSTS.has(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
  }
  // Everything else (online TTS audio etc.): straight to network.
});
