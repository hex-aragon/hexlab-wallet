const key='lift-v3'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./motion.html','./app.webmanifest','./icon.svg'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true}))))}