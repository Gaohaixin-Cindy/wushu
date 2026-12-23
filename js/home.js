(() => {
'use strict'
const $=s=>document.querySelector(s),{tr,tours,to}=window.wuGuide
const icon='<svg aria-hidden="true"><use href="#up"/></svg>',arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>'
// The chapter index and the searchable guide share the same destinations.
const chapters=[
 ['武脉溯源|Origins|武の源流','history.html','从古画、文献和器物中辨认姿态。|Read poses in art, texts and objects.|古図・文献・器物から身体の姿を読む。',[
 ['3D 武术博物馆|3D Wushu Museum|3D 武術博物館','museum.html','逛展厅、转动模型、看原图|Explore galleries and rotate objects|展示室・模型・原図'],
 ['历代图像|Visual timeline|歴代の図像','history.html#sources','按年代和主题读图|Browse images by date and theme|時代と主題で見る'],
 ['典籍文物|Digital collection|典籍と文物','workshop.html#library','翻阅影印本，收藏文物|Read facsimiles and collect objects|影印と所蔵品を読む'],
 ['山河有武|Wushu atlas|武術地図','workshop.html#map','在地图上寻访武术非遗|Locate living heritage on the map|地図で無形文化遺産を見る'],
 ['知识图谱|Knowledge graph|知識グラフ','workshop.html#graph','追踪人物、文献与动作的关联|Trace connections between sources|人物と動作のつながり'],
 ['古今对照台|Then and now|古今の比較','history.html#compare','把古图与现代演示并排看|Compare a print with a modern pose|古図と現代の姿勢を比べる'],
 ['武脉探案|Investigate sources|史料を探る','history.html#study','读图、排序、配对与标注|Date and annotate source material|図像の順序と注記'],
 ['文物猜猜看|Object quiz|文物クイズ','workshop.html#quiz','看形制，辨年代|Identify shapes and dates|形と年代を推理する']]],
 ['习武观影|Performances|演武鑑賞','theatre.html','从完整演武看到一帧里的细节。|Move from a full routine to a single frame.|演武から一瞬の姿までを観察。',[
 ['3D 山水演武场|3D Wushu Arena|3D 山水演武場','theatre.html','四季山庭选拳种和器械|Pick forms and weapons in a 3D court|季節の庭で拳法と器具を選ぶ','3D观武 武术套路 观演 演武场'],
 ['山水八境|Eight landscapes|八つの風景','shanshui.html?item=changquan','切换八项场景演武，慢放定格|Watch in eight settings with slow motion|八種目の情景とスロー再生'],
 ['套路展映目录|Performance list|演武一覧','theatre-list.html#films','长拳、南拳、太极拳与五项器械|Three bare-hand and five weapon routines|拳法三種と器械五種'],
 ['动作长卷|Motion scroll|動作絵巻','watch.html?id=changquan#flow','从长拳开始逐帧观察|Explore Changquan keyframes|長拳の静止画をたどる'],
 ['动作分析|Movement data|動作分析','workshop.html#stats','21 段动画与 126 张定格|21 animations and 126 keyframes|動画21本と静止画126枚'],
 ['轨迹观测|Wrist paths|軌跡の観察','workshop.html#trace','观察双腕移动和转向|Compare wrist trajectories|両手首の移動と向き'],
 ['观影识武|Film quiz|演武クイズ','watch.html?id=changquan#study','以动作细节辨认项目|Identify a form from its details|動作の特徴から種目を知る']]],
 ['武身习练|Practice|身体練習','practice.html','对照书中图式，亲手试一式。|Try a gesture from an illustrated manual.|手本を読み、自分で動いてみる。',[
 ['体感画卷|Ink in Motion|身体で描く絵巻','ink.html#brush','以身为笔，用摄像头或鼠标画水墨|Paint with a camera or mouse|カメラやマウスで墨絵を描く','MediaPipe 腕迹 互动 云手'],
 ['隔空开弓|Draw a bow|弓を引く','ink.html#bow','徒手拉弓，读清代射猎图|Draw a virtual bow and read a Qing painting|弓を引き狩猟図を読む'],
 ['五禽入画|Five animals in ink|五禽の墨絵','ink.html#beasts','唤醒五禽，保存研习图|Wake five animals and save your print|動物を呼び、絵を保存'],
 ['古人邀你入画|Pose studio|古図と姿勢','workshop.html#mirror','定格姿态，对读古今|Freeze your pose and compare|自分の姿勢と古図を比較'],
 ['八段锦|Baduanjin|八段錦','practice.html?group=baduanjin#practice-panel','八式分解、动作讲解与研习题|Eight guided exercises and questions|八つの動作と設問'],
 ['五禽戏|Five Animals|五禽戯','practice.html?group=wuqin#practice-panel','读《万寿仙书》、看演绎、集印章|Follow five prints and collect seals|古図と動画を読み、印を集める'],
 ['今日宜练|Daily plan|今日の導引','today.html','回答七问，定制今日安排|Make a plan with seven questions|七問で今日の予定を作成']]],
 ['武礼存思|Reflections|武礼と思索','reflection.html','讨论传承与武德，写下你的理解。|Consider ethics and record what you see.|武徳と継承を考え、発見を記す。',[
 ['武术与非遗|Living heritage|無形文化遺産','reflection.html#living','读名录，思考何为传承|Explore cultural transmission|武術の継承を考える'],
 ['武德情境|Ethical choices|武徳の場面','reflection.html#situations','在具体情境中作出判断|Respond to a dilemma|場面ごとの判断'],
 ['武道问心|Reflection quiz|武徳クイズ','reflection.html#study','答题后阅读解析|Answer questions and review them|解答し解説を読む'],
 ['今日武缘|Daily discovery|今日の武縁','workshop.html#draw','随机抽取一条探索线索|Draw a discovery prompt|無作為に手がかりを引く'],
 ['习武手札|My notebook|私の手帳','reflection.html#journal','回看研习记录，导出笔记|Review and export notes|記録を読み返す'],
 ['武学足迹|Saved items|武学の足跡','workshop.html#log','查阅武藏囊与个人收藏|Revisit your collection|保存した資料を見る'],
 ['个人结语卡|Reflection card|感想カード','reflection.html#closing','写下理解，保存图卡|Write and download a keepsake|感想を画像に保存']]]
]
const more=['项目资料|Project|プロジェクト','about.html','',[
 ['项目说明|About|企画概要','about.html','研究问题、方法与分工|Questions and methods|研究と方法'],
 ['资料来源|Sources|資料出典','about.html#sources','查阅文献与素材出处|References and assets|文献と素材'],
 ['材料分析案例|Case study|事例研究','about.html#case','《万寿仙书》中的虎戏|A historic tiger print|虎戯図を読む'],
 ['动作数据与方法|Data and methods|データと方法','about.html#flow-method','了解标注方法与数据文件|Annotations and data files|注記とデータ'],
 ['五禽图鉴|Animal seals|五禽図鑑','practice.html?group=wuqin&action=tiger#album','查看已收集的印章|Review collected seals|集めた印を見る'],
 ['今日宜练记录|My daily plans|導引記録','today.html#logbook','回看个人安排|See previous plans|保存した予定を見る']]]
const dlg=$('#guide'),input=$('#query'),lang=$('.language')
const line=Number(new URLSearchParams(location.search).get('line'))
let selected=Number.isInteger(line)&&tours[line]?line:0
function choose(i){
 selected=i
 const [name,intro,steps]=tours[i]
 document.querySelectorAll('#tours button').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
 $('#stops').innerHTML='<div class="question"><h3>'+tr(intro)+'</h3><a class="main-link" href="'+to(i,0)+'">'+tr('出发|Start|出発')+arrow+'</a></div>'+
 '<ol>'+steps.map(([url,name,note],n)=>'<li><a href="'+to(i,n)+'"><small>0'+(n+1)+'</small><strong>'+tr(name)+'</strong><span>'+tr(note)+'</span></a></li>').join('')+'</ol>'
}
function results(){
 dlg.scrollTop=0
 const query=input.value.trim().toLowerCase().replace(/\s/g,'')
 const sources=[...chapters,more]
 if(query)sources.push(...window.homeIndex)
 const parts=sources.map(([name,url,desc,links])=>{
  const list=links.filter(x=>(name+x.join('')).toLowerCase().replace(/\s/g,'').includes(query))
  if(!list.length)return ''
  return '<section><h3><a href="'+url+'">'+tr(name)+icon+'</a></h3><div>'+list.map(([title,href,note])=>'<a href="'+href+'"><b>'+tr(title)+'</b><span>'+tr(note)+'</span></a>').join('')+'</div></section>'
 }).join('')
 $('#results').innerHTML=parts||'<p role="status">'+tr('没有找到匹配功能。试试「兵器」「古图」或「手札」。|No matches. Try museum, ink or quiz.|該当なし。墨絵や手帳で検索してください。')+'</p>'
}
// Video chapter boundaries follow the edited tour. The last four seconds return home.
const film=$('#tourFilm'),player=$('#filmPlayer'),parts=$('#filmChapters'),visit=$('#filmVisit')
const pointers=[
 [0,'首页导览|Overview|サイト案内','#route','选择参观路线|Choose a tour|コースを選ぶ'],
 [21.75,'3D 博物馆|3D Museum|3D 博物館','museum.html','去博物馆|Visit museum|博物館へ'],
 [43.75,'3D 观武|3D Arena|3D 演武場','theatre.html','去演武场|Visit arena|演武場へ'],
 [67.25,'体感画卷|Ink in Motion|体感絵巻','ink.html','去体验|Try it|体験する'],
 [92.75,'今日宜练|Daily plan|今日の導引','today.html','定制习练计划|Make a plan|予定を作る']
]
let opener,activePart=-1
function updateFilm(){
 const t=player.currentTime
 let n=0
 while(n+1<pointers.length && pointers[n+1][0]<=t)n++
 if(t>=115.75||player.ended)n=0
 if(activePart===n)return
 activePart=n
 for(const [i,b] of Array.from(parts.children).entries())b.setAttribute('aria-current',i===n?'true':'false')
 visit.href=pointers[n][2]
 visit.querySelector('span').textContent=tr(pointers[n][3])
}
function renderFilm(){
 parts.innerHTML=pointers.map(([time,label])=>{
  const sec=Math.round(time)
  return '<button type="button"><small>'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')+'</small>'+tr(label)+'</button>'
 }).join('')
 activePart=-1
 updateFilm()
 $('#filmClose').setAttribute('aria-label',tr('关闭视频|Close video|動画を閉じる'))
 parts.setAttribute('aria-label',tr('跳转至视频章节|Jump to chapter|動画の章を選択'))
}
function playFilm(){
 player.play().catch(()=>{/* Native controls remain available if playback requires another tap. */})
}
for(const button of document.querySelectorAll('.tour-play')){
 button.onclick=()=>{
  opener=button
  lang.open=false
  film.showModal()
  film.scrollTop=0
  if(!player.src||player.error){
   $('#filmError').hidden=true
   player.src=$('#filmError a').href
  }
  if(player.ended)player.currentTime=0
  playFilm()
 }
}
parts.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 player.currentTime=pointers[Array.from(parts.children).indexOf(b)][0]
 updateFilm()
 playFilm()
}
player.addEventListener('timeupdate',updateFilm)
player.addEventListener('seeked',updateFilm)
player.addEventListener('error',()=>{$('#filmError').hidden=false})
$('#filmClose').onclick=()=>film.close()
film.addEventListener('click',e=>{
 if(e.target!==film)return
 const r=film.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)film.close()
})
film.addEventListener('close',()=>{
 player.pause()
 opener?.focus({preventScroll:true})
 opener=null
})
visit.onclick=()=>{
 opener=null
 player.pause()
 film.close()
 if(dlg.open)dlg.close()
}
window.addEventListener('pagehide',()=>player.pause())

