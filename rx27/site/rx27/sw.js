// Rx27 offline: everything except the live wall is saved on first visit.
const V = 'rx27-v2';
const FILES = ['./', 'css/fonts.css', 'css/app.css', 'js/app.js', 'js/ui.js', 'js/cards.js', 'js/data.js', 'js/kit.js', 'js/kitdata.js', 'js/calc.js', 'js/wall.js', 'img/pans.webp', 'img/ndevl.svg', 'img/icon.svg', 'manifest.webmanifest',
  ...[50, 65, 80, 100, 125, 150].map(w => `fonts/Dose${w}.woff2`), 'fonts/Familjen500.woff2', 'fonts/Familjen700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rx27-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return;
  // network first so a fix reaches everyone; the saved copy answers when the network is slow or gone
  e.respondWith((async () => {
    const c = await caches.open(V), key = e.request.mode === 'navigate' ? './' : e.request, saved = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!saved) return net; net.catch(() => {});
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 1800))]);
  })());
});
