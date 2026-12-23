(() => {
'use strict'
const tours=[
 ['初访精选|First visit|はじめての方','第一次来，先逛馆、观武，再亲手留一幅画。|Explore the museum, watch a performance and make an ink painting.|博物館、演武、墨絵づくりを順に体験。',[
 ['museum.html','逛博物馆|Visit the museum|博物館へ','点击展馆舆图进馆，拖动一件兵器看细节。|Use the floor plan to find and rotate an object.|見取り図から展示室へ入り、武器を回してみましょう。'],
 ['theatre.html','挑一件兵器|Pick a weapon|武器を選ぶ','在山庭选一件兵器或一部拳谱，点观演。|Choose a weapon or manual to play a routine.|武器や拳譜から演武を選びましょう。'],
 ['ink.html#brush','以身为笔|Paint with motion|体で描く','用双腕或鼠标落墨，点「题款成画」保存。|Move your wrists or drag the dots to make a print.|手首かマウスで描き、作品を保存しましょう。'],
 ['reflection.html#closing','留一句话|Write a reflection|一言残す','古画、影像与亲身体验，哪一个让你记住了动作？|Which helped you remember a movement best?|動きを一番よく覚えられたのはどの体験ですか。']]],
 ['从弓到拳|From bow to form|弓から拳へ','弓离开手中，开弓的姿态还留在哪里？|What remains of archery when the bow is gone?|弓がなくても、射る形はどこに残るでしょう。',[
 ['museum.html#dp233091','看御用弓|Study the bow|御用弓を見る','对照原图，找到握把和弓身的转折。|Compare the model with the original bow.|原図と模型で握りと弓の曲がりを比べます。'],
 ['museum.html#dp233329','读射猎图|Read the painting|狩猟図を読む','找到柳树下的射手，观察双手的距离。|Look at the hands of the archer beneath the tree.|柳の下にいる射手の両手を観察します。'],
 ['practice.html?group=baduanjin&action=02_kaigong#steps-region','拆解八段锦|Study Baduanjin|八段錦を分解','分别定格胸前交叉、屈臂对拉和一臂侧展。|Compare the crossed, bent and extended arms.|交差から腕を引き、横に伸ばすまでを比べます。'],
 ['ink.html#bow','隔空开弓|Draw a bow|弓を引く','合腕、对拉、侧展，看弓消失后的姿势。|Bring the wrists together, draw and extend.|両手首を合わせて開き、弓が消えた姿を見ます。']]],
 ['古画里的虎戏|Tiger in a book|書物の中の虎','同样模仿一只虎，古籍与动画各能告诉我们什么？|What do old illustrations and animation reveal about the tiger form?|古図と動画がそれぞれ伝える虎の動きとは。',[
 ['history.html?record=wanshou#gallery','读虎戏图|Read the print|虎の古図を読む','放大《万寿仙书》，辨认手臂与腰背的关系。|Zoom in on the arms and back in the print.|古図を拡大して腕と背中を観察します。'],
 ['practice.html?group=wuqin&action=tiger#steps-region','看虎戏|Watch the form|虎戯を観る','沿动作长卷逐帧看，找出古图里看不到的变化。|Look for movement between the still poses.|静止画にない動きを動画で探します。'],
 ['ink.html?item=F01#beasts','唤醒虎影|Awaken the tiger|虎を呼ぶ','屈肘伸臂，让虎入画，解锁图文对读。|Bend and extend your arms to reveal the tiger.|肘を曲げて伸ばし、古図と本文を開きます。'],
 ['about.html#case','核对史料|Check the evidence|史料を確かめる','用研究案例区分动作相似与历史传承。|Does a similar posture prove transmission?|姿の類似と歴史的な伝承の違いを考えます。']]],
 ['动作研究|Study a movement|動作研究','一次长拳腾跃，影像能留下哪些可以比较的数据？|What can we measure in a Changquan sequence?|長拳の動きをデータから読み解きます。',[
 ['shanshui.html?item=changquan','看长拳|Watch Changquan|長拳を観る','先看完整演示，再用慢放找一次提膝。|Find a raised knee in slow motion.|スロー再生で膝を上げる瞬間を探します。'],
 ['watch.html?id=changquan#flow','定格身法|Freeze a pose|姿を止める','点选六张关键帧，对照前后姿态。|Browse six keyframes and compare poses.|六つの静止画を比べます。'],
 ['workshop.html#trace/W01','观察腕迹|Follow the wrists|手首の軌跡','找出轨迹的转向，再回看视频。|Find a change of direction in the wrist trace.|軌跡が向きを変える点を探します。'],
 ['workshop.html#stats','比较动作|Compare forms|動作を比較','点击统计图中的数字，回到对应的动作帧。|Select a count to inspect the underlying frames.|数値を選び、元の動作を確認します。']]]
]
const url=new URL(location.href),value=url.searchParams.get('tour')||''
const language=()=>window.WushuI18n?.language||url.searchParams.get('lang')||'zh'
const tr=s=>s.split('|')[({en:1,ja:2})[language()]||0]||s.split('|')[0]
function to(i,j){
 const u=new URL(tours[i][2][j][0],location.href)
 u.searchParams.set('tour',i+'.'+j)
 u.searchParams.set('lang',language())
 return u.href
}
function home(i){return 'index.html?line='+i+'&lang='+language()+'#route'}
if(document.querySelector('#tours')){window.wuGuide={tours,to,tr};return}
if(!/^[0-3]\.[0-3]$/.test(value))return
const [i,j]=value.split('.').map(Number),[name,,stops]=tours[i]
const host=document.createElement('div')
if(document.querySelector('#world'))host.dataset.museum=''
if(document.querySelector('#land, #seek'))host.dataset.stage=''
host.id='tour-nav';host.dataset.i18nIgnore='';document.body.append(host)
const court=document.getElementById('land')
const film=document.getElementById('seek')?.closest('main')
if(court||film){
 if(court)host.dataset.court=''
 else {host.dataset.film='';film.prepend(host)}
 const sync=()=>host.toggleAttribute('data-off',film?film.classList.contains('focus'):document.body.dataset.mode!=='court')
 const observer=new MutationObserver(sync)
 observer.observe(film||document.body,{attributes:true,attributeFilter:[film?'class':'data-mode']})
 sync()
}
const shadow=host.attachShadow({mode:'open'})
const style=document.createElement('link')
style.rel='stylesheet';style.href='css/tour.css'
const box=document.createElement('nav')
box.hidden=true
style.onload=()=>box.hidden=false
shadow.append(style,box)
let opened=false
function refresh(){
 const last=j===stops.length-1
 host.toggleAttribute('data-popup',opened)
 box.innerHTML='<aside><section '+(opened?'':'hidden')+'><header><b>'+tr(name)+'</b><button id="exit">'+tr('退出导览|End tour|終了')+'</button></header><p>'+tr(stops[j][2])+'</p>'+
 stops.map((step,k)=>'<a class="step" '+(k===j?'aria-current="step"':'')+' href="'+to(i,k)+'">0'+(k+1)+'　'+tr(step[1])+'</a>').join('')+
 '<a class="all" href="'+home(i)+'">'+tr('切换路线|Other tours|他のコース')+' ↗</a></section><div><button id="open" aria-expanded="'+opened+'">'+tr('导览|Tour|案内')+' '+(j+1)+' / '+stops.length+'　'+(opened?'⌄':'⌃')+'</button><a href="'+(last?home(i):to(i,j+1))+'">'+tr(last?'回到首页|Home|ホーム':'下一站|Next|次へ')+' →</a></div></aside>'
 box.querySelector('#open').onclick=()=>{opened=!opened;refresh();box.querySelector('#open').focus({preventScroll:true})}
 box.querySelector('#exit').onclick=()=>{
  const now=new URL(location.href);now.searchParams.delete('tour')
  try{history.replaceState(history.state,'',now)}catch{}
  host.remove()
 }
}
refresh()
document.addEventListener('pointerdown',e=>{
 if(opened&&host.isConnected&&!e.composedPath().includes(host)){opened=false;refresh()}
})
box.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){opened=false;refresh();box.querySelector('#open').focus()}})
new MutationObserver(()=>refresh()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()

