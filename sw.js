'use strict';
// Shell and chapter art are cached separately from explicitly saved recordings. Unsaved audio and checkout remain network requests.
const CACHE='echoverse-newyears27-shell-v3-4';
const root=new URL('./',self.registration.scope);
const DOWNLOAD_CACHE='echoverse-newyears27-recordings-v1';
const recordings=new Set(["LAST BOOT OF 2026.mp3","Where the Pavement Ends.mp3","BEAUTIFUL MALFUNCTION.mp3","NO PERMISSION TO DREAM.mp3","Eleven Fifty Nine.mp3","Midnight Reboot.mp3","27 Dot Exe.mp3","See You on the Other Side.mp3","Let the Whole World Echo (2).mp3"].map(file=>new URL(encodeURIComponent(file),root).pathname));
async function savedRecording(req,url){
 let stored;try{const cache=await caches.open(DOWNLOAD_CACHE);stored=await cache.match(new URL(url.pathname,root.origin).href)}catch{return fetch(req)}
 if(!stored)return fetch(req);
 const length=Number(stored.headers.get('content-length')),headers=new Headers(stored.headers);
 headers.set('accept-ranges','bytes');headers.set('content-type','audio/mpeg');
 if(req.method==='HEAD')return new Response(null,{status:200,headers});
 const range=req.headers.get('range');if(!range)return stored;
 if(!Number.isSafeInteger(length)||length<=0)return fetch(req);
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
 function invalid(){return new Response(null,{status:416,headers:{'content-range':'bytes */'+length,'accept-ranges':'bytes'}})}
 if(!match||!match[1]&&!match[2])return invalid();
 let start,end;
 if(!match[1]){const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return invalid();start=Math.max(0,length-suffix);end=length-1}
 else{start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),length-1):length-1}
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=length||end<start)return invalid();
 let blob;try{blob=await stored.blob()}catch{return fetch(req)}if(blob.size!==length)return fetch(req);
 headers.set('content-range','bytes '+start+'-'+end+'/'+length);headers.set('content-length',String(end-start+1));
 return new Response(blob.slice(start,end+1,'audio/mpeg'),{status:206,headers});
}

const core=['./','index.html','pwa.js','usage.js','analytics.js','manifest.webmanifest','branding/favicon.svg','branding/favicon.ico','branding/favicon-32.png','branding/favicon-180.png','branding/favicon-192.png','branding/favicon-512.png','branding/app-maskable.svg','midnightreboot26.png'];
// Chapter art is cached only when requested; never prefetch audio or artwork collections.
const art=["lastbootof26.png","wherethepavementends.png","beautifulmalfuction.png","permissiontodream.png","1159.png","midnightreboot.png","2027.exe.png","seeyouontheotherside.png","file_000000004e2892a7a406a865e89c9980.png"];
const cacheable=new Set([...core,...art].map(path=>new URL(path,root).pathname));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());if(event.data?.type==='OFFLINE_CAPABILITY')event.ports[0]?.postMessage({offlineAudio:true})});
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(core.map(path=>new Request(new URL(path,root),{cache:'reload'})))))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('echoverse-newyears27-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
const req=event.request,url=new URL(req.url);
if(url.origin===root.origin&&recordings.has(url.pathname)&&(req.method==='GET'||req.method==='HEAD')){event.respondWith(savedRecording(req,url));return}
if(req.method!=='GET'||req.headers.has('range')||req.destination==='audio'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname)||/\.mp3$/i.test(url.pathname))return;
const nav=req.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===root.pathname+'index.html');if(!nav&&!cacheable.has(url.pathname))return;
event.respondWith((async()=>{const cache=await caches.open(CACHE);const key=nav?new URL('./',root).href:new URL(url.pathname,root.origin).href;try{const res=await fetch(req);if(res.ok&&res.type==='basic')try{await cache.put(key,res.clone())}catch{}return res}catch(err){const stored=await cache.match(key);if(stored)return stored;throw err}})());
});
