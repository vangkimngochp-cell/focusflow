const CACHE_NAME = 'focusflow-v2';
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

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
