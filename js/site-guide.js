(()=>{
'use strict'
if(!document.querySelector('link[rel~="icon"]')){
 const seal=document.createElement('link')
 seal.rel='icon'
 seal.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="8" fill="#a53b20"/><rect x="3" y="3" width="42" height="42" rx="5" stroke="#ffeccc" fill="none"/><text x="24" y="36" text-anchor="middle" font-family="KaiTi,serif" font-size="36" fill="#fff8df">武</text></svg>')
 document.head.append(seal)
}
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
 ['一招入卷|Pose challenge|一手に挑戦','challenge.html','上半身六式，坐着也能玩|Six upper-body poses, seated or standing|座ってもできる上半身の六つの型','挑战 体感 评分 复刻 打分 互动 武术动作 徒手 抱拳礼'],
 ['体感画卷|Ink in Motion|身体で描く絵巻','ink.html#brush','以身为笔，用摄像头或鼠标画水墨|Paint with a camera or mouse|カメラやマウスで墨絵を描く','MediaPipe 腕迹 互动 水墨'],
 ['隔空开弓|Draw a bow|弓を引く','ink.html#bow','徒手拉弓，读清代射猎图|Draw a virtual bow and read a Qing painting|弓を引き狩猟図を読む'],
 ['五禽入画|Five animals in ink|五禽の墨絵','ink.html#beasts','唤醒五禽，保存研习图|Wake five animals and save your print|動物を呼び、絵を保存','动物 五禽戏 彩蛋'],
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
 ['挑战记录|Pose scores|挑戦履歴','reflection.html#practice-records','看最近与最高分，再试同一招|Check your scores and retry|得点を見てもう一度挑戦','一招入卷 成绩 分数'],
 ['武学足迹|Saved items|武学の足跡','workshop.html#log','查阅武藏囊与个人收藏|Revisit your collection|保存した資料を見る'],
 ['个人结语卡|Reflection card|感想カード','reflection.html#closing','写下理解，保存图卡|Write and download a keepsake|感想を画像に保存']]]
]
const more=['项目资料|Project|プロジェクト','about.html','',[
 ['项目说明|About|企画概要','about.html','研究问题、方法与分工|Questions and methods|研究と方法'],
 ['资料来源|Sources|資料出典','about.html#sources','查阅文献与素材出处|References and assets|文献と素材'],
 ['挑战评分说明|Pose scoring|採点について','about.html#pose-method','了解各项分值与镜头隐私|Scoring and camera privacy|配点とプライバシー','识别 原理 一招入卷'],
 ['材料分析案例|Case study|事例研究','about.html#case','《万寿仙书》中的虎戏|A historic tiger print|虎戯図を読む'],
 ['动作数据与方法|Data and methods|データと方法','about.html#flow-method','了解标注方法与数据文件|Annotations and data files|注記とデータ'],
 ['五禽图鉴|Animal seals|五禽図鑑','practice.html?group=wuqin&action=tiger#album','查看已收集的印章|Review collected seals|集めた印を見る'],
 ['今日宜练记录|My daily plans|導引記録','today.html#logbook','回看个人安排|See previous plans|保存した予定を見る']]]
;[chapters[0],chapters[2]]=[chapters[2],chapters[0]]
window.WuSiteGuide={chapters}


