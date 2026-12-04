/* Build identifier replaced at build time. Network-first to avoid stale DEV versions. */
const CACHE = 'comunidad-lomas-dev-__BUILD_ID__';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('comunidad-lomas-dev-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) return;
  const asset = url.pathname.startsWith(scope.pathname + 'assets/') || url.pathname.startsWith(scope.pathname + 'icons/');
  if (!asset && request.mode !== 'navigate') return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request, {cache:'no-cache'});
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') return new Response('Sin conexión. Volvé a abrir el prototipo cuando tengas internet.', {headers:{'Content-Type':'text/plain; charset=utf-8'}});
      throw error;
    }
  })());
});
