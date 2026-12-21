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
['低头成习|Looking down|うつむきがち','久坐少动|Desk-bound|座りっぱなし','伏案忘形|Hunched over|前かがみ','食多难安|After a feast|食べすぎ','心事重重|Restless nights|眠れない夜','寸步未移|Still for hours|動かない一日','筋疲力尽|Out of energy|へとへと','寒意入身|Feeling chilly|冷えが気になる','闲来习武|Curious to try|文化に触れたい'],
['久坐书院派|Desk scholar|書斎派','屏幕修仙派|Screen sage|画面派','月下不眠派|Night owl|夜更かし派','风驰电掣派|On the move|運動派','思虑万千派|Deep thinker|考え込む派','随缘养生派|Easy starter|のんびり派'],
['片刻闲暇|A brief pause|ひと休み','一盏茶时|A tea break|お茶の時間','从容自在|Time to linger|ゆったり'],
['舒展身体|Stretch and open|伸びやかに','模仿五禽|Follow the animals|動物をまねる','动静结合|Watch and try|観て動く','静观古籍|Read and observe|観賞のみ'],
['颈腰或关节旧伤|Prior neck, back or joint injury|首・腰・関節の古傷','孕期|Pregnancy|妊娠中','当前头晕、眩晕或身体不适|Dizzy or unwell now|めまい・体調不良','心血管相关健康问题|Cardiovascular concerns|心血管に関する心配','其他运动限制|Other restrictions|その他の運動制限','无特殊情况|None of these|特になし']]
const hints=[
['肩颈僵硬|Stiff neck or shoulders|首や肩のこり','腰背酸胀|Aching back|腰や背中の張り','含胸、身体紧张|Rounded shoulders, tension|猫背や緊張','腹部不适|Abdominal discomfort|お腹の不快感','紧张、睡不好|Stress or poor sleep|緊張や寝不足','下肢疲劳|Tired legs|脚の疲れ','运动后疲劳|Tired after sport|運動後の疲れ','手脚发凉、身体发紧|Cold hands or feet|手足の冷え','想体验传统文化|Explore tradition|伝統文化に興味'],
['每天坐着超过六小时|Seated over 6 hours|毎日6時間以上座る','常用电脑或手机|Long screen time|画面を見る時間が長い','常熬夜，作息不定|Irregular sleep|不規則な睡眠','经常跑步或运动|Active most days|よく運動する','压力大，精神紧绷|Often under stress|ストレスが多い','平时少动，想轻松开始|New to exercise|軽く始めたい'],
['5 分钟 · 一式|5 min · One movement|5分・一式','10 分钟 · 最多两式|10 min · Up to two|10分・最大二式','15 分钟 · 最多三式|15 min · Up to three|15分・最大三式'],
['八段锦|Baduanjin|八段錦','虎、鹿、熊、猿、鸟|Five Animals|五禽戯','两套功法中择取|Across both collections|両方から選ぶ','只阅读与观赏|No practice|運動なし']]
const qs=['今天的你，像哪幅画？|How do you feel today?|今日の調子は？','你是哪一种当代修行者？|Which habits sound familiar?|普段の過ごし方は？','今日可有几分闲暇？|How much time do you have?|今日は何分ありますか？','今日想如何习练？|How would you like to explore?|どんな体験をしたいですか？','习练之前，关照自己|Before you begin|始める前の確認']
groups.splice(4,0,
 ['初次体验|First time|初めて','偶尔习练|Occasionally|ときどき','经常习练|Regularly|習慣あり'],
 ['可以自由伸展|Room to move|広い場所','原地小幅活动|Limited space|狭い場所','只能坐着观看|Seated viewing only|座って観るだけ'])