const page=location.pathname.split('/').pop()||'index.html'
const pageName=page.replace(/\.html$/,'')
const lang=()=>{
 const q=new URLSearchParams(location.search).get('lang')
 const x=window.WushuI18n?.language||q||read('wushu-language','zh',true)
 return ['en','ja'].includes(x)?x:'zh'
}
function tr(text){const parts=text.split('|');return parts[{zh:0,en:1,ja:2}[lang()]]||parts[0]}
function read(key,fallback,foreign=false){
 try{return foreign?localStorage.getItem(key)||fallback:JSON.parse(sessionStorage.getItem(key))??fallback}catch{return fallback}
}
function store(key,val){
 try{if(val===null)sessionStorage.removeItem(key);else sessionStorage.setItem(key,JSON.stringify(val))}catch{}
}
const svg=(d)=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'
const map=svg('<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zm7-2v15m6-12v15"/>')
const videoIcon=svg('<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4Z" fill="currentColor" stroke="none"/>')
const arrow=svg('<path d="M3 12h17m-7-7 7 7-7 7"/>')
const diagonal=svg('<path d="M5 19 19 5M5 5h14v14"/>')
const searchIcon=svg('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')
const cross=svg('<path d="M5 5l14 14M19 5 5 19"/>')
const el=s=>document.querySelector(s)
const style=document.createElement('style')
style.textContent=`
html[data-guide-modal]{overflow:hidden}
html .sg-trigger.sg-trigger[hidden]{display:none}
html .sg-trigger.sg-trigger{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:38px;height:38px;flex:none;white-space:nowrap;background:transparent;color:#1b4439;font:500 14px/1 "Microsoft YaHei",sans-serif;letter-spacing:.02em;border:1px solid #204b3f99;border-radius:6px;padding:0 12px;cursor:pointer;box-sizing:border-box}
html .sg-trigger.sg-trigger:hover{border-color:#a24327;color:#963820;background:#fffbef}
html .sg-trigger.sg-dark{color:#fff8e9;border-color:#f4dfab80;background:#102c289e}
html .sg-trigger.sg-dark:hover{color:#ffe1a2;background:#173a32;border-color:#ffe1a2}
html .sg-trigger.sg-trigger svg{width:19px;height:19px;stroke:currentColor;fill:none;flex:none;display:block}
html .sg-trigger.solo{position:fixed;right:clamp(10px,2vw,26px);top:max(10px,env(safe-area-inset-top));z-index:28;box-shadow:0 2px 16px #13170d20}
html .sg-trigger.compact,html .sg-trigger.solo{width:38px;padding:0}
html .sg-trigger.compact span,html .sg-trigger.solo span{display:none}
body.sg-ink>header,body.sg-workshop>header{position:sticky;top:0;z-index:10;backdrop-filter:blur(12px)}
body.sg-ink .tools{gap:clamp(12px,1.6vw,24px)}
body.sg-workshop>header{gap:clamp(8px,1.8vw,22px)}
body.sg-workshop header a[aria-current=page]{color:#a13e23}
html .site-header .brand-long{display:none}
html .site-header .header-inner{gap:clamp(8px,1.2vw,20px)!important}
html .site-header .brand-title{font-size:21px;letter-spacing:.15em}
html .site-header .desktop-nav{gap:clamp(12px,1.6vw,24px)!important;margin-inline:auto}
html .site-header .lang-switch{flex:none}
html .site-header .brand{flex:none}
html[lang=en] .site-header .brand-subtitle{max-width:210px}
html[lang=en] .site-header .brand-title{font-size:17px;letter-spacing:0}
@media(min-width:901px) and (max-width:1230px){
 html[lang=en] .site-header .desktop-nav{display:none!important}
 html[lang=en] .site-header .sg-trigger{margin-left:auto}
 html[lang=en] .site-header .menu-button{display:block!important;margin-left:auto}
}
@media(max-width:960px){
 html .sg-trigger.sg-dark{width:38px;padding:0}
 html .sg-trigger.sg-dark span{display:none}
}
@media(max-width:900px){
 html .site-header .sg-trigger{order:4}
 html .site-header .brand-subtitle{display:none}
 html .site-header .header-inner{min-height:66px;padding-block:10px!important}
 body.sg-workshop header .brand{font-size:18px;letter-spacing:.04em}
}
@media(max-width:785px){
 html .site-header .sg-trigger{order:2}
 body.sg-workshop>header{padding:10px 4%;gap:7px 15px}
 body.sg-workshop>header .brand{width:auto;order:-2;margin-right:25%;flex:1;white-space:nowrap}
 body.sg-workshop .sg-trigger{order:-1}
 body.sg-workshop header a:not(.brand){font-size:14px}
 body.sg-workshop>header{justify-content:space-between}
 body.sg-ink .sg-trigger{width:38px;padding:0}
 body.sg-ink .sg-trigger span{display:none}
}
@media(max-width:640px){
 body.sg-ink .tools{gap:12px}
 html .site-header .brand{gap:10px}
 html .site-header .header-inner{justify-content:flex-start}
 html .site-header .menu-button{display:none!important}
 html .site-header .lang-switch{order:1;width:auto;gap:0;padding:2px;margin-left:auto}
 html .site-header .lang-switch button{font-size:12px;padding:6px}
 html .site-header .brand-mark{width:28px!important;height:32px!important;font-size:19px!important}
 html .site-header .brand-title{font-size:16px!important;letter-spacing:.06em}
 html .site-header .sg-trigger{width:38px;padding:0}
 html .site-header .sg-trigger span{display:none}
 html .site-header .header-inner{width:94%}
 body.sg-workshop header .brand{margin-right:0}
 body.sg-workshop header .sg-trigger{margin-left:20vw}
 body.sg-ink>header .home small,body.sg-ink>header .home i{display:none}
}
@media(max-width:439px){
 body.sg-workshop>header{gap:6px}
 html:not(:lang(zh)) .site-header .brand-title{display:none}
 body.sg-shanshui header .brand,body.sg-lingnan header .brand{font-size:0;gap:0}
 body.sg-shanshui header .brand svg,body.sg-lingnan header .brand svg{width:21px}
 body.sg-shanshui header .actions,body.sg-lingnan header .actions{gap:6px}
 body.sg-museum>header .brand{letter-spacing:0;font-size:14px}
 body.sg-museum>header #tools{gap:6px}
 body.sg-museum>header .brand i{display:none}
 body.sg-theatre header nav{gap:7px}
}
@media(max-width:360px){
 html .site-header .brand-title{font-size:14px!important}
 body.sg-theatre header nav a#list{display:none}
 body.sg-ink .tools{gap:8px}
 body.sg-shanshui header .heading i,body.sg-lingnan header .heading i{display:none}
 body.sg-shanshui header #name,body.sg-lingnan header #name{display:none}
}
@media(min-width:365px) and (max-width:640px){
 html:lang(zh) .site-header .sg-trigger{width:76px}
 html:lang(zh) .site-header .sg-trigger svg{display:none}
 html:lang(zh) .site-header .sg-trigger span{display:inline}
}
`
document.head.append(style)
document.body.classList.add('sg-'+pageName)
const root=document.createElement('div')
root.id='wu-site-guide'
root.dataset.i18nIgnore=''
document.body.append(root)
const shadow=root.attachShadow({mode:'open'})
shadow.innerHTML=`
<style>
:host{--ink:#143e34;--soft:#52665a;--red:#a53d23;--gold:#b38e52;--line:#dbd8c8;--paper:#fffdf6;--song:'Noto Serif SC',STSong,'Songti SC',SimSun,serif;font:15px/1.55 "Noto Sans SC","Microsoft YaHei",sans-serif;letter-spacing:0;color:var(--ink);text-align:left}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,input{font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;padding:0}
input{cursor:text}
a{color:inherit;text-decoration:none}
a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid var(--red);outline-offset:2px}
h2,h3,p{margin:0}h2,h3{font-family:var(--song);letter-spacing:.065em}
svg{flex:none;display:block}
dialog{width:min(960px,94vw);max-width:none;padding:0;margin:auto;max-height:89vh;max-height:89dvh;background:var(--paper);color:var(--ink);border:1px solid #e8dcc5;border-radius:14px;box-shadow:0 24px 100px #11281e2e;overscroll-behavior:contain;scrollbar-width:thin}
dialog::backdrop{background:#0c2822ae;backdrop-filter:blur(5px)}
.finder{position:sticky;top:0;z-index:2;padding:21px 30px 0;background:var(--paper)}
.heading,.heading button,.search,.links,.links a,.recent,.where,#filmVisit,h3 a{display:flex;align-items:center}
.heading{gap:18px}
h2{font-size:clamp(23px,2vw,29px);margin-right:auto}
.heading button{gap:7px;min-height:38px;justify-content:center}
#play{font-size:15px;color:var(--red)}
#play small{font-variant-numeric:tabular-nums;font-size:12px}
.close{width:38px;flex:none;border-radius:50%}
.close:hover{background:#b6aa882c}
.search{margin:15px 0 10px;padding:0 14px;border:1px solid #b8c6b8;border-radius:8px;background:#fff;color:var(--soft);gap:10px}
#query{width:100%;min-width:0;height:45px;font-size:16px;outline:0}
.search:focus-within{border-color:#316555;box-shadow:0 0 0 2px #e5eee4}
.links{gap:4px 20px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:8px}
.links a{gap:4px;font-size:14px;min-height:32px}
.links a svg{width:15px}
.links a[aria-current],.links a:hover,.recent a:hover,h3 a:hover{color:var(--red)}
.recent,.where{flex-wrap:wrap;gap:5px 15px;font-size:13px;color:var(--soft)}
.recent{padding:14px 30px 0}
.recent a{font-weight:500;color:var(--ink);line-height:2}
.where{padding:12px 30px 0;gap:8px}
.where i,.now{background:#9f4229;color:var(--paper);border-radius:3px;font:normal 12px/1.7 "Microsoft YaHei",sans-serif;letter-spacing:0;padding:0 5px;flex:none}
#results{padding:12px 30px 30px}
section{padding:7px 0 16px}
section:last-child{padding-bottom:0}
h3 a{width:fit-content;gap:10px;font-size:20px;line-height:1.6}
h3 span{color:var(--red);font-size:14px;font-weight:500}
h3 svg{width:15px;color:var(--red)}
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.tiles a{display:block;background:#f4f3e9;border-radius:7px;padding:12px 14px;border:1px solid transparent;transition:background .15s, border-color .15s}
.tiles a:is(:hover,:focus-visible){background:#ecf1e8;border-color:#9cb4a6}
.tiles a[aria-current]{background:#f7ecdc;border-color:#e0bea2}
.tiles b{display:flex;align-items:baseline;justify-content:space-between;gap:4px;font-size:15px;line-height:1.5;font-weight:600}
.tiles small{display:block;font-size:13px;color:var(--soft);margin-top:3px}
#tourFilm{background:#102923;color:var(--paper);border-color:#9c966d;max-height:94dvh;width:min(92vw,119dvh,1150px)}
#tourFilm .heading{padding:8px 12px 8px 20px;gap:12px}
#filmTitle{font-size:18px}
#filmVisit{color:#efcf94;gap:4px;font-size:14px}
#filmVisit svg{width:16px}
#filmPlayer{width:100%;aspect-ratio:16/9;display:block;max-height:67dvh;background:#000}
#filmError{padding:8px 15px}
#filmError a{text-decoration:underline}
#filmChapters{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;padding:12px}
#filmChapters button{border-radius:6px;padding:8px 4px;background:#29433a;font-size:14px}
#filmChapters button:hover,#filmChapters button[aria-current=true]{background:#eed19b;color:#173c32}
#filmChapters small{display:block;font-size:12px;font-variant-numeric:tabular-nums}
@media(max-width:920px),(max-height:630px){
 #filmChapters{grid-template-columns:repeat(4,minmax(0,1fr));padding:8px}
 #filmPlayer{max-height:calc(94dvh - 185px)}
 #filmChapters button{font-size:13px;padding:5px 2px;overflow-wrap:anywhere}
}
@media(max-width:365px){
 #filmChapters button{font-size:12px;letter-spacing:0}
}
@media(max-width:730px){
 .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
 .finder{padding:16px 16px 0}#results{padding:8px 16px 20px}.recent,.where{padding:11px 16px 0}
 .tiles a{padding:10px}.tiles b{font-size:14px}.tiles small{font-size:12px}
 .links{gap:0 13px}.links a{font-size:13px;min-height:30px}.links a svg,#play small{display:none}
 .heading{gap:9px}#play{font-size:14px}
 #filmChapters{grid-template-columns:repeat(4,minmax(0,1fr));padding:8px}
 #filmTitle{font-size:15px}
 #tourFilm .heading{padding:6px 9px 6px 12px}
 .search{margin:8px 0} h3 a{font-size:18px}
 .now{display:none}
 .tiles a[aria-current] b{color:var(--red)}
}
@media(max-width:470px){
 .heading h2{font-size:20px}#filmTitle{font-size:14px}#play svg{width:17px}#filmVisit svg{display:none}
 .links:lang(zh),.links:lang(ja){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 6px}
 .links:lang(zh) a,.links:lang(ja) a{justify-content:center}
}
@media(max-width:365px){.heading h2{font-size:18px}#play svg{display:none}.close{width:30px}}
@media(max-height:455px){.finder{position:static}#filmPlayer{max-height:min(52dvh,calc(94dvh - 153px))}#tourFilm{width:min(92vw,680px)}#filmChapters{padding:5px}#filmChapters button{padding:4px 2px;font-size:12px}}
</style>
<dialog id="guide" aria-labelledby="guideTitle">
 <div class="finder">
 <div class="heading"><h2 id="guideTitle"></h2><button id="play" type="button">${videoIcon}<span></span><small>02:00</small></button><button id="close" type="button" class="close">${cross}</button></div>
 <label class="search">${searchIcon}<input id="query" type="search" autocomplete="off" maxlength="70"></label>
 <nav class="links"></nav>
 </div>
 <div class="where"></div><nav class="recent"></nav><div id="results"></div>
</dialog>
<dialog id="tourFilm" aria-labelledby="filmTitle">
 <div class="heading"><h2 id="filmTitle"></h2><a id="filmVisit" href="index.html#route"><span></span>${arrow}</a><button class="close" id="filmClose" type="button">${cross}</button></div>
 <video id="filmPlayer" controls playsinline preload="none" aria-labelledby="filmTitle"></video>
 <p id="filmError" role="status" hidden><a href="assets/video/site-tour.mp4?v=film9" target="_blank" rel="noopener"></a></p>
 <div id="filmChapters" role="group"></div>
</dialog>`

