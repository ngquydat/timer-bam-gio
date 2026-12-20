// Service worker: lưu app vào máy để dùng khi mất mạng.
// Mở app có mạng thì tự cập nhật ngầm, lần mở kế tiếp sẽ dùng bản mới.
var V = 'bam-gio-v1';
var FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES) }).then(function () { return self.skipWaiting() }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(req).then(function (r) {
      if (r && r.ok && new URL(req.url).origin === location.origin) {
        var cp = r.clone();
        caches.open(V).then(function (c) { c.put(req, cp) });
      }
      return r;
    }).catch(function () { return hit || caches.match('index.html') });
    return hit || net;
  }));
});
