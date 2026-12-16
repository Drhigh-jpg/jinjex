/* JINJEX service worker — offline support.
   Pages, scripts and styles: network first (always fresh when online), cache as fallback.
   Images and fonts: served from cache, refreshed in the background.
   Bump VERSION when you want every visitor's cache cleared. */
const VERSION = 'jinjex-v7';
const SHELL = [
  './',
  'index.html',
  'css/style.css',
  'js/catalog.js',
  'js/app.js',
  'manifest.webmanifest',
  'assets/icons/icon-192.png',
  'assets/img/logo.png',
  'assets/img/lily.png',
  'assets/img/diamond.png',
  'assets/img/crown.png',
  'assets/img/swagger.jpg',
  'assets/img/moments.jpg',
  'assets/img/albert.jpg',
  'assets/shop/coat.jpg',
  'assets/shop/hl-clip.jpg',
  'assets/shop/hl-leather.jpg',
  'assets/shop/hl-pocket.jpg',
  'assets/shop/hl-zleather.jpg',
  'assets/shop/love-card.jpg',
  'assets/shop/swagger-wide.jpg',
  'assets/shop/tee.jpg',
  'assets/shop/trouser.jpg',
  'assets/shop/zigan-card.jpg',
  'assets/shop/zigan.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (sameOrigin && (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/admin') || url.search.startsWith('?t='))) return;   // the dashboard is never stored
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;

  const isMedia = isFont || /\.(png|jpe?g|webp|svg|woff2?)$/i.test(url.pathname);

  if (isMedia) {
    // stale-while-revalidate
    event.respondWith(caches.open(VERSION).then(async cache => {
      const hit = await cache.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // network first
  event.respondWith(
    fetch(req)
      .then(res => { if (res.ok) caches.open(VERSION).then(c => c.put(req, res.clone())); return res; })
      .catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
  );
});
