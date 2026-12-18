// Offline copy: network first, fall back to the saved copy when offline or slow.
const C='trip-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./'])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const key=r.mode==='navigate'?'./':r;
 e.respondWith((async()=>{
  const c=await caches.open(C);
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put(key,res.clone());return res});
  const hit=await c.match(key);
  if(!hit)return net;
  const slow=new Promise(ok=>setTimeout(()=>ok(hit),5000));
  return Promise.race([net.catch(()=>hit),slow]);
 })());
});
