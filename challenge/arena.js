(()=>{
'use strict'
const {lang,t,phrase}=InkWords
const $=id=>document.getElementById(id)
const home=!!$('challenge-preview')
const video=$('video'),clip=$('demo'),cam=InkCamera,ctx=$('overlay').getContext('2d')
const poses=window.WushuPoses
const rawNames={W01:'changquan',W05:'nanquan',W07:'taijiquan'}
const moves={B01:'01_tuotian',B02:'02_kaigong'}
let saluteAnimation=0
let pose=poses[0],engine,playing=false,loop=0,session=0,readyAt=0,started=0,step='idle',lastFrameAt=0
let summary=null,lastText=0,lastVisible=0
const chooseRandom=()=>poses.filter(p=>p!==pose)[Math.floor(Math.random()*(poses.length-1))]
function write(id,s){const n=$(id);if(n.textContent!==s)n.textContent=s}
function staticWords(){
  document.querySelectorAll('[data-w]').forEach(n=>n.textContent=t(n.dataset.w))
  if($('clanguage'))$('clanguage').value=WushuI18n.language
}
function createLink(root,label,url){
 const a=document.createElement('a');a.href=url;a.textContent=label;root.append(a)
}
function related(id){
 const root=$(id);root.replaceChildren()
 if(rawNames[pose.code]){
   createLink(root,t('观全套 · |Watch |全編 · ')+lang(pose).title,'shanshui.html?item='+rawNames[pose.code])
   const tai=pose.code==='W07'
   createLink(root,t(tai?'看太极挂图|Tai Chi chart|太極拳掛図':'看拳术纹瓷壶|Boxing on porcelain|拳術文の磁器'),'museum.html#archive-'+(tai?'chart':'porcelain'))
 }else if(moves[pose.code]){
   createLink(root,t(pose.code==='B01'?'双手托天理三焦|Lift the sky · Tutorial|両手を上げる · 解説':'左右开弓似射雕|Draw the bow · Tutorial|弓を引く · 解説'),'practice.html?group=baduanjin&action='+moves[pose.code]+'#steps-region')
   if(pose.code==='B02')createLink(root,t('隔空开弓|Virtual bow|弓を引く'),'ink.html#bow')
   else createLink(root,t('今日宜练|Daily practice|今日の導引'),'today.html')
 }else{
   createLink(root,t('武礼情境|Martial etiquette|武徳の場面'),'reflection.html#situations')
   createLink(root,t('五禽入画|Five animals|五禽の墨絵'),'ink.html#beasts')
 }
 createLink(root,t(id==='after'?'我的手札|Journal|手帳':'以身为笔|Paint with motion|水墨を描く'),id==='after'?'reflection.html#practice-records':'ink.html#brush')
}
function ledger(){
 const n=PoseRecords.all().length
 write('record',t('已试 |Tried |挑戦済み ')+n+' / '+poses.length+t(' 式| poses| 式'))
 if(!home)return
 for(const button of $('styles').children){
   const rec=PoseRecords.get(button.dataset.pose)
   const stamp=button.querySelector('.pose-stamp')
   stamp.hidden=!rec
   if(rec){
     const label=t('已练 · 最高 |Tried · Best |挑戦済み · 最高 ')+rec.best+t(' 分|| 点')
     stamp.setAttribute('aria-label',label)
     button.title=label
   }else button.removeAttribute('title')
 }
}
function selectButtons(){
 const nav=$('styles')
 nav.replaceChildren()
 poses.forEach((p,i)=>{
   const b=document.createElement('button'),text=lang(p)
   const sub=document.createElement('small'),name=document.createElement('span')
   sub.textContent='0'+(i+1)+'  ·  '+text.title
   name.textContent=text.name
   b.append(sub,name)
   if(home){
     const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
     const use=document.createElementNS(icon.namespaceURI,'use')
     use.setAttribute('href','#badge-'+p.id)
     icon.classList.add('pose-icon');icon.setAttribute('aria-hidden','true');icon.append(use)
     const stamp=document.createElement('i')
     stamp.className='pose-stamp';stamp.setAttribute('role','img')
     stamp.textContent=t('已练|✓|済')
     stamp.hidden=true
     b.prepend(icon);b.append(stamp)
   }
   b.dataset.pose=p.id
   b.setAttribute('aria-pressed',p===pose)
   b.onclick=()=>{
    if(p===pose)return
    select(p);nav.children[i].focus({preventScroll:true})
   }
   nav.append(b)
 })
}
function scope(){return t('只看上半身 · 坐着可玩 · 左右均可|Upper body only · Seated or standing · Either side|上半身のみ · 座ってもOK · 左右自由')}
function status(head,tip){
 write('status',head);write('detail',tip||'')
 $('liveTip').hidden=!playing||!$('count').hidden
 write('liveTip',tip||head)
}
function resetPanel(){
 $('welcome').removeAttribute('data-error')
 write('readyTitle',t('轮到你出招了|Your turn|あなたの番'))
 write('readyTip',t('坐着也能玩，让肩、肘、手腕都入镜。|Sit or stand. Show both shoulders, elbows and wrists.|座ったままでもOK。両肩・肘・手首を映します。'))
 const rec=PoseRecords.get(pose.id)
 status(rec?t('本式最高 |Best |最高 ')+rec.best+t(' 分|| 点'):t('我的定格|My snapshot|私のポーズ'),t('倒数 3 秒，自动定格，和示范并排看。|Hold still after the countdown for a side-by-side photo.|3秒後に静止すると自動撮影。お手本と見比べられます。'))
}
let demoMode='scene'
const guideImage=()=> 'challenge/frames/guide-'+pose.id+'.webp'
// Read the same six points as the scorer. No head, torso or inferred body shape.
function paintGuide(angles=pose.angles){
 const canvas=$('guidePose'),c=canvas.getContext('2d')
 const points=values=>WushuEngine.drawing({angles:values}).map(p=>[1-p.x,p.y])
 const arms=points(angles)
 // Use a fixed camera through the bowing sequence, including its initial reach.
 const all=points(pose.angles).concat(pose.video?[]:points([78,102,78,102])).filter(Boolean)
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1])
 const mid=a=>(Math.max(...a)+Math.min(...a))/2
 const span=a=>Math.max(...a)-Math.min(...a)
 const scale=Math.min(696/Math.max(.49,span(xs)),220/Math.max(.22,span(ys)))
 const p=arms.map(([x,y])=>[432+scale*(x-mid(xs)),245+scale*(y-mid(ys))])
 c.clearRect(0,0,canvas.width,canvas.height)
 c.save()
 c.lineCap=c.lineJoin='round'
 function path(indices,color,w){
  c.beginPath();c.moveTo(...p[indices[0]])
  for(const i of indices.slice(1))c.lineTo(...p[i])
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 c.setLineDash([6,10]);path([11,12],'#94703999',3);c.setLineDash([])
 for(const side of [[11,13,15],[12,14,16]]){
  path(side,'#fff8e2',19)
  path(side,'#185649',11)
 }
 function dot(i,r,col){
  c.beginPath();c.arc(...p[i],r,0,2*Math.PI)
  c.fillStyle=col;c.fill()
 }
 for(const i of [11,12,13,14,15,16]){
   const wrist=i>=15,r=wrist?15:10
   if(wrist)dot(i,25,'#b9412528')
   dot(i,r+3,'#fffaea')
   dot(i,r,wrist?'#ba4221':i>=13?'#b88236':'#154637')
 }
 c.restore()
}
function view(mode){
 cancelAnimationFrame(saluteAnimation)
 demoMode=mode
 const guide=mode==='guide',raw=mode==='raw',play=mode==='play'
 const frame=$('stopFrame')
 if(!play)clip.pause()
 clip.hidden=!play
 $('guidePose').hidden=!guide
 frame.hidden=guide||play
 $('still').hidden=!pose.video
 write('viewPose',t(guide?'返回示范|Show demo|お手本に戻る':'手臂示意|Arm guide|腕の図'))
 write('still',t(raw?'返回示范|Show demo|お手本に戻る':'原片定格|Source frame|原画を見る'))
 if(guide){
   $('demoTag').replaceChildren(...['肩|Shoulder|肩','肘|Elbow|肘','腕|Wrist|手首'].map(label=>{
     const key=document.createElement('span')
     key.textContent=t(label)
     return key
   }))
 }else write('demoTag',t(raw?'原片定格|Source frame|原画':play?'慢放示范|Slow replay|スロー再生':pose.video?'示范定格|Pose still|お手本':'抱拳礼 · 手势|Salute · Hands|抱拳礼の手元'))
 $('replay').querySelector('span').textContent=t(pose.video?'慢放示范|Slow replay|スロー再生':'收臂示意|Arm motion|腕の動き')
 $('viewPose').setAttribute('aria-pressed',String(guide))
 if(guide){
   $('guidePose').setAttribute('aria-label',lang(pose).name+' · '+t('正面手臂示意，朱红色标出双腕|Front view, wrists in red|腕の正面図、赤い点は手首'))
   paintGuide()
 }else if(!play){
   const src=raw?pose.image:guideImage()
   frame.alt=lang(pose).name+' · '+$('demoTag').textContent
   if(frame.getAttribute('src')!==src)frame.src=src
 }
}
function replay(){
 if(playing)return
 if(!pose.video){
   view('guide')
   const start=performance.now()
   function gather(now){
     const u=Math.min(1,(now-start)/1800),e=(1-Math.cos(u*Math.PI))*.5
     paintGuide(pose.angles.map((target,i)=>[78,102][i%2]*(1-e)+target*e))
     if(u<1)saluteAnimation=requestAnimationFrame(gather)
   }
   saluteAnimation=requestAnimationFrame(gather)
   return
 }
 view('play')
 clip.currentTime=0;clip.playbackRate=.75
 const src=clip.src
 clip.play().catch(err=>{if(src===clip.src&&demoMode==='play'&&err.name!=='AbortError')view('scene')})
}
clip.onended=clip.onerror=()=>{if(demoMode==='play')view('scene')}
$('stopFrame').onerror=()=>{
 if(demoMode==='raw'||demoMode==='scene')view(demoMode==='scene'&&pose.image?'raw':'guide')
}
$('replay').onclick=replay
$('still').onclick=()=>view(demoMode==='raw'?'scene':'raw')
$('viewPose').onclick=()=>view(demoMode==='guide'?'scene':'guide')
function select(p,replace=false){
 if(playing)stop()
 pose=p;engine=WushuEngine.create(pose)
 const url=new URL(location.href)
 if(home&&!replace)url.hash=''
 if(home&&pose===poses[0])url.searchParams.delete('id')
 else url.searchParams.set('id',pose.id)
 url.searchParams.delete('random')
 if(url.href!==location.href)history[replace?'replaceState':'pushState']({pose:pose.id},'',url)
 selectButtons()
 const labels=lang(pose)
 if(!home){
   document.title=t('一招入卷|Strike a pose|一手入巻')+' · '+labels.title+' · '+labels.name
   write('scope',scope())
 }
 write('actionName',labels.name);write('cue',labels.cue)
 resetPanel();ledger();related('links')
 const index=poses.indexOf(pose)
 write('selectedPose',t('第'+'一二三四五六'[index]+'式　·　|Pose '+(index+1)+'　·　|第'+(index+1)+'式　·　')+labels.title)
 clip.pause()
 if(pose.video){
   clip.poster=guideImage()
   clip.src='challenge/clips/'+pose.id+'.mp4?v=six3'
 }else{
   clip.removeAttribute('poster')
   clip.removeAttribute('src');clip.load()
 }
 view('scene')
}
function fromURL(){
 const q=new URL(location.href).searchParams
 return q.get('random')==='1'?poses[Math.floor(Math.random()*poses.length)]:(poses.find(p=>p.id===q.get('id'))||poses[0])
}
if($('clanguage'))$('clanguage').onchange=()=>WushuI18n.setLanguage($('clanguage').value)
new MutationObserver(()=>{interrupt();staticWords();select(pose,true)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
$('random').onclick=()=>select(chooseRandom())
$('why').onclick=()=>{
 if(playing)stop()
 const texts=[
 '正对镜头，跟着示范摆好双臂，坐着、站着或左右换边都可以。点「手臂示意」看正面位置，朱红色标出手腕。抱拳礼只看双腕在胸前靠拢，不分辨拳和掌。|Face the camera and match the arms, seated or standing, on either side. The arm guide marks wrists in red. For the salute, bring your wrists together at chest height.|正面を向いて両腕の姿勢をまねます。座ったままでも左右逆でも挑戦できます。「腕の図」では赤い点が手首です。抱拳礼は胸の前で手首を寄せ、手の形は問いません。',
 '手臂方向 40 分，双腕位置 30 分，手肘屈伸 20 分，动作稳定 10 分。按臂长和肩宽换算比例。|Directions 40, wrist positions 30, elbow bend 20, steadiness 10. Scaled by arm length and shoulder width.|腕の向き40、手首の位置30、肘の曲げ伸ばし20、安定10。腕の長さと肩幅で調整します。',
 '倒数后轻停约半秒。短暂遮挡仍可继续，看不清时会提示调整，不会因此判低分。分数只代表姿势相似度。|Hold about half a second after the countdown. Brief tracking gaps are tolerated. Only arm poses count, not hand shapes, steps, weapons or power.|約0.5秒静止。短い途切れは許容します。腕の姿勢だけを比べ、指・足・武具・力は採点しません。',
 '分数保存在当前浏览器。镜头画面仅用于本次识别，关闭成绩页即清除临时画面。|Scores stay in this browser. The temporary snapshot is cleared when you close your results.|得点はブラウザに保存。映像は結果を閉じると消去します。']
 $('legend').replaceChildren(...texts.map(v=>{const b=document.createElement('p');b.textContent=t(v);return b}))
 $('explain').showModal()
}
function meter(k){
 $('meter').hidden=k===null
 $('meter').firstElementChild.style.width=(100*(k||0))+'%'
}
function skeleton(lm){
 const w=video.videoWidth,h=video.videoHeight
 if(ctx.canvas.width!==w||ctx.canvas.height!==h){ctx.canvas.width=w;ctx.canvas.height=h}
 ctx.clearRect(0,0,w,h)
 if(!lm)return
 const valid=WushuEngine.visible
 const pairs=[[11,12],[11,13],[13,15],[12,14],[14,16]]
 ctx.lineWidth=Math.max(2,w*.004);ctx.lineCap='round';ctx.strokeStyle='#77f9d8dd'
 for(const [i,j] of pairs){
   const a=lm[i],b=lm[j]
   if(!valid(a)||!valid(b))continue
   ctx.beginPath();ctx.moveTo((1-a.x)*w,h*a.y);ctx.lineTo((1-b.x)*w,h*b.y);ctx.stroke()
 }
 for(const i of new Set(pairs.flat())){
  const p=lm[i];if(!valid(p))continue
  ctx.fillStyle=i>=15?'#d24726':'#ffe6a4';ctx.beginPath();ctx.arc((1-p.x)*w,h*p.y,Math.max(4,w*(i>=15?.010:.0065)),0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fffbde';ctx.lineWidth=2;ctx.stroke()
 }
}
function stop(){
 session++;cancelAnimationFrame(loop);playing=false;step='idle';cam.stop();engine?.reset()
 $('capturing').hidden=true;$('welcome').hidden=false;$('count').hidden=true
 $('mirror').classList.remove('live');document.body.classList.remove('playing')
 meter(null);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);resetPanel()
}
function error(e){
 stop()
 $('welcome').dataset.error=''
 write('readyTitle',t('镜头暂未开启|Camera unavailable|カメラを利用できません'))
 let reason=t('暂时无法读取镜头，请检查设备或刷新后再试|Check your camera or reload to try again.|カメラを確認し再度お試しください。')
 if(e.name==='NotAllowedError')reason=t('请在浏览器中允许使用摄像头，再试一次。|Allow camera access in your browser to try again.|ブラウザのカメラを許可してください。')
 if(e.name==='NotFoundError')reason=t('未找到摄像头，仍可切换招式、观看示范。|No camera found. You can still watch all demos.|カメラがありません。お手本は視聴できます。')
 if(e.name==='NotReadableError')reason=t('摄像头可能正在使用，请关闭占用它的程序。|Close any apps using the camera.|ほかのカメラアプリを閉じてください。')
 if(e.message==='unsupported')reason=t('请用新版浏览器通过本机预览或 HTTPS 打开。|Open in a current browser via localhost or HTTPS.|localhost または HTTPS で開いてください。')
 write('readyTip',reason);status(t('未计分|No score|未採点'),t('也可以先观看示范|Feel free to watch the demo|お手本は視聴できます'))
}
function track(now){
 if(!playing)return
 loop=requestAnimationFrame(track)
 try{
  const lm=cam.readRaw(now)
  if(lm!==undefined)onFrame(now,lm)
  else if(now-lastFrameAt>9000)error(Error('stream'))
 }catch(e){console.error(e);error(e)}
}
function onFrame(now,lm){
  lastFrameAt=now
  skeleton(lm)
  const aspect=video.videoWidth/video.videoHeight
  if(now-started>60000){stop();write('readyTip',t('已暂停。准备好后可以再试。|Paused. Try again when ready.|一時停止。準備ができたら再開してください。'));return}
  if(step==='count'){
   const problem=engine.framing(lm,aspect)
   if(problem){
    if(readyAt&&now-lastVisible<950)return
    readyAt=0;$('count').hidden=true
    const tip=now-started>5500&&!lm?t('还没看到上半身，请正对光源，稍微往后坐一点|Face the light and sit a little farther back.|明るい方向を向き、少し後ろに座ってください。'):phrase(problem)
    status(t('调整位置|Adjust position|位置を調整'),tip);return
   }
   lastVisible=now
   if(!readyAt)readyAt=now+3000
   const left=Math.ceil((readyAt-now)/1000)
   if(left>0){
    $('count').hidden=false;write('count',String(Math.min(left,3)))
    status(t('准备 |Ready |準備 ')+Math.min(left,3),scope())
    return
   }
   step='sampling';engine.reset();started=now
   $('count').hidden=true
  }
  const v=engine.update(lm,aspect,now)
  if(v.status==='done'){
   // Freeze the mirrored source before stopping the stream. Keep the tracking overlay out of the photo.
   const photo=$('resultPhoto')
   photo.width=video.videoWidth;photo.height=video.videoHeight
   const g=photo.getContext('2d')
   g.translate(photo.width,0);g.scale(-1,1);g.drawImage(video,0,0)
   stop();showResult(v,photo);return
  }
  if(now-lastText>190||$('liveTip').hidden){
   status(t(v.status==='waiting'?'调整位置|Adjust position|位置を調整':'保持动作|Hold still|キープ'),phrase(v.hint));lastText=now
  }
  meter(v.progress)
}
async function begin(){
 if(playing)return
 const token=++session
 playing=true;step='opening';readyAt=0;lastText=0
 view(demoMode==='play'?'scene':demoMode)
 $('welcome').hidden=true;$('capturing').hidden=false;$('mirror').classList.add('live');document.body.classList.add('playing')
 status(t('准备镜头|Preparing camera|カメラ準備中'),t('首次加载识别模型需要几秒钟|First start may take a moment|初回は数秒かかります'))
 if(innerWidth<=740||$('training').getBoundingClientRect().top<0||$('feedback').getBoundingClientRect().bottom>innerHeight)$('training').scrollIntoView({block:'start',behavior:'instant'})
 try{
   if(!await cam.open(()=>error(Error('stream')))||token!==session)return
   step='count';started=lastFrameAt=performance.now()
   loop=requestAnimationFrame(track)
 }catch(e){if(token===session)error(e)}
}
$('start').onclick=begin;$('stop').onclick=stop

function script(src){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)
 })
}
function openTitles(id){
 if(playing)stop()
 if(!$('result').open)PoseHonors.gallery(id)
}
$('titles').onclick=()=>openTitles()
function previewHash(){
 const match=location.hash.match(/^#honors(?:-(fist|palm|niuniu|naiwa))?$/)
 if(match)openTitles(match[1])
}
addEventListener('hashchange',previewHash)
const cardText=()=>t('保存双图战帖|Save both photos|比較画像を保存')
function showResult(v,photo){
 const {score,parts}=v,log=PoseRecords.record(pose.id,score)
 const tier=PoseHonors.at(score),rank=t(tier.rank),label=lang(pose)
 const reference=$('resultDemo')
 $('comparison').classList.toggle('portrait',photo.height>photo.width)
 reference.src=guideImage()
 reference.alt=label.name+' · '+t('示范动作|Reference pose|お手本')
 photo.setAttribute('aria-label',label.name+' · '+t('我的定格照|My captured pose|自分の写真'))
 summary={...v,pose,photo,reference,rank,label,tier}
 write('awardedBy',t(tier.name)+t(' 授予你| awards you|からの称号'))
 write('resultPose',label.title+' · '+label.name)
 write('rank',rank);write('score',score+' / 100')
 $('breakdown').replaceChildren(...parts.map(part=>{
  const d=document.createElement('div'),bar=document.createElement('i'),b=document.createElement('b'),out=document.createElement('span')
  b.style.width=100*part.score/part.max+'%';bar.append(b)
  out.textContent=part.score+' / '+part.max;d.append(phrase(part.label),bar,out);return d
 }))
 write('suggest',phrase(v.hint))
 write('best',log.saved?t('第 |Try |挑戦 ')+log.attempts+t(' 次　·　本式最高 |　·　Best | 回　·　最高 ')+log.best:t('未能保存记录|Not saved|記録は保存されません'))
 write('download',cardText());$('download').disabled=false
 related('after');ledger();resetPanel()
 PoseHonors.result(tier)
}
function cleanup(){
 PoseHonors.clear()
 if(summary?.photo){
   summary.photo.width=0;summary.photo.height=0
   $('resultDemo').removeAttribute('src')
 }
 summary=null
 if(location.hash.startsWith('#honors')){
   const url=new URL(location.href);url.hash='';history.replaceState(history.state,'',url)
 }
}
$('result').onclose=()=>{if(!$('result').open)cleanup()}
$('retry').onclick=()=>{$('result').close();begin()}
$('another').onclick=()=>{$('result').close();select(chooseRandom())}
$('dismiss').onclick=()=>$('result').close()
$('download').onclick=async()=>{
 const current=summary,btn=$('download')
 if(!current||!current.photo.width||btn.disabled)return
 btn.disabled=true;write('download',t('正在生成…|Preparing…|作成中…'))
 try{
  const offline=location.protocol==='file:'
  await Promise.all([
    window.InkPaper||script('challenge/paper.js'),
    !offline||window.PoseOfflineFrames||script('challenge/guide-pack.js?v=pair7')
  ])
  if(current!==summary)return
  const frame=new Image()
  frame.src=offline?window.PoseOfflineFrames[current.pose.id]:current.reference.src
  await frame.decode()
  if(current!==summary||!$('result').open)return
  await PoseCard.save({...current,reference:frame})
  if(current===summary)write('download',cardText())
 }catch(e){if(current===summary)write('download',t('重试保存|Try again|再保存'))}
 finally{if(current===summary)btn.disabled=false}
}
function interrupt(){
 if(playing)stop()
 if($('result').open){cleanup();$('result').close()}
 if($('explain').open)$('explain').close()
}
addEventListener('popstate',()=>{interrupt();select(fromURL(),true);previewHash()})
document.addEventListener('wu-guide-toggle',ev=>{if(ev.detail?.open)interrupt()})
if(home){
 // Scrolling past the embedded game should not leave a camera running down the page.
 new IntersectionObserver(([entry])=>{
   if(playing&&!entry.isIntersecting){
     const rect=$('mirror').getBoundingClientRect()
     if(rect.bottom<=0||rect.top>=innerHeight)stop()
   }
 }).observe($('mirror'))
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&playing)stop()
 PoseHonors.pause(document.hidden)
})
addEventListener('pagehide',interrupt)
addEventListener('pageshow',()=>{ledger();if(!playing)resetPanel()})
if(home)addEventListener('storage',e=>{
 if(e.key && e.key!=='wushu.challenges.v3')return
 ledger()
 if(!playing&&!summary&&!$('welcome').hasAttribute('data-error'))resetPanel()
})
staticWords();select(fromURL(),true);previewHash()
})()
