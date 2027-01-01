'use strict';
(()=>{
const $=id=>document.getElementById(id),dialog=$('installDialog'),native=$('nativeInstall'),status=$('installStatus'),steps=$('installSteps'),platform=$('installPlatform');
const display=matchMedia('(display-mode: standalone)');
const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=/Android/i.test(navigator.userAgent);
let promptEvent=null,installed=false,busy=false;
function standalone(){return display.matches||navigator.standalone===true}
function sync(){const active=standalone();document.documentElement.classList.toggle('pwa-standalone',active);$('navInstall').hidden=active||installed;$('heroInstall').hidden=active||installed;$('appMode').hidden=!active;if(active&&dialog.open)dialog.close()}
function guide(){steps.replaceChildren();native.hidden=!promptEvent;native.disabled=busy;
let lines;
if(promptEvent){platform.textContent='Ready to install';lines=['Tap Install EchoVerse below.','Confirm the installation in your browser.']}
else if(ios){platform.textContent='Add to Home Screen · iPhone / iPad';lines=['Open this page in Safari if needed.','Open the Share menu (or Page Menu, then Share).','Choose Add to Home Screen.','Enable Open as Web App if shown, then tap Add.']}
else if(android){platform.textContent='Install on Android';lines=['Open this page in Chrome.','Open the browser menu (⋮).','Choose Install app or Add to Home screen and follow the prompt.']}
else{platform.textContent='Install on desktop';lines=['In Chrome or Edge, look for the install icon near the address bar, or open the browser menu.','Choose Install app or Apps → Install this site.','If installation is unavailable, you can keep listening in this browser.']}
for(const line of lines){const li=document.createElement('li');li.textContent=line;steps.append(li)}}
function open(){if(standalone()||installed)return;status.textContent='';guide();if(!dialog.open)dialog.showModal()}
$('navInstall').addEventListener('click',open);$('heroInstall').addEventListener('click',open);$('installClose').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;if(dialog.open)guide()});
native.addEventListener('click',async()=>{if(!promptEvent||busy)return;const p=promptEvent;promptEvent=null;busy=true;native.disabled=true;try{await p.prompt();const choice=await p.userChoice;if(choice.outcome==='accepted'){installed=true;status.textContent='Installation requested. Open EchoVerse from your device.';sync()}else{status.textContent='Installation canceled. You can install whenever you are ready.'}}catch{status.textContent='Use your browser’s install menu to continue.'}finally{busy=false;guide()}});
window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;status.textContent='EchoVerse is installed. Open it from your device.';sync();if(dialog.open)dialog.close()});
display.addEventListener?.('change',sync);window.addEventListener('pageshow',sync);sync();
const dockLinks=[...document.querySelectorAll('[data-dock]')];
let navFrame=0;
function highlight(){navFrame=0;const line=document.querySelector('.top').getBoundingClientRect().bottom+90;let active='listen';for(const id of ['listen','chapters','store'])if($(id).getBoundingClientRect().top<=line)active=id;for(const a of dockLinks){if(a.dataset.dock===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
function requestHighlight(){if(!navFrame)navFrame=requestAnimationFrame(highlight)}
window.addEventListener('scroll',requestHighlight,{passive:true});window.addEventListener('resize',requestHighlight,{passive:true});window.addEventListener('hashchange',requestHighlight);requestHighlight();
function connection(){$('offlineNotice').hidden=navigator.onLine}window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
// Updates are opt-in, and must never reload an active listening session.
if('serviceWorker' in navigator){
const card=$('updateCard'),note=$('updateNote'),update=$('updateNow'),audio=$('audio');let registration,requested=false,activated=false;
function updateUI(){const waiting=registration?.waiting;card.hidden=!waiting&&!requested;update.disabled=!waiting||requested||!audio.paused;note.textContent=requested?'Applying update when playback is paused…':audio.paused?'Tap to refresh the app. Your track position is saved.':'Pause playback before updating.'}
function maybeReload(){if(requested&&activated&&audio.paused)location.reload()}
for(const event of ['play','pause','ended'])audio.addEventListener(event,()=>{updateUI();maybeReload()});
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requested){activated=true;maybeReload()}});
update.addEventListener('click',()=>{if(!registration?.waiting||!audio.paused||requested)return;requested=true;updateUI();registration.waiting.postMessage({type:'ACTIVATE_UPDATE'})});
navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{registration=reg;updateUI();reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')updateUI()})});}).catch(e=>console.warn('EchoVerse app shell unavailable',e));
}
})();
