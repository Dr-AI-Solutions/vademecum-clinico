/* ==========================================================================
   Service Worker — Vademécum Clínico (GitHub Pages Offline-First)
   ========================================================================== */

const CACHE_STATIC = 'vademecum-static-v1';
const CACHE_DATA = 'vademecum-data-v1';

const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const staticCache = await caches.open(CACHE_STATIC);
    await staticCache.addAll(STATIC_ASSETS);

    // Precarga opcional de data.json para tener respaldo offline desde la primera visita
    try {
      const dataCache = await caches.open(CACHE_DATA);
      const dataResp = await fetch('./data.json', { cache: 'no-cache' });
      if (dataResp.ok) {
        await dataCache.put('./data.json', dataResp);
      }
    } catch {
      // Si se instala sin red, se omitirá hasta el próximo fetch exitoso
    }

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const validCaches = new Set([CACHE_STATIC, CACHE_DATA]);
    const keys = await caches.keys();
    await Promise.all(
      keys.map((key) => (validCaches.has(key) ? null : caches.delete(key)))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // No interceptar APIs externas (OpenFDA, GitHub REST API)
  if (url.origin !== self.location.origin) return;

  // Estrategia Network-First para data.json
  if (url.pathname.endsWith('/data.json') || url.pathname === '/data.json') {
    event.respondWith((async () => {
      const dataCache = await caches.open(CACHE_DATA);
      try {
        const networkResp = await fetch(request);
        if (networkResp && networkResp.ok) {
          await dataCache.put(request, networkResp.clone());
        }
        return networkResp;
      } catch {
        const cached = await dataCache.match(request) || await dataCache.match('./data.json');
        if (cached) return cached;
        return new Response(JSON.stringify({ error: 'Offline y sin respaldo en caché' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    })());
    return;
  }

  // Estrategia Cache-First para assets estáticos
  event.respondWith((async () => {
    const staticCache = await caches.open(CACHE_STATIC);
    const cached = await staticCache.match(request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const networkResp = await fetch(request);
      if (networkResp && networkResp.ok) {
        await staticCache.put(request, networkResp.clone());
      }
      return networkResp;
    } catch {
      // Si es navegación offline, devolver index.html cacheado
      if (request.mode === 'navigate') {
        const fallback = await staticCache.match('./index.html');
        if (fallback) return fallback;
      }
      return new Response('Recurso no disponible sin conexión.', { status: 503 });
    }
  })());
});
