const cacheName='bleood-pages-v3'
const files=['./','ru.html','en.html','guide.html','guide-en.html','app.js','lookup.js','language.js','club.js','music.json','en-cards.json','icon192.png','icon512.png','manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files))))
self.addEventListener('fetch',e=>{if(files.some(f=>new URL(f,self.registration.scope).href===e.request.url))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))})