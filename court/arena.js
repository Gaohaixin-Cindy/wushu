(()=>{
const $=s=>document.querySelector(s),video=$('#video'),screen=$('#screen')
const notes={
 changquan:['长拳谱','开合与起伏','先看步幅，再看手臂伸展的方向。暂停在屈膝和腾起之间，观察躯干如何随步法改变高度。','NCL-05731','拿《纪效新书》图中人物的立足点作参照，再看动态演示怎样衔接两个姿态。','M7 13L16 9L23 16L37 9 M23 16L19 26L6 35M19 26L32 28L38 37M23 5a3 3 0 1 0 .1 0'],
 nanquan:['南拳谱','沉稳与发力','从肩、肘、腕的距离入手。先停在手肘靠近身体的画面，再慢放，看手臂伸出时双脚的位置。','archive-porcelain','在瓷壶的弧面上找出人物相对的位置，再看单人演示怎样呈现手臂与躯干的关系。','M4 11L10 19L22 14L33 19L41 11M22 14V25L10 25L6 37M22 25H34L38 37M22 4a3 3 0 1 0 .1 0'],
 taijiquan:['太极拳谱','虚实与圆转','随着一只手缓慢移动视线，看看另一只手何时跟随。再把目光移向双膝，留意身体左右移动的节奏。','archive-chart','挂图把连续运动分成一组姿态，视频补充了姿态之间的时间。试着找到最接近图示的一帧。','M22 5a17 17 0 1 1-.1 0 M22 5a8.5 8.5 0 0 1 0 17a8.5 8.5 0 0 0 0 17 M22 12v2 M22 30v2'],
 daoshu:['单刀','弧刃与回环','转动单刀，辨认弯曲的刀身和刀背。观看时跟随刀尖的弧线，观察手腕转向与身体转动的先后。','dp247436','腰刀旁的鞘与装饰也是藏品的一部分。演示时刀已出鞘，视线可以集中在刃身与手臂的夹角。','M6 38L15 29M10 23L21 34M14 28Q30 13 38 4Q35 20 18 31Z M8 33L11 36'],
 jianshu:['单剑','剑锋与身法','拖动剑身，依次看剑柄、剑格和剑脊。进入演示后，先盯住剑尖，再看另一只手如何与持剑手呼应。','dp230196','对照古剑的格与柄、演示中握剑的位置。古剑照片能提供形制线索，单凭形似无法确定古人的剑法。','M5 39L15 29M8 23L21 36M13 27L32 7L40 4L37 12L17 31M15 29L38 6M5 36L8 39'],
 qiangshu:['长枪','红缨与枪尖','红缨为枪头提供了醒目的参照。放慢速度，看两手相隔多远，再观察枪尖改变方向时哪只手先动。','archive-mural','壁画中可以观察两支长枪的指向以及两人之间的距离。单人演示则能把时间和移动路径补充进来。','M4 40L29 15M26 13L32 6L40 4L38 12L31 18ZM26 17Q12 13 7 25Q17 20 26 17M26 18Q19 17 13 21'],
 gunshu:['长棍','两端与支点','先分清两端，再跟踪其中一端。留意双手握点的变化，看看短小的手部动作如何带动棍端扫出大弧。','archive-tang','泥俑定格了持棍者的站姿。对照视频中的握距和步幅，想一想静态造像没有保留哪些运动信息。','M4 37L37 4L40 7L7 40ZM9 32L12 35M32 9L35 12M13 28L16 31'],
 taijishan:['折扇','扇面与手腕','展开的扇面像一条弧线，便于观察手腕朝向。先看扇面何时转向，再看肘部和肩部怎样跟上。','archive-chart','选取挂图中的徒手姿态，试着忽略扇子，只比较手腕的位置和前臂的方向。','M22 37L2 18Q22-6 42 18ZM22 37L10 11M22 37L17 7M22 37L26 7M22 37L34 11M8 24Q22 10 36 24']
}
let view,mode='court',current,token=0,season=2,rate=1,active=0
const search=new URLSearchParams(location.search)
function withTour(path){
 const params=new URLSearchParams(location.search)
 const tour=params.get('tour')
 if(!/^[0-3]\.[0-3]$/.test(tour))return path
 const dest=new URL(path,location.href)
 dest.searchParams.set('tour',tour)
 if(params.has('lang'))dest.searchParams.set('lang',params.get('lang'))
 return dest.href
}
if(location.hash==='#films'){location.replace('theatre-list.html'+location.search+'#films');return}
if(['en','ja'].includes(search.get('lang'))){
 $('#list').href='theatre-list.html?lang='+search.get('lang')+'#films'
}
const button=(parent,str,click)=>{let b=document.createElement('button');b.innerHTML=str;b.onclick=click;$(parent).append(b);return b}
for(let [k,n] of Object.entries(notes)){
 let b=button('#choices','<svg aria-hidden="true" viewBox="0 0 44 44"><path d="'+n[5]+'"/></svg>'+films[k].title,()=>choose(k));b.dataset.key=k
}
function switchMode(next,k){
 mode=next;current=k;document.body.dataset.mode=next;$('#inspect').hidden=next!=='inspect';screen.hidden=next!=='film'
 view?.show(next,k);video.pause();clearTimeout(token)
}
function choose(k,push=true){
 if(!Object.hasOwn(notes,k))return
 if(push)history.pushState({mode:'inspect',k},'',withTour('?item='+k))
 switchMode('inspect',k)
 let [name,theme,desc,id,text]=notes[k],f=films[k],ancient=collection.find(x=>x.id===id)
 $('#title').textContent=f.title;$('#type').textContent=name+'　·　'+theme;$('#intro').textContent=desc
 let preview=$('#immersive')
 if(!preview){
  preview=document.createElement('a');preview.id='immersive'
  preview.style.cssText='display:block;text-align:center;width:100%;margin:0 0 10px;padding:11px 0;background:#8e351f;color:#fff2cb;border-radius:3px;letter-spacing:.1em;font-size:16px'
  $('#play').before(preview)
 }
 const sceneNames={"changquan":"云海武台","nanquan":"岭南武馆","taijiquan":"湖畔松林","jianshu":"竹林初霁","daoshu":"大漠边关","gunshu":"银杏古寺","qiangshu":"雪映松庭","taijishan":"江南园林"}
 preview.href=withTour(k==='nanquan'?'lingnan.html':'shanshui.html?item='+k)
 preview.textContent=sceneNames[k]+' · 沉浸观演　▶'
 $('#play').textContent='观'+f.title+'　▶';$('#trace').href='workshop.html#trace/'+f.id
 $('#history').textContent='入馆看原件 ↗';$('#history').href='museum.html#'+id
 $('#pair').innerHTML='<div><a href="museum.html#'+id+'"><img src="'+ancient.img+'" alt="">'+ancient.name+'</a><span><img alt="" src="'+f.frames[2].image+'">'+f.title+' · 演示帧</span></div><p>'+text+'</p>'
 compare(false);$('#spin').textContent='自动旋转';$('aside').scrollTop=0
}
function compare(open){$('#pair').hidden=!open;$('#compareToggle').textContent='古今对读 '+(open?'－':'＋');$('#compareToggle').setAttribute('aria-expanded',open)}
$('#compareToggle').onclick=()=>compare($('#pair').hidden)
function focus(i){
 if(i===active)return
 active=i
 let frame=films[current].frames[i]
 ;[...$('#frames').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#caption').textContent=frame.stage+'　·　'+frame.description
}
function watch(k,push=true){
 if(push)history.pushState({mode:'film',k},'',withTour('?item='+k+'#play'))
 switchMode('film',k)
 let f=films[k];$('.bar strong').textContent=f.title+' · 数字人演示'
 $('#watch').href='watch.html?id='+k;$('#collect').textContent='＋ 收藏观演';$('#frames').replaceChildren()
 $('#pause').textContent='播放';video.src=f.video.replace('assets/video/','court/video/');video.poster=f.frames[0].image;video.playbackRate=rate;active=-1
 f.frames.forEach((x,i)=>button('#frames','<img alt="'+x.stage+'" src="'+x.image+'"><span>'+x.time+' s</span>',()=>{video.pause();video.currentTime=x.time;focus(i)}))
 focus(0);screen.classList.remove('ready')
 token=setTimeout(()=>{screen.classList.add('ready');video.play().catch(()=>{})},view&&!matchMedia('(prefers-reduced-motion:reduce)').matches?730:0)
}
video.ontimeupdate=()=>{
 if(mode!=='film')return
 let i=0,frames=films[current].frames
 while(i+1<frames.length&&frames[i+1].time<=video.currentTime+.012)i++
 focus(i)
}
video.onseeked=()=>{$('#collect').textContent='＋ 收藏观演'}
video.onplay=()=>$('#pause').textContent='暂停';video.onpause=()=>$('#pause').textContent='播放'
video.onerror=()=>{$('#caption').textContent='未能播放视频，请检查本地视频文件或尝试专注观看。'}
$('#pause').onclick=()=>video.paused?video.play().catch(()=>{}):video.pause()
for(let b of document.querySelectorAll('[data-speed]'))b.onclick=()=>{
 video.playbackRate=rate=+b.dataset.speed
 for(let x of document.querySelectorAll('[data-speed]'))x.setAttribute('aria-pressed',x===b)
}
$('#collect').onclick=()=>{
 let f=films[current],x=f.frames[active],t=video.currentTime.toFixed(1)
 try{
  if($('#collect').textContent==='已存入手札')return
  let key='wushu-studio-v1',s=JSON.parse(localStorage.getItem(key)||'{}')
  let r={kind:'观演记录',title:'山水演武场 · '+f.title,text:x.stage+' · '+x.description,still:x.image,ids:[f.id],note:['春风','夏雨','秋叶','冬雪'][season]+' · '+t+' 秒 · '+video.playbackRate+' 倍速',time:Date.now()}
  s.works=[r,...(s.works||[])];s.bag=[...new Set([...(s.bag||[]),f.id])]
  localStorage.setItem(key,JSON.stringify(s));$('#collect').textContent='已存入手札'
 }catch{$('#collect').textContent='本机无法保存'}
}
$('#play').onclick=()=>watch(current)
$('#return').onclick=$('#leave').onclick=()=>history.back()
$('#home').onclick=$('#reset').onclick=()=>{view?.reset();$('#spin').textContent='自动旋转'}
$('#spin').onclick=()=>$('#spin').textContent=view.rotate()?'停止旋转':'自动旋转'
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}}
if(!document.fullscreenEnabled)$('#full').hidden=true
;[...$('#seasons').children].forEach((b,i)=>b.onclick=()=>{season=i;view?.weather(i);for(let c of $('#seasons').children)c.setAttribute('aria-pressed',b===c)})
addEventListener('keydown',e=>{if(e.key==='Escape'&&mode!=='court'&&!document.fullscreenElement)history.back()})
addEventListener('popstate',e=>{
 let s=e.state
 if(s?.mode==='film')watch(s.k,false)
 else if(s?.mode==='inspect')choose(s.k,false)
 else switchMode('court')
})
function fallback(){
 view=null;document.body.classList.add('plain');$('#status').hidden=false;$('#status').textContent='三维场景暂不可用，仍可选择项目观看视频和关键帧。'
}
try{
 view=courtView($('#land'),choose);$('#status').hidden=true
 $('#land').addEventListener('webglcontextlost',fallback)
}catch(e){console.warn('3D court',e);fallback()}
const k=search.get('item'),auto=location.hash==='#play'
if(history.state?.mode==='film')watch(history.state.k,false)
else if(history.state?.mode==='inspect')choose(history.state.k,false)
else if(Object.hasOwn(notes,k)){
 history.replaceState({mode:'court'},'',withTour('theatre.html'));choose(k);if(auto)watch(k)
}
})()
