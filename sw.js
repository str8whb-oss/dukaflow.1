const CACHE='dukaflow-v1';
const FILES=['./','index.html','master.html','start.html','welcome.html','get-started.html','catalogue.html','inventory.html','debts.html','credits.html','terms.html','privacy.html','css/styles.css','js/app.js','js/storage.js','js/auth.js','js/credit.js','js/ui.js','manifest.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c)).catch(()=>{});return r})
  .catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
