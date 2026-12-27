const C='mis-paneles-f2fbefe44441',F=['./', 'geist.woff2', 'echarts.min.js', 'manifest.webmanifest', 'icono-192.png', 'ajustes.js?f2fbefe44441', 'textos.js?f2fbefe44441', 'local.js?f2fbefe44441', 'convierte.js?f2fbefe44441', 'motor.js?f2fbefe44441', 'vistas.js?f2fbefe44441', 'ia.js?f2fbefe44441', 'idiomas.js?f2fbefe44441', 'asistente.js?f2fbefe44441', 'app.js?f2fbefe44441'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mis-paneles-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C),g=await c.match('./');try{const n=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,x)=>setTimeout(x,g?4000:30000))]);if(n.ok)return n;return g||n}catch(x){return g||Response.error()}})());return}
e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
