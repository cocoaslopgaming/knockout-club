// KNOCKOUT CLUB service worker — network-first navigations (self-updating installs),
// cache-first same-origin assets. Bump BUILD every ship so old caches get purged.
const BUILD='KOCLUB-v5';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(BUILD).then(c=>c.addAll(ASSETS)).catch(()=>{})
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==BUILD).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  let url;
  try{url=new URL(req.url)}catch(err){return}
  if(url.origin!==self.location.origin)return; // only same-origin
  if(req.mode==='navigate'){
    // network-first: always try the network, fall back to cache when offline
    e.respondWith(
      fetch(req,{cache:'reload'}).then(res=>{
        const copy=res.clone();
        caches.open(BUILD).then(c=>c.put(req,copy)).catch(()=>{});
        return res;
      }).catch(()=>caches.match(req).then(m=>m||caches.match('./index.html')))
    );
    return;
  }
  // cache-first for assets
  e.respondWith(
    caches.match(req).then(m=>m||fetch(req).then(res=>{
      const copy=res.clone();
      caches.open(BUILD).then(c=>c.put(req,copy)).catch(()=>{});
      return res;
    }))
  );
});