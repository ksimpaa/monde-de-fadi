// Le monde de Fadi: keeps the app and the pictures already seen so stories work offline.
const V='fadi-v6',RT='fadi-rt-v1',SHELL=['./','./index.html','./icon.svg','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==RT).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const KEEP=/^https:\/\/(upload\.wikimedia\.org|image\.pollinations\.ai|fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com\/ajax\/libs\/pdf\.js)\//;
async function trim(){const c=await caches.open(RT),ks=await c.keys();for(let i=0;i<ks.length-200;i++)await c.delete(ks[i])}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r.mode==='navigate'?'./index.html':r,cp))}return res}).catch(()=>caches.match(r.mode==='navigate'?'./index.html':r,{ignoreSearch:true}).then(x=>x||caches.match('./index.html'))));
    return}
  if(KEEP.test(r.url)){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(RT).then(c=>c.put(r,cp)).then(trim)}return res})));
  }
});
