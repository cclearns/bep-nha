// Bếp Nhà: service worker. build.py chèn mã băm của index.html vào tên bộ nhớ đệm, nên mỗi bản build có bộ đệm riêng.
const V = 'bepnha-a59826bdb1';
const CORE = ['./', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bepnha-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;
  e.respondWith(caches.open(V).then(async c => {
    const key = q.mode === 'navigate' ? './' : q, hit = await c.match(key);
    const net = fetch(q).then(r => { if (r.ok || r.type === 'opaque') c.put(key, r.clone()); return r; });
    if (font && hit) return hit;                       // font: ưu tiên bản đã lưu
    if (q.mode === 'navigate') return net.catch(() => hit || Response.error());   // trang: ưu tiên mạng, mất mạng thì dùng bản lưu
    if (hit) { net.catch(() => { }); return hit; }     // còn lại: trả bản lưu, cập nhật ngầm
    return net;
  }));
});
