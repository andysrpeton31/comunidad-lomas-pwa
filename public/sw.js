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
  // Diagnostic requests must reach the network, never the offline icon cache.
  if (url.searchParams.has('dev-icon-check')) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) return;
  // The manual update is network-first with a unique URL, while offline fallback still works.
  const asset = url.pathname.startsWith(scope.pathname + 'assets/') || url.pathname.startsWith(scope.pathname + 'icons/');
  if (!asset && request.mode !== 'navigate') return;
  event.respondWith((async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      let response;
      try { response = await fetch(request, {cache:request.mode==='navigate'?'no-store':'no-cache',signal:controller.signal}); }
      finally { clearTimeout(timer); }
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE);
        // Cache a canonical shell rather than accumulating update query variants.
        await cache.put(request.mode==='navigate'?scope.href:request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request.mode==='navigate'?scope.href:request);
      if (cached) return cached;
      if (request.mode === 'navigate') return new Response('Sin conexión. Volvé a abrir el prototipo cuando tengas internet.', {headers:{'Content-Type':'text/plain; charset=utf-8'}});
      throw error;
    }
  })());
});

// Clicking the local DEV notification returns to the installed app or opens its start URL.
self.addEventListener('notificationclick', event => {
  if(event.notification.data?.type !== 'lomas-dev-test') return;
  event.notification.close();
  event.waitUntil((async () => {
    const target = self.registration.scope;
    const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const app = windows.find(client => {
      const url = new URL(client.url);
      const start = new URL(target);
      return url.origin === start.origin && (url.pathname === start.pathname || url.pathname === start.pathname + 'index.html');
    });
    if(app && 'focus' in app) {
      try { await app.focus(); return; } catch { /* Open the app if focusing fails. */ }
    }
    await self.clients.openWindow(target);
  })());
});
