(()=>{
let model
async function detector(){
 if(!model)model=(async()=>{
 const {FilesetResolver,PoseLandmarker}=await import('../vision/vision_bundle.mjs')
 return PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('vision'),{baseOptions:{modelAssetPath:'vision/pose.task'},runningMode:'IMAGE',numPoses:1,minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45})
 })().catch(e=>{model=null;throw e})
 return model
}
const colors=['#c4532b','#13728a'],links=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,31],[28,32]]
const names=['左腕相对左肩','右腕相对右肩','双腕间距','左肘夹角','右肘夹角','躯干倾向'],units=[' 肩宽',' 肩宽',' 肩宽','°','°','°']
function metrics(p){
 const dist=(i,j)=>Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])
 const w=p[11]&&p[12]?dist(11,12):0
 function angle(i){
 if(!p[i]||!p[i+2]||!p[i+4])return null
 const a=dist(i,i+2),b=dist(i+2,i+4),c=dist(i,i+4)
 return a*b?Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-c*c)/(2*a*b))))*180/Math.PI:null
 }
 return [0,1].map(i=>w>12&&p[15+i]?(p[11+i][1]-p[15+i][1])/w:null).concat(w>12&&p[15]&&p[16]?dist(15,16)/w:null,angle(11),angle(12),w&&p[23]&&p[24]?Math.atan2(p[11][0]+p[12][0]-p[23][0]-p[24][0],p[23][1]+p[24][1]-p[11][1]-p[12][1])*180/Math.PI:null)
}
const val=(n,i)=>n==null?'—':(i===5?(n<0?'画面左':n>0?'画面右':''):i<2?(n<0?'低 ':'高 '):'')+Math.abs(n).toFixed(i<3?2:0)+units[i]
function skeleton(c,p){
 const g=c.getContext('2d');g.lineWidth=c.width/220;g.strokeStyle='#e4ffe9'
 for(const [i,j] of links)if(p[i]&&p[j]){g.beginPath();g.moveTo(...p[i]);g.lineTo(...p[j]);g.stroke()}
 p.forEach((a,i)=>{if(a){g.beginPath();g.arc(...a,c.width/165,0,7);g.fillStyle=i===15?colors[0]:i===16?colors[1]:'#23584a';g.fill();g.lineWidth=1;g.stroke()}})
}
window.startMirror=(root,mov,init)=>{
 const moves=mov.filter(m=>m.id==='B01'||m.id.startsWith('F')), $=id=>root.querySelector('#'+id)
 root.innerHTML=`<div class="mirror"><small>武身习练　 /　古今姿态观察</small><h1>古人邀你入画</h1>
 <p>读古籍，选一帧动画。让双肩、手腕和髋部入镜，完成一次动作后定格对照。</p>
 <div class="row"><button id="prior">‹ 上一式</button><select id="move" aria-label="动作"></select><button id="after">下一式 ›</button><button id="roll">展开古卷</button><button id="all">完整长卷</button></div>
 <div id="scrolls" hidden></div>
 <div class="twin"><section><small>壹　 /　《万寿仙书》选页</small><h2 id="caption"></h2><img id="old" alt="古籍图像"><p><span id="sourceType"></span>点选下方现代演示帧，作为测量参照。</p><div id="stills"></div></section>
 <section><small>贰　 /　我的观察窗</small><div class="row"><button class="on" id="openCam">开启摄像头</button><button id="stopCam" disabled>关闭</button><button id="upload">选照片或视频</button><input id="file" type="file" hidden accept="image/jpeg,image/png,image/webp,video/*"></div>
 <video id="live" muted playsinline hidden></video><div style="position:relative"><canvas id="screen" width="640" height="400"></canvas><strong id="countdown" hidden aria-live="polite" style="position:absolute;top:10px;right:10px;background:#174638ed;color:white;border:2px solid #fff9e9;border-radius:50%;width:1.45em;text-align:center;font:bold clamp(48px,6vw,82px)/1.45 Georgia,serif;pointer-events:none"></strong></div>
 <div role="status" id="msg">可直接体验样片。摄像头经同意后开启，影像仅在本机处理。</div>
 <div class="row"><button id="demo">体验样片</button><button class="on" id="finish" disabled>定格并生成报告</button></div>
 <label><input id="gest" type="checkbox"> 体感翻卷</label><p id="tip">开启后，单手举过头顶展开古卷，左右挥手换式，双臂平展查看全卷。也可使用上方按钮。</p></section></div>
 <div class="panel"><h2>姿态读数</h2><div id="nums"></div><p>肩宽取画面中两肩距离。腕位相对同侧肩，躯干按髋中点指向肩中点与竖直线的夹角计算。可见度低于 0.55 或无法测量时留空。</p></div>
 <div id="report" hidden><h2>姿态观察报告</h2><canvas id="sheet" width="1200" height="1010"></canvas><button id="save">保存对照图与报告 PNG ↓</button> <button id="remove">清除报告</button></div>
 <p>MediaPipe Pose Landmarker · 单人二维估计，仅供学习观察。视角、遮挡、衣着与动画比例会影响读数。离开页面将停止采集，报告仅在主动下载后保留。</p></div>`
 const c=$('screen'),g=c.getContext('2d'),v=$('live'),select=$('move'),paper=$('sheet')
 let ix=0,frames,ref,mode='',stream,url,token=0,raf,last,swipe=[],cool=0,held='',since=0
 const msg=t=>$('msg').textContent=t
 function clear(){swipe=[];held=''}
 function idle(){
 c.width=640;c.height=400;g.fillStyle='#e8eee5';g.fillRect(0,0,640,400);g.fillStyle='#31584b';g.textAlign='center';g.font='24px serif';g.fillText('选择样片、导入影像或开启摄像头',320,205)
 last=null;$('finish').disabled=true;$('nums').textContent='等待可见姿态';clear()
 }
 let deadline=0
 function resetTimer(){
  deadline=0
  $('countdown').hidden=true
  $('finish').textContent=mode==='摄像头'?'5 秒后定格并生成报告':'定格并生成报告'
  swipe=[];held=''
 }
 function stop(){resetTimer();token++;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());stream=null;v.pause();v.srcObject=null;v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);url=null;$('stopCam').disabled=true;mode=''}
 function close(){stop();idle();msg('已停止观察，原始画面已清除。')}
 const hideReport=()=>{$('report').hidden=true;paper.width=1200}
 window.endMirror=()=>{stop();window.removeEventListener('popstate',restore);window.removeEventListener('pagehide',close);document.removeEventListener('visibilitychange',pause)}
 function pause(){if(document.hidden&&mode==='摄像头')close()}
 window.addEventListener('pagehide',close);document.addEventListener('visibilitychange',pause)
 moves.forEach(m=>select.add(new Option(m.title,m.id)))
 function choose(i,remember=true){
 resetTimer()
 if(remember&&i!==ix)history.pushState({...history.state,poseIndex:(i+moves.length)%moves.length},'')
 ix=(i+moves.length)%moves.length;const m=moves[ix];select.selectedIndex=ix;frames=studyPoses.filter(f=>f.id===m.id)
 $('sourceType').textContent=ix===0?'八段锦为文字页，可对照动画中的手位。':'古图提供姿态线索。'
 $('old').src=m.book;$('caption').textContent=m.title;$('scrolls').hidden=true
 $('stills').innerHTML=frames.map((f,i)=>'<button><img src="'+f.image+'" alt="参考帧 '+(i+1)+'">'+f.time+' s</button>').join('')
 ;[...$('stills').children].forEach((el,n)=>el.onclick=()=>{ref=frames[n];for(const e of $('stills').children)e.classList.toggle('on',e===el)})
 $('stills').children[[3,1,3,2,4,3][ix]].click()
 clear();hideReport()
 if(mode!=='摄像头'){close();msg('可使用样片、照片或视频，也可主动开启摄像头。')}
 else{last=null;$('finish').disabled=true}
 }
 select.onchange=()=>choose(select.selectedIndex);$('prior').onclick=()=>choose(ix-1);$('after').onclick=()=>choose(ix+1)
 function unfold(all){
 const box=$('scrolls');box.hidden=false;box.innerHTML='<button>收卷 ↑</button><div>'+ (all?moves:[moves[ix]]).map(m=>'<figure><img src="'+m.book+'" alt="'+m.title+'"><figcaption>'+m.title+'</figcaption></figure>').join('')+'</div>'
 box.querySelector('button').onclick=()=>box.hidden=true;box.scrollIntoView({block:'nearest',behavior:'smooth'})
 }
 $('old').onclick=$('roll').onclick=()=>unfold(false);$('all').onclick=()=>unfold(true)
 function gesture(p,t){
 if(!$('gest').checked||mode!=='摄像头'||t<cool)return
 const [l,r]=[p[15],p[16]],a=p[11],b=p[12];if(!a||!b){held='';swipe=[];return}
 const w=Math.abs(a[0]-b[0]);if(w<30)return
 swipe=swipe.filter(o=>t-o.t<530)
 let act=''
 if(l&&r&&Math.abs(l[0]-r[0])>2.6*w&&Math.abs(l[1]-a[1])<.55*w&&Math.abs(r[1]-b[1])<.55*w)act='全卷'
 else if(p[0]&&[l,r].filter(u=>u&&u[1]<p[0][1]-.22*w).length===1)act='古卷'
 if(act!==held){held=act;since=t}
 if(act&&t-since<480)return
 if(!act){for(const [i,u] of [l,r].entries())if(u&&u[1]<a[1]+.55*w){
 const prev=swipe.find(o=>o.i===i);swipe.push({t,i,x:u[0]})
 if(prev&&Math.abs(prev.x-u[0])>w*.96){act=u[0]>prev.x?'下一式':'上一式';break}
 }}
 if(!act)return
 if(act.endsWith('卷'))since=Infinity
 cool=t+1900;swipe=[];if(act.endsWith('卷'))unfold(act==='全卷');else choose(ix+(act==='下一式'?1:-1))
 $('tip').textContent='已识别 · '+act+'　'+moves[ix].title
 }
 function show(raw,t){
 const p=raw.map(a=>a&&a[2]>=.55?[a[0]*c.width,a[1]*c.height]:null)
 last=p[11]&&p[12]?p:null;$('finish').disabled=mode!=='摄像头'&&!last
 skeleton(c,p)
 $('nums').innerHTML=metrics(p).map((n,i)=>'<div>'+names[i]+'<strong>'+val(n,i)+'</strong></div>').join('')
 if(deadline)return
 msg(last?mode+' · 可见 '+p.filter(Boolean).length+' / 33 点，可定格观察。':'请让双肩和上身清晰入镜，或更换画面。')
 gesture(p,t)
 }
 function paint(el){
 const w=el.videoWidth||el.naturalWidth,h=el.videoHeight||el.naturalHeight,scale=Math.min(1,900/Math.max(w,h))
 c.width=w*scale;c.height=h*scale;g.drawImage(el,0,0,c.width,c.height)
 }
 async function start(kind,file){
 stop();idle();hideReport();mode=kind;resetTimer();const id=token;$('stopCam').disabled=false;msg('正在本机准备画面…')
 try{
 if(kind==='摄像头'){
 const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640},audio:false})
 if(id!==token){st.getTracks().forEach(t=>t.stop());return}
 stream=st;v.srcObject=st
 }else if(file)url=URL.createObjectURL(file)
 const det=await detector();if(id!==token)return
 if(kind==='照片'){const im=new Image();im.src=url;await im.decode();if(id!==token)return;paint(im);show(det.detect(c).landmarks[0]?.map(l=>[l.x,l.y,l.visibility])||[],0);return}
 if(!stream)v.src=url||moves[ix].video
 await v.play();if(id!==token)return
 let previous=-1
 function loop(){
 if(id!==token)return
 try{
 const now=performance.now(),due=deadline&&now>=deadline
 if(deadline){
  $('countdown').textContent=Math.max(1,Math.ceil((deadline-now)/1000))
  if(now>deadline+1500){resetTimer();msg('摄像头画面中断，请重新定格。');raf=requestAnimationFrame(loop);return}
 }
 if(v.readyState>=2&&v.currentTime-previous>=(due ? .001 : .08)){previous=v.currentTime;paint(v);show(det.detect(c).landmarks[0]?.map(l=>[l.x,l.y,l.visibility])||[],v.currentTime*1000)
  if(due){
   resetTimer()
   if(last){generateReport();return}
   msg('未拍到清晰的双肩，请调整位置后重新倒计时。')
   $('tip').textContent='本次未定格。请让双肩进入画面，再点击「5 秒后定格并生成报告」。'
  }
 }
 if(!v.ended)raf=requestAnimationFrame(loop)
 else msg(last?'播放完成，可定格或重新体验。':'末帧不可辨，请在播放中定格。')
 }catch(e){stop();msg('本次识别中断，请换用清晰的单人影像。')}
 }
 loop()
 }catch(e){if(id!==token)return;stop();msg(kind==='摄像头'?'无法开启摄像头，请检查授权或改用样片。':'加载失败，请通过本地预览或 HTTPS 打开并检查文件格式。')}
 }
 $('openCam').onclick=()=>start('摄像头');$('stopCam').onclick=close
 $('demo').onclick=()=>start('动画样片')
 $('upload').onclick=()=>$('file').click();$('file').onchange=e=>{const f=e.target.files[0];if(f)start(f.type.startsWith('image')?'照片':'本地视频',f);e.target.value=''}
 const first=moves.findIndex(m=>m.id===init)
 choose(history.state?.poseIndex??(first<0?5:first),false);
 history.replaceState({...history.state,poseIndex:ix},'')
 function restore(){if(location.hash.startsWith('#mirror')&&history.state?.poseIndex!=null&&history.state.poseIndex!==ix)choose(history.state.poseIndex,false)}
 window.addEventListener('popstate',restore);msg('可直接体验样片。摄像头经同意后开启，影像仅在本机处理。')
 $('finish').onclick=()=>{
 if(mode!=='摄像头')return generateReport()
 if(deadline){resetTimer();msg('已取消定格。');return}
 deadline=performance.now()+5000
 $('countdown').textContent='5';$('countdown').hidden=false
 $('finish').textContent='取消倒计时'
 msg('请后退摆好动作，倒计时结束后自动定格。')
 }
 async function generateReport(){
 if(!last)return
 const me=last,who=mode,m=moves[ix],f=ref,points=me.filter(Boolean).length
 stop();const id=token;$('finish').disabled=true
 const im=new Image();im.src=f.image
 try{await Promise.all([im.decode(),$('old').decode()])}catch{msg('参考图暂时无法读取，请重新选择动作。');return}
 if(token!==id||m!==moves[ix])return
 const a=metrics(f.lm.map(l=>l[2]>=.55?[l[0]*f.wh[0],l[1]*f.wh[1]]:null)),b=metrics(me)
 const ctx=paper.getContext('2d');ctx.fillStyle='#faf7ed';ctx.fillRect(0,0,1200,1010)
 function txt(s,x,y,size=24,col='#234e43'){ctx.fillStyle=col;ctx.font=size+'px "Microsoft Yahei",sans-serif';ctx.fillText(s,x,y)}
 txt('卷间武韵    /    古人邀你入画',55,60,22,'#a1442a');txt(m.title+' · 姿态观察报告',55,122,43)
 function fit(el,x,y,w,h){let u=el.naturalWidth||el.width,d=el.naturalHeight||el.height,k=Math.min(w/u,h/d);ctx.drawImage(el,x+(w-u*k)/2,y+(h-d*k)/2,u*k,d*k)}
 ;[$('old'),im,c].forEach((el,j)=>{fit(el,55+j*370,152,345,285);txt(['《万寿仙书》','动画参考 · '+f.time+' s',who+' · 可见 '+points+'/33 点'][j],55+j*370,478)})
 ;['观察项目','动画参考','观察画面','差值（观察 − 参考）'].forEach((s,i)=>txt(s,55+i*264,554,22,'#a1442a'))
 names.forEach((s,i)=>{const d=a[i]==null||b[i]==null?'—':(b[i]-a[i]).toFixed(i<3?2:0)+units[i];[s,val(a[i],i),val(b[i],i),d].forEach((z,j)=>txt(z,55+j*264,605+i*49))})
 txt('朱红为左腕，蓝为右腕。腕位向上为正，躯干向画面右侧倾斜为正。',55,922,21)
 txt('MediaPipe 二维估计，缺失项以 — 表示。仅作观察参考，不评价动作是否标准。',55,972,21)
 $('report').hidden=false;$('report').scrollIntoView({behavior:'smooth'});msg('已定格，采集已停止。可保存报告或重新开始。')
 $('save').onclick=()=>{const a=document.createElement('a');a.href=paper.toDataURL();a.download=m.title+'-'+who+'-姿态对照.png';a.click()}
 }
 $('remove').onclick=()=>{hideReport();close()}
}
})()