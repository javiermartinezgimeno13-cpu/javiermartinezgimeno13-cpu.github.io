const C='mis-paneles-f87bd3f7c1a4',F=['./', 'geist.woff2', 'echarts.min.js', 'manifest.webmanifest', 'icono-192.png', 'ajustes.js?f87bd3f7c1a4', 'textos.js?f87bd3f7c1a4', 'local.js?f87bd3f7c1a4', 'convierte.js?f87bd3f7c1a4', 'motor.js?f87bd3f7c1a4', 'vistas.js?f87bd3f7c1a4', 'ia.js?f87bd3f7c1a4', 'idiomas.js?f87bd3f7c1a4', 'asistente.js?f87bd3f7c1a4', 'app.js?f87bd3f7c1a4'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mis-paneles-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C),g=await c.match('./');try{const n=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,x)=>setTimeout(x,g?4000:30000))]);if(n.ok)return n;return g||n}catch(x){return g||Response.error()}})());return}
e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
