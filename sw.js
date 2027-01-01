'use strict';
// Only the app shell is cached. Audio, HEAD, Range and checkout traffic remain native network requests.
const CACHE='echoverse-newyears27-shell-v1';
const root=new URL('./',self.registration.scope);
const core=['./','index.html','pwa.js','manifest.webmanifest','branding/favicon.svg','branding/favicon.ico','branding/favicon-32.png','branding/favicon-180.png','branding/favicon-192.png','branding/favicon-512.png','branding/app-maskable.svg','midnightreboot26.png'];
const cacheable=new Set(core.map(path=>new URL(path,root).pathname));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(core.map(path=>new Request(new URL(path,root),{cache:'reload'})))))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('echoverse-newyears27-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
const req=event.request,url=new URL(req.url);
if(req.method!=='GET'||req.headers.has('range')||req.destination==='audio'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname)||/\.mp3$/i.test(url.pathname))return;
const nav=req.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===root.pathname+'index.html');if(!nav&&!cacheable.has(url.pathname))return;
event.respondWith((async()=>{const cache=await caches.open(CACHE);const key=nav?new URL('./',root).href:new URL(url.pathname,root.origin).href;try{const res=await fetch(req);if(res.ok&&res.type==='basic')try{await cache.put(key,res.clone())}catch{}return res}catch(err){const stored=await cache.match(key);if(stored)return stored;throw err}})());
});