hints.push(['先学一式，熟悉起落|Learn one movement|一式から','以入门动作为主|Introductory moves|入門の動作','可看较复杂的分解|Include detailed studies|複雑な動作も'],
 ['四周无障碍，站立平稳|Clear, stable floor|足場が安定','仅选小幅动作，需要站稳|Small movements only|小さな動作','只读图观影，不跟练|No practice|観賞のみ'])
qs.splice(4,0,'平时练得多吗？|How often do you practise?|日頃の練習頻度は？','今天在哪里活动？|How much space do you have?|動ける広さは？')
const single=s=>s>=2&&s<=5
const signs=[
['云鹤舒翼|Crane in the clouds|雲に舞う鶴','久困方寸间，亦可展双翼。|Even in a small space, wings unfold.|小さな場所でも翼は広がる。','舒展 · 从容 · 轻盈|Open · Calm · Light|伸び · 余裕 · 軽さ','书卷暂合，留一点天空给自己。|Close the book. Leave room for sky.|本を閉じ、空を見上げて。','#256074'],
['灵鹿回林|Deer returning|森に帰る鹿','林深闻叶响，回首见秋光。|Leaves rustle. A glance finds autumn.|葉音に振り返れば秋の光。','灵动 · 从容|Agile · Unhurried|しなやか · 悠々','慢一点，也能听见林间的脚步。|Slow down to hear the forest.|森の足音に耳を澄ませて。','#85502c'],
['山君醒意|Tiger awake|目覚める虎','一声穿远岫，万壑应山君。|One call stirs a thousand valleys.|一声が谷に響く。','专注 · 活力|Focus · Energy|集中 · 活力','看看静止的一刻，力量藏在哪里？|Where does strength hide in stillness?|静けさの中の力を探して。','#98501b'],
['青松静立|Still pine|静かな松','风从松上过，影在石间留。|Wind passes. The pine shadow stays.|風が過ぎ、松影が残る。','沉静 · 平衡|Quiet · Balance|静けさ · 均衡','停一停，看看动与静的分界。|Pause at the edge of motion.|動と静の境を見つめて。','#23513f'],
['流水行云|Flowing waters|雲と流れ','云过千峰外，溪行一曲间。|Clouds cross peaks. A stream turns.|峰を渡る雲、曲がる小川。','连贯 · 柔和|Flow · Ease|連続 · 柔らかさ','留意两幅定格之间的过渡。|Notice the space between frames.|二つのコマの間に注目。','#245f76'],
['竹影清风|Bamboo breeze|竹の風','疏竹摇窗影，清风自往来。|Bamboo writes shadows in the breeze.|風に竹の影が揺れる。','清新 · 自在|Fresh · Free|清々しさ · 自由','将视线从屏幕移向一片新绿。|Look up and find a little green.|ふと顔を上げて緑を探して。','#506935'],
['明月入怀|Moonlit pause|月を抱く','一窗明月白，半卷夜阑珊。|Moon at the window. Half a scroll.|窓に月、手元に一巻。','安静 · 放松|Quiet · Rest|静けさ · 休息','今天的事，也可以留一页明天读。|Leave a page for tomorrow.|一ページは明日のために。','#66527c'],
['朝阳初升|First light|朝日','千峰迎晓色，一线染云红。|First light paints the clouds red.|朝の光が雲を染める。','朝气 · 活力|Dawn · Vitality|朝 · 活力','新的一天，从一个小小的发现开始。|Start today with a small discovery.|小さな発見から始めよう。','#a4411b']]
const today='今日宜练|Daily scroll|今日の導引',open='定制今日安排|Find my scroll|導引札を開く',journal='我的习武手札|My journal|私の手帳'
let step=0,picks=groups.map(()=>[]),result=null,scores=null
const pre=location.hash.match(/^#scene([0-8])$/)?.[1]
if(pre&&/^[0-8]$/.test(pre)){picks[0]=[+pre];const u=new URL(location);u.hash='';try{history.replaceState(null,'',u)}catch{}}
function form(){
let s=step,P=picks[s]
daily.innerHTML='<div class="leaf"><div class="rubric">'+t(today)+' &nbsp; / &nbsp; 0'+(s+1)+' — 07</div><progress max="7" value="'+(s+1)+'"></progress><h1 tabindex="-1">'+t(qs[s])+'</h1><p>'+t(single(s)?'请选择一项|Choose one|一つ選択':'可多选，再点取消|Choose all that apply. Tap again to undo.|複数選択可。再度押すと解除。')+' · '+t('答案仅用于本次匹配|Answers stay in this session|回答は今回のみ使用')+'</p>'+
(s===6?'<p>'+t('如果正在疼痛或身体不适，请选择「当前头晕、眩晕或身体不适」。有运动限制时只读图观影。此体验不提供诊断或治疗建议。|Any restriction switches to observation only. No medical advice.|制限があれば観賞のみ。医療上の助言は行いません。')+'</p>':'')+
'<div class="choices c'+s+'">'+groups[s].map((v,i)=>'<button type="button" data-do="pick'+i+'" aria-pressed="'+P.includes(i)+'">'+(s===0?art(i):s===2?'<i class="clock" style="background-image:url('+dailyInk+');background-position:'+['99%','79%','90%'][i]+' 100%"></i>':'')+'<span><b>'+t(v)+'</b>'+(hints[s]?'<small>'+t(hints[s][i])+'</small>':'')+'</span><em>'+t('已选|✓|選択')+'</em></button>').join('')+'</div><div class="bar">'+(s?btn('back','← 上一问|← Back|← 戻る'):A('index.html','四卷导览|Chapters|四巻'))+'<span role="status"></span>'+btn('next',s===6?'生成今日安排|Create plan|今日の予定を作る':'继续探索 →|Next →|次へ →','class="primary"')+'</div></div><div class="links">'+A('practice.html?group=baduanjin','浏览八段锦|Baduanjin|八段錦')+A('practice.html?group=wuqin&action=tiger','浏览五禽戏|Five Animals|五禽戯')+A('about.html#daily-method','数据与方法|Methods|方法')+'</div>'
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
 let only=pref===3||!picks[6].includes(5)||picks[5][0]===2||picks[0].some(i=>[1,3,6].includes(i))
 const level=picks[4][0],space=picks[5][0]
 const ranked=M.filter(m=>m.preferences.includes(pref)).sort((a,b)=>scores[b.id].n-scores[a.id].n)
 const available=ranked.filter(m=>(level===2||m.difficulty==='入门')&&(space!==1||m.range==='小'))
 const noFit=!available.length
 only=only||noFit
 const count=Math.min(time+1,level===0?1:level===1?2:3)
 const list=only?ranked:available
 const ids=list.slice(0,count).map(m=>m.id)
 result={ids,time,z:list[0].theme,only,done:[],stamp:Date.now(),note:'',version:2}
}
const rules='先按偏好选功法，再按生活场景每项 3 分、习惯每项 1 分排序，同分按编号。初次与偶尔习练只选入门，空间有限只选小幅。5、10、15 分钟最多选 1、2、3 式，经验上限分别为 1、2、3 式。静观、只能坐看、运动受限、腰背酸胀、腹部不适、筋疲力尽或没有匹配动作时只安排观察。|Filter by preference. Each scene adds 3, each habit 1. Limit by experience, time and space. Restrictions or no match give viewing only.|好みで絞り、場面3点、習慣1点。経験・時間・場所で調整し、不調や制限時は観賞のみ。'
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
 write(!r.version&&r.time===2?t(by(r.ids[0]).group)+' · '+t('全卷|Full scroll|全巻'):r.ids.map(id=>title(by(id))).join('  ·  '),1210,44)
 write((r.only?t('只读图观影|View only|観賞のみ'):t('轻松习练|Gentle practice|軽い練習'))+' · '+[5,10,15][r.time]+' min',1310,39)
 ctx.fillStyle='#ad4026';ctx.fillRect(495,1360,90,90);ctx.fillStyle='#fff9eb';ctx.font='60px serif';ctx.fillText('武',540,1427)
}
const keep='收藏到手札|Save in journal|手帳に保存',saved='已收藏|Saved|保存済み'
function plan(r){
 const total=[5,10,15][r.time],a=[1,2,3][r.time],end=[1,2,3][r.time],middle=total-a-end
 const only=r.only
 const block=(n,name,text)=>'<div><b>'+n+' min　'+t(name)+'</b>'+text+'</div>'
 const first=only?'读一页|Read|読む':'准备|Prepare|準備'
 const focus=only?'观其形|Watch|観察':'先观摩，再习练|Watch and try|観て試す'
 const why=scores?[t(groups[0][picks[0][0]]),t(groups[4][picks[4][0]]),t(groups[5][picks[5][0]]),t(groups[3][picks[3][0]])].join('　·　'):''
 const cues={B01:'双掌从哪里开始上托？',B02:'开弓时，哪只手向外展开？',B03:'两只手怎样一上一下地配合？',B04:'头部何时转回正面？',B05:'身体侧倾时，双手在哪里？',B06:'俯身时，手臂沿什么方向移动？',B07:'出拳与收拳时，手的位置有什么变化？',B08:'脚跟抬起时，肩部怎样变化？',F01:'双手靠近面部时，身体朝哪里倾？',F02:'双臂前伸时，双脚怎样站立？',F03:'躯干转向与提膝怎样衔接？',F04:'视线怎样跟随举起的手？',F05:'双臂平展时，哪只脚支撑身体？'}
 const picked=r.ids.map((id,i)=>{
 const m=by(id),mins=Math.floor(middle/r.ids.length)+(i<middle%r.ids.length?1:0)
 return '<a href="'+(only?m.video:m.scroll)+'" target="_blank" rel="noopener">'+title(m)+' ↗<small>'+mins+' min　'+t(only?'仅观看|Watch only|観賞のみ':'含示范与休息|Includes viewing and rests|観賞・休憩込み')+'</small>'+(lang()===0?'<small>观察 · '+cues[id]+'</small>':'')+'</a>'
 }).join('')
 const reason=only?t('今天只作文化观察。若有不适，先休息，无需完成计划。|Viewing only. Rest if unwell.|本日は観賞のみ。体調が悪いときは休んでください。'):t('先看示范，再量力尝试。每段包含休息，可随时提前结束。|Watch before trying. Rest as needed and stop at any time.|見本を見て、無理せず休みながら行いましょう。')
 let explain=''
 if(scores){
 const noMatch=picks[5][0]===1&&picks[3][0]===1
 explain=only?t(picks[0].some(i=>[1,3,6].includes(i))||!picks[6].includes(5)?'考虑到你勾选的身体状况或活动限制，已省去跟练。|Practice omitted for the conditions selected.|体調や制限に配慮して観賞のみ。':picks[5][0]===2||picks[3][0]===3?'已按你的选择安排静观。|Viewing as requested.|ご希望により観賞のみ。':noMatch?'五禽戏中没有标为小幅的动作，保留你喜欢的内容供观看。|No small-range animal moves. Watch only.|小さな動作がないため観賞のみ。':'没有符合条件的动作。|No match.|該当なし。'):t(picks[5][0]===1?'空间有限，仅选小幅动作。|Small range only.|小さな動作のみ。':picks[4][0]===0?'初次体验，先熟悉一式。|Start with one move.|まずは一式。':picks[4][0]===1?'优先熟悉入门动作，最多两式。|Up to two introductory moves.|入門は二式まで。':'按偏好和匹配分选择，最多三式。|Up to three matching moves.|最大三式。')
 }
 return '<section class="plan24"><span class="rubric">'+t('今日宜练　 /　我的日常安排|My daily plan|今日の予定')+'</span><h2 tabindex="-1">'+total+' '+t(only?'分钟 · 静观计划|min · Watch only|分・観賞':'分钟 · 武术习练计划|min · Practice|分・練習')+'</h2><p>'+why+'</p><p>'+explain+' '+reason+'</p><div class="steps24">'+
 block(a,first,only?'<a target="_blank" rel="noopener" href="'+by(r.ids[0]).book+'">'+t(book)+' ↗</a>':'<p>'+t('确认脚下平稳、周围有空间。轻松走动，慢慢活动双肩。|Check your space, walk gently and loosen your shoulders.|足元と周囲を確認し、軽く歩き、肩をほぐします。')+'</p>')+
 block(middle,focus,picked)+
 block(end,only?'留一笔|Reflect|記録':'收势放松|Cool down|整理','<p>'+t(only?'画面中哪一次停顿最明显？在手札里写下观察。|Note a pause in the film.|動きが止まる瞬間を記録。':'逐渐放慢，轻松走动，自然呼吸。记下今天最从容的一式。|Slow down, walk gently and breathe normally.|ゆっくり歩き、自然に呼吸しましょう。')+'</p>')+
 '</div><small>'+t('时间含观摩与间歇，由本站规则分配，仅供日常体验。运动中如有不适请停止，必要时就医。|Illustrative schedule including breaks. Stop if unwell and seek care as needed.|時間は休憩込みの目安。不調時は中止し必要に応じて受診。')+'</small><div class="links">'+btn('keep',load('log').some(x=>x.stamp===r.stamp)?saved:keep,'class="primary"')+(scores?btn('adjust','调整选择|Edit answers|回答を変更'):btn('again','重新测试|Restart|やり直す'))+'</div></section>'
}

