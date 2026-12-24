(()=>{
'use strict'
const $=s=>document.querySelector(s), canvas=$('#field'),ctx=canvas.getContext('2d'),panel=$('#panel'),cam=window.InkCamera
const meta={
 brush:['身体书法','双手能画出怎样的山水？','慢慢抬手落墨，向两侧展开长卷。双手托天，让山峰从雾里显现。'],
 bow:['器械与意象','弓隐去后，身上留下什么？','从双腕靠近开始，试着一手推弓、一手引弦。对读射猎图与八段锦的三个瞬间。'],
 beasts:['古图与仿生','五禽如何走进身体？','选一禽，照着提示做出它的姿态。唤醒虎、鹿、熊、猿、鸟，合成一幅研习图。']
}
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b)
const cache=new Map()
function image(path){
 if(!cache.has(path)){const a=new Image();a.src=window.inkArt[path]||path;cache.set(path,a)}
 return cache.get(path)
}
const board=document.createElement('canvas');board.width=1280;board.height=800
const land=c=>c.drawImage(board,0,0)
let source='demo',active='',mode,ready=false,paused=false,resting=false,loading=false,session=0,t=0,p=null,prevTime=0,lastPose=0,detected=0,manual,request,blink
const hands=new Map()
let visit=null,handState='off'
function handUI(state){
 handState=state
 sourceBar()
 if(visit)visit.camera(state)
}
function endVisit(){
 if(!visit)return
 ++session;cam.stop();handState='off';loading=false;resting=false
 visit.destroy();visit=null
}
function startVisit(){
 visit=window.InkEncounter({status,toast,resume:()=>setPaused(false)})
 p=null;hands.clear();canvas.classList.remove('move');canvas.tabIndex=-1
 if(source!=='camera'){handUI('off');return}
 const id=++session
 handUI('loading')
 cam.prepareHands().then(()=>{if(id===session)handUI('live')}).catch(e=>{if(id===session)lost(e)})
}
async function toggleHand(){
 if(handState!=='off'){stop();return}
 const id=++session;setPaused(false);handUI('loading')
 try{
  const open=await cam.open(()=>{if(id===session)lost()},true)
  if(id===session&&open)handUI('live')
 }catch(e){if(id===session)lost(e)}
}
function toast(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(blink);blink=setTimeout(()=>$('#toast').hidden=true,3400)}
function status(s,progress=0){
 if($('#hint').textContent!==s)$('#hint').textContent=s
 $('#bar').style.width=clamp(Number(progress)||0,0,1)*100+'%'
}
function save(c,name){
 c.toBlob(b=>{
  if(!b){toast('未能保存，请再试一次。');return}
  const a=document.createElement('a'),url=URL.createObjectURL(b);a.href=url;a.download=name
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
 },'image/png')
}
const dialog=$('#info')
function modal(title,html){
 $('#infoTitle').textContent=title;$('#infoBody').innerHTML=html
 visit?.pause(true);dialog.showModal();dialog.scrollTop=0;return $('#infoBody')
}
dialog.addEventListener('close',()=>{visit?.pause(paused);$('#infoBody').replaceChildren();lastPose=0})
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()})
$('#help').onclick=()=>modal('体感画卷 · 玩法与数据', '<p><b>看演示</b>　用预设动作了解玩法。演示或手动体验生成的图会标明来源。</p><p><b>手动体验</b>　拖两个腕点，或触碰画面让最近的一只手移过去。五禽的熊戏还可以拖动肩心。选择腕点后可用方向键微调。</p><p><b>开启摄像头</b>　允许使用摄像头，让双肩、双肘、手腕都进入画面。面向镜头站好或坐稳，保持周围空旷，全程徒手，按舒适幅度活动。</p><p>本机的 MediaPipe 估计单人姿态，画面作镜像显示。透视、遮挡和衣物会影响读数。动作触发与双腕图仅供探索，不作专业评判。</p><p>只在点击后使用摄像头，不录音、不上传，切至后台会关闭摄像头，回到本页后可继续本轮。点击暂停会冻结画面和计时，关闭摄像头可保留当前作品。切换输入、玩法或重来会清空本轮，请先保存作品。</p><div class="row"><a class="btn" href="workshop.html#mirror">古今姿态对照</a><a class="btn" href="workshop.html#trace">动作轨迹库</a></div>')
function pose({cx=640,cy=315,w=202,shift=0,l=[553,434],r=[729,434],le,re}={}){
 const points=Array(33).fill(null)
 const xy=([x,y])=>({x,y})
 points[0]={x:cx,y:cy-w*.53}
 for(let j=0;j<2;j++){
  const sign=j*2-1,s={x:cx+sign*w*.5,y:cy},u=xy(j?r:l),e=j?re:le
  points[11+j]=s;points[15+j]=u
  points[13+j]=e?xy(e):{x:(s.x+u.x)/2+sign*30,y:(s.y+u.y)/2+65-clamp((Math.hypot(u.x-s.x,u.y-s.y)-150)/150,0,1)*45}
  points[23+j]={x:cx+shift+sign*w*.34,y:cy+1.32*w}
 }
 return points
}
function body(c,o){
 if(!o?.[11]||!o[12])return
 const l=o[11],r=o[12],s=Math.hypot(r.x-l.x,r.y-l.y),cx=(l.x+r.x)/2,cy=(l.y+r.y)/2
 c.save();c.lineCap='round';c.lineJoin='round'
 const stroke=(a,b,tone,width)=>{if(!a||!b)return;c.strokeStyle=tone;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
 const dot=(v,n,tone)=>{if(v){c.fillStyle=tone;c.beginPath();c.arc(v.x,v.y,n,0,2*Math.PI);c.fill()}}
 const mid=o[23]&&o[24]?{x:(o[23].x+o[24].x)/2,y:(o[23].y+o[24].y)/2}:{x:cx,y:cy+s*1.25}
 const head=o[0]||{x:cx,y:cy-.52*s}
 const k=c.createLinearGradient(cx,cy-s*.65,cx,mid.y+s*.75)
 k.addColorStop(0,'#123d37af');k.addColorStop(1,'#214b4000')
 dot(head,.245*s,k)
 c.fillStyle=k;c.beginPath();c.moveTo(cx,cy-s*.105);c.quadraticCurveTo(l.x-s*.10,l.y-s*.1,l.x,l.y+.21*s)
 c.lineTo(mid.x-s*.35,mid.y);c.lineTo(mid.x-s*.66,mid.y+s*.73);c.lineTo(mid.x+s*.66,mid.y+s*.73)
 c.lineTo(mid.x+s*.35,mid.y);c.lineTo(r.x,r.y+.21*s);c.quadraticCurveTo(r.x+s*.10,r.y-s*.1,cx,cy-s*.105);c.fill()
 stroke({x:cx-.24*s,y:cy},{x:mid.x+.24*s,y:mid.y},'#f6e7c77a',5)
 stroke({x:cx+.24*s,y:cy},{x:cx,y:cy+s*.42},'#f6e7c77a',5)
 for(let i=0;i<2;i++){
  const a=o[11+i],b=o[13+i],d=o[15+i],color=i?'#a14129':'#164439'
  stroke(a,b,'#224b41a6',s*.25);stroke(b,d,'#224b41b8',s*.175)
  stroke(a,b,'#e8dbbbca',2);stroke(b,d,'#e8dbbbca',2)
  dot(a,6,'#f2e5ca');dot(b,6,'#f2e5ca');dot(d,12,'#fff5d8');dot(d,9,color)
 }
 c.restore()
}
const api={resume(){if(paused&&!resting)setPaused(false)},item:new URLSearchParams(location.search).get('item'),get source(){return source},panel,land,image,animal:image,body,pose,status,toast,save,modal}
function reset(){
 endVisit();sourceBar()
 t=0;p=null;lastPose=0;prevTime=0;detected=0;picked='l';hands.clear()
 manual={l:[552,453],r:[728,453],cx:640,shift:0}
 if(active==='brush'){manual.l=[452,470];manual.r=[828,470]}
 status('请跟随提示体验。');mode.reset();setPaused(false)
}
function setPaused(value){
 paused=value;visit?.pause(value);prevTime=0;lastPose=0
 const el=$('#pause');el.setAttribute('aria-label',paused?'继续':'暂停');el.title=paused?'继续':'暂停'
 el.querySelector('path').setAttribute('d',paused?'M6 3l15 9L6 21Z':'M6 4h4v16H6zm8 0h4v16h-4z')
}
function sourceBar(){
 const on=visit?handState!=='off':(source==='camera'&&!resting)||loading
 $('#cameraBox').hidden=!on
 $('#pause').disabled=resting
 panel.querySelectorAll('[data-recipe],#clear,.fa-list button,.fa-next').forEach(b=>{
  if(resting&&!b.disabled){b.disabled=true;b.dataset.onHold=''}
  else if(!resting&&b.hasAttribute('data-on-hold')){b.disabled=false;b.removeAttribute('data-on-hold')}
 })
 $('#camera span').textContent=loading?'取消开启':on?'关闭摄像头':resting?'继续体感':'开启摄像头'
 $('#source').textContent=loading?'正在开启':resting?'体感已停':({demo:'动作演示',camera:'实时体感',mouse:'手动体验'})[source]
 for(const k of ['demo','mouse','camera'])$('#'+k).setAttribute('aria-pressed',k===source&&!resting)
 $('#sourceNote').textContent=loading?'仅在本机识别，不录音。':resting?'摄像头已关闭。本轮已保留，点「继续体感」可接着练。':source==='demo'?'正在播放预设动作。切换输入会重新开始。':source==='camera'?'仅本机识别。关闭摄像头保留本轮，切换输入会清空。':active==='beasts'?'可拖动双腕和肩心，切换输入会重新开始。':'拖动绿、红两个腕点，支持双指操作。'
 canvas.classList.toggle('move',!visit&&source==='mouse');canvas.tabIndex=!visit&&source==='mouse'?0:-1
 if(visit){
  $('#camera span').textContent=handState==='loading'?'取消开启':on?'关闭摄像头':'开启摄像头'
  $('#camera').setAttribute('aria-pressed',String(on))
  for(const k of ['demo','mouse'])$('#'+k).setAttribute('aria-pressed',String(!on&&k===source))
  $('#sourceNote').textContent=on?'只识别单手，无需全身入镜。影像仅在本机处理。':'五禽已集齐，开启摄像头可用手势探索。'
  $('#source').textContent=handState==='live'?'单手识别':({demo:'动作演示',camera:'体感完成',mouse:'手动体验'})[source]
 }
}
function switchInput(next){
 session++;loading=false;resting=false;cam.stop()
 source=next;sourceBar();reset()
}
// Hold only the drawing and pose metrics when visitors leave to read an original page.
function stop(){
 if(visit){++session;cam.stop();handUI('off');return}
 if(!loading&&(source!=='camera'||resting))return
 session++;loading=false;cam.stop()
 if(source==='camera'){
  resting=true;p=null;lastPose=detected=0;setPaused(true)
  ctx.save();land(ctx);mode.draw(ctx,null,.36);ctx.restore()
 }
 sourceBar()
}
function lost(reason){
 stop()
 const text=reason?.name==='NotAllowedError'?'摄像头权限未开启，请在浏览器允许访问，或选择手动体验。':reason?.name==='NotFoundError'?'未找到可用摄像头。可先手动体验。':reason?.name==='NotReadableError'?'摄像头被占用，请关闭其他摄像头应用后重试。':'摄像头或识别模型未就绪。可尝试在 Chrome 或 Edge 打开，或用手动体验。'
 $('#sourceNote').textContent=text;toast(text)
}
$('#camera').onclick=async()=>{
 if(!ready)return
 if(visit){await toggleHand();return}
 if(loading||source==='camera'&&!resting){stop();return}
 const id=++session;loading=true;sourceBar();$('#cameraNote').textContent='请允许使用摄像头，首次载入模型需要几秒。'
 try{
  const ok=await cam.open(()=>{if(id===session)lost()})
  if(!ok||session!==id)return
  const resume=resting
  source='camera';loading=resting=false;sourceBar()
  if(resume)setPaused(false)
  else reset()
 }catch(e){if(id===session){console.warn(e);lost(e)}}
}
$('#mouse').onclick=()=>{if(ready&&(source!=='mouse'||loading||visit))switchInput('mouse')}
$('#demo').onclick=()=>{if(ready)switchInput('demo')}
$('#pause').onclick=()=>{if(ready&&!resting)setPaused(!paused)}
$('#reset').onclick=()=>{if(resting||visit&&source==='camera')switchInput('demo');else if(ready)reset()}
function select(){
 const req=location.hash.slice(1),k=Object.hasOwn(meta,req)?req:'brush'
 if(req&&req!==k)history.replaceState(history.state,'','#'+k)
 if(active===k)return
 if(dialog.open)dialog.close()
 if(visit){endVisit();source='demo'}
 mode?.destroy?.();panel.replaceChildren()
 if(resting){resting=false;source='demo'}
 active=k
 const b=$('[data-mode="'+k+'"]')
 document.querySelectorAll('nav button').forEach(z=>z.setAttribute('aria-pressed',z===b))
 $('#chapter').textContent=b.querySelector('i').textContent+'　/　'+meta[k][0];$('#topic').textContent=meta[k][1];$('#how').textContent=meta[k][2]
 document.title=b.textContent.slice(1)+' · 体感画卷｜卷间武韵'
 mode=window.InkModes[k](api);sourceBar();reset()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(ready)location.hash=b.dataset.mode})
