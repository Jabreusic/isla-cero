// ISLA CERO — Service Worker PWA (caché inteligente offline + actualizaciones automáticas)
const CACHE_NAME = 'isla-cero-pwa-v40';
const STATIC_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/atardecer.jpg',
  './icons/icon.svg',
  './icons/interfaz.png',
  './icons/interfaz-2.png',
  './icons/interfaz-3.png',
  './icons/interfaz-4.png',
  './icons/interfaz-5.png',
  './icons/interfaz-6.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Prepare one complete version before replacing the installed app. The first
// page load is not controlled by this worker, including lazy Three.js imports.
async function prepareGame(){
  const cache=await caches.open(CACHE_NAME);
  const root=new URL('./index.html',self.location.href);
  const pending=new Set(STATIC_SHELL.map(path=>new URL(path,root).href));
  const visited=new Set();
  while(pending.size){
    const batch=Array.from(pending).slice(0,6);
    await Promise.all(batch.map(async url=>{
      pending.delete(url);
      visited.add(url);
      const response=await fetch(url,{cache:'reload'});
      if(!response.ok)throw new Error('No se pudo instalar '+url);
      const path=new URL(url).pathname;
      if(url===root.href||path.endsWith('.mjs')||path.endsWith('/three.module.js')){
        const code=await response.clone().text();
        const refs=url===root.href
          ? /["']((?:\.\/)?(?:js|css)\/[^"'\s]+\.(?:m?js|css)(?:\?v=\d+)?)["']/g
          : /(?:from\s*|import\s*\(?\s*)["'](\.[^"']+)["']/g;
        for(const [,relative] of code.matchAll(refs)){
          const child=new URL(relative,url);
          if(child.origin===root.origin&&!visited.has(child.href))pending.add(child.href);
        }
      }
      await cache.put(url,response);
    }));
  }
}

self.addEventListener('install', event => {
  event.waitUntil(prepareGame().then(()=>self.skipWaiting()));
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
