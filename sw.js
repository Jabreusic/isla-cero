// ISLA CERO — Service Worker PWA (caché inteligente offline + actualizaciones automáticas)
const CACHE_NAME = 'isla-cero-pwa-v4';
const STATIC_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => /^isla-cero-pwa-v\d+$/.test(k) && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isHeavyStaticAsset(pathname) {
  return /\.(png|jpg|jpeg|webp|svg|ico|mp3|ogg|wav|m4a|woff2?)$/i.test(pathname)
    || pathname.includes('/sonidos/')
    || pathname.includes('/musica/')
    || pathname.includes('/vendor/');
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Nunca interceptar PeerJS, WebRTC ni orígenes externos
  if (url.origin !== self.location.origin) return;

  // Audio, música, iconos y librerías estáticas: Cache-First para cero tirones
  if (isHeavyStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // HTML, JS y CSS: Network-First con respaldo inmediato en caché (siempre toma actualizaciones al estar online)
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(async cached => {
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }
        return Response.error();
      }))
  );
});
