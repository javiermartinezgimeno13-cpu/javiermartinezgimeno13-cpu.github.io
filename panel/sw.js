const C='mi-panel-5dee5b0d8f73',F=['./','echarts.min.js','geist.woff2','manifest.webmanifest','icono-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mi-panel-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.txt'))return;
  if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C),g=await c.match('./');try{const n=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,x)=>setTimeout(x,g?4000:30000))]);if(n.ok){c.put('./',n.clone());return n}return g||n}catch(x){return g||Response.error()}})());return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)))});
