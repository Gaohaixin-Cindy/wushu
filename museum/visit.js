'use strict'
const $=id=>document.getElementById(id)
const records=Object.fromEntries(collection.map(r=>[r.id,r]))
const ids=arr=>arr.map(n=>typeof n==='number'?collection.find(r=>r.num===n).id:n)
const halls=[
 ['山水庭院','循池畔入馆，穿过格扇与廊柱，寻访器物、图像与身体的故事。',[]],
 ['金戈初鸣','看刃、孔与纹饰。外形相似的戈，为何又被制成礼器与佩饰？',[13,10,14,11,15,12,16,21]],
 ['剑影千年','从柄首到鞘饰，循着一柄剑，观察器形与佩用方式的变化。',[3,4,8,7,9,5,6,20]],
 ['弓开如月','从弓身的弧度到画中人的双臂，再徒手试一式“左右开弓似射雕”。',[1,'dp233342','dp233329',2,22,'B02']],
 ['导引养形','在帛画里找一处伸展。再读《万寿仙书》，试着用身体模仿鸟兽。',['archive-daoyin','archive-wanshou','archive-baduanjin','T03','T01','T02',24]],
 ['武学藏书阁','在书案旁翻阅明代拳谱与棍法图，从书目、文字和图式读懂武艺。',['NCL-05731','NCL-05754','T05','T04']],
 ['武艺长廊','从漆盘上的两人对练，到瓷壶上的拳术与武士造像，看武艺如何进入日常。',[26,25,27,17,23,18,19,'archive-mural','archive-yuanxiao']]
].map(([title,intro,items])=>({title,intro,items:ids(items)}))
const routes=[
 ['一柄剑的千年旅程','从越王剑的中脊看到清代小剑的挂穗。',[3,4,8,9]],
 ['从弓箭到八段锦','赏弓、读画，再亲手比出开弓的姿势。',[1,2,'dp233342','dp233329','B02']],
 ['古人如何模仿动物','从《庄子》的文字到五禽戏，再观察一次鸟戏。',['T03','T01','T02','archive-wanshou','F05']],
 ['兵器、礼仪与身份','从戈形佩饰到披甲造像，辨认器物的多种用途。',[15,13,14,19,17,23]],
 ['从古代兵书到现代竞技武术','比对书目、图谱与持棍泥俑，转入现代套路演示。',['T05','NCL-05731','T04','NCL-05754',26]]
].map(([title,note,items])=>({title,note,items:ids(items)}))
const books={
 'NCL-05731':'戚继光编撰的这部兵书把练兵方法、兵器使用与拳法放在军队训练的语境中。翻到卷十四的图式，观察一个动作怎样被拆成名称、图像和短句，再想一想哪些细节仍需口传身授。',
 'NCL-05754':'程宗猷以文字和图式整理棍法。选页中的人物、棍端和落脚点构成一个可以反复比较的框架。相邻两图之间的时间、速度和发力方式，仍需要其他材料补充。',
 T01:'《后汉书》在华佗的传记里记录了模仿虎、鹿、熊、猿、鸟的五禽之戏。读这段文字时，可以留意作者怎样把身体活动与日常调养联系在一起。书中没有记录一套完整的连续动作。',
 T02:'《三国志》魏书的华佗传同样写到五禽之戏。将它与《后汉书》并读，比较两段文字中动物的顺序和练习情境，能看出相近内容怎样在不同史书里被叙述。',
 T03:'《庄子·刻意》把吐纳、模仿动物的姿势与导引相连。试着从“熊经鸟申”想象伸引的身体，再看清代图像中的熊戏与鸟戏。两种材料之间相隔很久，不能从名称直接推出动作一致。',
 T04:'《纪效新书》卷十四讨论拳法在习武入门中的位置。图式标出身形，文字提示用法。将这段转录与同卷影印页并置，可以检验图和文各自保留了哪些信息。',
 T05:'《汉书·艺文志》以书目方式保存了“手搏”等兵技巧类著作的名称和篇数。书名能提示当时的知识分类，却无法告诉我们某个动作如何完成。'
}
for(let k in books)records[k].intro=books[k]
records.B02.intro='先看古画中执弓手与引弦手的距离，再看现代八段锦如何用空手表现这种张力。古籍选页是坐功文字资料，体感参照取自现代站式动画。可用样片，也可主动开启摄像头，观察双腕间距和两肘角度。'
const features=['','辨戈小题','剑的年代轴','徒手开弓','点读帛画','翻阅书目','现代棍术']
const token='wushu-studio-v1',el=$('world'),panel=$('info'),pop=$('popup')
const read=()=>{try{return JSON.parse(localStorage.getItem(token))||{}}catch{return {}}}
function store(k,id,toggle=false){
 let s=read(),set=new Set(s[k]||[])
 if(toggle&&set.has(id))set.delete(id);else set.add(id)
 s[k]=[...set];try{localStorage.setItem(token,JSON.stringify(s));return true}catch{notice('浏览器未允许保存，请检查本机存储设置。');return false}
}
const btn=(t,act,cls='')=>'<button class="'+cls+'" data-act="'+act+'">'+t+'</button>'
const link=(t,url,cls='')=>'<a class="'+cls+'" href="'+url+'">'+t+' ↗</a>'
const locate=id=>halls.findIndex(h=>h.items.includes(id))>0?halls.findIndex(h=>h.items.includes(id)):4
const fmt=a=>a.name==='戈'?'戈 · '+a.id:a.name
const narrow=()=>innerWidth<=760
const clamp=(n,l,h)=>Math.max(l,Math.min(n,h))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const startView=n=>({x:0,y:n?1.83:1.94,z:n?6:9.61,yaw:0,pitch:n?-.055:.058,fov:narrow()?67:60})
const normal=()=>({scale:1,rx:.085,ry:-.18})
const addressOf=s=>'#'+(s.id||'hall/'+s.n)
function savedVisit(s){
 return s?.museum&&Number.isInteger(s.n)&&halls[s.n]&&(!s.id||Object.hasOwn(records,s.id))&&(!s.near||halls[s.n].items.includes(s.near))&&
  Object.keys(normal()).every(k=>Number.isFinite(s.pose?.[k]))&&Object.keys(startView(2)).every(k=>Number.isFinite(s.view?.[k]))
}
function destination(){
 const address=location.hash.slice(1),hall=/^hall\/([0-6])$/.exec(address)
 const id=Object.hasOwn(records,address)?address:''
 const n=id?locate(id):hall?Number(hall[1]):2
 const next={museum:true,depth:0,n,id,near:'',view:startView(n),pose:normal(),route:-1,stop:0}
 try{
  const saved=JSON.parse(sessionStorage.getItem('sg:revisit'))?.museum
  if(savedVisit(saved)&&saved.id===id&&saved.n===n&&location.hash===addressOf(saved))
   return {...saved,depth:0,origin:null}
 }catch{}
 return next
}
let st=savedVisit(history.state)?history.state:destination()
let space,markers=[],active=-1,move=null,spinning=false,tour=null,dirty=true,last=0,toast,saveTimer,loaded=false,pinch=0,focusAt=0
let pointers=new Map(),down=null,pan=null
function notice(t){clearTimeout(toast);$('toast').textContent=t;toast=setTimeout(()=>$('toast').textContent='',2600)}
function save(){clearTimeout(saveTimer);history.replaceState(st,'',location.pathname+location.search+addressOf(st))}
function later(){clearTimeout(saveTimer);saveTimer=setTimeout(save,180)}
function push(options,replace=false){
 if(pop.open)pop.close()
 spinning=false;move=null;save()
 st={...st,depth:st.depth+(replace?0:1),...options}
 history[replace?'replaceState':'pushState'](st,'',location.pathname+location.search+addressOf(st))
 refresh()
}
function back(){
 stopAuto()
 if(pop.open){pop.close();return}
 if(st.depth>0){history.back();return}
 if(st.id||st.near){push({id:'',near:'',route:-1},true);return}
 if(document.referrer&&new URL(document.referrer).origin===location.origin)history.back()
 else location.href='index.html#volumes'
}
function restoreVisit(state){
 clearTimeout(saveTimer)
 if(pop.open)pop.close()
 stopAuto();move=null
 if(savedVisit(state))st=state
 else{
  st={...destination(),depth:st.depth+1}
  if(st.id)st.origin=st.depth-1
  save()
 }
 refresh()
}
window.addEventListener('popstate',e=>restoreVisit(e.state))
window.addEventListener('hashchange',()=>{if(location.hash!==addressOf(st))restoreVisit()})
window.addEventListener('pagehide',()=>{stopAuto();clearTimeout(saveTimer)})
document.addEventListener('click',e=>{
 if(e.target.closest('[data-site-guide]')){stopAuto();spinning=false;if($('detail').querySelector('[data-act=spin]'))$('detail').querySelector('[data-act=spin]').textContent='旋转'}
 if(e.target.closest('a[href], [data-site-guide]'))save()
},true)
window.wuVisitAgain=s=>{
 if(!savedVisit(s))return
 stopAuto()
 push({n:s.n,view:{...s.view},id:s.id,near:s.near,pose:{...s.pose},route:s.route,stop:s.stop,origin:st.depth})
}
function hall(n,replace=false){
 stopAuto()
 if(st.n===n&&!st.near&&!st.id&&st.route<0){fold(true);return}
 push({n,id:'',near:'',view:startView(n),route:-1,stop:0},replace)
 if(narrow())fold(true)
}
function approach(target,ms=880){
 if(reduced.matches){st.view=target;space?.aim(target);position();dirty=true;save();return}
 let from={...st.view}
 from.yaw=target.yaw+Math.atan2(Math.sin(from.yaw-target.yaw),Math.cos(from.yaw-target.yaw))
 move={from,target,ms,time:performance.now()}
}
function near(id,replace=false,route=-1,stop=0){
 const n=locate(id)
 if(!space||!halls[n].items.includes(id)){detail(id,replace,route,stop);return}
 push({n,near:id,id:'',view:st.n===n&&!st.id?{...st.view}:startView(n),route,stop},replace)
 const tag=markers.filter(t=>t.key===id).sort((a,b)=>b.p.z-a.p.z)[0]
 if(!tag){detail(id,true,route,stop);return}
 const isWall=tag.label.startsWith('展墙'),desk=tag.label.startsWith('翻阅')
 const p=tag.p.clone().addScaledVector(tag.dir,(isWall?5:desk?3.94:3.76)*(narrow()?1.2:1))
 approach({x:p.x,z:p.z,y:isWall?2.45:desk?2.17:1.56,pitch:isWall?.13:desk?-.18:-.072,yaw:Math.atan2(tag.dir.x,tag.dir.z),fov:narrow()?68:49},1030)
}
function detail(id,replace=false,route=st.route,stop=st.stop){
 if(!Object.hasOwn(records,id))return
 stopAuto()
 const n=locate(id)
 const origin=st.id?st.origin:replace?null:st.depth
 push({n,id,near:'',pose:normal(),view:st.n===n?st.view:startView(n),route,stop,origin},replace)
 store(records[id].type==='典籍'?'read':'seen',id)
}
function closeItem(){
 if(Number.isInteger(st.origin)&&st.origin<st.depth)return history.go(st.origin-st.depth)
 push({id:'',near:'',route:-1,stop:0},true)
}
function activate(tag){
 stopAuto()
 if(tag.floor){
  const target={...st.view,x:tag.x,z:tag.z,y:1.8,pitch:-.065,fov:60}
  push({view:{...st.view},near:'',route:-1})
  if(!st.n&&Math.abs((st.view.x+tag.x)/2)<7.9&&Math.abs((st.view.z+tag.z)/2)<7.2){
    st.view=target;space?.aim(target);position();save()
  }else approach(target)
 }else if(typeof tag.key==='number')hall(tag.key)
 else if((tag.label==='阅读选页'||tag.label.startsWith('翻阅'))&&!st.near)location.href='workshop.html#library/'+tag.key
 else if(tag.key==='archive-daoyin'&&tag.label.startsWith('展墙')&&!st.near)figures()
 else if(st.near===tag.key)detail(tag.key)
 else detail(tag.key,false,-1,0)
}
const shortName={1:'御用弓',2:'牛角弓',3:'越王剑',5:'孔纯腰刀',6:'寒锋腰刀',13:'兽面纹戈',15:'戈 · 1937',16:'戈 · 1952',17:'金甲武士',18:'皮甲武士',20:'匕首与鞘',25:'东吴漆盘',27:'拳术纹瓷壶'}
function caption(t){
 if(typeof t.key==='number')return t.label+' ↗'
 if(t.label.startsWith('展墙'))return '展墙'
 if(t.label.startsWith('翻阅'))return '书案'
 if(t.label==='阅读选页')return '选页'
 const a=records[t.key]
 return shortName[a.num]||({'dp233342':'一箭双鹿图','dp233329':'弋凫图','archive-baduanjin':'八段锦','archive-wanshou':'五禽戏',B02:'左右开弓'})[a.id]||a.name.split('·')[0].slice(0,5)
}
function roomTabs(n){
 const tabs=[1,2,3,4,5,6,0].map(i=>'<button type="button" data-room="'+i+'"'+(n===i?' class="on" aria-current="location"':'')+'>'+halls[i].title+'</button>')
 return tabs.join('')+btn((n?'展品目录':'全馆藏品')+' ↗',n?'list':'all','indexLink')
}
function position(){
 if(!space||st.id)return
 const used=[],W=el.clientWidth,H=el.clientHeight,rail=$('subnav').offsetHeight
 const zoomX=$('zoom').offsetLeft,zoomY=$('zoom').offsetTop,zoomEnd=zoomY+$('zoom').offsetHeight
 markers.forEach((tag,i)=>{
  const e=$('marks').children[i],a=space.project(tag)
  if(!e)return
  e.hidden=!a||!!st.near||a.y>80
  if(e.hidden)return
  let x=a.x*W/100,y=a.y*H/100
  const w=(e.textContent.length*(narrow()?12:14)+28)/2
  if(used.some(pt=>Math.abs(pt[0]-x)<pt[2]+w+6&&Math.abs(pt[1]-y)<38)||x<w+3||x>W-w-3||y<75||y>H-rail-32||(x+w>=zoomX&&y>=zoomY-10&&y<=zoomEnd+28)){e.hidden=true;return}
  used.push([x,y,w])
  e.style.left=a.x+'%';e.style.top=a.y+'%'
 })
}
function refresh(){
 if(!loaded)return
 dirty=true;spinning=false
 const n=st.n,h=halls[n],a=records[st.id],f=records[st.near],route=routes[st.route]
 $('visit').hidden=$('marks').hidden=!!a
 $('detail').hidden=panel.hidden=!a
 $('free').classList.toggle('active',!route);$('routes').classList.toggle('active',!!route)
 document.querySelectorAll('[data-room]').forEach(b=>b.classList.toggle('on',Number(b.dataset.room)===n))
 if(space&&active!==n){
  markers=space.enter(n,h.items);active=n
  $('marks').innerHTML=markers.map((t,i)=>btn(caption(t),'mark:'+i,n?'dot':'')).join('')
  markers.forEach((t,i)=>{$('marks').children[i].title=t.label;$('marks').children[i].setAttribute('aria-label',t.label)})
 }
 el.style.visibility=a&&(!a.num||!space)?"hidden":"visible";space?.select(a?.num)
 if(a){focusAt=a.num&&space&&!reduced.matches?performance.now():0;showItem(a)}
 else{
  focusAt=0
  panel.replaceChildren();$('detail').replaceChildren()
  $('subnav').innerHTML=roomTabs(n)
  let label=f?'近观　/　'+h.title:''
  if(route)label=route.title+'　'+(st.stop+1)+' / '+route.items.length
  const mainTitle=['','看兽面纹戈','看越王剑','看御用弓','看导引图','读纪效新书','看棍术泥俑']
  let actions=f?btn(f.num?'旋转文物 · 看原图':'展开阅读','open','main')+btn('回到展厅','room:'+n):n?btn(mainTitle[n]+' →','item:'+h.items[0],'main')+btn(features[n],'feature'):btn('入馆参观 →','room:2','main')+btn('选择主题','routes')
  if(!space)actions=(n?btn(mainTitle[n]+' →','item:'+h.items[0],'main'):'')+btn('浏览所有藏品','all',n?'':'main')
  if(route)actions=btn('展开细读','open','main')+btn(st.stop===route.items.length-1?'完成导览':'下一站 →','nextStop')
  $('foot').innerHTML=(label?'<small>'+label+'</small>':'')+'<h1>'+(f?fmt(f):h.title)+'</h1><p>'+(!space?'设备暂不支持三维渲染，仍可查看原图和介绍。':f?f.date+'　·　'+f.source:h.intro)+'</p><div class="actions">'+actions+'</div>'
 }
 space?.resize();space?.aim(st.view);position()
}
function bagText(){return (read().bag||[]).includes(st.id)?'已收藏 · 移出':'＋ 收藏到手札'}
function experience(a){
 const id=a.id,n=a.num
 const paths=[
  [[3,4,7,8,9].includes(n),'剑术','jianshu'],
  [[5,6].includes(n),'刀术','daoshu'],
  [[25,26].includes(n)||id==='NCL-05754','棍术','gunshu'],
  [[10,11,12,21].includes(n)||id==='archive-mural','枪术','qiangshu'],
  [['NCL-05731','T04'].includes(id),'长拳','changquan','W01'],
  [id==='archive-chart','太极拳','taijiquan','W07']
 ]
 const found=paths.find(r=>r[0])
 if(found){
  const [,title,key,code]=found
  const practice=code?link('挑战'+title,'challenge.html?id='+code+'-1','primary'):''
  return '<div class="row try"><small>延伸体验</small>'+practice+link('看'+title+'演示','shanshui.html?item='+key,code?'':'primary')+'</div>'
 }
 if(['dp233091','dp228830','dp233329','dp233342','B02'].includes(id))return '<div class="row try"><small>延伸体验</small>'+link('隔空开弓','ink.html#bow','primary')+btn('看射猎图','item:'+(id==='dp233342'?'dp233329':'dp233342'))+'</div>'
 return ''
}
function extras(a){
 let id=a.id,out=''
 if(books[id])out+=link(a.img?'翻阅古籍选页':'阅读原文','workshop.html#library/'+id,'primary')
 if([3,4,7,8,9].includes(a.num))out+=btn('剑的年代轴','timeline')
 if([10,11,12,13,14,15,16,21].includes(a.num))out+=btn('辨戈小题','quiz')
 if(a.num===22)out+=btn('看射猎图','item:dp233342')
 if([1,2,22].includes(a.num)||id.startsWith('dp2333'))out+=btn('试一式开弓','item:B02')
 if(a.num){const next=ids([comparisons[a.num-1][0]])[0];out+=btn('对读 · '+fmt(records[next]),'item:'+next)}
 if(/^F0[1-5]$/.test(id))out+=link('五禽入画','ink.html?item='+id+'#beasts','primary')
 if(id==='archive-wanshou')out+=link('五禽入画','ink.html#beasts','primary')
 if(id==='B01')out+=link('以身为笔','ink.html?item=B01#brush','primary')
 if(a.action)out+=link('体感观察','workshop.html#mirror/'+id,'primary')+link('分步习练','practice.html?group='+(id[0]==='F'?'wuqin':'baduanjin')+'&action='+a.action+'#steps-region')
 if(id==='archive-daoyin')out+=btn('点击画中人','figures','primary')
 if(id==='archive-wanshou'||['T01','T02','T03'].includes(id))out+=btn('看五禽戏','animals')
 if(id==='archive-baduanjin')out+=btn('双手托天','item:B01')+btn('左右开弓','item:B02')
 return out
}
function showItem(a){
 const is3=space&&a.num,route=routes[st.route]
 const left=is3?'':a.img?'<img class="paperImg" draggable="false" src="'+a.img+'" alt="'+a.name+'" data-act="photo">':'<div class="pageText"><strong>'+a.name+'</strong>'+link('打开文字转录','workshop.html#library/'+a.id)+'</div>'
 $('detail').innerHTML=left+'<div class="line"><small>'+(is3?'三维示意模型　/　'+String(a.num).padStart(2,'0')+' · 27':a.type+'　/　'+a.date)+'</small>'+btn('×　回到展厅','closeItem')+'</div><div class="ctrl">'+(is3?btn('−','less')+btn('旋转','spin')+btn('复位','reset')+btn('＋','more'):a.img?btn('放大原图','photo'):'')+'</div><div class="hint">'+(is3?'拖动旋转 · 滚轮或双指缩放':'')+'</div>'
 panel.innerHTML='<small>'+(route?route.title+' · '+(st.stop+1)+' / '+route.items.length:halls[st.n].title+'　/　'+a.type)+'</small><h2>'+fmt(a)+'</h2><p class="meta">'+a.date+'　·　'+a.source+'</p>'+
 '<div class="row">'+btn(bagText(),'bag','primary')+(route?btn(st.stop===route.items.length-1?'完成导览':'下一站 →','nextStop'):btn('上一件','prev')+btn('下一件','next'))+'</div>'+
 (a.img&&a.num?'<button class="photo" data-act="photo"><img src="'+a.img+'" alt="'+a.name+'原图"><span>查看馆藏原图　⤢</span></button>':'')+
 experience(a)+
 '<h3>'+(a.action?'观察提示':'展品导读')+'</h3><p>'+a.intro+'</p>'+(a.num?'<p>'+comparisons[a.num-1][1]+'</p>':'')+'<div class="row">'+extras(a)+'</div>'+
 (a.ask?'<p class="note">'+a.ask+'</p>':'')+
 (a.note?'<h3>造型手记</h3><p>'+a.note+'</p><p class="meta">模型依据馆藏图像创作，比例、色彩及不可见的背面含艺术推测。请以原图和馆藏记录为准。</p>':'')+
 '<div class="row">'+btn('展品目录','list')+link('查看我的手札','workshop.html#log')+'</div>'
 panel.scrollTop=0
}
function modal(title,html,light=false){
 stopAuto();spinning=false;pop.classList.toggle('light',light)
 $('content').innerHTML=(title?'<h2>'+title+'</h2>':'')+html
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
function grid(list,title){
 modal(title,'<div class="grid">'+list.map(id=>{
 const a=records[id]
 return btn((a.img?'<img loading="lazy" alt="" src="'+a.img+'">':'<i>書</i>')+fmt(a),'item:'+id,'pick')
 }).join('')+'</div>')
}
function timeline(){
 const swords=ids([3,4,8,9]),period=['春秋后期','战国后期','汉','清']
 let ix=Math.max(0,swords.indexOf(st.id))
 modal('剑影千年','<div id="rangeItem"></div><input id="era" aria-label="切换年代" type="range" min="0" max="3" value="'+ix+'"><div class="slider">'+period.map((s,i)=>btn(s,'era:'+i)).join('')+'</div><p class="meta">按馆藏断代排列。作品之间的年代间隔不等，不能据此判定传承关系。</p>')
 $('era').oninput=()=>{
 const i=+$('era').value,a=records[swords[i]]
 $('rangeItem').innerHTML='<img src="'+a.img+'" alt="'+a.name+'"><h3>'+period[i]+'　'+a.name+'</h3><p>'+a.intro+'</p>'+btn('旋转模型','item:'+a.id,'btn')
 document.querySelectorAll('.slider button').forEach((b,j)=>b.classList.toggle('selected',i===j))
 }
 $('era').oninput()
}
function routeList(){
 modal('主题导览',routes.map((r,i)=>btn('<em>0'+(i+1)+'</em><div><b>'+r.title+'</b><span>'+r.items.length+' 站　'+r.note+'</span></div>','route:'+i,'lineitem')).join(''))
}
function nextStop(){
 const route=routes[st.route]
 if(st.stop+1>=route.items.length){
 modal('走完这一程','<p>'+route.title+'</p><div class="row">'+btn('再选一条路线','routes')+btn('回到庭院','room:0')+link('我的手札','workshop.html#log')+'</div>');return
 }
 near(route.items[st.stop+1],false,st.route,st.stop+1)
}
function quiz(){
 modal('文物猜猜看 · 辨戈','<div class="pair">'+ids([13,14]).map(id=>'<img src="'+records[id].img+'" alt="戈形器物">').join('')+'</div><p>同样有戈的轮廓，两件器物都曾用于实战吗？</p><div class="row">'+btn('看见刃形就可以断定','guess:no')+btn('还要结合纹饰、穿孔和出土信息','guess:yes')+'</div><p id="answer" role="status"></p>')
}
function figures(){
 modal('帛画中的身体','<p>点选圈中的人物，观察双手和躯干，再与现代动作对读。</p><div class="figure"><img src="'+records['archive-daoyin'].img+'" alt="马王堆导引图">'+[[60.6,60],[22.6,34],[12,68]].map(([x,y],i)=>'<button aria-label="人物 '+(i+1)+'" data-act="figure:'+i+'" style="left:'+x+'%;top:'+y+'%"><b>'+(i+1)+'</b></button>').join('')+'</div><p id="response">图中人物的动作与现代功法仅作姿态比较，不能据此认定为同一招式。</p>')
}
function photo(){
 const a=records[st.id]
 modal('','<div id="pan"><img draggable="false" src="'+a.img+'" alt="'+a.name+'"></div><div class="ctrl">'+btn('−','out')+btn('还原','fit')+btn('＋','in')+'</div>',true)
 let x=0,y=0,s=1,pt=new Map(),gap=0
 function change(k){
  s=clamp(k,1,8);let w=$('pan').offsetWidth,h=$('pan').offsetHeight
  x=clamp(x,-w*(s-1)/2,w*(s-1)/2);y=clamp(y,-h*(s-1)/2,h*(s-1)/2)
  $('pan').firstChild.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'
 }
 pan=dir=>change(!dir?1:s*(dir>0?1.35:1/1.35))
 const z=$('pan'),distance=()=>{let [a,b]=[...pt.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 z.onwheel=e=>{e.preventDefault();pan(-e.deltaY)}
 z.onpointerdown=e=>{z.setPointerCapture(e.pointerId);pt.set(e.pointerId,e);if(pt.size===2)gap=distance()}
 z.onpointermove=e=>{let prev=pt.get(e.pointerId);if(!prev)return;pt.set(e.pointerId,e)
 if(pt.size===2){let d=distance();change(s*d/Math.max(1,gap));gap=d}else{x+=e.x-prev.x;y+=e.y-prev.y;change(s)}}
 z.onlostpointercapture=e=>pt.delete(e.pointerId)
 z.ondblclick=()=>change(s===1?2.5:1)
}
function zoom(delta){
 if(st.id)st.pose.scale=clamp(st.pose.scale*delta,.47,4.8)
 else{move=null;st.view.fov=clamp(st.view.fov/delta,30,86);space?.aim(st.view);position()}
 dirty=true;later()
}
function stopAuto(){
 clearTimeout(tour);tour=null;$('auto').textContent='▷　自动漫游'
}
function autoplay(){
 if(tour){stopAuto();return}
 const seq=routes[st.route]?.items||ids([13,10,3,4,9,1,22,'archive-daoyin','NCL-05754',26,27])
 let j=st.route>=0?st.stop:Math.max(0,seq.indexOf(st.near))
 const route=st.route
 function advance(){
 if(j>=seq.length){stopAuto();notice('漫游结束');return}
 if(document.hidden){tour=setTimeout(advance,500);return}
 near(seq[j],false,route,j)
 j++
 if(st.id){stopAuto();return}
 $('auto').textContent='Ⅱ　暂停漫游';tour=setTimeout(advance,6200)
 }
 advance()
}
function fold(on){$('mini').classList.toggle('fold',on);$('toggleMap').lastChild.textContent=on?'＋':'−'}
function invoke(op,v){
 switch(op){
 case 'room':return hall(+v)
 case 'mark':return activate(markers[+v])
 case 'near':return near(v)
 case 'open':return detail(st.near)
 case 'back':return back()
 case 'closeItem':return closeItem()
 case 'siteGuide':pop.close();document.querySelector('[data-site-guide]')?.click();return
 case 'routes':return routeList()
 case 'route':return near(routes[v].items[0],false,+v,0)
 case 'nextStop':return nextStop()
 case 'feature':return [null,quiz,timeline,()=>detail('B02'),figures,()=>grid(halls[5].items,'书阁选读'),()=>location.href='theatre.html?item=gunshu'][st.n]()
 case 'quiz':return quiz()
 case 'guess':$('answer').innerHTML=(v==='yes'?'答对了。':'再看一眼。')+'左边是兽面纹礼仪戈，右边是戈形佩饰。器物可以借用兵器造型表达身份、礼仪或装饰意义，外形相似不足以证明实际用途。<br>'+link('继续文物猜猜看','workshop.html#quiz','btn');return
 case 'figures':return figures()
 case 'figure':{
 const [note,id]=[['留意双手上举，比较两腕相对肩部的高度。','B01'],['观察双臂向两侧伸出的幅度，再看看鸟戏怎样展开双臂。','F05'],['观察弯腰时背部的方向，再看熊戏里的躯干变化。','F03']][v]
 $('response').innerHTML=note+' '+link('观察'+records[id].name,'workshop.html#mirror/'+id,'btn');return}
 case 'animals':return grid(['F01','F02','F03','F04','F05'],'五禽戏 · 选一式对读')
 case 'timeline':return timeline()
 case 'era':$('era').value=v;return $('era').oninput()
 case 'item':return detail(v,false,-1,0)
 case 'list':return grid(halls[st.n].items,halls[st.n].title)
 case 'all':return grid(halls.slice(1).flatMap(h=>h.items),'全馆藏品 · 文物与图书')
 case 'bag':if(store('bag',st.id,true)){panel.querySelector('[data-act=bag]').textContent=bagText();notice((read().bag||[]).includes(st.id)?'已收入手札 · 武藏囊':'已移出武藏囊')}return
 case 'prev':case 'next':{
 let list=halls[st.n].items
 if(!list.includes(st.id))list=['F01','F02','F03','F04','F05']
 const i=list.indexOf(st.id)
 return detail(list[(i+(op==='next'?1:-1)+list.length)%list.length],false,-1)}
 case 'more':return zoom(1.2)
 case 'less':return zoom(.83)
 case 'spin':spinning=!spinning;document.querySelector('[data-act=spin]').textContent=spinning?'暂停':'旋转';return
 case 'reset':st.pose=normal();spinning=false;document.querySelector('[data-act=spin]').textContent='旋转';dirty=true;return save()
 case 'photo':return photo()
 case 'in':case 'out':case 'fit':return pan(op==='fit'?0:op==='in'?1:-1)
 }
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act],[data-room],[data-zoom]')
 if(!t)return
 stopAuto()
 if(t.dataset.room!==undefined)return hall(+t.dataset.room)
 if(t.dataset.zoom)return zoom(+t.dataset.zoom>0?1.22:.82)
 invoke(...t.dataset.act.split(':'))
})
$('back').onclick=back
$('routes').onclick=routeList
$('free').onclick=()=>hall(st.n)
$('toggleMap').onclick=()=>fold(!$('mini').classList.contains('fold'))
$('auto').onclick=autoplay
$('home').onclick=()=>{stopAuto();push({view:startView(st.n),near:'',route:-1})}
$('help').onclick=()=>modal('参观指南','<h3>自由探索</h3><p>点展柜或藏品名称即可打开详情。拖动环顾，滚轮或双指缩放，点击石板移动。用底部的展厅栏或右上角舆图换馆，也可以去山水庭院漫游。</p><h3>细看文物</h3><p>拖动模型旋转，点击馆藏原图放大。收藏保存在当前浏览器的「武学足迹」中。三维造型为艺术示意，器物细节请对照原图。</p><h3>主题导览</h3><p>选择一条路线，按下一站前进，也可自动漫游。按 Esc 退出当前详情，方向键转动视角，按上一步找回上一展柜。</p><div class="row">'+link('查看武学足迹','workshop.html#log')+btn('全站导览','siteGuide')+'</div>')
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('此浏览器不支持页面全屏，可试用浏览器的全屏模式。')}}
pop.querySelector('.close').onclick=()=>pop.close()
pop.onclick=e=>{if(e.target===pop)pop.close()}
pop.onclose=()=>{if(!pop.open)pan=null;dirty=true}
el.onwheel=e=>{e.preventDefault();stopAuto();zoom(Math.exp(clamp(-e.deltaY*.0014,-.34,.34)))}
function dist(){let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
el.onpointerdown=e=>{
 if(e.button!==0)return
 stopAuto();move=null;el.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,e)
 if(pointers.size===1)down=e
 else{down=null;pinch=dist()}
}
function rotate(dx,dy){
 if(st.id){st.pose.ry+=dx*.009;st.pose.rx+=dy*.009}
 else{
 const v=st.view,k=v.fov/Math.max(el.clientHeight,440)*.018
 v.yaw+=dx*k;v.pitch=clamp(v.pitch+dy*k,-1.09,.51)
 space?.aim(v);position()
 }
 dirty=true;later()
}
el.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return
 pointers.set(e.pointerId,e)
 if(pointers.size>=2){const d=dist();zoom(d/Math.max(1,pinch));pinch=d;return}
 if(down&&Math.hypot(e.x-down.x,e.y-down.y)<5)return
 down=null;rotate(e.x-prev.x,e.y-prev.y)
}
el.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(down&&!st.id&&space){
 let b=el.getBoundingClientRect(),tag=space.hit((e.x-b.x)/b.width,(e.y-b.y)/b.height)
 if(tag)activate(tag)
 else if(e.y>b.top+b.height*.57)notice('请点选石板路或展柜')
 }
 down=null
}
el.onlostpointercapture=el.onpointercancel=e=>{down=null;pointers.delete(e.pointerId)}
document.addEventListener('keydown',e=>{
 if(pop.open||e.defaultPrevented||document.querySelector('dialog[open]')||e.target.closest?.('[data-site-guide],input,select,textarea')||e.composedPath()[0]?.getRootNode()!==document)return
 if(e.key==='Escape'&&(st.id||st.near)){e.preventDefault();st.id?closeItem():back()}
 const pair={ArrowLeft:[-25,0],ArrowRight:[25,0],ArrowUp:[0,20],ArrowDown:[0,-20]}[e.key]
 if(pair&&(!st.id||e.target===el)){e.preventDefault();stopAuto();rotate(...pair)}
})
function render(t){
 if(!space)return
 requestAnimationFrame(render)
 if(document.hidden||pop.open)return
 if(move){
 const f=clamp((t-move.time)/move.ms,0,1),v=f*f*(3-2*f)
 for(const k in move.target)st.view[k]=move.from[k]+(move.target[k]-move.from[k])*v
 space.aim(st.view);position();dirty=true
 if(f===1){move=null;save()}
 }
 if(st.id&&!records[st.id].num)return
 if(spinning){st.pose.ry+=Math.min(70,t-last)*.00052;dirty=true}
 if(!dirty&&(st.id||t-last<(st.n?80:50)))return
 let pose=st.pose
 if(focusAt){
  const f=clamp((t-focusAt)/440,0,1)
  pose={...st.pose,scale:st.pose.scale*(1-.36*(1-f)**3)}
  if(f===1)focusAt=0
 }
 last=t;dirty=!!focusAt;space.draw(t*.001,pose)
}
async function init(){
 fold(true)
 $('subnav').setAttribute('role','navigation')
 $('subnav').setAttribute('aria-label','展厅切换')
 try{
 space=makeSpace(el)
 const t=performance.now()
 while(!space.ready()&&performance.now()-t<4500)await new Promise(r=>setTimeout(r,40))
 }catch(e){console.warn('三维显示不可用',e);space=null;$('pad').hidden=true;$('zoom').hidden=true}
 loaded=true;save();refresh()
 if(st.id)store(records[st.id].type==='典籍'?'read':'seen',st.id)
 $('loading').hidden=true
 new ResizeObserver(()=>{space?.resize();position();dirty=true}).observe(el)
 requestAnimationFrame(render)
}
init()
