/* Permite instalar la app y usarla sin conexión. */
const CACHE='gsleep-v1';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const SHELL=['./','index.html','manifest.webmanifest','css/styles.css','js/logic.js','js/app.js',
 'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',
 CDN+'react/18.3.1/umd/react.production.min.js',CDN+'react-dom/18.3.1/umd/react-dom.production.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('gsleep-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const store=async(req,res)=>{if(res.ok)(await caches.open(CACHE)).put(req,res.clone());return res};
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;
 if(req.url.startsWith(CDN)) /* versiones fijas: primero la copia guardada */
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>store(req,r))));
 else if(new URL(req.url).origin===location.origin) /* primero la red, para recibir actualizaciones */
  e.respondWith(fetch(req).then(r=>store(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||Response.error())));
});
