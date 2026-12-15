(()=>{
'use strict'
const $=id=>document.getElementById(id),lang=()=>({zh:0,en:1,ja:2}[WushuI18n.language]||0)
const t=s=>s.includes('|')?s.split('|')[lang()]:WushuI18n.translate(s)
const D=window.dailyDB,M=D.actions,by=id=>M.find(x=>x.id===id),title=m=>t(m.title),daily=$('daily')
function load(k,f=[]){try{return JSON.parse(localStorage.getItem('ink-'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('ink-'+k,JSON.stringify(v));return true}catch{alert(t('浏览器无法保存，请允许本地存储。|Enable local storage to save.|保存にはブラウザの保存許可が必要です。'));return false}}
const A=(url,s)=>'<a href="'+url+'">'+t(s)+' ↗</a>',btn=(k,s,d='')=>'<button type="button" data-do="'+k+'" '+d+'>'+t(s)+'</button>'
const art=i=>'<i class="scene" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%"></i>'
const groups=[
['低头成习|Looking down|うつむきがち','久坐成疾|Desk-bound|座りっぱなし','伏案忘形|Hunched over|前かがみ','食多难安|After a feast|食べすぎ','心事重重|Restless nights|眠れない夜','寸步未移|Still for hours|動かない一日','筋疲力尽|Out of energy|へとへと','寒意入身|Feeling chilly|冷えが気になる','闲来习武|Curious to try|文化に触れたい'],
['久坐书院派|Desk scholar|書斎派','屏幕修仙派|Screen sage|画面派','月下不眠派|Night owl|夜更かし派','风驰电掣派|On the move|運動派','思虑万千派|Deep thinker|考え込む派','随缘养生派|Easy starter|のんびり派'],
['片刻闲暇|A brief pause|ひと休み','一盏茶时|A tea break|お茶の時間','从容自在|Time to linger|ゆったり'],
['舒展身体|Stretch and open|伸びやかに','模仿五禽|Follow the animals|動物をまねる','动静结合|Watch and try|観て動く','静观古籍|Read and observe|観賞のみ'],
['颈腰或关节旧伤|Prior neck, back or joint injury|首・腰・関節の古傷','孕期|Pregnancy|妊娠中','当前头晕、眩晕或身体不适|Dizzy or unwell now|めまい・体調不良','心血管相关健康问题|Cardiovascular concerns|心血管に関する心配','其他运动限制|Other restrictions|その他の運動制限','无特殊情况|None of these|特になし']]
const hints=[
['肩颈僵硬|Stiff neck or shoulders|首や肩のこり','腰背酸胀|Aching back|腰や背中の張り','含胸、身体紧张|Rounded shoulders, tension|猫背や緊張','腹部不适|Abdominal discomfort|お腹の不快感','紧张、睡不好|Stress or poor sleep|緊張や寝不足','下肢疲劳|Tired legs|脚の疲れ','运动后疲劳|Tired after sport|運動後の疲れ','手脚发凉、身体发紧|Cold hands or feet|手足の冷え','想体验传统文化|Explore tradition|伝統文化に興味'],
['每天坐着超过六小时|Seated over 6 hours|毎日6時間以上座る','常用电脑或手机|Long screen time|画面を見る時間が長い','常熬夜，作息不定|Irregular sleep|不規則な睡眠','经常跑步或运动|Active most days|よく運動する','压力大，精神紧绷|Often under stress|ストレスが多い','平时少动，想轻松开始|New to exercise|軽く始めたい'],
['5 分钟 · 一式|5 min · One movement|5分・一式','10 分钟 · 两式|10 min · Two movements|10分・二式','15 分钟以上 · 整套|15+ min · Full set|15分以上・一組'],
['八段锦|Baduanjin|八段錦','虎、鹿、熊、猿、鸟|Five Animals|五禽戯','两套功法中择取|Across both collections|両方から選ぶ','只阅读与观赏|No practice|運動なし']]
const qs=['今日身体可还安好？|How do you feel today?|今日の調子は？','你是哪一种当代修行者？|Which habits sound familiar?|普段の過ごし方は？','今日可有几分闲暇？|How much time do you have?|今日は何分ありますか？','今日想如何习练？|How would you like to explore?|どんな体験をしたいですか？','习练之前，关照自己|Before you begin|始める前の確認']
const signs=[
['云鹤舒翼|Crane in the clouds|雲に舞う鶴','久困方寸间，亦可展双翼。|Even in a small space, wings unfold.|小さな場所でも翼は広がる。','舒展 · 从容 · 轻盈|Open · Calm · Light|伸び · 余裕 · 軽さ','书卷暂合，留一点天空给自己。|Close the book. Leave room for sky.|本を閉じ、空を見上げて。','#256074'],
['灵鹿回林|Deer returning|森に帰る鹿','林深闻叶响，回首见秋光。|Leaves rustle. A glance finds autumn.|葉音に振り返れば秋の光。','灵动 · 从容|Agile · Unhurried|しなやか · 悠々','慢一点，也能听见林间的脚步。|Slow down to hear the forest.|森の足音に耳を澄ませて。','#85502c'],
['山君醒意|Tiger awake|目覚める虎','一声穿远岫，万壑应山君。|One call stirs a thousand valleys.|一声が谷に響く。','专注 · 活力|Focus · Energy|集中 · 活力','看看静止的一刻，力量藏在哪里？|Where does strength hide in stillness?|静けさの中の力を探して。','#98501b'],
['青松静立|Still pine|静かな松','风从松上过，影在石间留。|Wind passes. The pine shadow stays.|風が過ぎ、松影が残る。','沉静 · 平衡|Quiet · Balance|静けさ · 均衡','停一停，看看动与静的分界。|Pause at the edge of motion.|動と静の境を見つめて。','#23513f'],
['流水行云|Flowing waters|雲と流れ','云过千峰外，溪行一曲间。|Clouds cross peaks. A stream turns.|峰を渡る雲、曲がる小川。','连贯 · 柔和|Flow · Ease|連続 · 柔らかさ','留意两幅定格之间的过渡。|Notice the space between frames.|二つのコマの間に注目。','#245f76'],
['竹影清风|Bamboo breeze|竹の風','疏竹摇窗影，清风自往来。|Bamboo writes shadows in the breeze.|風に竹の影が揺れる。','清新 · 自在|Fresh · Free|清々しさ · 自由','将视线从屏幕移向一片新绿。|Look up and find a little green.|ふと顔を上げて緑を探して。','#506935'],
['明月入怀|Moonlit pause|月を抱く','一窗明月白，半卷夜阑珊。|Moon at the window. Half a scroll.|窓に月、手元に一巻。','安静 · 放松|Quiet · Rest|静けさ · 休息','今天的事，也可以留一页明天读。|Leave a page for tomorrow.|一ページは明日のために。','#66527c'],
['朝阳初升|First light|朝日','千峰迎晓色，一线染云红。|First light paints the clouds red.|朝の光が雲を染める。','朝气 · 活力|Dawn · Vitality|朝 · 活力','新的一天，从一个小小的发现开始。|Start today with a small discovery.|小さな発見から始めよう。','#a4411b']]
const today='今日宜练|Daily scroll|今日の導引',open='开启我的导引签|Find my scroll|導引札を開く',journal='我的习武手札|My journal|私の手帳'
let step=0,picks=groups.map(()=>[]),result=null,scores=null
const pre=location.hash.match(/^#scene([0-8])$/)?.[1]
if(pre&&/^[0-8]$/.test(pre)){picks[0]=[+pre];const u=new URL(location);u.hash='';try{history.replaceState(null,'',u)}catch{}}
function form(){
let s=step,P=picks[s]
daily.innerHTML='<div class="leaf"><div class="rubric">'+t(today)+' &nbsp; / &nbsp; 0'+(s+1)+' — 05</div><progress max="5" value="'+(s+1)+'"></progress><h1 tabindex="-1">'+t(qs[s])+'</h1><p>'+t(s===2||s===3?'请选择一项|Choose one|一つ選択':'可多选，再点取消|Choose all that apply. Tap again to undo.|複数選択可。再度押すと解除。')+' · '+t('答案仅用于本次匹配|Answers stay in this session|回答は今回のみ使用')+'</p>'+
(s===4?'<p>'+t('如有任何限制，今天只看古图与动画。此体验不提供诊断或治疗建议。|Any restriction switches to observation only. No medical advice.|制限があれば観賞のみ。医療上の助言は行いません。')+'</p>':'')+
'<div class="choices c'+s+'">'+groups[s].map((v,i)=>'<button type="button" data-do="pick'+i+'" aria-pressed="'+P.includes(i)+'">'+(s===0?art(i):s===2?'<i class="clock" style="background-image:url('+dailyInk+');background-position:'+['99%','79%','90%'][i]+' 100%"></i>':'')+'<span><b>'+t(v)+'</b>'+(hints[s]?'<small>'+t(hints[s][i])+'</small>':'')+'</span><em>'+t('已选|✓|選択')+'</em></button>').join('')+'</div><div class="bar">'+(s?btn('back','← 上一问|← Back|← 戻る'):A('index.html','四卷导览|Chapters|四巻'))+'<span role="status"></span>'+btn('next',s===4?open:'继续探索 →|Next →|次へ →','class="primary"')+'</div></div><div class="links">'+A('practice.html?group=baduanjin','浏览八段锦|Baduanjin|八段錦')+A('practice.html?group=wuqin&action=tiger','浏览五禽戏|Five Animals|五禽戯')+A('about.html#daily-method','数据与方法|Methods|方法')+'</div>'
update()
}
function update(){
 const p=picks[step];daily.querySelectorAll('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',p.includes(i)))
 daily.querySelector('[role=status]').textContent=t('已选 |Selected |選択済み ')+p.length
 daily.querySelector('[data-do=next]').disabled=!p.length
}
function match(){
 const pref=picks[3][0],time=picks[2][0]
 scores={}
 for(const m of M){
 const a=picks[0].filter(i=>m.states.includes(i)),b=picks[1].filter(i=>m.habits.includes(i))
 scores[m.id]={a,b,n:a.length*3+b.length}
 }
 const ranked=M.filter(m=>m.preferences.includes(pref)).sort((a,b)=>scores[b.id].n-scores[a.id].n)
 const first=ranked[0],ids=(time===2?ranked.filter(m=>m.group===first.group):ranked.slice(0,time+1)).map(m=>m.id)
 result={ids,time,z:first.theme,only:pref===3||!picks[4].includes(5),done:[],stamp:Date.now(),note:''}
}

const rules='状态每项 +3，习惯每项 +1，同分按动作编号。舒展选八段锦，仿生选五禽戏，其余可跨功法。5 / 10 分钟取前一 / 两式，15 分钟以上展开首选整套。首式决定签面。选择静观或任一限制，仅提供观赏路线。|Each state adds 3, each habit 1. Ties use ID order. Stretch selects Baduanjin, animal play selects Five Animals, otherwise both qualify. Take one, two or the leading set for 5, 10 or 15+ minutes. The leader sets the artwork. Reading or any restriction gives observation only.|状態ごとに3点、習慣ごとに1点。同点は番号順。伸びは八段錦、動物は五禽戯、他は両方が対象。5分は一式、10分は二式、15分以上は首位の組。首位で絵柄を決定。観賞希望・制限ありなら観賞のみ。'
const original='项目原创 · 文化体验，非古籍原文或医疗建议|Original cultural interpretation, not medical advice or a quotation|創作による文化体験。原典の引用や医療助言ではありません'
const book='《万寿仙书》|Wanshou Xianshu|『万寿仙書』'
function paint(){
 const c=$('inkcard'),ctx=c.getContext('2d'),r=result,z=r.z,s=signs[z],tone=s[4]
 ctx.fillStyle='#fff9eb';ctx.fillRect(0,0,1080,1520)
 ctx.strokeStyle='#bd925a';ctx.lineWidth=3;[26,36].forEach(v=>ctx.strokeRect(v,v,1080-2*v,1520-2*v))
 function write(v,y,size,col=tone){ctx.fillStyle=col;ctx.font='600 '+size+'px "STSong","SimSun","Yu Mincho",serif';ctx.textAlign='center';ctx.fillText(v,540,y,915)}
 write(t('卷 间 武 韵    ·    今日导引签|WUSHU    /    Daily Scroll|巻間武韻    ・    今日の導引札')+'    0'+(z+1),120,38,'#975035')
 write(t(s[0]),260,110)
 const im=new Image();im.onload=()=>{const w=im.width/3,h=im.height/3;ctx.drawImage(im,w*(z%3)+3,h*Math.floor(z/3)+3,w-6,h-6,70,314,940,620);c.dataset.ready='1'};im.src=dailyInk
 write(t(s[1]),1025,51);write(t(s[2]),1100,36,'#a75234')
 write(r.time===2?t(by(r.ids[0]).group)+' · '+t('全卷|Full scroll|全巻'):r.ids.map(id=>title(by(id))).join('  ·  '),1210,44)
 write(t(s[3]),1310,39)
 ctx.fillStyle='#ad4026';ctx.fillRect(495,1360,90,90);ctx.fillStyle='#fff9eb';ctx.font='60px serif';ctx.fillText('武',540,1427)
}
const keep='收藏到手札|Save in journal|手帳に保存',saved='已收藏|Saved|保存済み'
function show(){
 const r=result,s=signs[r.z]
 daily.innerHTML='<div class="reading"><div><canvas id="inkcard" width="1080" height="1520" role="img" aria-label="'+t(s[0])+' '+t(s[1])+'"></canvas><div class="links">'+btn('png','保存高清 PNG|Save PNG|PNG保存')+btn('share','分享|Share|共有')+'</div></div><div><span class="rubric">'+t('我的今日导引签|My daily scroll|今日の導引札')+'</span><h1 tabindex="-1">'+t(s[0])+'</h1><p>'+t(s[3])+'</p><b>'+t(r.only?'静观路线 · 只读图观影，不跟练|Observation only · No exercise|観賞のみ・運動なし':'今日探索|Explore today|今日の探索')+' · '+[5,10,'15+'][r.time]+' min</b><div class="links">'+btn('start','开始探索 ↓|Explore ↓|探索へ ↓','class="primary"')+btn('keep',load('log').some(x=>x.stamp===r.stamp)?saved:keep)+btn('again','重新测试|Restart|やり直す')+'</div><small>'+t(original)+'</small><details><summary>'+t('为什么为我推荐这些动作？|Why this selection?|選定の理由')+'</summary>'+t(rules)+'<p>'+t('项目规则分，不代表医学有效率。|Project scores do not measure health benefits.|点数は医学的な有効性を示しません。')+'</p>'+
(scores?'<p>'+t(groups[2][r.time])+' · '+t(groups[3][picks[3][0]])+'</p>'+r.ids.map(id=>{let {a,b,n}=scores[id];return '<p>'+title(by(id))+' · '+n+' = '+[...a.map(i=>t(groups[0][i])+' (+3)'),...b.map(i=>t(groups[1][i])+' (+1)')].join(' + ').replace(/^$/,'0')+'</p>'}).join(''):t('手札仅保存结果，不存问卷答案。|Only the result is saved.|回答は保存しません。'))+A('about.html#daily-method','查看数据与方法|Methods|方法')+'</details><div class="list">'+r.ids.map(id=>{let m=by(id);return '<a href="'+m.scroll+'" target="_blank"><img src="'+m.image+'" alt=""><span>'+t(m.group)+' · '+id+'<b>'+title(m)+' ↗</b>'+t('动作长卷|Movement scroll|動作絵巻')+'</span></a>'}).join('')+'</div></div></div><div id="trail"></div>'
 paint();trail()
}
function trail(){
 const r=result,m=by(r.ids[0]),j=r.done.length,N=by(r.ids[1]||m.id),minutes=[[1,1,1,1,1],[2,2,3,2,1],[2,3,6,2,2]][r.time]
 const labels=['读古图|Read|古図','观其形|Watch|観る',r.only?'比其形|Compare|比較':'试其势|Try|体験','辨其义|Reflect|考える','留其思|Write|手帳']
 const visuals=['<a href="'+m.book+'" target="_blank"><img src="'+m.book+'" alt="'+t(book)+'"></a><p>'+t(book)+' · '+t(m.id.startsWith('B')?'坐功与现代站式分属不同版本。找一找图中双手的位置。|A seated version differs from the standing film. Find the hands.|座式と現代の立式は別の版。両手を探しましょう。':'找一找图中人物的视线与手势。|Trace the gaze and hands in the print.|視線と手の位置を観察。')+'</p>'+A('history.html','武脉溯源|History|史料'),
 '<video controls playsinline poster="'+m.image+'" src="'+m.video+'"></video><p>'+title(m)+' · '+t('留意动作的起落与停顿。|Look for pauses and transitions.|動きと間を観察。')+'</p>'+A(m.scroll,'进入动作长卷|Movement scroll|動作絵巻')+'　'+A('theatre.html','习武观影|Performances|演武'),
 '<img src="'+N.image+'" alt=""><p>'+t(r.only?'只看定格图，比较手臂方向与身体重心。|Observe only. Compare arm angles and balance.|観賞のみ。腕の方向と重心を比較。':'从定格图进入长卷，可选择观赏或量力体验。|Explore the frames at your own pace.|無理なく絵巻を体験。')+'</p>'+r.ids.slice().sort().map(id=>A(by(id).scroll,title(by(id)))).join('　'),
 '<p>'+t('古图与动画的定格姿态相似，可以推断什么？|What can similar poses in a print and film tell us?|古図と動画の姿が似ているとき、何が言えますか？')+'</p>'+btn('wrong','动作顺序完全相同|Identical sequences|順序も同じ')+btn('right','可以比较姿态，传承关系还需史料|Comparable poses. Lineage needs further evidence.|姿勢は比較できるが伝承には史料が必要')+'<p role="status"></p>'+A(m.quiz,'更多研习题|More tasks|練習問題'),
 '<textarea maxlength="600" placeholder="'+t('哪一个瞬间让你想起了古图？|Which moment recalled the print?|古図を思い出した瞬間は？')+'"></textarea>']
 $('trail').innerHTML='<h2>'+t('今日路线|Today’s route|今日の道筋')+' · '+t(signs[r.z][0])+'　'+j*20+'%</h2><div class="stops">'+labels.map((a,i)=>'<span class="'+(i<j?'lit':i===j?'now':'')+'">'+t(a)+'<small>'+minutes[i]+' min</small></span>').join('')+'</div><div class="station">'+(j===5?t('五站已完成 · 手札已保存|Complete · Journal saved|完了・保存済み')+'　'+A('reflection.html#journal',journal):visuals[j]+(j===3?'':'<div>'+btn('done',j===4?'保存到手札|Save note|手帳に保存':'完成这一站 →|Mark complete →|完了 →','class="primary"')+'</div>'))+'</div>'
 $('trail').querySelectorAll('a').forEach(a=>a.target='_blank')
 const field=$('trail').querySelector('textarea');if(field){field.value=r.note;field.oninput=()=>r.note=field.value}
}
function remember(){
 let log=load('log').filter(x=>x.stamp!==result.stamp)
 if(save('log',[result,...log])){daily.querySelector('[data-do=keep]').textContent=t(saved);books();return true}
}
function books(){
 if(!$('logbook'))return
 $('logbook').innerHTML=(location.protocol==='file:'?'<small>'+t('直接打开文件时，请在今日宜练页查看收藏。使用本地服务器或网站地址可以跨页同步。|For local files, open Daily scroll for saved items. Serve via HTTP to sync pages.|ファイルを直接開く場合は今日の導引で確認。HTTPでページ間共有。')+'</small>':'')+'<h2>'+t('我的导引签|Saved scrolls|導引札')+'</h2>'+A('today.html',today)+load('log').map((r,i)=>'<div class="entry"><b>'+new Date(r.stamp).toLocaleDateString()+' · '+t(signs[r.z][0])+' · '+r.done.length*20+'%</b> '+(daily?btn('recall'+i,'打开|Open|開く'):A('today.html?log='+r.stamp,'打开|Open|開く'))+btn('del'+i,'删除|Remove|削除')+'<p></p></div>').join('')
 $('logbook').querySelectorAll('.entry p').forEach((p,i)=>p.textContent=load('log')[i].note)
}

function album(){
 const n=$('album');if(!n)return
 let stamps=load('seals');if(location.protocol==='file:'&&!$('match')){n.innerHTML='<h2>'+t('我的五禽图鉴|Five Animals album|五禽図鑑')+'</h2>'+A('practice.html?group=wuqin&action=tiger#album','查看五禽印章|View seals|印を見る')+'　'+A('today.html#logbook',journal);return}
 n.innerHTML='<h2>'+t('我的五禽图鉴|Five Animals album|五禽図鑑')+'　'+stamps.length+'/5</h2><p>'+t('进入任一古图对照，确认比较后答对读图小问，即可落印。|Compare a print, then answer the follow-up to earn a seal.|古図を比較し、続く問いに正解して印を集めよう。')+'</p><div class="animals">'+M.slice(8).map((m,i)=>'<a class="'+(stamps.includes(m.id)?'won':'')+'" href="'+m.scroll.replace('#steps-region','#match')+'"><i style="background-position:'+['89% 94%','77% 43%','55% 69%','93% 11%','53% 1%'][i]+'"></i>'+t(['虎啸山林|Tiger|虎','灵鹿回首|Deer|鹿','熊行山野|Bear|熊','灵猿跃枝|Ape|猿','白鹤展翅|Crane|鶴'][i])+(stamps.includes(m.id)?' ✓':' ↗')+'</a>').join('')+'</div>'+(stamps.length===5?'<a download href="assets/image/cover-five.png"><img class="reward" src="assets/image/cover-five.png" alt="">'+t('下载五禽全图|Download artwork|全図を保存')+' ↓</a>':'')+'<div class="links">'+A('reflection.html#journal',journal)+A('today.html',today)+'</div>'
}
window.inkQuiz=(answer,id,animal,all)=>{
 const wrap=document.createElement('div');wrap.className='ink sealQuiz';wrap.dataset.i18nIgnore=''
 const i=all.indexOf(animal),items=[animal[4],all[(i+2)%5][4]]
 if(i%2===0)items.reverse()
 wrap.innerHTML='<b>'+t('印章小问 · 刚才古图中的双手在哪里？|Seal challenge · Where are the hands in the print?|印の問い・古図の手の位置は？')+'</b><div></div><span role="status"></span>'
 items.forEach(v=>{let b=document.createElement('button');b.textContent=t(v);b.onclick=()=>{
 const ok=v===animal[4]
 if(ok){if(!save('seals',[...new Set([...load('seals'),id])]))return;album()}
 wrap.lastChild.textContent=t(ok?'已落印 · 查看下方五禽图鉴|Seal earned · See album below|印を獲得・下の図鑑へ':'再看古图的手臂一栏|Check the arm row again|腕の欄を確認')};wrap.children[1].append(b)})
 answer.append(wrap)
}
function init(){
 if($('invitation'))$('invitation').innerHTML='<div><span class="rubric">'+t(today)+'</span><h2>'+t('今天，古人建议你练什么？|What might the ancients suggest today?|今日はどの導引に出会う？')+'</h2><p>'+t('久坐、低头、熬夜……花一分钟，从九幅生活小景中找到自己，展开你的专属导引签。|Long hours, late nights? Find yourself in nine scenes and open a personal scroll in a minute.|長い座り仕事や夜更かし。九つの風景から自分を見つけ、一分で導引札を開こう。')+'</p><a class="primary" href="today.html">'+t(open)+' →</a></div><div class="preview">'+[0,4,8].map(i=>'<a href="today.html#scene'+i+'">'+art(i)+t(groups[0][i])+'</a>').join('')+'</div>'
 if($('daily-method'))$('daily-method').innerHTML='<h2>'+t('今日宜练 · 数据与方法|Daily scroll · Methods|導引札・方法')+'</h2><p>'+t(rules)+'</p><p>'+t('13 项取自本站动作长卷，姿态沿用动画帧标注。《万寿仙书》坐功仅用于版本对读。情境称号、签文、标签与权重为项目创作，插画由 AI 生成。时长、幅度及难度为编辑估计，分数不表示疗效。五禽印章另设读图小问，不计入全站研习题数。|13 entries reuse animation annotations. Seated prints are for comparison. Labels, texts and weights are editorial, illustrations AI-generated. Time, range and difficulty are estimates. Scores have no medical meaning. Seal questions are separate.|13件は動画注釈を再利用。座式は比較用。札・分類・配点は創作、絵はAI生成。時間・幅・難度は目安。点数は医療効果を示しません。印の問いは別集計。')+'</p><a download href="data/daily.json">'+t('下载动作档案与标签索引|Download records and tags|データとタグを保存')+' · JSON ↓</a>'
 if(daily)result?show():form()
 album();books()
}
function top(){daily.querySelector('h1').focus({preventScroll:true});daily.scrollIntoView({block:'start'})}
if(daily)result=load('log').find(x=>x.stamp===Number(new URLSearchParams(location.search).get('log')))
document.addEventListener('click',async e=>{
 const b=e.target.closest('.ink [data-do]');if(!b)return
 const k=b.dataset.do,i=Number(k.match(/\d+$/)?.[0])
 if(k.startsWith('pick')){
 let p=picks[step]
 picks[step]=step===2||step===3?[i]:p.includes(i)?p.filter(x=>x!==i):step===4&&i===5?[5]:[...p.filter(x=>step!==4||x!==5),i]
 update()
 }else if(k==='back'||k==='next'){
 step+=k==='back'?-1:1
 if(step===5){match();show()}else form()
 top()
 }else if(k==='again'){result=null;scores=null;step=0;picks=groups.map(()=>[]);form();top()}
 else if(k==='keep')remember()
 else if(k==='start')$('trail').scrollIntoView()
 else if(k==='wrong')$('trail').querySelector('[role=status]').textContent=t('一幅图看不到前后顺序，再想想。|One image cannot establish sequence. Try again.|一枚では順序はわかりません。')
 else if(k==='done'||k==='right'){
 if(result.done.length===4&&!result.note.trim()){$('trail').querySelector('textarea').focus();return}
 result.done.push(true)
 if(result.done.length===5||load('log').some(x=>x.stamp===result.stamp)){if(!remember()){result.done.pop();return}}
 trail();$('trail').scrollIntoView()
 }else if(k.startsWith('del')){let a=load('log');if(confirm(t('删除此签与随笔？|Delete scroll and note?|札とメモを削除？'))){a.splice(i,1);save('log',a);books();if(daily&&result)daily.querySelector('[data-do=keep]').textContent=t(a.some(x=>x.stamp===result.stamp)?saved:keep)}}
 else if(k.startsWith('recall')){result=load('log')[i];scores=null;show();top()}
 else if(k==='png'||k==='share'){
 const c=$('inkcard');if(!c.dataset.ready){await new Promise(resolve=>{const timer=setInterval(()=>{if(c.dataset.ready){clearInterval(timer);resolve()}},50);setTimeout(()=>{clearInterval(timer);resolve()},3000)});if(!c.dataset.ready)return}
 const file=new File([await new Promise(resolve=>c.toBlob(resolve))],'wushu-0'+(result.z+1)+'.png',{type:'image/png'})
 if(k==='share'&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(err){if(err.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
})
init()
new MutationObserver(init).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
window.addEventListener('pageshow',()=>{album();books()})
window.addEventListener('storage',()=>{album();books()})
})()