function render(){
 renderFilm()
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr(e.dataset.t))
 $('#currentLang').textContent=tr('中文|EN|日本語')
 document.title=tr('卷间武韵 · 追寻属于中国人的身体文化记忆|Wushu in the Pages · Chinese Martial Arts|巻間武韻 · 中国武術')
 $('#tours').innerHTML=tours.map(([name],i)=>'<button type="button" data-line="'+i+'">'+tr(name)+'</button>').join('')
 choose(selected)
 $('#chapters').innerHTML=chapters.map(([name,href,desc,links],i)=>'<article><a class="chapter ch'+i+'" href="'+href+'"><small>'+tr('卷'+('一二三四'[i])+'|Vol. '+(i+1)+'|第'+('一二三四'[i])+'巻')+'</small><h3>'+tr(name)+icon+'</h3></a><p>'+tr(desc)+'</p><div>'+links.map(([label,path,note])=>'<a href="'+path+'" title="'+tr(note)+'">'+tr(label)+icon+'</a>').join('')+'</div></article>').join('')
 input.placeholder=tr('搜索功能、展品或动作，如「开弓」|Search, e.g. museum, bow or wrist|機能や動きを検索')
 $('#shortcuts').innerHTML=[['#route','参观路线|Tours|コース'],['#highlights','特色体验|Highlights|体験'],['#volumes','四卷总览|Chapters|全四巻'],['about.html','项目说明|About|企画概要']].map(([h,n])=>'<a href="'+h+'">'+tr(n)+arrow+'</a>').join('')
 if(dlg.open)results()
}
$('#tours').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return
 choose(+btn.dataset.line)
 try{const u=new URL(location.href);u.searchParams.set('line',selected);u.hash='route';history.replaceState(history.state,'',u)}catch{}
}
function openGuide(e){
 if(e?.metaKey||e?.ctrlKey||e?.shiftKey)return
 e?.preventDefault()
 lang.open=false;input.value='';results();dlg.showModal();dlg.scrollTop=0;$('#close').focus({preventScroll:true})
}
for(const a of document.querySelectorAll('[data-open]'))a.onclick=openGuide
function deepGuide(){
 if(location.hash!=='#guide')return
 try{history.replaceState(history.state,'','#volumes')}catch{}
 if(!dlg.open)openGuide()
}
window.addEventListener('hashchange',deepGuide)
input.addEventListener('input',results)
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)$('#results section div a')?.click()})
$('#close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target.closest('a'))dlg.close()
 if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
document.addEventListener('click',e=>{if(!e.target.closest('.language')||e.target.closest('[data-lang]'))lang.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')lang.open=false})
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
render();deepGuide()
})()

