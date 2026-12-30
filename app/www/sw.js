// Pixrun service worker: the game keeps working offline once it has been opened.
// index.html is network-first (a new build shows up on the next online launch), everything else cache-first.
const V = 'pixrun-c8ee458b0f';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];
// models and pictures: the name carries a hash, so one an older build already keeps is taken over and not downloaded again
const VERI = ['veri/three-r188.min.js', 'veri/model-b055926722.js', 'veri/yaratik-cbb269d63f.js', 'veri/resim-22354d14f1.js', 'veri/diyar0-4b77a09e8c.js', 'veri/sayfa-db0898d7d3.js', 'veri/diyar1-05154c9fe9.js', 'veri/diyar2-eb98af3804.js', 'veri/diyar3-659fd44fbd.js', 'veri/diyar4-31032d935e.js', 'veri/diyar5-0b8f57e094.js', 'veri/diyar6-3346e81943.js', 'veri/diyar7-bf2f9ed378.js', 'veri/diyar8-f819d7e98b.js'];
const take = (c, u) => caches.match(u).then((hit) => hit ? c.put(u, hit) : c.add(u));
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE).then(() => Promise.all(VERI.map((u) => take(c, u))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pixrun-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put('index.html', cp)); }
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => {
    if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); }
    return res;
  })));
});