function show(){
 const r=result,s=signs[r.z]
 daily.innerHTML='<div class="reading"><div><canvas id="inkcard" width="1080" height="1520" role="img" aria-label="'+t(s[0])+' '+t(s[1])+'"></canvas><div class="links">'+btn('png','保存高清 PNG|Save PNG|PNG保存')+btn('share','分享|Share|共有')+'</div></div><div><span class="rubric">'+t('我的今日导引签|My daily scroll|今日の導引札')+'</span><h1 tabindex="-1">'+t(s[0])+'</h1><p>'+t(s[3])+'</p><b>'+t(r.only?'静观路线 · 只读图观影，不跟练|Observation only · No exercise|観賞のみ・運動なし':'今日探索|Explore today|今日の探索')+' · '+[5,10,15][r.time]+' min</b><div class="links">'+btn('start','开始探索 ↓|Explore ↓|探索へ ↓','class="primary"')+btn('keep',load('log').some(x=>x.stamp===r.stamp)?saved:keep)+btn('again','重新测试|Restart|やり直す')+'</div><small>'+t(original)+'</small><details><summary>'+t('为什么为我推荐这些动作？|Why this selection?|選定の理由')+'</summary>'+t(rules)+'<p>'+t('项目规则分，不代表医学有效率。|Project scores do not measure health benefits.|点数は医学的な有効性を示しません。')+'</p>'+
(scores?'<p>'+t(groups[2][r.time])+' · '+t(groups[3][picks[3][0]])+'</p>'+r.ids.map(id=>{let {a,b,n}=scores[id];return '<p>'+title(by(id))+' · '+n+' = '+[...a.map(i=>t(groups[0][i])+' (+3)'),...b.map(i=>t(groups[1][i])+' (+1)')].join(' + ').replace(/^$/,'0')+'</p>'}).join(''):t('手札仅保存结果，不存问卷答案。|Only the result is saved.|回答は保存しません。'))+A('about.html#daily-method','查看数据与方法|Methods|方法')+'</details><div class="list">'+r.ids.map(id=>{let m=by(id);return '<a href="'+m.scroll+'" target="_blank"><img src="'+m.image+'" alt=""><span>'+t(m.group)+' · '+id+'<b>'+title(m)+' ↗</b>'+t('动作长卷|Movement scroll|動作絵巻')+'</span></a>'}).join('')+'</div></div></div><div id="trail"></div>'
 if(r.version){
 daily.insertAdjacentHTML('afterbegin',plan(r))
 daily.querySelector('.reading .list').remove()
 daily.querySelector('.reading [data-do=keep]').remove()
 daily.querySelector('.plan24').append(daily.querySelector('.reading details'))
 daily.querySelector('[data-do=start]').textContent=t('选读 · 五站文化体验 ↓|Optional cultural trail ↓|文化体験 ↓')
 }
 paint();trail()
}
function trail(){
 const r=result,m=by(r.ids[0]),j=r.done.length,N=by(r.ids[1]||m.id),minutes=[[1,1,1,1,1],[2,2,3,2,1],[2,3,6,2,2]][r.time]
 const labels=['读古图|Read|古図','观其形|Watch|観る',r.only?'比其形|Compare|比較':'试其势|Try|体験','辨其义|Reflect|考える','留其思|Write|手帳']
 const visuals=['<a href="'+m.book+'" target="_blank"><img src="'+m.book+'" alt="'+t(book)+'"></a><p>'+t(book)+' · '+t(m.id.startsWith('B')?'这里是坐功文字页。留意其中的动作词，再与现代站式比较。|A seated version differs from the standing film. Find the hands.|座式と現代の立式は別の版。両手を探しましょう。':'找一找图中人物的视线与手势。|Trace the gaze and hands in the print.|視線と手の位置を観察。')+'</p>'+A('history.html','武脉溯源|History|史料'),
 '<video controls playsinline poster="'+m.image+'" src="'+m.video+'"></video><p>'+title(m)+' · '+t('留意动作的起落与停顿。|Look for pauses and transitions.|動きと間を観察。')+'</p>'+A(m.scroll,'进入动作长卷|Movement scroll|動作絵巻')+'　'+A('theatre.html','习武观影|Performances|演武'),
 '<img src="'+N.image+'" alt=""><p>'+t(r.only?'只看定格图，比较手臂方向与身体重心。|Observe only. Compare arm angles and balance.|観賞のみ。腕の方向と重心を比較。':'从定格图进入长卷，可选择观赏或量力体验。|Explore the frames at your own pace.|無理なく絵巻を体験。')+'</p>'+r.ids.slice().sort().map(id=>A(by(id).scroll,title(by(id)))).join('　'),
 '<p>'+t('古图与动画的定格姿态相似，可以推断什么？|What can similar poses in a print and film tell us?|古図と動画の姿が似ているとき、何が言えますか？')+'</p>'+btn('wrong','动作顺序完全相同|Identical sequences|順序も同じ')+btn('right','可以比较姿态，传承关系还需史料|Comparable poses. Lineage needs further evidence.|姿勢は比較できるが伝承には史料が必要')+'<p role="status"></p>'+A(m.quiz,'更多研习题|More tasks|練習問題'),
 '<textarea maxlength="600" placeholder="'+t('哪一个瞬间让你想起了古图？|Which moment recalled the print?|古図を思い出した瞬間は？')+'"></textarea>']
 $('trail').innerHTML='<h2>'+t('选读 · 五站文化体验（另计时间）|Optional cultural trail (extra time)|文化体験（別時間）')+' · '+t(signs[r.z][0])+'　'+j*20+'%</h2><div class="stops">'+labels.map((a,i)=>'<span class="'+(i<j?'lit':i===j?'now':'')+'">'+t(a)+'<small>'+minutes[i]+' min</small></span>').join('')+'</div><div class="station">'+(j===5?t('五站已完成 · 手札已保存|Complete · Journal saved|完了・保存済み')+'　'+A('reflection.html#journal',journal):visuals[j]+(j===3?'':'<div>'+btn('done',j===4?'保存到手札|Save note|手帳に保存':'完成这一站 →|Mark complete →|完了 →','class="primary"')+'</div>'))+'</div>'
 $('trail').querySelectorAll('a').forEach(a=>a.target='_blank')
 const field=$('trail').querySelector('textarea');if(field){field.value=r.note;field.oninput=()=>r.note=field.value}
}
function remember(){
 let log=load('log').filter(x=>x.stamp!==result.stamp)
 if(save('log',[result,...log])){daily.querySelectorAll('[data-do=keep]').forEach(b=>b.textContent=t(saved));books();return true}
}
function books(){
 if(!$('logbook'))return
 $('logbook').innerHTML=(location.protocol==='file:'?'<small>'+t('直接打开文件时，请在今日宜练页查看收藏。使用本地服务器或网站地址可以跨页同步。|For local files, open Daily scroll for saved items. Serve via HTTP to sync pages.|ファイルを直接開く場合は今日の導引で確認。HTTPでページ間共有。')+'</small>':'')+'<h2>'+t('我的计划与导引签|Saved scrolls|導引札')+'</h2>'+A('today.html',today)+load('log').map((r,i)=>'<div class="entry"><b>'+new Date(r.stamp).toLocaleDateString()+' · '+t(signs[r.z][0])+' · '+r.done.length*20+'%</b> '+(daily?btn('recall'+i,'打开|Open|開く'):A('today.html?log='+r.stamp,'打开|Open|開く'))+btn('del'+i,'删除|Remove|削除')+'<p></p></div>').join('')
 $('logbook').querySelectorAll('.entry p').forEach((p,i)=>p.textContent=load('log')[i].note)
}

