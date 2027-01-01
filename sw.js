const C='atlas-v35';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('atlas-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.searchParams.has('fresh'))return;
  const save=x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)));}return x;};
  // модели берём из кэша, остальное сначала из сети, чтобы обновления доходили
  e.respondWith(u.pathname.endsWith('.glb')
    ?caches.match(r).then(h=>h||fetch(r).then(save))
    :fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||Response.error())));
});