const $=q=>shadow.querySelector(q),dlg=$('#guide'),input=$('#query'),film=$('#tourFilm'),player=$('#filmPlayer')
const shortcuts=[
 ['首页|Home|ホーム','index.html'],['一招入卷|Pose challenge|一手に挑戦','challenge.html'],
 ['参观路线|Tours|コース','index.html#route'],['特色体验|Highlights|体験','index.html#highlights'],
 ['四卷总览|Chapters|全四巻','index.html#volumes'],['项目说明|About|企画概要','about.html']]
const shelf=[...chapters,more],title='全站导览|Site guide|ご案内'
const sectionName=['卷一|I|巻一','卷二|II|巻二','卷三|III|巻三','卷四|IV|巻四']
const media=['#demo-video','#performance-video','#video','#packed','#baked']
const knownPages=['index','practice','challenge','theatre','shanshui','lingnan','theatre-list','watch','history','museum','workshop','ink','reflection','today','about']
const recentKey='wushu:site-guide:'+new URL('./',location.href).pathname
function resolve(href){
 const u=new URL(href,location.href)
 const start=new URL('./',location.href)
 if(u.protocol!==start.protocol||u.host!==start.host||new URL('./',u).pathname!==start.pathname||!knownPages.includes(u.pathname.split('/').pop().replace(/\.html$/,'')))return ''
 if(u.pathname===location.pathname&&u.search===''&&['museum','ink','workshop','index'].includes(pageName)&&!new URLSearchParams(location.search).has('tour')){
  const here=new URLSearchParams(location.search)
  if(here.has('lang'))u.searchParams.set('lang',lang())
  if(pageName==='index'&&here.has('line'))u.searchParams.set('line',here.get('line'))
 }else if(window.WushuI18n||new URLSearchParams(location.search).has('lang')||lang()!=='zh')u.searchParams.set('lang',lang())
 return u.href
}
const U=h=>new URL(h,location.href)
const clean=u=>{
 const p=U(u),q=p.searchParams
 for(const field of ['lang','tour','line','frame','mode'])q.delete(field)
 return (p.pathname.split('/').pop()||'index.html')+p.search+p.hash
}
function describe(href){
 const u=U(href),file=u.pathname.split('/').pop()||'index.html',hash=u.hash,key=clean(u),q=u.searchParams
 const routes=shelf.flatMap(s=>s[3])
 const details=(window.homeIndex||[]).flatMap(s=>s[3])
 const byLink=href=>routes.find(x=>x[1]===href)?.[0]||shelf.find(x=>x[1]===href)?.[0]||shortcuts.find(x=>x[1]===href)?.[0]
 let active=routes.find(x=>x[1]===key)?.[1]||file,detail=details.find(x=>x[1]===key)?.[0]
 if(file==='index.html')active=byLink(key)?key:file
 if(file==='workshop.html')active=file+(hash?.split('/')[0]||'#draw')
 if(file==='theatre-list.html')active=file+'#films'
 if(file==='ink.html')active=file+(hash||'#brush')
 if(file==='museum.html'&&hash.startsWith('#hall/'))detail=window.homeIndex?.find(b=>b[0].startsWith('博物馆展厅'))?.[3].find(e=>e[1]===key)?.[0]
 if(file==='practice.html'&&q.has('group')){
  active=hash==='#album'?'practice.html?group=wuqin&action=tiger#album':'practice.html?group='+q.get('group')+'#practice-panel'
  if(q.has('action')&&hash!=='#album')detail=details.find(x=>U(x[1]).searchParams.get('action')===q.get('action'))?.[0]
 }
 if((file==='challenge.html'||file==='index.html')&&q.has('id'))detail=details.find(x=>x[1]==='challenge.html?id='+q.get('id'))?.[0]||window.WushuPoses?.find(p=>p.id===q.get('id'))?.name
 if(file==='watch.html'||file==='lingnan.html'||file==='shanshui.html'||file==='theatre.html'&&q.has('item')){
  const slug=q.get('item')||q.get('id')||(file==='lingnan.html'?'nanquan':'changquan')
  detail=details.find(x=>x[1]==='shanshui.html?item='+slug)?.[0]
  if(file!=='theatre.html')active=file==='watch.html'?'watch.html?id=changquan'+(hash==='#study'?'#study':'#flow'):'shanshui.html?item=changquan'
 }
 return {key,active,name:tr(byLink(active)||title)+(detail?' · '+tr(detail):'')}
}
function current(){
 const path=page+location.search+location.hash
 const r={path,...describe(location.href),y:Math.round(scrollY)}
 if(pageName==='museum')r.museum=history.state
 if(pageName==='workshop'&&['#map','#graph','#library'].includes(location.hash)){
  const {atlas,node,filter,search}=history.state||{}
  r.workshop={atlas,node,filter,search}
 }
 for(const query of media){
  const v=el(query)
  if(v?.currentTime>0&&!v.ended&&!v.error)r.movie={id:v.id,time:v.currentTime,rate:v.playbackRate}
 }
 return r
}
function recents(){
 const entries=read(recentKey,[])
 if(!Array.isArray(entries))return []
 const poses=window.homeIndex?.find(group=>group[1]==='challenge.html')?.[3]
 return entries.filter(x=>x?.path&&x?.key&&x?.name).flatMap(x=>{
  if(!poses||!String(x.key).startsWith('challenge.html?'))return [x]
  const id=new URLSearchParams(x.key.split(/[?#]/)[1]).get('id')
  if(!id)return [x]
  // Keep past visits to available poses, using their current names.
  return poses.some(row=>row[1]==='challenge.html?id='+id)?[{...x,name:describe(x.key).name}]:[]
 }).slice(0,4)
}
function remember(){
 if(location.hash==='#guide')return
 const now=current()
 store(recentKey,[now,...recents().filter(x=>x.key!==now.key)].slice(0,4))
}
const revisit=read('sg:revisit')
store('sg:revisit',null)
function restore(prev){
 if(!prev||prev.key!==clean(location.href))return
 if(pageName==='workshop'&&prev.workshop){
  history.replaceState(prev.workshop,'')
  dispatchEvent(new Event('wu-revisit-workshop'))
 }
 if(prev.movie&&media.includes('#'+prev.movie.id)){
  const v=el('#'+prev.movie.id)
  if(v){
   const resume=()=>{
    if(!isFinite(v.duration)||prev.movie.time>v.duration)return
    v.currentTime=prev.movie.time
    if(prev.movie.rate>0&&prev.movie.rate<=4)v.playbackRate=prev.movie.rate
   }
   if(v.readyState>=1)resume()
   else v.addEventListener('loadedmetadata',resume,{once:true})
  }
 }
 if(prev.y>0)requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo({top:prev.y,behavior:'instant'})))
}
function bind(elm){
 elm.setAttribute('aria-haspopup','dialog')
 elm.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();openGuide()})
}
function install(target,cls=''){
 if(!target)return
 const b=document.createElement('button')
 b.type='button';b.className='sg-trigger '+cls;b.dataset.siteGuide='';b.dataset.i18nIgnore=''
 b.innerHTML=map+'<span></span>'
 target.appendChild(b)
 bind(b)
 return b
}
for(const b of document.querySelectorAll('[data-open],[data-site-guide]'))bind(b)
if(!el('[data-site-guide]')){
 const target=el('.header-inner,header #tools,header .tools,header .actions,#arena header nav')||el('header')||document.body
 const dark=['museum','theatre','shanshui','lingnan'].includes(pageName)
 install(target,(dark?'sg-dark ':'')+(target===document.body?'solo':''))
}
if(pageName==='theatre'){
 install(el('.cinema .bar'),'sg-dark compact')
}
if(pageName==='shanshui'||pageName==='lingnan'){
 const b=install(document.body,'sg-dark compact solo')
 const fixed=()=>b.hidden=!el('main').classList.contains('focus')
 new MutationObserver(fixed).observe(el('main'),{attributes:true,attributeFilter:['class']})
 fixed()
}
function label(){
 for(const b of document.querySelectorAll('.sg-trigger')){
  b.setAttribute('aria-label',tr(title))
  b.title=tr(title)
  b.querySelector('span').textContent=tr(title)
 }
}
const snapshot=()=>[...document.querySelectorAll('video')].filter(v=>!v.paused&&!v.ended&&!v.srcObject)
let paused=[],leaving=false
function link(target,name){
 const a=document.createElement('a')
 a.href=resolve(target)
 a.textContent=name
 return a
}
function results(){
 const now=current()
 const normalize=s=>s.toLowerCase().replace(/\s/g,'')
 const query=normalize(input.value.trim())
 const list=query?[...shelf,...(window.homeIndex||[])]:shelf
 const box=$('#results')
 box.replaceChildren()
 for(const [i,[name,url,desc,items]] of list.entries()){
  const matches=items.filter(row=>normalize(name+row.join('')).includes(query))
  if(!matches.length)continue
  const section=document.createElement('section'),h=document.createElement('h3'),head=link(url,tr(name))
  if(i<4){const seq=document.createElement('span');seq.textContent=tr(sectionName[i]);head.prepend(seq)}
  if(now.active===url)head.setAttribute('aria-current','page')
  head.insertAdjacentHTML('beforeend',diagonal)
  h.append(head)
  const tiles=document.createElement('div');tiles.className='tiles'
  for(const [n,path,note] of matches){
   const a=link(path,''),b=document.createElement('b'),detail=document.createElement('small')
   b.textContent=tr(n);detail.textContent=tr(note)
   if(path===now.active||path===now.key){
    a.setAttribute('aria-current','page')
    const currentTag=document.createElement('span');currentTag.className='now';currentTag.textContent=tr('在此|Here|現在')
    b.append(currentTag)
   }
   a.append(b,detail);tiles.append(a)
  }
  section.append(h,tiles);box.append(section)
 }
 if(!box.children.length)box.textContent=tr('没有找到匹配项。试试「开弓」「兵器」或「五禽」。|No matches. Try museum, ink or pose.|見つかりません。墨絵や手帳を検索してください。')
 $('.where').hidden=$('.recent').hidden=!!query
 dlg.scrollTop=0
}
function render(){
 $('#guideTitle').textContent=tr(title)
 $('#play span').textContent=tr('视频导览|Video tour|動画ガイド')
 $('#close').setAttribute('aria-label',tr('关闭导览|Close guide|案内を閉じる'))
 input.placeholder=innerWidth<445?tr('搜索功能、展品或动作|Search the site|機能や動きを検索'):tr('搜索功能、展品或动作，如「开弓」|Search by feature, object or pose|機能や展示品、動きを検索')
 input.setAttribute('aria-label',input.placeholder)
 const now=current(),links=$('.links')
 links.replaceChildren()
 for(const [label,href] of shortcuts){
  const a=link(href,tr(label));a.insertAdjacentHTML('beforeend',arrow)
  if(now.active===href)a.setAttribute('aria-current','page')
  links.append(a)
 }
 const w=$('.where'),r=$('.recent')
 w.replaceChildren();r.replaceChildren()
 const mark=document.createElement('i');mark.textContent=tr('当前位置|You are here|現在地')
 w.append(mark,now.name)
 const historyList=recents().filter(s=>s.key!==now.key&&resolve(s.path)).slice(0,3)
 if(historyList.length){
  r.append(tr('最近浏览|Recently visited|最近見たページ'))
  historyList.forEach(s=>{
   const a=link(s.path,s.name);a.dataset.back='';r.append(a)
  })
 }
 results()
}
function openGuide(){
 if(dlg.open)return
 el('.language')?.removeAttribute('open')
 if(el('#menu-toggle')?.getAttribute('aria-expanded')==='true')el('#menu-toggle').click()
 remember()
 input.value=''
 render()
 dlg.showModal()
 dlg.scrollTop=0
 $('#close').focus({preventScroll:true})
}
window.WuSiteGuide.open=openGuide
function visitLink(e){
 const a=e.target.closest('a[href]')
 if(!a||a.target||e.button||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return
 let destination=a.href
 const prev=a.hasAttribute('data-back')?recents().find(x=>x.key===clean(destination)):null
 remember()
 const target=U(destination)
 const same=target.pathname===location.pathname&&target.search===location.search
 const close=()=>{if(film.open)film.close();if(dlg.open)dlg.close()}
 if(pageName==='index'&&target.pathname.endsWith('/challenge.html')&&!prev&&!target.hash&&!target.searchParams.has('tour')&&el('#poseArena')){
  const id=target.searchParams.get('id')
  const pose=[...document.querySelectorAll('#styles [data-pose]')].find(b=>b.dataset.pose===id)
  if(!id||pose){
   e.preventDefault()
   close()
   pose?.click()
   el('#main').scrollIntoView()
   return
  }
 }
 if(same&&prev?.museum&&pageName==='museum'&&window.wuVisitAgain){
  e.preventDefault()
  close()
  window.wuVisitAgain(prev.museum)
  return
 }
 if(same&&target.hash===location.hash){
  e.preventDefault()
  close()
  if(prev)restore(prev)
  else if(target.hash)document.getElementById(target.hash.slice(1))?.scrollIntoView()
  else scrollTo(0,0)
  return
 }
 if(!same){
  if(prev)store('sg:revisit',prev)
  leaving=true
 }else if(prev)addEventListener('hashchange',()=>restore(prev),{once:true})
 close()
}
function deepGuide(){
 if(location.hash!=='#guide')return
 try{history.replaceState(history.state,'',pageName==='index'?'#volumes':location.pathname+location.search)}catch{}
 openGuide()
}
shadow.addEventListener('click',visitLink)
shadow.addEventListener('keydown',e=>e.stopPropagation())
input.addEventListener('input',results)
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)$('#results .tiles a')?.click()})
$('#close').onclick=()=>dlg.close()
for(const panel of [dlg,film]){
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 })
}
function modal(){
 const active=dlg.open||film.open
 const was=document.documentElement.hasAttribute('data-guide-modal')
 if(was===active)return
 document.documentElement.toggleAttribute('data-guide-modal',active)
 if(active){paused=snapshot();for(const v of paused)v.pause()}
 else{
  const previous=paused;paused=[]
  if(!leaving)for(const v of previous)if(v.isConnected)v.play().catch(()=>{})
 }
 document.dispatchEvent(new CustomEvent('wu-guide-toggle',{detail:{open:active}}))
}
for(const panel of [dlg,film])new MutationObserver(modal).observe(panel,{attributes:true,attributeFilter:['open']})

