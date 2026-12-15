(() => {
'use strict';
const by=id=>document.getElementById(id);
const lang=()=>({zh:0,en:1,ja:2}[window.WushuI18n?.language]||0);
function tr(s){return s.includes('|') ? s.split('|')[lang()] : window.WushuI18n?.translate(s)||s}
function label(n,s){n.dataset.tr=s;n.textContent=tr(s);return n}
function translatePage(){document.querySelectorAll('[data-tr]').forEach(n=>label(n,n.dataset.tr))}
translatePage();
new MutationObserver(translatePage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const root=by('flow');
if(!root)return;
const {mov,frames,v}=window.ScrollData;
const film=document.querySelector('#demo-video,#performance-video,#compare-video');
const practice=!!by('demo-video'), watch=!!by('performance-video'), historyPage=!!by('compare-video');
const parts=[v.arms,v.torso,v.legs],num=i=>String(i).padStart(2,'0');
const local=(...words)=>[0,1,2].map(i=>words.map(s=>s.split('|')[i]||s).join('')).join('|');
function add(parent,tag,cls='',s=''){
 const n=document.createElement(tag);if(cls)n.className=cls;
 if(s)label(n,s);parent.append(n);return n
}
function btn(p,s,fn,cls=''){const b=add(p,'button',cls,s);b.type='button';b.onclick=fn;return b}
function img(p,src){const im=add(p,'img');im.alt='';im.src=src;return im}
function line(p){return add(p,'div','flow-line')}
function link(p,txt,href){const a=add(p,'a','',txt);a.href=href;return a}
const archive=[
 ['看手掌如何越过头顶，再沿身体两侧分开。留意第 04 帧的掌心。|Track the palms above the head and out to the sides. Look at the palms in 04.|手のひらが頭上から左右へ開く様子に注目。04で向きを確認しましょう。',
 '画面里肘部有弧度，不必模仿成一条直线。|The elbows curve slightly. A straight line is not a target.|肘には丸みがあります。一直線に見せる必要はありません。',
 '“托天”把上举写成一个画面。再看坐功篇开头的“坐”，同名的八段锦，起点却不同。|“Holding up the sky” turns a lift into an image. The seated text begins from a different position under the same name.|「天を支える」は挙上を映像的に表します。同じ八段錦でも坐功の出発点は異なります。'],
 ['第 02 至 04 帧，前臂从交叉到分开，膝部高度也在改变。|Across 02–04 the forearms open from a cross as the knees change height.|02〜04では前腕の交差がほどけ、膝の高さも変化します。',
 '只盯着手容易漏掉步幅变化。把鞋尖和肩线放在一起看。|Check the feet against the shoulders to catch the change in stance.|手だけでは歩幅の変化を見落とします。足先と肩の線を一緒に見ましょう。',
 '“似”字留下了想象的空间。即使手中空空，观者也能从两臂的相对位置读出开弓的意象。|The word “like” invites imagination. Two empty hands suggest a bow through their spacing.|「似」の一字が想像を誘います。両手の間隔だけでも弓のイメージが生まれます。'],
 ['对照 03 与 05，举高的一手换了边。再看另一手停在哪里。|Compare 03 and 05. The raised hand changes sides. Where is the lower hand?|03と05で高い手が入れ替わります。低い手の位置も比べましょう。',
 '画面左右与人物自身左右相反，请先约定参照方向。|Screen left and the figure’s left differ in front view. State the viewpoint.|正面像では画面と人物の左右が逆です。基準を決めましょう。',
 '“单举”描述可见的动作，“脾胃”属于传统语汇。两种信息在一句口诀中并置。|“Single lift” names a visible gesture. “Spleen and stomach” belongs to the traditional vocabulary of the verse.|「単挙」は見える動き、「脾胃」は伝統的な身体語彙です。一句の中で両者が並びます。'],
 ['比较 03 与 05 的面部朝向，再用衣襟中线判断躯干朝向。|Compare the face in 03 and 05, then use the front seam to read the torso.|03と05の顔の向きを比べ、前合わせで胴の向きも確認します。',
 '近景会放大转向感。不要用画面推断转头的角度极限。|Close-ups magnify turns. The image does not define a target angle.|接写は回転を強調します。映像から首の角度の限界は決められません。',
 '“瞧”既写头的转向，也写目光的去向。古图常用面部轮廓提示视线。|The verb “look” points to both head and gaze. A profile in a print can suggest the direction of attention.|「瞧」は頭と視線の両方を示します。古図では顔の輪郭も視線の手掛かりです。'],
 ['看肩线怎样随身体侧倾而改变，再比较双手和膝部的距离。|Watch the shoulder line tilt and compare the gap between hands and knees.|体の傾きで肩の線がどう変わるか、手と膝の距離も比べます。',
 '一帧只能显示倾斜方向。循环 02–05，观察过渡，不要照搬幅度。|A still only shows a tilt. Loop 02–05 to observe transitions without copying the range.|静止画は傾きの一瞬です。02〜05で移り変わりを観察し、振り幅はまねしないでください。',
 '“头”和“尾”把身体两端连成一个意象。与五禽戏对读，找找动物比喻的另一种用法。|“Head” and “tail” link the ends of the body. Compare this metaphor with the Five Animals.|「頭」と「尾」が体の両端を結びます。五禽戯と動物の比喩を読み比べましょう。'],
 ['从 02 到 04，手从头顶移到脚边。05 的手臂已经离开地面。|From 02 to 04 the hands travel from overhead to the feet. They rise again in 05.|02から04で頭上の手が足元に移り、05では再び上がります。',
 '近景看不到脚时，不要猜手脚距离。触地也不是观察标准。|Avoid estimating hand–foot distance from a crop. Touching the floor is not a goal.|足が写らない時は距離を推測せず、床への接触を目標にしません。',
 '式名中的“足”和“腰”提供了两个读图坐标。静态插图把过程压缩成一刻，动画可以保留中间姿态。|“Feet” and “waist” offer two landmarks. A print condenses time while animation shows transitions.|「足」と「腰」が二つの目印です。一瞬を描く図と途中を見せる動画を比べましょう。'],
 ['观察腰侧与胸前的手形变化，用衣襟位置辨认方向。|Compare hand shapes at waist and chest, using the seam for orientation.|腰と胸の前で手の形を比較し、前合わせで向きを確認します。',
 '镜头推近会放大拳头；画面大小不能表示力量大小。|A close-up enlarges the fist. Image size does not measure force.|接写で拳は大きく見えますが、力の大きさは測れません。',
 '口诀里的“目”把神态也写进了动作。卡通人物的神态取决于创作者的表现。|The verse names the eyes as well as the hands. A cartoon’s expression is an artistic choice.|「目」が示すように表情も句に含まれます。アニメの表情は制作者の表現です。'],
 ['比较鞋跟和头顶的高度，循环 01–04，观察细小起伏。|Compare heel and head height. Loop 01–04 to see the subtle rise and fall.|かかとと頭の高さを見比べ、01〜04の小さな上下を観察します。',
 '不要按六张图统计起落次数。需要回看完整视频。|Count repetitions from continuous footage, not six stills.|六枚の図で回数を数えず、映像全体で確認しましょう。',
 '“七颠”是式名里的数词。把口诀、动画时长与实际可见的次数分别记录，会得到不同类型的数据。|The numeral in the title, the clip duration and a count from the film are three different records.|名称の「七」、映像の長さ、実際の回数は別々の記録です。']
];
const animals=[
 ['虎啸山林|Tiger in the hills|山に響く虎の声','#995814','89% 94%','古图低首，动画中也有俯身的瞬间。你从哪里看出虎的气势？|The print lowers the head. Which bend in the film evokes a tiger?|古図では頭を下げています。どの姿に虎の気配を感じますか。','两手在身前偏低|Hands low in front|両手は前方の低い位置','头低，背部前倾|Head down, back inclined|うつむき、背が前傾','两脚前后错开|Feet staggered|足が前後にずれる'],
 ['灵鹿回首|Deer looking back|振り返る鹿','#956444','77% 43%','头和肩朝向同一边吗？从视线里找鹿回首的感觉。|Do the face and shoulders point the same way? Look for a backward glance.|顔と肩は同じ向きでしょうか。視線から鹿の振り返りを探します。','两臂向一侧下垂|Arms low to one side|片側に両腕が下がる','头转向侧后方|Head turned back|顔は斜め後ろへ','一脚在前，衣摆遮膝|One foot ahead, knees obscured|片足が前、膝は衣の中'],
 ['熊行山野|Bear on the move|野を行く熊','#77452d','55% 69%','看腹部和肩线的相对位置。哪一刻最有摇摆的感觉？|Compare abdomen and shoulders. Which frame suggests a sway?|腹と肩の位置を比較し、揺れを感じる場面を探します。','一臂高屈，一臂向下|One arm bent high, one low|片腕は高く曲がり、他方は低い','胸腹向前，脸朝上|Chest forward, face up|胸腹は前、顔は上','两足错开，脚跟细节不清|Feet staggered, heels unclear|足がずれ、かかとは不明瞭'],
 ['灵猿跃枝|Ape among branches|枝を渡る猿','#28604a','93% 11%','顺着手的方向看，眼睛在追随什么？|Follow the hands. What draws the gaze?|手の向きをたどると、視線の先に何があるでしょう。','两臂分开，高低不同|Arms apart at different levels|両腕は異なる高さに開く','面转一侧，躯干较直|Face turned, trunk upright|顔は横向き、上体は立つ','一腿抬高，衣褶遮挡膝部|One leg high, knee obscured|片脚が上がり、膝は衣の中'],
 ['白鹤展翅|Crane spreading its wings|羽ばたく鶴','#25657a','53% 1%','古图的双手靠在一起，动画的双臂向两侧展开。两种姿态怎样表现飞翔？|Joined hands or open arms: how does each evoke flight?|合わさる手と広がる腕は、それぞれ飛翔をどう表すでしょう。','两手在头顶相合|Hands meet overhead|頭上で両手を合わせる','上身向侧面弯曲|Torso bends sideways|上体が横に傾く','一脚偏前，膝部被遮挡|One foot ahead, knees obscured|片足は前、膝は衣の中']
];
let session;
function zoom(src,title){
 film.pause();
 const dialog=add(document.body,'dialog','flow-dialog');dialog.dataset.i18nIgnore='';
 const bar=line(dialog);add(bar,'strong','serif',title);
 const im=img(dialog,src);
 btn(bar,'缩放|Zoom|拡大',()=>im.classList.toggle('big'));
 btn(bar,'关闭 ×|Close ×|閉じる ×',()=>dialog.close());
 dialog.onclose=()=>dialog.remove();dialog.showModal()
}
function booklet(m,idx,animal){
 const b=by('body-read'),q=by('excerpt'),c=by('culture'),a=by('match');
 for(const el of [b,q,c,a]){el.hidden=el===a?!animal:!!animal;el.replaceChildren()}
 document.querySelectorAll('.section-jump [data-region]').forEach(n=>n.hidden=by(n.dataset.region).hidden);
 if(animal)return;
 add(q,'strong','serif','《万寿仙书》卷一 · 坐功文字页 1|Wanshou Xianshu · I · Seated practice, image 1|『万寿仙書』巻一・坐功の図版1');
 add(q,'blockquote','', '「閉目冥心坐」').lang='zh';
 add(q,'p','','闭上双眼，静心坐定。这是坐功篇的开头，供八式共读。下方站式沿用本站视频题名。|Close the eyes and sit quietly. This opening line of the seated text is shared by all eight entries. Standing titles follow the films.|目を閉じて静かに座る。八式で共読する坐功冒頭の一節です。立式名は映像の題に従います。');
 add(b,'h3','serif','04　身体观察|04　Reading posture|04　身体観察');
 add(b,'p','',archive[idx][0]);const caution=add(b,'p','flow-warn');
 add(caution,'strong','','容易看错的地方　|Look closely　|観察の注意　');add(caution,'span','',archive[idx][1]);
 add(c,'h3','serif','06　人文小知识|06　Cultural note|06　文化メモ');add(c,'p','',archive[idx][2])
}
function challenge(m,animal,rows,pick){
 const a=by('match');a.style.setProperty('--tone',animal[1]);
 add(a,'h3','serif','04　古画动起来|04　Bring the print to life|04　古図を動かす');
 add(a,'p','',animal[3]);
 const pair=add(a,'div','flow-pair');
 const old=btn(pair,'',()=>zoom(m.book,m.title));img(add(old,'span','flow-detail'),m.book);add(old,'span','','局部 · 查看古籍原图 ↗|Detail · Full print ↗|部分・原図を見る ↗');
 const modern=btn(pair,'',()=>zoom(rows[chosen].image,m.title));const still=img(modern,rows[0].image),cap=add(modern,'span');
 add(a,'strong','','哪一帧最像古图？选一个瞬间，再选比较依据。|Which still comes closest? Choose a moment and a point of comparison.|どの場面が似ていますか。場面と比較の根拠を選びましょう。');
 const choices=add(a,'div','flow-picks'),tools=line(a),answer=add(a,'div','flow-result');answer.setAttribute('aria-live','polite');
 let chosen=0,basis=0;
 const buttons=rows.map((r,i)=>{const n=btn(choices,'',()=>{pick(i);select(i)});img(n,r.image);add(n,'span','',num(i+1));return n});
 function select(i){
  chosen=i;still.src=rows[i].image;label(cap,num(i+1)+' · '+rows[i].time+' s ↗');
  buttons.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===i)));answer.replaceChildren()
 }
 const criteria=parts.map((part,i)=>btn(tools,part,()=>focus(i)));
 function focus(i){basis=i;criteria.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===i)));answer.replaceChildren()}
 btn(tools,'确认比较 →|Compare →|比較する →',()=>{
  answer.replaceChildren();queueMicrotask(()=>window.inkQuiz(answer,m.id,animal,animals));const table=add(answer,'table');
  for(const [j,txt] of [['','古图|Print|古図','动画|Animation|アニメ'],...parts.map((p,i)=>[p,animal[4+i],v[rows[chosen].codes[i]]])].entries()){
   const r=add(table,'tr',j===basis+1?'marked':'');txt.forEach((s,i)=>add(r,j&&i?'td':'th','',s))
  }
  add(answer,'p','','古图用衣褶和线条提示动势，动画可以前后回放。相似之处取决于你选择的部位，不能据此推断直接传承。|Folds and outlines suggest motion in a print. A film shows transitions. Similarity depends on the feature chosen and cannot establish direct transmission.|古図では衣のひだや輪郭が動きを示し、動画では前後を確認できます。似ている点だけで直接の伝承は断定できません。')
 },'solid');
 focus(0);select(0);return select
}
function refresh(){
 session?.abort();session=new AbortController();const signal=session.signal;
 const on=(node,type,fn)=>node?.addEventListener(type,fn,{signal});
 const m=mov.find(x=>x.video===film.getAttribute('src'));root.replaceChildren();if(!m)return;
 const rows=frames.filter(x=>x.id===m.id),idx=Number(m.id.slice(1))-1,animal=m.id.startsWith('F')?animals[idx]:null;
 const tone=animal?.[1]||'#214f43';root.style.setProperty('--tone',tone);
 if(practice)booklet(m,idx,animal);
 const head=add(root,'div','flow-head');
 if(animal){const portrait=add(head,'span','flow-animal');portrait.style.backgroundPosition=animal[2]}
 const name=add(head,'div');
 add(name,'small','',local(practice?'03　数字动作长卷|03　Movement scroll|03　動作絵巻':'数字武术长卷|Martial arts scroll|武術絵巻','　/　',m.id));
 const title=add(name,'h3','serif');add(title,'span','',m.title);if(animal)add(title,'span','',local(' · ',animal[0]));
 const expand=btn(head,'展开全卷|Show all|全体表示',()=>{
  const all=strip.classList.toggle('full');expand.setAttribute('aria-expanded',String(all));
  label(expand,all?'收起长卷|Collapse|閉じる':'展开全卷|Show all|全体表示');reveal()
 });
 expand.setAttribute('aria-expanded','false');
 const strip=add(root,'div','flow-strip');strip.id='frame-strip';expand.setAttribute('aria-controls',strip.id);
 const nodes=rows.map((r,i)=>{
  const b=btn(strip,'',()=>pick(i),'flow-frame');
  img(b,r.image);add(b,'em','',num(i+1));add(b,'strong','serif',v[r.codes[r.focus]]);add(b,'small','',r.time+' s');return b
 });
 const desk=add(root,'div','flow-desk');
 const monitor=add(desk,'div','flow-monitor');
 const canvas=add(monitor,'canvas');canvas.width=480;canvas.height=384;
 const ctx=canvas.getContext('2d'),clock=add(monitor,'small');
 const tools=add(desk,'div','flow-tools');
 const controls=line(tools);
 const back=btn(controls,'← 上一帧|← Prev|← 前へ',()=>pick(cur-1));
 const play=btn(controls,'播放|Play|再生',()=>{if(film.paused)start();else film.pause()},'solid');
 const next=btn(controls,'下一帧 →|Next →|次へ →',()=>pick(cur+1));
 const rate=add(controls,'select','flow-rate');rate.setAttribute('aria-label','倍速 / Speed');
 const speed=by('demo-speed')||by('playback-rate');
 for(const n of [.25,.5,.75,1])rate.add(new Option(n+'×',n));
 rate.value=speed?.value||'1';rate.onchange=()=>{film.playbackRate=Number(rate.value);if(speed)speed.value=rate.value};
 on(film,'ratechange',()=>{if([.25,.5,.75,1].includes(film.playbackRate)){rate.value=film.playbackRate;if(speed)speed.value=rate.value}});
 btn(controls,'放大 ↗|Enlarge ↗|拡大 ↗',()=>zoom(rows[cur].image,v[rows[cur].codes[rows[cur].focus]]),'flow-enlarge');
 const loop=line(tools);loop.classList.add('flow-loop');
 function endpoint(t,i){
  const l=add(loop,'label');add(l,'span','',t);const s=add(l,'select');
  rows.forEach((r,n)=>s.add(new Option(num(n+1)+' · '+r.time+'s',n)));s.value=i;
  return s
 }
 const from=endpoint('从|From|始点',0),to=endpoint('到|To|終点',rows.length-1);
 const repeat=btn(loop,'循环片段|Loop range|区間再生',()=>{if(ab)stop();else{if(watch)setLoop(false);ab=true;if(practice){by('demo-loop').checked=false;film.loop=false}film.currentTime=rows[+from.value].time;updateLoop();start()}});
 let ab=false,cur=-1,raf=0,selectPair,queued=null,captureAt=null;
 function updateLoop(){
  label(repeat,ab?'结束循环|End loop|解除':'循环片段|Loop range|区間再生');repeat.setAttribute('aria-pressed',String(ab));
  repeat.disabled=film.readyState<1;
  [...from.options].forEach(o=>o.disabled=+o.value>=+to.value);
  [...to.options].forEach(o=>o.disabled=+o.value<=+from.value)
 }
 function stop(){ab=false;updateLoop()}
 from.onchange=to.onchange=stop;
 on(by('demo-loop'),'change',stop);on(by('demo-restart'),'click',stop);
 const note=add(tools,'div','flow-current'),stamp=add(note,'strong','serif'),copy=add(note,'span');
 const ref=practice&&!animal?btn(note,'用此帧对照|Use as reference|比較に使う',()=>{
  if(rows[cur].codes[2]==='bm'){
   const nearest=rows.filter(r=>r.codes[2]!=='bm').sort((a,b)=>Math.abs(a.time-rows[cur].time)-Math.abs(b.time-rows[cur].time))[0];
   pick(rows.indexOf(nearest));return
  }
  pick(cur);captureAt=rows[cur].time;capture()
 },'solid'):null;
 function capture(){
  if(captureAt===null||film.readyState<2||film.seeking||Math.abs(film.currentTime-captureAt)>.04)return;
  captureAt=null;by('capture-reference').click();by('pose-region').scrollIntoView({block:'start'})
 }
 const footer=line(root);footer.classList.add('flow-foot');
 if(practice){
  const list=group().actions;
  const change=i=>{actionId=list[i].id;renderAction();by('steps-region').scrollIntoView({block:'start'})};
  btn(footer,'← 上一式|← Previous form|← 前の式',()=>change(idx-1)).disabled=!idx;
  if(animal){selectPair=challenge(m,animal,rows,pick);link(footer,'古画动起来 ↓|Compare with print ↓|古図と比較 ↓','#match')}
  btn(footer,'下一式 →|Next form →|次の式 →',()=>change(idx+1)).disabled=idx===list.length-1;
 }
 if(historyPage){
  btn(footer,'查看古今定格 ↑|View comparison ↑|比較を見る ↑',()=>{pick(cur);document.querySelector('.compare-grid').scrollIntoView({block:'start'})})
 }
 link(footer,'数据与方法 ↗|Data & methods ↗|データと方法 ↗','about.html#flow-method');
 let lastPaint=-1;
 function preview(){
  if(cur<0||signal.aborted)return;
  const live=(!film.paused||film.currentTime>0)&&film.readyState>=2&&!film.seeking&&queued===null;
  const im=live?film:nodes[cur].firstElementChild;
  const w=live?film.videoWidth:im.naturalWidth,h=live?film.videoHeight:im.naturalHeight;
  if(!w||!h)return;
  const t=live?film.currentTime:rows[cur].time;
  if(live&&lastPaint===t)return;
  lastPaint=live?t:-1;
  const scale=Math.min(canvas.width/w,canvas.height/h);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(im,(canvas.width-w*scale)/2,(canvas.height-h*scale)/2,w*scale,h*scale);
  clock.textContent=t.toFixed(2)+' s'
 }
 nodes.forEach(b=>on(b.firstElementChild,'load',preview));on(film,'loadeddata',preview);
 function reveal(){
  const b=nodes[cur];if(!b||strip.classList.contains('full'))return;
  const offset=b.getBoundingClientRect().left-strip.getBoundingClientRect().left;
  if(offset<0||offset+b.offsetWidth>strip.clientWidth)strip.scrollLeft+=offset-(strip.clientWidth-b.offsetWidth)/2
 }
 function highlight(i){
  if(cur===i)return;cur=i;
  nodes.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));back.disabled=i===0;next.disabled=i===nodes.length-1;
  const r=rows[i];label(stamp,local(num(i+1),' · ',parts[r.focus]));
  const [a,b,c]=r.codes.map(k=>v[k]);label(copy,local(a,'，| · |、',b,'，| · |、',c));
  if(ref)label(ref,r.codes[2]==='bm'?'改选全身帧|Find full view|全身の場面へ':'用此帧对照|Use as reference|比較に使う');
 
  reveal();preview()
 }
 function pick(i){
  if(i<0||i>=rows.length)return;lastPaint=-1;
  stop();if(watch)setLoop(false);if(practice)hasPickedFrame=true;
  captureAt=null;film.pause();queued=i;highlight(i);selectPair?.(i);
  if(historyPage)resetObservation();
  if(film.readyState>=1){film.currentTime=rows[i].time;queued=null}preview()
 }
 function start(){film.play().catch(e=>{if(e.name!=='AbortError')stop()})}
 function sync(){
  if(signal.aborted||queued!==null)return;
  preview();const t=film.currentTime;
  if(ab&&!film.paused&&!film.seeking&&(t>=rows[+to.value].time||t<rows[+from.value].time-.01)){film.currentTime=rows[+from.value].time;highlight(+from.value);return}
  highlight(Math.max(0,rows.findLastIndex(r=>r.time<=t+.0001)))
 }
 function tick(){sync();if(!signal.aborted&&!film.paused)raf=requestAnimationFrame(tick)}
 function state(){
  cancelAnimationFrame(raf);label(play,film.paused?'播放|Play|再生':'暂停|Pause|一時停止');tick()
 }
 on(film,'play',state);on(film,'pause',state);on(film,'seeked',sync);on(film,'timeupdate',sync);
 on(film,'loadedmetadata',()=>{updateLoop();if(queued!==null){film.currentTime=rows[queued].time;queued=null}});
 on(film,'loadeddata',capture);on(film,'seeked',capture);
 signal.onabort=()=>cancelAnimationFrame(raf);
 updateLoop();highlight(0);
 if(practice){
  const url=new URL(location.href);url.searchParams.set('group',groupId);url.searchParams.set('action',actionId);url.searchParams.delete('frame');
  try{history.replaceState(null,'',url)}catch{}
 }
 window.stopScrollLoop=stop;
}
const requestedFrame=Number(new URLSearchParams(location.search).get('frame'));
window.refreshFlow=refresh;refresh();
if(requestedFrame>=1)root.querySelectorAll('.flow-frame')[requestedFrame-1]?.click();
})();
