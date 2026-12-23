(()=>{
const $=s=>document.querySelector(s), live=$('#packed'), baked=$('#baked'), canvas=$('canvas'), seek=$('#scrub')
let player,video=live, can3D=true,ready=false,frame=-1,tipTimer=0,trackTimer=0,resizeTimer
seek.max=last
 $('#clock em').textContent=' / 00:'+Math.round(clip.duration)
 const icon=(k,d)=>$(k).setAttribute('d',d)
const clamp=f=>Math.max(0,Math.min(last,Math.round(f)))
const tip=message=>{clearTimeout(tipTimer);$('#tip').textContent=message;$('#tip').className='on';tipTimer=setTimeout(()=>$('#tip').className='',2100)}
function syncButtons(){
 $('#play').setAttribute('aria-label',video.paused?'播放':'暂停')
 icon('#play path',video.paused?'M6 3l15 9-15 9Z':'M5 4H10V20H5ZM14 4H19V20H14Z')
 icon('#wave',video.muted?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
 $('#mute').title=video.muted?'开启原声':'关闭原声';$('#mute').setAttribute('aria-label',$('#mute').title)
 $('#loop').setAttribute('aria-pressed',video.loop)
 for(let x of document.querySelectorAll('[data-rate]'))x.setAttribute('aria-pressed',+x.dataset.rate===video.playbackRate)
}
function timeline(f){
 frame=f;seek.value=String(f);seek.style.setProperty('--pct',f*100/last+'%')
 $('#clock span').textContent='00:'+String(Math.floor(f/fps)).padStart(2,'0')
 let marks=$('#marks').children
 for(let i=0;i<marks.length;i++)marks[i].setAttribute('aria-pressed',Math.abs(f-clip.frames[i].time*fps)<2)
}
function paint(t=video.currentTime,force=true){
 const i=clamp(Math.floor(t*fps+.001))
 if(!force&&i===frame)return
 timeline(i)
 if(player&&video===live&&live.readyState>=2)player.draw(i/fps)
}
function stopTick(v){
 if(v.callback!=null){
  if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(v.callback)
  else cancelAnimationFrame(v.callback)
  v.callback=null
 }
}
function tick(v){
 stopTick(v)
 if(v!==video||v.paused)return
 if(v.requestVideoFrameCallback){
  v.callback=v.requestVideoFrameCallback((now,meta)=>{
   v.callback=null
   if(v!==video||v.paused||v.seeking)return
   paint(meta.mediaTime,false);tick(v)
  })
 }else{
  v.callback=requestAnimationFrame(()=>{if(video===v&&!v.paused){paint(v.currentTime,false);tick(v)}})
 }
}
function updated(){
 if(!ready)return
 if(video===live){player.size();paint()}
}
const play=()=>video.play().catch(()=>syncButtons())
function toggle(){if(!ready)return;video.paused?play():video.pause()}
function describe(key){
 clearTimeout(trackTimer)
 const track=$('#track')
 track.textContent=key.description
 trackTimer=setTimeout(()=>track.textContent=video===live?'拖动环视 · 滚轮缩放 · 点选下方动作定格':'流畅播放 · 点选下方动作定格',3000)
}
function jump(f){
 if(!ready)return
 video.pause();f=clamp(f);video.currentTime=(f+.08)/fps
 timeline(f)
}
function mode(toBaked,autoplay=!video.paused){
 const to=toBaked?baked:live
 if(to===video||!toBaked&&!player)return
 const before=video
 let when=before.currentTime
 before.pause();video=to
 video.muted=before.muted;video.defaultPlaybackRate=before.playbackRate;video.loop=before.loop
 canvas.hidden=toBaked;baked.hidden=!toBaked
 $('#reset').hidden=toBaked;$('#quality').textContent=toBaked?'切至三维版':'切至流畅版'
 $('#track').textContent=toBaked?'流畅播放 · 点选下方动作定格':'拖动环视 · 滚轮缩放 · 点选下方动作定格'
 if(toBaked&&baked.readyState===0)baked.load()
 video.playbackRate=before.playbackRate;video.currentTime=when
 if(!toBaked)updated()
 if(autoplay)play()
 syncButtons()
}
for(const v of [live,baked]){
 v.loop=true
 v.addEventListener('play',()=>{if(v===video){syncButtons();tick(v)}})
 v.addEventListener('pause',()=>{stopTick(v);if(v===video)syncButtons()})
 v.addEventListener('loadeddata',()=>{if(v===video)paint()})
 v.addEventListener('seeked',()=>{if(v===video){paint();if(!v.paused)tick(v)}})
 v.addEventListener('ended',()=>{if(v===video)syncButtons()})
}
$('#quality').onclick=()=>mode(video===live)
$('#reset').onclick=()=>{if(player){player.reset();paint()}}
$('#loop').onclick=()=>{video.loop=!video.loop;syncButtons();tip(video.loop?'循环播放':'播完停留在收势')}
$('#mute').onclick=()=>{video.muted=!video.muted;syncButtons()}
$('#play').onclick=toggle;baked.onclick=toggle
for(let x of document.querySelectorAll('[data-rate]'))x.onclick=()=>{video.playbackRate=+x.dataset.rate;syncButtons()}
for(const [i,key] of clip.frames.entries()){
 let b=document.createElement('button')
 const dot=document.createElement('i')
 dot.className='stop';dot.style.left=key.time/clip.duration*100+'%'
 $('#seek').append(dot)
 b.innerHTML='<b>'+key.time+'″</b>'+key.stage;b.title=key.description
 b.onclick=()=>{jump(key.time*fps);describe(key)}
 $('#marks').append(b)
 
 
}
let resume=false
seek.onpointerdown=()=>{resume=!video.paused;video.pause()}
seek.oninput=()=>jump(+seek.value)
seek.onchange=()=>{if(resume)play();resume=false}
seek.onpointercancel=()=>resume=false
function focusView(active){
 $('main').classList.toggle('focus',active);$('#exit').hidden=!active
 if(active){document.documentElement.requestFullscreen?.().catch(()=>{})}
 else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 requestAnimationFrame(updated)
}
$('#expand').onclick=()=>focusView(true);$('#exit').onclick=()=>focusView(false)
document.onfullscreenchange=()=>{if(!document.fullscreenElement)focusView(false)}
document.onkeydown=e=>{
 if(e.key==='Escape'&&$('main').classList.contains('focus'))focusView(false)
 if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'&&e.code==='Space')return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(frame+(e.key==='ArrowLeft'?-1:1))}
}
let pointers=new Map(),moved=false,orig,dist
const span=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
let pending=false
function schedule(){
 if(pending)return;pending=true;requestAnimationFrame(()=>{paint();pending=false})
}
canvas.onpointerdown=e=>{
 if(!ready)return
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size===1){orig=[e.clientX,e.clientY];moved=false}
 else{dist=span();moved=true}
}
canvas.onpointermove=e=>{
 let p=pointers.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
 if(pointers.size>1){
  let s=span();player.look(0,0,(s-dist)*.0023);dist=s
 }else{
  if(Math.hypot(p.x-orig[0],p.y-orig[1])<5&&!moved)return
  moved=true;player.look(-dx*.00125,dy*.002,0)
 }
 schedule()
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);moved=true}
canvas.onpointerup=e=>{if(pointers.delete(e.pointerId)&&!moved)toggle()}
canvas.onwheel=e=>{e.preventDefault();if(player){player.look(0,0,-e.deltaY*.00042);schedule()}}
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(updated,95)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
function fallback(){
 can3D=false;$('#quality').hidden=true;$('#boot').hidden=true
 mode(true,!matchMedia('(prefers-reduced-motion: reduce)').matches);ready=true;document.body.id='ready'
 $('#track').textContent='流畅播放 · 点选下方动作定格'
}
canvas.addEventListener('webglcontextlost',fallback)
baked.onerror=()=>{if(player&&can3D){mode(false);tip('未找到流畅版，已切换到三维版')}else {$('#boot').hidden=false;$('#boot').innerHTML='暂时无法载入合成视频，请点击上方「观看原片」'}}
async function setup(){
 const data=atob(source),bytes=new Uint8Array(data.length)
 for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
 const first=new Promise((resolve,reject)=>{live.onloadeddata=resolve;live.onerror=reject})
 live.src=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))
 ;[player]=await Promise.all([projector(canvas,live),first])
 if(!can3D)return
 paint();syncButtons()
 $('#boot').hidden=true;ready=true;document.body.id='ready'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await play()
}
if(new URLSearchParams(location.search).get('mode')==='smooth')fallback();else setup().catch(e=>{console.warn(e);fallback()})
})()