const pointers=[
 [0,'首页挑战|Challenge|挑戦','index.html#main','挑一招|Pick a pose|型を選ぶ'],
 [15,'双图战帖|Photo card|比較カード','challenge.html?id=W01-1','试试长拳|Try Long Fist|長拳に挑戦'],
 [38,'封号图鉴|Titles|称号図鑑','index.html#honors','看封号|View titles|称号を見る'],
 [60,'博物馆|Museum|博物館','museum.html','去博物馆|Visit museum|博物館へ'],
 [75,'山水观武|3D Arena|演武場','theatre.html','去演武场|Visit arena|演武場へ'],
 [89,'体感画卷|Ink art|体感絵巻','ink.html#brush','去画一笔|Try it|体験する'],
 [105,'今日宜练|Daily plan|今日の導引','today.html','去选一式|Make a plan|予定を作る'],
 [116,'回到首页|Home|ホーム','index.html#main','回到首页|Go home|ホームへ']
]
const parts=$('#filmChapters'),visit=$('#filmVisit')
let activePart=-1
function updateFilm(){
 let n=0
 while(n+1<pointers.length&&pointers[n+1][0]<=player.currentTime)n++

 if(activePart===n)return
 activePart=n
 for(const [i,b] of Array.from(parts.children).entries())b.setAttribute('aria-current',i===n?'true':'false')
 visit.href=resolve(pointers[n][2])
 visit.querySelector('span').textContent=tr(pointers[n][3])
}
function play(){player.play().catch(()=>{})}
function showFilm(){
 if(film.open)return
 $('#filmTitle').textContent=tr('两分钟看懂本站|Video tour|サイト案内')
 $('#filmClose').setAttribute('aria-label',tr('关闭视频|Close video|動画を閉じる'))
 $('#filmError a').textContent=tr('暂时无法播放，单独打开视频 ↗|Open video separately ↗|動画を別途開く ↗')
 parts.setAttribute('aria-label',tr('跳转至视频章节|Jump to chapter|動画の章を選択'))
 parts.innerHTML=pointers.map(([time,name])=>{
  const sec=Math.round(time)
  return '<button type="button"><small>'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')+'</small>'+tr(name)+'</button>'
 }).join('')
 activePart=-1
 film.showModal();film.scrollTop=0
 if(!player.src||player.error){$('#filmError').hidden=true;player.src=$('#filmError a').href}
 if(player.ended)player.currentTime=0
 updateFilm();play()
}
$('#play').onclick=showFilm
for(const button of document.querySelectorAll('.tour-play'))button.addEventListener('click',showFilm)
parts.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 player.currentTime=pointers[Array.from(parts.children).indexOf(b)][0]
 updateFilm();play()
}
player.addEventListener('timeupdate',updateFilm)
player.addEventListener('seeked',updateFilm)
player.addEventListener('error',()=>{$('#filmError').hidden=false})
$('#filmClose').onclick=()=>film.close()
film.addEventListener('close',()=>player.pause())
window.addEventListener('pagehide',()=>{remember();player.pause()})
window.addEventListener('pageshow',()=>{leaving=false;remember()})
window.addEventListener('hashchange',()=>{deepGuide();remember()})
window.addEventListener('popstate',()=>setTimeout(remember,30))
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
label()
restore(revisit)
if(!window.homeIndex){
 const script=document.createElement('script')
 script.src='js/find.js?v=six3'
 script.onload=()=>{if(dlg.open)render();remember()}
 document.head.append(script)
}
deepGuide()
})()
