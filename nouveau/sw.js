/* SK DESIGN : garde la page sur l'appareil pour l'ouvrir tout de suite et sans internet.
   Une nouvelle version est préparée à côté ; elle remplace l'ancienne quand la personne clique « Mettre à jour ». */
const V = '38577999c0c5', C = 'skdesign-nouveau-' + V, PAGE = './';
const PLUS = ['manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-masque-512.png', 'icone-apple-180.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const r = await fetch(new Request(PAGE, { cache: 'no-cache' }));
  if (!r.ok) throw new Error('page ' + r.status);
  /* le serveur peut encore donner l'ancienne page pendant quelques minutes : on ne la garde pas sous le nouveau nom */
  const tete = await r.clone().text();
  if (!tete.slice(0, 4000).includes('name="skv" content="' + V + '"')) throw new Error('page pas encore à jour');
  const c = await caches.open(C);
  await c.put(PAGE, r);
  await Promise.all(PLUS.map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('skdesign-nouveau-') && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'va') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), base = new URL(PAGE, self.registration.scope);
  if (q.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const nom = u.pathname.slice(base.pathname.length);
  if (nom === '' || nom === 'index.html') e.respondWith(caches.open(C).then(c => c.match(PAGE)).then(r => r || fetch(q)));
  else if (PLUS.includes(nom)) e.respondWith(caches.open(C).then(c => c.match(nom)).then(r => r || fetch(q)));
});
