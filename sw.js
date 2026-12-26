const CACHE_NAME = 'focusflow-v3';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './mascots/furina-sticker-3.webp',
  './mascots/furina-sticker-1.webp',
  './mascots/furina-sticker-2.webp',
  './mascots/furina-chibi.webp',
  './mascots/ellen-chibi-2.webp',
  './mascots/ellen-chibi-1.webp',
  './mascots/ellen-icon.webp',
  './mascots/ellen-adult-portrait.webp',
  './mascots/ellen-adult-record.webp',
  './mascots/tsaritsa-chibi-1.webp',
  './mascots/tsaritsa-chibi-2.webp',
  './mascots/tsaritsa-chibi-3.webp',
  './mascots/einstein-tongue.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for immutable mascot images & icons
  if (url.pathname.includes('/mascots/') || url.pathname.endsWith('.png')) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((res) => {
            if (res && res.status === 200) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
            }
            return res;
          })
      )
    );
    return;
  }

  // Network-first for HTML/CSS/JS so updates apply immediately on iPhone PWA
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