window.addEventListener('hashchange',()=>{if(ready)select()})
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();prevTime=lastPose=0})
let picked='l'
const pointer=e=>{const b=canvas.getBoundingClientRect();return [clamp((e.clientX-b.left)*1280/b.width,22,1258),clamp((e.clientY-b.top)*800/b.height,22,778)]}
function move(part,x,y){
 if(part==='centre'){manual.cx=clamp(x,360,920);manual.shift=640-manual.cx}
 else manual[part]=[clamp(x,22,1258),clamp(y,22,778)]
}
canvas.onpointerdown=e=>{
 if(visit||source!=='mouse'||paused)return
 const [x,y]=pointer(e),dist=k=>Math.hypot(x-manual[k][0],y-manual[k][1])
 const centre=Math.hypot(x-manual.cx,y-315)
 let v=active==='beasts'&&centre<55&&centre<Math.min(dist('l'),dist('r'))?'centre':dist('l')<=dist('r')?'l':'r'
 if([...hands.values()].includes(v))v=v==='l'?'r':'l'
 canvas.setPointerCapture(e.pointerId);hands.set(e.pointerId,v);picked=v;move(v,x,y)
}
canvas.onpointermove=e=>{const v=hands.get(e.pointerId);if(v&&source==='mouse'&&!paused)move(v,...pointer(e))}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>hands.delete(e.pointerId)
canvas.onkeydown=e=>{
 if(visit||source!=='mouse'||paused)return
 if(e.key===' '){e.preventDefault();picked=picked==='l'?'r':picked==='r'&&active==='beasts'?'centre':'l';toast(picked==='l'?'已选左腕':picked==='r'?'已选右腕':'已选肩心');return}
 const d={ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1]}[e.key]
 if(d){e.preventDefault();const [x,y]=manual[picked]||[manual.cx,315];move(picked,x+d[0]*15,y+d[1]*15)}
}
function handles(g,o){
 for(const [key,u,color] of [['l',o[15],'#17443b'],['r',o[16],'#aa4129'],['centre',{x:manual.cx,y:315},'#895b1b']]){
  if(key==='centre'&&active!=='beasts')continue
  g.beginPath();g.arc(u.x,u.y,24,0,Math.PI*2);g.lineWidth=4;g.strokeStyle='#fff3da';g.fillStyle=color;g.fill();g.stroke()
  g.fillStyle='#fff';g.font='bold 24px "Microsoft YaHei",sans-serif';g.textAlign='center';g.fillText(key==='l'?'左':key==='r'?'右':'肩',u.x,u.y+8)
 }
}
function frame(now){
 request=requestAnimationFrame(frame)
 if(!ready||paused||resting||loading||dialog.open||document.hidden||now-prevTime<30)return
 const dt=prevTime?Math.min(.15,(now-prevTime)/1000):.033;prevTime=now;t+=dt
 if(visit){
  if(handState==='live'){
   try{visit.read(cam.readHand(now),now)}catch(err){lost(err)}
  }
  if(mode.settling()){ctx.save();land(ctx);mode.draw(ctx,null,dt);ctx.restore()}
  return
 }
 let fresh=true
 if(source==='camera'){
  let candidate
  try{candidate=cam.read(now)}catch(err){console.warn(err);lost(err);return}
  fresh=candidate!==undefined
  if(fresh){p=candidate;if(p)detected=now}
  if(!fresh&&now-detected>350)p=null
  const note=p?'已识别双肩和双腕，跟随下方提示。':'请后退一点，让双肩、双肘和双腕清楚入镜。'
  if($('#cameraNote').textContent!==note)$('#cameraNote').textContent=note
 }else p=source==='demo'?mode.demo(t):pose(manual)
 if(fresh&&p){mode.step(p,lastPose?clamp((now-lastPose)/1000,.001,.15):dt);lastPose=now}
 if(!p)lastPose=0
 ctx.save()
 if(active==='bow'&&source==='camera')cam.paint(ctx);else land(ctx)
 if(source==='mouse'&&active==='bow')body(ctx,p)
 mode.draw(ctx,p,dt)
 if(mode.finished?.())startVisit()
 else if(source==='mouse')handles(ctx,p)
 ctx.restore()
}
Promise.all(Object.keys(window.inkArt).map(k=>image(k).decode())).then(()=>{
 board.getContext('2d').drawImage(image('mountain'),0,0,1280,800)
 select();ready=true;$('#boot').hidden=true
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){frame(performance.now());setPaused(true)}
 else request=requestAnimationFrame(frame)
}).catch(err=>{console.error(err);$('#boot').textContent='画卷未载入，请检查 ink 文件夹是否完整。'})
})()
