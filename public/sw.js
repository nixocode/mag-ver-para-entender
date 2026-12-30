// Offline support.
// - Pages and the data of /api/ (the search list): network first (with navigation preload, so the worker never delays a page), cached copy when offline.
// - Hashed build files under /assets/: cache first (their names change whenever their content does).
// - Everything else (icons, manifest): served from cache if present and refreshed in the background.
const CACHE = 'mag-v3';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});
const put = (req, res) => { if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const pagina = req.mode === 'navigate';
  if (pagina || url.pathname.includes('/api/')) {
    e.respondWith((async () => {
      try { return put(req, (await e.preloadResponse) || (await fetch(req))); }
      catch { return (await caches.match(req)) || (pagina && (await caches.match(new URL('./', self.registration.scope).href))) || Response.error(); }
    })());
  } else if (url.pathname.includes('/assets/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => put(req, res))));
  } else {
    e.respondWith(caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => put(req, res)).catch(() => hit);
      return hit || net;
    }));
  }
});
