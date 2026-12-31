const key='lift-v1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./app.webmanifest','./icon.svg'])))
self.onfetch=e=>{let u=e.request.url;if(u.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request.mode==='navigate'?'./':e.request))))}
