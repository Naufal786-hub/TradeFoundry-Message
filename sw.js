self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate')
    e.respondWith(fetch(e.request).catch(() => new Response('Tidak ada internet', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')));
});
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window' });
    if (open.some(c => c.focused)) return;
    if (d.unread && navigator.setAppBadge) await navigator.setAppBadge(d.unread).catch(() => {});
    await self.registration.showNotification(d.title || 'Pesan baru', {
      body: d.body, icon: 'icon-192.png', tag: d.tag, renotify: true, vibrate: [200, 100, 200]
    });
  })());
});
