const CACHE="namazban-static-v5";
const QURAN_CACHE="namazban-quran-v1";
const QURAN_HOST="https://cdn.globalquran.com";
const FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("namazban-static-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const url=new URL(e.request.url);
 if(url.origin===QURAN_HOST){
  e.respondWith(caches.open(QURAN_CACHE).then(async cache=>{
   const cached=await cache.match(e.request);if(cached)return cached;
   try{const response=await fetch(e.request);if(response&&response.ok&&response.type!=="opaque")await cache.put(e.request,response.clone());return response;}
   catch(err){return new Response("Offline data unavailable",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});}
  }));return;
 }
 if(url.origin!==self.location.origin)return;
 const icon=/\/icon-(192|512)\.png$/.test(url.pathname);
 if(icon){
  e.respondWith(caches.open(CACHE).then(async cache=>{
   try{const response=await fetch(e.request,{cache:"no-store"});if(response.ok)await cache.put(e.request,response.clone());return response;}
   catch(err){return (await cache.match(e.request))||(await cache.match(url.pathname.endsWith("icon-192.png")?"./icon-192.png":"./icon-512.png"))||new Response("Offline",{status:503});}
  }));return;
 }
 e.respondWith(caches.open(CACHE).then(async cache=>{
  const hit=await cache.match(e.request);if(hit)return hit;
  try{const response=await fetch(e.request);if(response&&response.ok)await cache.put(e.request,response.clone());return response;}
  catch(err){return e.request.mode==="navigate"?(await cache.match("./index.html"))||new Response("Offline",{status:503}):new Response("Offline",{status:503});}
 }));
});
