// Kotikeskus: sovelluksen runko välimuistiin, jotta sivu aukeaa myös ilman verkkoa (tiedot tulevat Supabasesta).
const CACHE = 'kotikeskus-v59';
const SHELL = ['./', 'index.html', 'supabase.js', 'makrot.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'badge-96.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Oma sivu: verkko ensin, välimuisti varalla. Supabasen kutsuihin ei kosketa.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then((m) => m || caches.match('index.html'))));
});
// Muistutukset (Edge Function 'muistutukset' lähettää Web Push -viestin)
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'Kotikeskus', body: e.data ? e.data.text() : '' }; }
  const base = self.registration.scope;
  e.waitUntil(self.registration.showNotification(d.title || 'Kotikeskus', {
    body: d.body || '', tag: d.tag, icon: base + 'icon-192.png', badge: base + 'badge-96.png', data: { url: base + (d.url || '') }, renotify: !!d.tag,
    // kokkausajastin: ilmoitus jää näkyviin, kunnes se kuitataan, ja värisee pidempään
    ...(d.timer ? { requireInteraction: true, vibrate: [400, 200, 400, 200, 800] } : {}),
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    if (c) { c.focus(); if ('navigate' in c && url !== self.registration.scope) return c.navigate(url).catch(() => {}); return; }
    return self.clients.openWindow(url);
  }));
});
