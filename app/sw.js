// 앱 파일을 보관해 인터넷 없이도 열리게 한다. 체인 요청은 건드리지 않는다.
const NAME = 'hexlab-1';
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME), r = await fetch('./', { cache: 'no-cache' }), html = await r.clone().text(); await c.put('./', r);
  await c.addAll([...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1])); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if ((k.startsWith('nuwallet-') || k.startsWith('hexlab-')) && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(NAME), page = e.request.mode === 'navigate'; try { const r = await fetch(e.request); if (r.ok) await c.put(page ? './' : e.request, r.clone()); return r; } catch (x) { const r = await c.match(page ? './' : e.request); if (r) return r; throw x; } })());
});
