/* Device-only, non-networked listening statistics. */
(()=>{'use strict';
const key='echoverse-newyears27-usage-v1',visitKey=key+'-visit';
const ids=ALBUM.map(t=>t.id),blank=()=>({visits:0,tracks:Object.fromEntries(ids.map(id=>[id,{plays:0,seconds:0,finished:0}]))});
const safe=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:0;
let persistent=true,memory=blank(),pending=blank(),attempt=null,anchor=null,lastPaint=0;
function read(){try{const raw=JSON.parse(localStorage.getItem(key)||'{}'),out=blank();out.visits=Math.floor(safe(raw?.visits));for(const id of ids){const t=raw?.tracks?.[id];out.tracks[id]={plays:Math.floor(safe(t?.plays)),seconds:safe(t?.seconds),finished:Math.floor(safe(t?.finished))}}return out}catch{persistent=false;return memory}}
function merge(a,b){const out=blank();out.visits=a.visits+b.visits;for(const id of ids)for(const k of ['plays','seconds','finished'])out.tracks[id][k]=a.tracks[id][k]+b.tracks[id][k];return out}
function total(){return merge(persistent?read():memory,pending)}
function flush(){const next=total();if(persistent){try{localStorage.setItem(key,JSON.stringify(next))}catch{persistent=false}}memory=next;pending=blank();paint()}
function idNow(){const t=ALBUM[current];if(!t||loaded!==current)return null;const url=audio.currentSrc||audio.src;return url===src(resolved[current])?t.id:null}
function start(){const id=idNow();if(!id)return; if(!attempt||attempt.id!==id)attempt={id,seconds:0,counted:false};anchor={position:audio.currentTime,wall:performance.now()}}
function sample(force=false){const id=idNow();if(!id||!attempt||id!==attempt.id||!anchor||audio.seeking||(!force&&audio.paused)){anchor=null;return}
 const pos=audio.currentTime,now=performance.now(),delta=pos-anchor.position,wall=Math.max(0,(now-anchor.wall)/1000),rate=Math.abs(audio.playbackRate)||1;
 anchor={position:pos,wall:now};
 // Reject jumps and seeks, but allow long intervals when background timers are throttled.
 if(delta>0&&delta<=wall*rate+0.8){attempt.seconds+=delta;window.EchoVerseAudience?.listen(id,delta);pending.tracks[id].seconds+=delta;if(!attempt.counted&&attempt.seconds>=10){attempt.counted=true;pending.tracks[id].plays++}}
 if(now-lastPaint>=5000){lastPaint=now;flush()}
}
function complete(){if(!attempt)return;const duration=audio.duration;window.EchoVerseAudience?.finish(attempt.id,duration);if(attempt.counted&&Number.isFinite(duration)&&attempt.seconds>=duration*.9)pending.tracks[attempt.id].finished++;attempt=null;anchor=null;flush()}
function clearAttempt(){window.EchoVerseAudience?.clear();attempt=null;anchor=null;flush()}
function timeLabel(sec){sec=Math.floor(sec);return sec<60?sec+'s':sec<3600?Math.floor(sec/60)+'m '+(sec%60)+'s':Math.floor(sec/3600)+'h '+Math.floor(sec%3600/60)+'m'}
const rows=new Map(),container=document.getElementById('usageTracks');
for(const t of ALBUM){const row=document.createElement('div');row.className='usage-track';const num=document.createElement('span');num.className='usage-num';num.textContent=t.id;const body=document.createElement('div');const title=document.createElement('span');title.className='usage-track-title';title.textContent=t.title;const bar=document.createElement('progress');bar.max=1;bar.value=0;bar.setAttribute('aria-label',t.title+' listening time relative to most listened track');body.append(title,bar);const detail=document.createElement('small');row.append(num,body,detail);container.append(row);rows.set(t.id,{bar,detail})}
const message='A play counts after 10 seconds of listening. A finished track requires reaching its end after listening to at least 90% of its duration. Optional audience reporting is separate from these counters.';
function paint(){const stats=total(),tracks=Object.values(stats.tracks),max=Math.max(1,...tracks.map(t=>t.seconds));document.getElementById('usageSessions').textContent=stats.visits.toLocaleString();document.getElementById('usagePlays').textContent=tracks.reduce((n,t)=>n+t.plays,0).toLocaleString();document.getElementById('usageTime').textContent=timeLabel(tracks.reduce((n,t)=>n+t.seconds,0));document.getElementById('usageFinished').textContent=tracks.reduce((n,t)=>n+t.finished,0).toLocaleString();for(const [id,row] of rows){const t=stats.tracks[id];row.bar.value=t.seconds/max;row.detail.textContent=t.plays+' '+(t.plays===1?'play':'plays')+' · '+timeLabel(t.seconds)}document.getElementById('usageNote').textContent=message+(persistent?' Stats remain on this device, including offline.':' Device storage unavailable; stats last only for this visit.')}
try{if(!sessionStorage.getItem(visitKey)){pending.visits++;sessionStorage.setItem(visitKey,'1')}}catch{pending.visits++}
audio.addEventListener('playing',start);
audio.addEventListener('timeupdate',()=>{if(!anchor&&!audio.paused&&!audio.seeking)start();else sample()});
audio.addEventListener('pause',()=>{sample(true);anchor=null;window.EchoVerseAudience?.flush();flush()});
audio.addEventListener('seeking',()=>{anchor=null});
audio.addEventListener('seeked',()=>{if(!audio.paused)start()});
audio.addEventListener('ratechange',()=>{if(!audio.paused)start()});
audio.addEventListener('ended',()=>{sample(true);complete()},true);
audio.addEventListener('emptied',clearAttempt);
audio.addEventListener('loadstart',clearAttempt);
audio.addEventListener('error',clearAttempt);
window.addEventListener('pagehide',()=>{if(!audio.paused)sample();window.EchoVerseAudience?.flush();flush()});
document.addEventListener('visibilitychange',()=>{if(!audio.paused)sample();window.EchoVerseAudience?.flush();flush()});
window.addEventListener('storage',e=>{if(e.key===key){if(e.newValue===null){pending=blank();attempt=null;anchor=null}paint()}});
document.getElementById('usageReset').addEventListener('click',()=>{if(!window.confirm('Reset listening stats on this device? Saved music and playback progress will not change.'))return;pending=blank();memory=blank();try{localStorage.removeItem(key)}catch{persistent=false}attempt=null;anchor=null;if(!audio.paused)start();paint()});
document.getElementById('usage').hidden=false;document.getElementById('usageLink').hidden=false;document.getElementById('usagePlayerLink').hidden=false;flush();
})();