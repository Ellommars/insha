/* Keeps the site working without internet. The page itself is fetched fresh when online. */
const V = 'insha-3', FILES = ['./', 'index.html', 'style.css', 'theme.js', 'content.js', 'engine.js', 'app.js', 'manifest.webmanifest', 'fonts/archivo.woff2', 'fonts/literata.woff2', 'fonts/kalam.woff2', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('insha-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const font = e.request.url.includes('/fonts/');
  const fresh = () => fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  e.respondWith(font ? caches.match(e.request, { ignoreSearch: true }).then(r => r || fresh()) : fresh().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
