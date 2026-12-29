// EG Vault (app unica): si apre anche senza rete (i dati li gestisce Firebase, anche offline)
const CACHE = 'egv-13.6.0-my8w35x0';
const FILE = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png', 'icona-180.png', 'pdf.worker.min.mjs'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase: mai dalla cache
  // prima la rete (così arrivano gli aggiornamenti), se manca la rete la copia salvata
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
// 10E · notifiche push mandate dal PC (arrivano anche con l'app chiusa)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { t: 'EG Vault', b: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.t || 'EG Vault', { body: d.b || '', icon: 'icona-192.png', badge: 'icona-192.png', tag: d.tag || undefined, data: { u: d.u || '' }, vibrate: [120, 60, 120] }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const v = (e.notification.data || {}).u || ''; for (const c of l) if ('focus' in c) { c.postMessage({ vai: v }); return c.focus(); } return self.clients.openWindow('./' + (v ? '?vai=' + encodeURIComponent(v) : '')); }));
});
