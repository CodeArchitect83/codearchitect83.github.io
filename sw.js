'use strict';
const CACHE_NAME='world-war-4-rebuild-v21';
const PARTS=Array.from({length:10},(_,i)=>'./bundle/part-'+String(i).padStart(2,'0')+'.txt');
const CORE=['./','./index.html','./manifest.webmanifest','./assets/app-icon.svg','./assets/world-map.svg','./assets/earth.svg','./assets/command.svg','./assets/port.svg','./assets/convoy.svg','./assets/radar.svg','./assets/hospital.svg','./assets/city.svg','./assets/agriculture.svg','./assets/power.svg','./assets/summit.svg',...PARTS];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(caches.match(request).then(cached=>{
  const fresh=fetch(request).then(response=>{if(response&&response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(request,response.clone()));return response}).catch(()=>cached);
  return cached||fresh;
 }));
});
