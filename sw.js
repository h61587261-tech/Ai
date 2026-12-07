const C = 'aim-v1', CDN = ['esm.run', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html']).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), same = u.origin === location.origin;
  if (!same && !CDN.includes(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (same) { // الصفحة نفسها: النت الأول عشان التحديثات، وبعدين النسخة المحفوظة
      try { const res = await fetch(r); if (res && res.ok) c.put(r, res.clone()); return res; }
      catch (err) { return (await c.match(r)) || (r.mode === 'navigate' ? await c.match('./index.html') : Response.error()); }
    }
    const hit = await c.match(r); if (hit) return hit; // مكتبات النت: المحفوظ الأول
    try { const res = await fetch(r); if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }
    catch (err) { return Response.error(); }
  })());
});
