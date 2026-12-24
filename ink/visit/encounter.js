// Only instantiated once all five poses have been collected in the current scroll.
(() => {
'use strict'
const scripts=new Map()
function load(src){
 if(!scripts.has(src))scripts.set(src,new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=src;tag.onload=resolve;tag.onerror=()=>{scripts.delete(src);tag.remove();reject(Error(src))}
  document.head.append(tag)
 }))
 return scripts.get(src)
}
let threeReady
function stageScripts(){
 if(!threeReady)threeReady=load('museum/three.js').then(()=>Promise.all([load('ink/visit/sculpt.js?v=2'),load('ink/visit/stage.js?v=2')])).catch(e=>{threeReady=null;throw e})
 return threeReady
}
const guestInfo={
 fist:['噜噜','蓄力式','拳头握紧了，剩下的交给明天的我。','lulu'],
 palm:['奶龙','松弛式','练了这么久，坐下来歇一歇吧！','nailong']
}
window.InkEncounter=({status,toast,resume})=>{
 const layer=document.createElement('section'),box=document.querySelector('#painting')
 layer.id='encounter';layer.dataset.guest='';layer.setAttribute('aria-label','卷外奇遇')
 layer.innerHTML=`
 <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <symbol id="fist-icon" viewBox="0 0 36 36"><path d="M8 30c.4-5-4-5-4-13V9a3.4 3.4 0 0 1 6.8 0v4.6M10.8 9V6a3.56 3.56 0 0 1 7.1 0v7.2M17.9 8a3.4 3.4 0 0 1 6.8 0v6m0-3a3.4 3.4 0 0 1 6.8 0v7.1c.1 5.9-4 7.1-4 12H8Z"/><path d="M25 20c-2.8 0-4-1.9-4-4l-.1-2.2H9.5c0 4.2 2.2 6 7 6-3.4.6-4.8 3-4.6 5.4M8 30.2v2.6h19.5v-2.6"/></symbol>
  <symbol id="palm-icon" viewBox="0 0 36 36"><path d="M11.2 31c-.5-3.7-2.5-4.1-4-6.6l-5-8c-1.7-2.7 1.6-4.7 3.6-2.8l5.3 5.4-2-12c-.6-3.2 3.9-3.8 4.5-.7l2.3 9.3-.4-12.2c0-3.1 4.6-3.1 4.6 0l.4 12 1.8-10c.7-3 4.7-2.3 4.4.8l-1.3 10.6 2.6-6.4c1.2-3 5.3-1.9 4.4 1.3-1.3 4.8-1.6 9.7-3.7 13.9-1.4 2.6-2 3.4-2 5.4Zm0 0v2.5h15.5V31M11.1 19c3.5-.1 6.9 2.3 7.4 6"/></symbol>
 </defs></svg>
 <div class="qiyu-hint" aria-live="polite">
   <div class="qiyu-cloud" aria-hidden="true"><i></i><svg viewBox="0 0 90 28"><path d="M2 22h60c16 0 11-18 0-15-6-10-24-6-24 5-7-4-14 0-15 5H10m22 0h28c6 0 6-8 0-6m-16 2c0-7 10-10 13-4M48 26h21c11 0 10-9 15-9h4"/></svg><i></i></div>
   <p>五禽皆已入画，忽闻林间异响。<br><strong>一拳一掌，或有奇遇。</strong></p>
 </div>
 <div class="qiyu-view" hidden>
   <div class="qiyu-mount"><canvas aria-label="拖动旋转画中访客"></canvas><img hidden alt=""></div>
   <div class="qiyu-name" aria-live="polite"><b></b><em></em></div>
   <div class="qiyu-quote"></div>
   <button type="button" id="return-scroll">← 回看五禽</button>
 </div>
 <div class="qiyu-hands">
  <button id="try-fist" type="button"><svg viewBox="0 0 36 36" aria-hidden="true"><use href="#fist-icon"/></svg>握拳</button>
  <button id="try-palm" type="button"><svg viewBox="0 0 36 36" aria-hidden="true"><use href="#palm-icon"/></svg>张掌</button>
 </div>`
 box.append(layer)
 const $=s=>layer.querySelector(s),start=performance.now()
 const view=$('.qiyu-view'),clue=$('.qiyu-hint'),back=$('#return-scroll'),cue=document.querySelector('#cameraNote')
 let stage=null,gone=false,paused=false,serial=0,cam='off',held=null,blocked=null,acc=0,last=0,seen=0,gate=start+2100
 const names={fist:'握拳',palm:'张掌'}
 function idle(){
   if(paused)return
   if(cam==='loading'){status('正在准备手势识别…',0);cue.textContent='正在准备单手识别。画卷会保留。';return}
   const live=cam==='live',inView=!!layer.dataset.guest
   if(inView&&$('canvas').hidden)status(live?'换个手势再试试。':'点击拳掌可切换访客。',0)
   else if(inView) status(live?'拖动旋转，换个手势再试试。':'拖动旋转，点拳掌再召唤一次。',0)
   else status(live?'单手握拳或张掌，保持约 0.8 秒。':'点画中拳掌，或开启摄像头试试。',0)
   if(live)cue.textContent='手掌正对镜头。握拳或张开五指，保持约 0.8 秒。'
 }
 function resetHold(ms=0){
   held=null;acc=last=0;gate=Math.max(gate,performance.now()+ms)
 }
 function camera(s){cam=s;blocked=null;resetHold(350);idle()}
 async function summon(pose){
   if(gone)return
   resume();resetHold(1050);blocked=pose
   const id=++serial
   status('画外有客，正在入画…',1)
   let fallback=false
   try{
     await stageScripts()
     if(gone||id!==serial)return
     view.hidden=false
     if(!stage)stage=window.startStage($('canvas'),true)
     stage(pose);stage.pause(paused)
   }catch(err){fallback=true}
   if(gone||id!==serial)return
   const [name,style,quote,picture]=guestInfo[pose]
   $('canvas').hidden=fallback;$('img').hidden=!fallback
   if(fallback){$('img').src='ink/visit/'+picture+'.jpg';$('img').alt=name;toast('设备暂未开启 3D，已切换为图片展示。')}
   clue.hidden=true;view.hidden=false;layer.dataset.guest=pose
   $('.qiyu-name b').textContent=name;$('.qiyu-name em').textContent=style
   $('.qiyu-quote').textContent='「'+quote+'」'
   for(const key of ['fist','palm'])$('#try-'+key).setAttribute('aria-pressed',String(key===pose))
   idle()
   if(cam==='live')cue.textContent=name+'来啦！换个手势，或放下手再试。'
 }
 function returnScroll(){
   serial++;resetHold(650);stage?.('ready');view.hidden=true;clue.hidden=false;layer.dataset.guest=''
   for(const key of ['fist','palm'])$('#try-'+key).removeAttribute('aria-pressed')
   idle()
 }
 function read(hand,now){
   if(hand===undefined||gone||paused||now<gate)return
   const {pose,detected}=hand,dt=now-last;last=now
   if(dt>480){held=null;acc=0}
   if(!pose){
     if(now-seen>260){held=null;acc=0;idle();cue.textContent=detected?'掌心朝前，握拳或张开五指。':'请将一只手和手腕完整放进画面。'}
     if(now-seen>420)blocked=null
     return
   }
   seen=now
   if(pose===blocked){acc=0;held=null;cue.textContent='换个手势，或放下手再试。';return}
   if(held!==pose){held=pose;acc=0}
   else acc+=Math.min(dt,175)
   status(names[pose]+' · 保持片刻…',acc/800);cue.textContent=names[pose]+'，保持一下…'
   if(acc>=800)summon(pose)
 }
 for(const key of ['fist','palm'])$('#try-'+key).onclick=()=>summon(key)
 back.onclick=returnScroll
 return {
   read,camera,
   pause(on){paused=on;stage?.pause(on);resetHold(250);if(!on)idle()},
   destroy(){gone=true;serial++;stage?.destroy();layer.remove()}
 }
}
})()
