// Gut Gauge offline helper (sw.js on GitHub). Keeps a copy of the page so it opens with no internet.
// Always tries the internet first (so updates arrive); falls back to the saved copy after 4 s or when offline.
const CACHE = 'gutgauge-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'].map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const saved = () => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./'));
  const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; });
  const slow = new Promise(ok => setTimeout(() => saved().then(m => m && ok(m)), 4000));
  e.respondWith(Promise.race([net, slow]).catch(saved));
});
