/* First-party audience analytics. Opt-in only; no replay, cookies, identity or historical backfill. */
(()=>{'use strict';
const SITE='8ee1a8c0-d466-447f-b633-d09ac433a023', HOST='https://stats.aerocoreos.com', KEY='echoverse-audience-consent-v1';
const allowedTracks=new Set(ALBUM.map(t=>t.id)), products=new Set([...SQUARE_MERCH,...PRODUCTS].map(p=>p.id));
const check=document.getElementById('audienceConsent'),status=document.getElementById('audienceStatus');
const web=location.hostname==='aerovista-us.github.io'&&location.pathname.startsWith('/newyears27');
const dnt=()=>['1','yes'].includes(String(navigator.doNotTrack||window.doNotTrack||navigator.msDoNotTrack))||navigator.globalPrivacyControl===true;
let opted=false,loading=false,ready=false,viewSent=false,standaloneSent=false,attempt=null;
let script;
function read(){try{return localStorage.getItem(KEY)==='yes'}catch{return false}}
function enabled(){return web&&opted&&!dnt()&&navigator.onLine!==false}
function state(){check.checked=opted;check.disabled=!web||dnt();status.textContent=!web?'Audience reporting is disabled in previews.':dnt()?'Your browser privacy preference disables audience analytics.':!opted?'Off — listening remains private to this device.':!navigator.onLine?'On — reporting resumes when connected.':ready?'On — sharing limited listening activity.':'On — connecting to AeroVista analytics…'}
function clean(name,data={}){
 const track=allowedTracks.has(data.track)?data.track:null,product=products.has(data.product)?data.product:null;
 switch(name){
 case 'track_play':case 'track_finished':case 'track_downloaded':return track?{track}:null;
 case 'listen_seconds':return track&&Number.isInteger(data.seconds)&&data.seconds>=1&&data.seconds<=30?{track,seconds:data.seconds}:null;
 case 'playback_error':return track&&[1,2,3,4,0].includes(data.code)?{track,code:data.code}:null;
 case 'merch_interest':case 'checkout_intent':return product?{product}:null;
 case 'install_intent':case 'pwa_installed':case 'standalone_launch':case 'album_downloaded':return {};
 default:return null;
 }}
function payload(name,data){return {website:SITE,hostname:'aerovista-us.github.io',url:'/newyears27/',title:'Midnight Reboot 2027',referrer:'',tag:'production',...(name?{name,data}: {})}}
window.echoverseAudienceBeforeSend=(type,p)=>{if(!enabled()||type!=='event')return false;if(!p.name)return payload();const data=clean(p.name,p.data);return data?payload(p.name,data):false};
function send(name,data){if(!enabled()||!ready||typeof window.umami?.track!=='function')return false;const fields=clean(name,data);if(!fields)return false;try{const result=window.umami.track(payload(name,fields));Promise.resolve(result).catch(()=>{});return true}catch{return false}}
function page(){if(!enabled()||!ready||viewSent)return;viewSent=true;try{Promise.resolve(window.umami.track(payload())).catch(()=>{})}catch{};if(!standaloneSent&&(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)){standaloneSent=send('standalone_launch',{})}}
function load(){if(!enabled())return;if(ready){page();state();return}if(loading)return;loading=true;script=document.createElement('script');script.src=HOST+'/script.js';script.async=true;script.setAttribute('data-website-id',SITE);script.setAttribute('data-auto-track','false');script.setAttribute('data-domains','aerovista-us.github.io');script.setAttribute('data-before-send','echoverseAudienceBeforeSend');script.setAttribute('data-do-not-track','true');script.setAttribute('data-exclude-search','true');script.setAttribute('data-exclude-hash','true');script.setAttribute('data-fetch-credentials','omit');script.referrerPolicy='no-referrer';script.onload=()=>{loading=false;ready=typeof window.umami?.track==='function';page();state()};script.onerror=()=>{loading=false;script.remove();state();status.textContent=opted?'On — analytics unavailable; playback is unaffected.':'Off — listening remains private to this device.'};document.head.append(script)}
function available(){return enabled()&&ready}
function newAttempt(track){attempt={track,seconds:0,pending:0,played:false}}
function flush(){if(!attempt)return;while(attempt.pending>=1){let amount=Math.min(30,Math.floor(attempt.pending));send('listen_seconds',{track:attempt.track,seconds:amount});attempt.pending-=amount}}
function listen(track,delta){if(!available()||!allowedTracks.has(track)||!Number.isFinite(delta)||delta<=0){if(!enabled())attempt=null;return}if(!attempt||attempt.track!==track){flush();newAttempt(track)}attempt.seconds+=delta;attempt.pending+=delta;if(!attempt.played&&attempt.seconds>=10){attempt.played=send('track_play',{track})}if(attempt.pending>=30)flush()}
function finish(track,duration){if(attempt?.track===track){flush();if(attempt.played&&Number.isFinite(duration)&&attempt.seconds>=duration*.9)send('track_finished',{track})}attempt=null}
function clear(){flush();attempt=null}
function set(value){opted=!!value&&!dnt()&&web;if(!opted){attempt=null;viewSent=false;standaloneSent=false}try{localStorage.setItem(KEY,opted?'yes':'no')}catch{}state();if(opted)load()}
window.EchoVerseAudience={send,listen,flush,finish,clear};
check.addEventListener('change',()=>set(check.checked));
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){opted=read()&&!dnt();if(!opted){attempt=null;viewSent=false;standaloneSent=false}state();if(opted)load()}});
window.addEventListener('online',()=>{state();load()});
window.addEventListener('offline',()=>{attempt=null;state()});
window.addEventListener('appinstalled',()=>send('pwa_installed',{}));
for(const id of ['navInstall','heroInstall'])document.getElementById(id)?.addEventListener('click',()=>send('install_intent',{}));
audio.addEventListener('error',()=>{const track=ALBUM[current]?.id;if(track)send('playback_error',{track,code:audio.error?.code||0})},true);
opted=read()&&!dnt()&&web;state();if(opted)load();
})();