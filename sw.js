// Funciona sin conexión: red primero, copia guardada si falla.
const C = 'ingles-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ingles-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || /[?]v=/.test(e.request.url) || !e.request.url.startsWith(self.registration.scope)) return; if (/\/img\//.test(e.request.url)) return e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(x => x.put(e.request, k)); } return r; })));
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