function album(){
 const n=$('album');if(!n)return
 let stamps=load('seals');if(location.protocol==='file:'&&!$('match')){n.innerHTML='<h2>'+t('我的五禽图鉴|Five Animals album|五禽図鑑')+'</h2>'+A('practice.html?group=wuqin&action=tiger#album','查看五禽印章|View seals|印を見る')+'　'+A('today.html#logbook',journal);return}
 n.innerHTML='<h2>'+t('我的五禽图鉴|Five Animals album|五禽図鑑')+'　'+stamps.length+'/5</h2><p>'+t('阅读五禽图，答对印章小问即可落印。|Read a print and answer to earn a seal.|古図の問いに答えて印を集めよう。')+'</p><div class="animals">'+M.slice(8).map((m,i)=>'<a class="'+(stamps.includes(m.id)?'won':'')+'" href="'+m.scroll.replace('#steps-region','#match')+'"><i style="background-position:'+['89% 94%','77% 43%','55% 69%','93% 11%','53% 1%'][i]+'"></i>'+t(['虎啸山林|Tiger|虎','灵鹿回首|Deer|鹿','熊行山野|Bear|熊','灵猿跃枝|Ape|猿','白鹤展翅|Crane|鶴'][i])+(stamps.includes(m.id)?' ✓':' ↗')+'</a>').join('')+'</div>'+(stamps.length===5?'<a download href="assets/image/cover-five.png"><img class="reward" src="assets/image/cover-five.png" alt="">'+t('下载五禽全图|Download artwork|全図を保存')+' ↓</a>':'')+'<div class="links">'+A('reflection.html#journal',journal)+A('today.html',today)+'</div>'
}
window.inkQuiz=(answer,id,animal,all)=>{
 const wrap=document.createElement('div');wrap.className='ink sealQuiz';wrap.dataset.i18nIgnore=''
 const i=all.indexOf(animal),items=[animal[4],all[(i+2)%5][4]]
 if(i%2===0)items.reverse()
 wrap.innerHTML='<b>'+t('印章小问 · 刚才古图中的双手在哪里？|Seal challenge · Where are the hands in the print?|印の問い・古図の手の位置は？')+'</b><div></div><span role="status"></span>'
 items.forEach(v=>{let b=document.createElement('button');b.textContent=t(v);b.onclick=()=>{
 const ok=v===animal[4]
 if(ok){if(!save('seals',[...new Set([...load('seals'),id])]))return;album()}
 wrap.lastChild.textContent=t(ok?'已落印 · 查看下方五禽图鉴|Seal earned · See album below|印を獲得・下の図鑑へ':'再看古图中双手的位置|Check the arm row again|腕の欄を確認')};wrap.children[1].append(b)})
 answer.append(wrap)
}
function init(){
 if($('invitation'))$('invitation').innerHTML='<div><span class="rubric">'+t(today)+'</span><h2>'+t('今天，古人建议你练什么？|What might the ancients suggest today?|今日はどの導引に出会う？')+'</h2><p>'+t('从九幅生活小景中找到自己。回答七个小问题，按习惯、经验和场地，安排今天的 5、10 或 15 分钟。|Long hours, late nights? Find yourself in nine scenes and open a personal scroll in a minute.|長い座り仕事や夜更かし。九つの風景から自分を見つけ、一分で導引札を開こう。')+'</p><a class="primary" href="today.html">'+t(open)+' →</a></div><div class="preview">'+[0,4,8].map(i=>'<a href="today.html#scene'+i+'">'+art(i)+t(groups[0][i])+'</a>').join('')+'</div>'
 if($('daily-method'))$('daily-method').innerHTML='<h2>'+t('今日宜练 · 数据与方法|Daily scroll · Methods|導引札・方法')+'</h2><p>'+t(rules)+'</p><p>'+t('13 项取自本站动作长卷，姿态沿用动画帧标注。《万寿仙书》坐功仅用于版本对读。情境称号、签文、标签与权重为项目创作，插画由 AI 生成。时长、幅度及难度为编辑估计，分数不表示疗效。五禽印章另设读图小问，不计入全站研习题数。|13 entries reuse animation annotations. Seated prints are for comparison. Labels, texts and weights are editorial, illustrations AI-generated. Time, range and difficulty are estimates. Scores have no medical meaning. Seal questions are separate.|13件は動画注釈を再利用。座式は比較用。札・分類・配点は創作、絵はAI生成。時間・幅・難度は目安。点数は医療効果を示しません。印の問いは別集計。')+'</p><a download href="data/daily.json">'+t('下载动作档案与标签索引|Download records and tags|データとタグを保存')+' · JSON ↓</a>'
 if(daily)result?show():form()
 album();books()
}
function top(){daily.querySelector('.plan24 h2,h1').focus({preventScroll:true});daily.scrollIntoView({block:'start'})}
if(daily)result=load('log').find(x=>x.stamp===Number(new URLSearchParams(location.search).get('log')))
document.addEventListener('click',async e=>{
 const b=e.target.closest('.ink [data-do]');if(!b)return
 const k=b.dataset.do,i=Number(k.match(/\d+$/)?.[0])
 if(k==='adjust'){step=6;result=null;scores=null;form();top();return}
 if(k.startsWith('pick')){
 let p=picks[step]
 picks[step]=single(step)?[i]:p.includes(i)?p.filter(x=>x!==i):step===6&&i===5?[5]:[...p.filter(x=>step!==6||x!==5),i]
 update()
 }else if(k==='back'||k==='next'){
 step+=k==='back'?-1:1
 if(step===7){match();show()}else form()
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
 }else if(k.startsWith('del')){let a=load('log');if(confirm(t('删除此签与随笔？|Delete scroll and note?|札とメモを削除？'))){a.splice(i,1);save('log',a);books();if(daily&&result)daily.querySelectorAll('[data-do=keep]').forEach(b=>b.textContent=t(a.some(x=>x.stamp===result.stamp)?saved:keep))}}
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
