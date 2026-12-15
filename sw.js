/* ==========================================================================
   Service Worker — Vademécum Clínico (GitHub Pages Offline-First)
   ========================================================================== */

const CACHE_STATIC = 'vademecum-static-v12';
const CACHE_DATA = 'vademecum-data-v12';

const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './interacciones_reglas.js',
  './protocolos_clinicos.js',
  './app.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const staticCache = await caches.open(CACHE_STATIC);
    await staticCache.addAll(STATIC_ASSETS);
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

  // Nunca cachear ni servir desde caché data.json (app.js maneja respaldo offline en localStorage)
  if (url.pathname.includes('data.json') || request.url.includes('data.json')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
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
