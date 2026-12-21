// Study activities share stable answer IDs across languages and pages.
(()=>{
'use strict';
const page=location.pathname.split('/').pop().split('.')[0], find=s=>document.querySelector(s);
const key='wushu-study-v2', langs=['zh','en','ja'];
let db={}, local=true;
try{const v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object'&&!Array.isArray(v))db=v}catch{local=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{local=false}};
const t=x=>String(x).includes('|')?String(x).split('|')[langs.indexOf(WushuI18n.language)]:WushuI18n.translate(String(x));
function node(parent,tag,label,cls){
 const e=document.createElement(tag);if(cls)e.className=cls;if(label!=null){e.dataset.word=label;e.textContent=t(label)}parent.append(e);return e
}
function btn(p,l,fn,c=''){let e=node(p,'button',l,c);e.type='button';e.onclick=fn;return e}
function link(p,l,url){let a=node(p,'a',l);a.href=url;if(url.includes('.pdf')||url.startsWith('http')){a.target='_blank';a.rel='noopener'}return a}
const grid=(p,c='')=>node(p,'div',null,'study-grid '+c),row=p=>node(p,'div',null,'study-row');
const shuffle=xs=>{let a=[...xs];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const root=document.createElement('section');root.className='study';root.dataset.i18nIgnore='';root.id='study';
const names={history:'武脉探案|Investigating sources|史料を探る',watch:'观影识武|Reading movement|演武を読み解く',practice:'导引研习|Daoyin workshop|導引を学ぶ',reflection:'武道问心|Martial ethics|武の心を問う'};
const levels=['入门 · 识其名|Foundations|入門・名称','进阶 · 明其理|Analysis|応用・理解','研思 · 辨其义|Inquiry|探究・考察'];
const han='assets/image/img_han_daoyintu_full.jpg',book='assets/image/img_qing_wanshouxianshu_',animal=['tiger','deer','bear','ape','bird'],animals=['虎戏','鹿戏','熊戏','猿戏','鸟戏'];
function picture(p,src,l){let b=btn(p,null,()=>{let d=node(document.body,'dialog',null,'study-dialog');d.dataset.i18nIgnore='';btn(d,'关闭 ×|Close ×|閉じる ×',()=>d.close());node(d,'img').src=src;d.onclose=()=>d.remove();d.showModal()},'study-img');let i=node(b,'img');i.src=src;i.alt='';node(b,'span',l||'放大查看|Enlarge|拡大');return b}
function film(p,src){let v=node(p,'video');v.controls=true;v.preload='metadata';v.playsInline=true;const c=Object.values(WushuClips).find(c=>c.src===src);if(c)v.poster=c.poster;v.src=src;return v}
let deck=[],pos=0,body,nav,topic;
function add(id,level,label,draw){deck.push({id,level,label,draw})}
function render(){
 root.querySelectorAll('video').forEach(v=>v.pause());root.replaceChildren();
 let head=row(root);node(head,'h2',names[page],'serif');node(head,'small',page==='history'?(pos+1)+' / '+deck.length:topic);
 const museum=a=>a.id.startsWith('museum-');
 if(page==='history'){
  const groups=row(root);
  groups.classList.add('study-tabs','case-groups');
  [topic,'馆藏研判|Museum studies|収蔵品の分析'].forEach((title,k)=>{
   const first=deck.findIndex(a=>museum(a)===!!k);
   const button=btn(groups,title,()=>{if(museum(deck[pos])!==!!k){pos=first;render()}});
   button.setAttribute('aria-pressed',museum(deck[pos])===!!k);
  });

 }
 nav=row(root);nav.classList.add('study-tabs');
 deck.forEach((a,i)=>{let b=btn(nav,null,()=>{pos=i;render()});b.hidden=museum(a)!==museum(deck[pos]);node(b,'span',String(i+1).padStart(2,'0')+(db[a.id]?.ok?' ✓ ': ' · '));node(b,'span',a.label);b.setAttribute('aria-pressed',i===pos)});
 body=node(root,'div',null,'study-body');let a=deck[pos];node(body,'small',levels[a.level]);a.draw(body);
 if(!local)node(body,'p','浏览器存储不可用，本次记录仅保留在页面内。|Storage unavailable. Records last for this page only.|保存できないためこのページのみで記録します。')
}
function finish(p,ok,ex,extra,answer){
 let a=deck[pos],old=db[a.id]||{};db[a.id]={...old,first:old.first??ok,ok,answer,attempts:(old.attempts||0)+1,label:a.label,topic:a.id.startsWith('museum-')?'馆藏研判|Museum studies|収蔵品の分析':topic,href:page+'.html?'+new URLSearchParams({study:a.id,...(page==='practice'?{group:groupId,action:actionId}:page==='watch'?{id:item.id}:{})})+'#'+root.id};save();
 nav.children[pos].firstChild.dataset.word=nav.children[pos].firstChild.textContent=String(pos+1).padStart(2,'0')+(ok?' ✓ ':' · ');
 let box=node(p,'div',null,'study-result');box.setAttribute('role','status');
 node(box,'strong',ok?'回答正确 · 知识卡|Correct · Reading notes|正解・学びのメモ':'再看一处线索 · 解析|Review the evidence|解説を確認');node(box,'p',ex);extra?.(box);
 let r=row(box);btn(r,'重新作答|Try again|再挑戦',render);
 function star(){let b=btn(r,db[a.id].star?'已收藏 · 取消|Saved · Remove|保存済み・解除':'收藏本条知识|Bookmark|保存',()=>{db[a.id].star=!db[a.id].star;save();b.remove();star();report()})}star();
 if(pos+1<deck.length)btn(r,'下一题 →|Next →|次の問題 →',()=>{pos++;render();root.scrollIntoView()},'primary');
 if(!local)node(box,'p','未能保存到本机|Could not save locally|保存できませんでした');
 report()
}
function quiz(id,lv,label,q,opts,correct,ex,media,extra){
 add(id,lv,label,p=>{
 node(p,'h3',q);media?.(p);let selected=-1,buttons=[],list=grid(p,'answers');
 const submit=btn(p,'提交判断|Submit|回答する',()=>{
 buttons.forEach((b,i)=>{b.disabled=true;if(i===correct)b.classList.add('right');else if(i===selected)b.classList.add('wrong')});submit.remove();
 finish(p,selected===correct,'答案 '+ 'ABCD'[correct]+' · '+ex.split('|')[0]+'|Answer '+ 'ABCD'[correct]+' · '+ex.split('|')[1]+'|正解 '+ 'ABCD'[correct]+' · '+ex.split('|')[2],extra,opts[selected])
 },'primary');submit.disabled=true;
 opts.forEach((l,i)=>{let b=btn(list,null,()=>{selected=i;buttons.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));submit.disabled=false});node(b,'b','ABCD'[i]);node(b,'span',l);buttons.push(b)})
 })
}
function order(id,lv,title,q,labels,imgs,ex,extra){
 add(id,lv,title,p=>{node(p,'h3',q);node(p,'p','依次点击排出顺序，点已选项可撤回。|Select in order. Tap a selection to undo it.|順番に選び、選択済みの項目を押すと取り消せます。');
 let ids=labels.map((_,i)=>i),mix=shuffle(ids),picked=[];if(ids.length>2&&mix.every((x,i)=>x===i))mix.reverse();
 // Use the same native-aspect stills as the watch page.
 let frames=[];
 if(id.startsWith('v2-')){
  frames=item.cues.map(c=>{
   const image=document.createElement('img');
   image.src=c.img;image.alt='';image.style.objectFit='contain';return image
  });
 }
 let pool=grid(p,'tiles'),out=row(p),submit=btn(p,'核对顺序|Check order|順序を確認',()=>{
 let ok=picked.every((x,i)=>x===i);pool.remove();submit.remove();let line=grid(p,'tiles');ids.forEach(i=>{let a=node(line,'div');if(frames[i])a.append(frames[i]);if(imgs)picture(a,imgs[i],labels[i]);else node(a,'strong',labels[i])});
 out.querySelectorAll('button').forEach(b=>b.disabled=true);finish(p,ok,ex,extra,picked.map(i=>labels[i]))},'primary');
 function refresh(){pool.replaceChildren();out.replaceChildren();mix.forEach(i=>{let b=btn(pool,null,()=>{picked.push(i);refresh()});if(frames[i])b.append(frames[i]);if(imgs)node(b,'img').src=imgs[i];node(b,'span',labels[i]);b.disabled=picked.includes(i)});picked.forEach((i,j)=>{let b=btn(out,null,()=>{if(!pool.isConnected)return;picked.splice(j,1);refresh()});node(b,'b',j+1+' · ');node(b,'span',labels[i])});submit.disabled=picked.length!==labels.length}refresh()})
}
function match(id,lv,title,q,labels,imgs,choices,ex,extra){
 add(id,lv,title,p=>{node(p,'h3',q);let ids=labels.map((_,i)=>i),mix=shuffle(ids),options=shuffle(ids),picked={};
 let list=node(p,'div',null,id==='w-pose'?'pairs pose-pairs':'pairs');mix.forEach((i,j)=>{let r=row(list);if(imgs)picture(r,imgs[i],'0'+(j+1)+' ↗');else node(r,'strong',labels[i]);let s=node(r,'select');s.setAttribute('aria-label',String(j+1));node(s,'option','请选择|Choose|選択').value='';options.forEach(k=>node(s,'option',choices[k]).value=k);if(id==='w-pose'){
 const im=r.querySelector('img'),crop=document.createElement('span');crop.className='figure-detail';im.replaceWith(crop);crop.append(im);
 const field=node(r,'div',null,'pose-choice');field.append(s);let read=node(field,'p');
 s.addEventListener('change',()=>{read.replaceChildren();if(s.value!=='')node(read,'span',choices[s.value])});
 }
 s.onchange=()=>{picked[i]=s.value;submit.disabled=ids.some(k=>!picked[k])||new Set(Object.values(picked)).size!==ids.length}});
 node(p,'p','每项只能用一次，全部配对后提交。|Use each answer once before submitting.|各選択肢を一度ずつ使ってください。');
 let submit=btn(p,'核对配对|Check pairs|照合する',()=>{submit.remove();mix.forEach((i,j)=>{let r=list.children[j];r.querySelector('select').disabled=true;node(r,'b',+picked[i]===i?'✓':'✗');node(r,'span',id==='w-pose'?choices[i].split('|').map((v,k)=>(animals[i].split('|')[k]||t(animals[i]))+' · '+v).join('|'):choices[i])});finish(p,ids.every(i=>+picked[i]===i),ex,extra,ids.map(i=>choices[picked[i]]))},'primary');submit.disabled=true})
}
function museumCases(){
 function task(id,lv,label,ids,q,opts,correct,ex){
  const items=ids.split(' ').map(byId);
  const choices=shuffle(opts); quiz('museum-'+id,lv,label,q,choices,choices.indexOf(opts[correct]),ex,p=>{
   const g=grid(p,items.length===4?'tiles':items.length===3?'three':'');
   items.forEach(r=>picture(g,r.img,r.title));
  },p=>{
   const links=row(p);
   items.forEach(r=>link(links,r.title+' · '+r.date,'history.html?record='+encodeURIComponent(r.id)+'#record-title'));
  });
 }
 task('units',0,'剑与鞘|Sword & scabbard|剣と鞘','dp230567 1995.246',
 '按馆藏条目统计，“有鞘剑”和“匕首与鞘”合计应录入几条？|How many catalogue entries do these two sets represent?|所蔵記録を単位にすると、合計何件？',
 ['四条，兵刃与鞘分别计数|Four, counting parts|刃と鞘を分けて4件','两条，按各自的馆藏编号计数|Two, by catalogue ID|登録番号ごとに計2件','一条，都带有鞘|One, both have sheaths|鞘付きなので1件'],1,
 '两馆各著录一条。研究器物构成时，可以在每条之下另记兵刃和鞘，避免把部件数当成馆藏条目数。|Each museum lists one entry. Record components separately within each entry.|各館に1件ずつ。刃と鞘は各記録の内訳にします。');
 task('tips',1,'三尖一器|Counting points|三尖の数え方','1955.665 1955.664 1955.666 1915.619',
 '这四条记录中，定名为“三尖矛”的占比是多少？|What share of these entries are labelled three-pointed spears?|三尖の矛と記された資料の割合は？',
 ['3/4','1/3','1/4'],2,
 '三尖描述一件器物的形态。四条记录中只有一条定名为三尖矛，占 25%。这个比例只适用于眼前的样本。|Three points belong to one object. One of four entries qualifies, only in this sample.|三つの先端で1件。ここでの4件のうち1件、25％です。');
 task('ge',1,'戈形辨名|Reading labels|戈の名称','1983.2 1972.155 1937.25 1952.580',
 '只按这四条定名编码，明确标出礼仪或佩饰属性的有几条？|How many labels explicitly name ritual or ornamental roles?|名称に儀礼または装身の性格が明記されたものは？',
 ['两条|Two|2件','三条|Three|3件','四条|Four|4件'],0,
 '兽面纹礼仪戈与戈形佩饰符合条件。另两件仅标作“戈”，用途仍需结合出土环境等材料判断。|The ceremonial ge and pendant qualify. The other two names alone do not establish use.|儀礼用の戈と佩飾の2件。他の2件は名称だけで用途を断定できません。');
 task('hunt',1,'猎景入画|Hunting scenes|狩猟の図像','1975.62 dp233342 dp233329',
 '按“承载射猎图像的作品”计数，下列哪种分组保留了载体差异？|How should works showing hunts be grouped by medium?|狩猟図を載せる媒体の違いをどう分類する？',
 ['三幅画|Three paintings|絵画3点','一件壶、两幅画|One vessel and two paintings|壺1点と絵画2点','三件弓箭实物|Three actual bows|弓の実物3点'],1,
 '壶上的纹饰与两幅清代绘画都能提供射猎图像。比较表现手法时，还要考虑器表曲面与平面构图的差异。|Compare the curved surface of the vessel with the two flat paintings.|壺の曲面の文様と清代の絵画2点では構図の条件が異なります。');
 task('bows',0,'弓的归属|Ownership|弓の来歴','dp233091 dp228830',
 '仅凭定名，哪一件可以标注为乾隆帝御用？|Which title explicitly names imperial use by Qianlong?|名称から乾隆帝御用と分かるのは？',
 ['两件都是|Both|両方','仅木黑牛角金桃皮弓|Only the black horn bow|黒牛角の弓のみ','仅木吉庆锦纹桦皮乾隆帝御用弓|Only the birch-bark bow naming Qianlong|乾隆帝御用とある樺皮の弓のみ'],2,
 '“乾隆帝御用”指向具体使用者。另一件的清代断代只能提供时代信息，不能据此确定主人。|A Qing date alone cannot identify an owner.|清代という年代だけでは使用者を特定できません。');
 task('blades',0,'同式异名|Two sabres|二振りの腰刀','dp234709 dp247436',
 '两件腰刀定名中的哪组词最能区分它们？|Which words distinguish the two sabres?|二振りの名称で異なる部分は？',
 ['孔纯、寒锋|Kongchun and Hanfeng|孔純と寒鋒','玉柄、玉柄|Jade hilts|玉柄','金桃皮鞘、金桃皮鞘|Matching scabbard terms|金桃皮鞘'],0,
 '两件都以“玉柄金桃皮鞘”开头。检索可用共同特征，区分具体藏品则应保留专名和编号。|Shared terms aid search. Keep distinct names and IDs for identification.|共通語で検索し、固有名と番号で個体を識別します。');
 task('dates',1,'三剑断代|Dating swords|剣の年代','1992.393 dp230196 1915.232',
 '按馆藏断代从早到晚，哪一组顺序正确？|Which sequence runs from earliest to latest?|年代の古い順は？',
 ['汉代剑 → 越王剑 → 清代小剑|Han → Yue → Qing|漢 → 越 → 清','越王剑 → 汉代剑 → 清代小剑|Yue → Han → Qing|越 → 漢 → 清','清代小剑 → 汉代剑 → 越王剑|Qing → Han → Yue|清 → 漢 → 越'],1,
 '越王者旨於赐剑属春秋后期，随后是汉代剑、清代小剑。馆藏编号中的年份不能代替器物断代。|Late Spring and Autumn precedes Han, then Qing. Accession numbers do not date manufacture.|春秋後期、漢、清の順。登録番号を製作年代と混同しないようにします。');
 task('armor',1,'甲与像|Armour in art|甲冑と像','1915.626 1958.335 1918.560',
 '研究武士形象中的甲胄表现，按题名应先选哪些材料？|Which titles identify depictions of armoured warriors?|甲冑を着た武士の表現を調べる資料は？',
 ['只选礼仪服饰|The ceremonial garment only|礼服のみ','三件都当作出土甲胄|All three as excavated armour|すべて出土甲冑','金属甲与皮甲武士形象|Both warrior figures|金属甲と革甲の武士像'],2,
 '两件武士形象可比较甲胄的视觉表现。礼仪服饰可另作服饰研究，不能把三者都计为甲胄实物。|Both figures show armour. A garment and two figures are not three suits of armour.|武士像2件は甲冑表現の資料です。礼服とは区別します。');
 task('figures',2,'人物与剑|Figure studies|人物と剣','1938.12 1918.544 1964.193',
 '要判断三件人物作品中是否出现剑，怎样标注便于复核？|How can sword presence be documented reliably?|剣の有無を検証できる記録方法は？',
 ['逐件核图，记录可见位置，遮挡处标为不明|Check each image, note location and flag uncertainty|各図の位置を記録し、不明も区別','按人物身份推定都持剑|Infer from identity alone|身分だけで推定','题名不含剑就记作无剑|Use title absence as proof|題名に剣がなければ無し'],0,
 '“持剑人物”直接点明器械，另两件以人物命名。核图时要区分“未见”“看不清”和“题名未提”。|Separate what is absent, unclear or simply unnamed.|見当たらない場合、判別不能、題名での省略を区別します。');
 task('sample',2,'样本边界|Sample limits|標本の範囲','dp233091 dp234709 dp247436',
 '这组三件清宫武备中有两件腰刀，可以得出什么结论？|Two of these three items are sabres. What follows?|3件中2件が腰刀です。何が言える？',
 ['清军三分之二的人佩刀|Two thirds of Qing troops wore sabres|清軍の3分の2が帯刀','本组条目中腰刀占三分之二|Sabres make up two thirds of this selection|この3件では腰刀が3分の2','清宫所有武备中腰刀占三分之二|Two thirds of all palace arms were sabres|清宮武具全体の3分の2が腰刀'],1,
 '这里只选了一张弓、两件腰刀。要估计整个馆藏的构成，还需明确收录范围、抽样方式和重复条目的处理办法。|One bow and two sabres describe this selection only. Broader claims require a sampling plan.|弓1件と腰刀2件の比率です。全体を論じるには抽出方法の検討が必要です。');
}

function historyDeck(){
 topic='图像与年代|Images and dates|図像と年代';
 const labels=['马王堆《导引图》','棍术技击图漆盘|Lacquer plate|漆盤','棍术泥俑|Clay figurine|泥人形','拳术纹青花瓷壶|Porcelain pot|青花磁器壺'],imgs=[han,...['dongwu','tang','porcelain'].map(i=>byId(i).img)];
 quiz('h1',0,'读图|Read|図を読む','马王堆《导引图》主要记录哪类身体实践？|Which practice does the Mawangdui chart primarily document?|馬王堆の図が主に記録した身体活動は？',['军旅训练|Military drills|軍事訓練','养生导引|Daoyin exercises|養生導引','宫廷礼舞|Court dance|宮廷舞踊','百戏竞技|Acrobatic contests|曲芸競技'],1,'西汉图中人物各自屈伸，部分姿态借用动物意象。辨读时结合题记与出土背景，区分导引练习和集体表演。|Individuals stretch and bend in this Western Han chart. Some evoke animals. Captions and archaeological context help distinguish daoyin from group performance.|西漢の図には個々の屈伸や動物を思わせる姿が見られます。題記や出土背景も合わせて導引と集団演技を区別します。',p=>picture(p,han,labels[0]),p=>{picture(p,han,'查看古籍原图|View original|原図を見る');link(p,'返回历史节点|Return to source|史料に戻る','history.html?record=daoyin#record-title')});
 order('h2',1,'年代排序|Timeline|年代順','将四件材料从早到晚排列|Arrange the four sources from earliest to latest|四つの史料を古い順に並べる',labels,imgs,'西汉 · 帛画记录导引 → 东吴 · 漆盘表现双人活动 → 唐 · 泥俑凝固人物姿态 → 清 · 瓷器纹饰展现拳术。年代顺序有助于考察不同媒介怎样表现身体。|Western Han silk chart → Eastern Wu paired scene on lacquer → Tang clay figure → Qing boxing motifs on porcelain. Each medium frames movement differently.|西漢の帛画 → 東呉の漆盤の二人像 → 唐の泥人形 → 清の磁器の拳術文様。媒体による表現の違いを比べます。',p=>{[ '西汉|Western Han|西漢','东吴|Eastern Wu|東呉','唐','清'].forEach((a,i)=>{let cell=p.previousElementSibling.children[i];cell.prepend(node(cell,'b',a))})});
 match('h3',1,'史料配对|Source pairs|史料照合','为每件材料选择最适合研究的问题|Match each object to a research question|各史料に合う研究課題を選ぶ',labels,imgs,['平面上多种姿态如何排列？|How are poses arranged on a flat sheet?|平面上の姿勢の配置は？','盘心怎样安排两人关系？|How are two figures placed in a dish?|盤の中央の二人の関係は？','立体人物如何表现姿态？|How does sculpture capture posture?|立体像は姿勢をどう示すか？','曲面纹饰如何组织拳姿？|How are poses arranged on a curved vessel?|曲面に拳の姿をどう配すか？'],'先辨载体，再确定观察单位。平面、盘心、立体与曲面限制了可见范围。|The medium defines what is visible and what can be counted.|平面、盤面、立体、曲面によって観察できる範囲が異なります。');
 quiz('h4',2,'三证合读|Three sources|三資料を読む','并读三份材料，哪项结论可由现有证据支持？|Which claim do these three sources support?|三つの資料から裏付けられるのは？',['不同年代可见动物意象，表达媒介有别|Animal imagery recurs across media and periods|時代や媒体を越えて動物のイメージが見られる','清代仅改名，完整保留了汉代的编排|Qing editors only renamed the Han sequence|清代は漢代の順序を維持し名称だけ変えた','图像传授在先，口授始于近代|Oral teaching began in modern times|口伝は近代に始まった','两份古籍足以确定现代演示的顺序|Both old sources establish the modern sequence|古い二資料で現代の順序を確定できる'],0,'A 可比较动物意象与媒介。B 缺少历代版本衔接。C 图像留存不能给口授定年。D 单幅姿态缺少前后次序，虎戏动画为当代创作。|A compares imagery and media. B lacks intervening editions. C surviving images cannot date oral teaching. D still poses lack sequence and the animation is a modern interpretation.|Aは動物表現と媒体の比較。Bは中間の版本が不足。Cは図から口伝の開始を特定できません。Dは順序が不明で、映像は現代の創作です。',p=>{let r=grid(p,'three');picture(r,han,labels[0]);picture(r,book+'tiger.png','《万寿仙书》虎戏图|Qing Tiger image|清の虎戯図');let a=node(r,'div');film(a,WushuClips.vid_wuqin_01_huxi.src);node(a,'p','虎戏 · AI 卡通演示|Tiger · AI animation|虎戯・AIアニメ')})
 addHanResearch();
 museumCases();
}
const excerpts=['低头捻拳','转头顾尾','左右摆脚','一只脚','如鸟飞'];
const gloss=['低头与握拳表现虎的威势。|Lowered head and clenched fists evoke a tiger’s power.|頭と拳で虎の威勢を表します。','回头望向身后，借鹿回顾表现转向。|Looking back evokes a deer turning.|振り返る鹿の姿を表します。','留意左右摆动与熊的体态。|Side-to-side shifts evoke a bear.|左右の揺れと熊の姿に注目します。','一脚抬起，借支撑变化写猿的轻捷。|A raised foot suggests the ape’s agility.|片足を上げて猿の身軽さを示します。','借飞翔形容展翅的形态。|Flight evokes spreading wings.|飛翔を翼の広がりに重ねます。'];
function wuqin(){
 let imgs=animal.map(a=>book+a+'.png');
 const reveal=p=>{node(p,'p','《万寿仙书》节录 · 简体转写，释义为本项目导读。|Wanshou Xianshu • simplified excerpts and project readings.|『万寿仙書』抜粋・簡体字と本企画の解説。');
 animals.forEach((a,i)=>{let d=node(p,'details');node(d,'summary',a);let r=grid(d);picture(r,imgs[i],a);picture(r,book+animal[i]+'_text.png','原文页|Text page|本文');node(d,'b','「'+excerpts[i]+'」');node(d,'p',gloss[i]);link(d,'回看这一禽的动画|Watch this animal’s animation|この動物のアニメを見る','practice.html?group=wuqin&action='+animal[i]+'#demo-heading')})};
 match('w1',0,'识图寻禽|Identify|動物を当てる','第一轮 · 放大古图，匹配五禽名称|Round 1 · Match each figure to an animal|第1問・図と動物名を合わせる',animals,imgs,animals,'把人物的视线、手形和支撑姿态放在一起观察。展开下方条目查看原文。|Compare gaze, hands and support. Open each entry to read the text.|視線、手の形、支え方を比べ、各項目の本文を読みましょう。',reveal);
 const descriptions=[
 '上身前倾，头低垂，双手一起伸向前下方。|Leans forward, head down, both hands reaching low in front.|前傾して頭を下げ、両手を斜め前下方に伸ばす。',
 '双手垂在身前，头却转向一侧，目光越过肩头。|Hands hang in front while the head turns to look over a shoulder.|両手を前に下ろし、肩越しに振り返る。',
 '背部朝向画外，一臂向下伸，另一臂屈肘上举。|Back to the viewer, one arm reaches low, the other bends upward.|背を見せ、片腕を下げ、反対の肘を曲げて上げる。',
 '胸腹朝向画外，两臂斜向伸开，一高一低，双脚分得较远。|Chest visible, arms stretch diagonally apart at different heights, feet wide.|胸を見せ、両腕を斜め上下に伸ばし、足を広く開く。',
 '两手在头顶上方相合，双臂与侧弯的上身围出弧线。|Hands meet overhead, forming an arc with the side bend.|頭上で両手を合わせ、上体を横に曲げて弧を描く。'];
 match('w-pose',1,'观姿辨形|Read poses|姿勢を読む','第二题 · 放大观察，哪段描述最符合图中人物的姿态？|Which description best fits each figure? Tap to enlarge.|第2問・拡大して各人物の姿勢に合う説明を選びましょう。',animals,imgs,descriptions,'虎形与鹿形的双手都在低处，区别在于低头和回望。熊形与猿形的双臂都一高一低，试着再看人物露出的是胸口还是后背。鸟形的双手在头顶相合，上身侧弯。|Tiger and deer differ in gaze. Bear shows the back and ape the chest. Bird brings both hands together overhead.|虎と鹿は視線、熊と猿は背と胸の向きに注目。鳥は頭上で両手を合わせます。',p=>{let r=row(p);animals.forEach((a,i)=>picture(r,imgs[i],a))});
}
const features=[
'两手从腹前升到头顶上方|Both hands rise from the abdomen to overhead|両手が腹の前から頭上へ',
'屈膝开步与两臂左右分展|Bent knees and arms spreading sideways|膝を曲げ両腕を左右に開く',
'一手上举，另一手位置较低|One hand rises while the other stays low|片手が上がり反対の手は低い',
'头部转向侧后，双臂仍在低位|Head turns back, both arms remain low|頭を後方へ向け、両腕は低い',
'宽步屈膝，躯干由侧倾转向前俯|Wide bent stance, lateral tilt to forward lean|広く膝を曲げ側屈から前屈へ',
'两手由高处随俯身接近足部|Hands descend towards feet as torso folds|前屈して両手が足元へ',
'宽步屈膝，一侧拳向前伸出|Wide bent stance with one fist extending|膝を曲げ一方の拳を前へ',
'双足靠近，画面中躯干大致直立|Feet close and trunk nearly vertical|両足が近く上体はほぼ直立'];
function baduan(){
 const acts=groups[0].actions,i=acts.findIndex(x=>x.id===actionId),titles=acts.map(x=>x.title),m=media[acts[i].media];
 function sequence(p){let r=row(p);titles.forEach((a,j)=>node(r,j===i?'mark':'span',a))}
 let next=i===7?6:i+1,ids=shuffle([next,(next+2)%8,(next+4)%8,(next+6)%8]);
 quiz('b'+i+'a',0,'辨次序|Sequence|順序',i===7?'本站站式八段锦第八式之前是哪一式？|Which form precedes the eighth?|第八式の直前は？':'本站站式八段锦第'+(i+1)+'式之后是哪一式？|Which movement follows form '+(i+1)+' in this series?|本映像の第'+(i+1)+'式に続くのは？',ids.map(j=>titles[j]),ids.indexOf(next),'以下为本站站式八段锦次序，高亮为所选动作。口诀中的传统称谓保留了身体观念，不能由名称推断疗效。|The selected form is highlighted in this standing sequence. Traditional names express concepts, not clinical outcomes.|立式の順序と選択中の式です。名称は伝統的な身体観を示し、効能の証明にはなりません。',null,sequence);
 let orderIds=shuffle([i,(i+2)%8,(i+3)%8,(i+5)%8]);
 quiz('b'+i+'b',1,'读帧|Read frames|映像を読む','比较三个时刻，哪项最符合画面中可见的身体关系？|Which description best fits these three frames?|三つの場面に最も合う記述は？',orderIds.map(j=>features[j]),orderIds.indexOf(i),[
 '第三帧两手均高于头顶，区别于单举的一高一低。|Both hands rise above the head in frame 3, unlike a single lift.|第3場面では両手が頭より高く、単挙と異なります。',
 '第二帧的横向开合与第三帧的收回形成对照，不能只凭收势判断。|Compare the wide second frame with the return in the third.|第2場面の開きと第3場面の戻りを比べます。',
 '第二帧两手高度不同，上下相对是辨认单举的线索。|The hand heights differ in frame 2, a clue to the single lift.|第2場面で両手の高さが違います。',
 '第二帧面向有变化，观察头与肩线的关系，区分转头和躯干侧倾。|Compare face direction with shoulder line in frame 2 to distinguish turning from tilting.|第2場面で顔の向きと肩の線を比べ、回旋と側屈を区別します。',
 '第二、三帧下肢保持较宽支撑，躯干角度变化明显。|Frames 2 and 3 show a wide base with a changing trunk angle.|第2・3場面は広い支持面で上体の角度が変わります。',
 '第二帧上举、第三帧俯身。只截取上举一刻易与第一式混淆。|An overhead lift precedes the fold. Frame 2 alone resembles form one.|第2場面だけなら第一式に似ますが、第3場面は前屈です。',
 '首帧可见宽步屈膝。第二帧镜头推近，一侧拳在身前，第三帧双手收回。|The first frame shows a wide stance. The close-up shows one fist forward, then both hands return.|最初は両膝が曲がっています。次の近景で片方の拳が前に出て、最後に両手が戻ります。',
 '三个画面都接近直立。要核实起落次数，需要连续回看足跟，不能直接按式名计数。|All frames are upright. Review continuous heel motion to count rises rather than relying on the title.|直立した三場面です。回数は名称で決めず踵の連続映像で確認します。'][i],p=>{let r=grid(p,'three');m.steps.forEach(s=>{
 const f=window.ScrollData.frames.find(f=>f.id==='B0'+(i+1)&&f.time===s.time);
 picture(r,f.image,'0'+f.number+' · '+f.time+' s ↗')
})},p=>link(p,'回看六帧长卷|Review all six frames|六場面を見直す','#steps-region'));
 quiz('bcompare',2,'坐与立|Seated vs standing|坐式と立式','对照《万寿仙书》八段锦坐功与本站站式，哪项描述最准确？|What distinguishes the seated text and standing demonstration?|坐功の資料と立式映像の相違は？',['姿势基础与动作编排均有差别|Both posture and arrangement differ|姿勢と構成が異なる','各式顺序一致，仅口诀措辞变化|Same order with revised wording|順序は同じで口訣のみ異なる','式名相同，仅起始姿势不同|Same titles, different starting position|式名は同じで開始姿勢のみ異なる','以站姿为主，坐指结束后的休息|Both are standing with a seated rest|共に立式で坐は休息を指す'],0,'古页开篇为“闭目冥心坐”，还列出叩齿等内容。站式以双手托天开始。体位与具体项目都不同，共用名称并不保证逐式对应。|The text starts seated with closed eyes and mentions tapping teeth. The standing set starts with raising both hands. A shared title does not align individual forms.|古書は閉目して座り歯を鳴らす記述から、立式は両手を上げる動作から始まります。同名でも各式は対応しません。',p=>{let r=grid(p);picture(r,book+'baduanjin01.png','坐功文字页 1');film(r,WushuClips.vid_baduanjin_01_tuotian.src)});
 order('bseq',1,'排八式|All eight|八式を並べる','按本站站式视频的顺序排列八式|Order the eight standing forms|立式八つを映像順に並べる',titles,null,'先看开头的托天与开弓，再找最后的攒拳与七颠，用中间四式核对完整顺序。|Anchor the first and last pairs, then check the middle four.|最初と最後の二式を手掛かりに中央の四式を確認します。',sequence)
}
function addHanResearch(){
 const pics=p=>picture(p,han,'马王堆《导引图》');
 quiz('d1',0,'观察单位|Units|観察単位','统计画中屈身人物的比例，分母应选什么？|What denominator measures the share of bending figures among classifiable figures?|判別可能な人物のうち前屈した割合の分母は？',['全图题记数|All captions|題記数','可判断躯干姿态的人物数|Figures with readable trunk posture|上体を判別できる人数','所有手臂轮廓数|All arm outlines|腕の輪郭数','现代复原动作数|Modern reconstructions|現代の復元数'],1,'一人一条记录，另报无法判断的人数。把残损人物记成直立会压低屈身比例。|Record each person once. Report unknowns separately. Coding damage as upright biases the ratio down.|一人一件とし、不明は別記。欠損を直立とすると割合が低くなります。',pics,p=>btn(p,'换件文物试试 · 剑与鞘 →|Try counting museum entries →|剣と鞘で試す →',()=>{pos=deck.findIndex(a=>a.id==='museum-units');render();root.scrollIntoView()}));
 quiz('d2',1,'残损标注|Missing data|欠損','某人物手旁残损，无法确认是否持物，如何编码便于复核？|Damage obscures a hand. How should object presence be coded?|手元が欠損した人物の持物をどう記録しますか？',['无持物|Absent|なし','参照邻人填入|Copy neighbour|隣の像で補う','不明，附局部位置和原因|Unknown with location and reason|不明とし位置と理由を記録','从统计表删除该人物|Delete the figure|人物を削除'],2,'未见与确认没有含义不同。为“有、无、未知”分别编码，保留原图位置可供第二人复核。|Use present, absent and unknown codes. Keep coordinates for independent review.|有・無・不明を区別し、別の人が確認できるよう位置を残します。',pics);
 quiz('d3',2,'数字研究|Research|デジタル研究','比较全图不同身体姿态的分布，哪套标注方案最可复核？|Which scheme best supports replicable pose analysis?|姿勢分布を再検証できる方法は？',['以衣色划组推算运动强度|Infer intensity from clothing|衣色から強度を推定','人物编号，记录肢体方向、姿态与可见器物|Index figures and code orientation, pose and objects|人物番号と四肢の向き・姿勢・器物を記録','以现代功法名称代替姿态字段|Use modern exercise names as pose labels|現代の功法名で分類','合并数字补绘与原始图像后统计|Pool reconstructions with original traces|復元と原図を合算'],1,'编号让标注可以回到原图。衣色不能直接测量强度，现代名称会预设分类，补绘应分层记录。|IDs link observations to the source. Colour cannot measure effort. Modern names impose categories. Keep reconstruction separate.|番号で原図に戻れます。色から強度は測れず、現代名は分類を先取りします。補筆は別層に記録します。',pics)
}
function watchDeck(){
 topic=item.name;
 const dual=p=>{let g=grid(p),v=['changquan','nanquan'].map(id=>{let a=node(g,'div');node(a,'strong',showcase.find(x=>x.id===id).name);let f=film(a,'assets/video/vid_ai_'+id+'.mp4');f.muted=true;return f});
 let c=row(p),pause=()=>v.forEach(x=>x.pause());let msg=node(p,'small');function sync(){if(Math.abs(v[0].currentTime-v[1].currentTime)>.16&&!v[1].seeking)v[1].currentTime=v[0].currentTime}
 v[0].ontimeupdate=()=>{if(!v[0].paused&&!v[1].paused)sync()};v.forEach(x=>x.onended=pause);
 btn(c,'同步播放|Play both|同時再生',async()=>{find('#performance-video').pause();if(v.some(x=>x.ended))v.forEach(x=>x.currentTime=0);sync();try{await Promise.all(v.map(x=>x.play()))}catch{pause();msg.textContent=t('请用播放器分别播放|Use individual controls|個別に再生してください')}});btn(c,'暂停|Pause|一時停止',pause);btn(c,'从头|Reset|先頭',()=>{pause();v.forEach(x=>x.currentTime=0)});for(let rate of [0.5,1])btn(c,rate+'×',()=>v.forEach(x=>x.playbackRate=rate));
 };
 let cues=item.cues;
 order('v2-'+item.id,0,'定格辨序|Frame order|場面の順序','对照原片，按出现次序排列两个观察时刻|Order these two observations as seen in the clip|映像に現れる順に二場面を並べる',cues.map(x=>x.title),null,'定格帮助辨认姿态，连续画面帮助判断过渡。以下时间以本站 AI 短片为准。|Still frames show poses, motion reveals transitions. Times refer only to this AI film.|静止画は姿勢、連続映像は移行を示します。時刻は本AI映像のものです。',p=>{cues.forEach(c=>{btn(p,c.time+' s ↗',()=>{seekPause(c.time);video.scrollIntoView({block:'center'})});node(p,'p',c.note)})});
 quiz('vstyle',1,'双片对读|Compare films|二本を比較','按代表性运动风格，哪组依次对应长拳和南拳？|Which pair describes Changquan then Nanquan?|長拳・南拳の順で代表的な特徴を選ぶ',[
 '紧凑沉实 ／ 舒展腾跃|Compact and grounded / expansive leaps|重厚で緊密 ／ 伸びやかな跳躍','舒展多变 ／ 步稳势烈|Expansive and varied / grounded and vigorous|伸びやかで多彩 ／ 安定し力強い','圆活匀缓 ／ 轻盈腾跃|Slow circles / light leaps|円滑で緩やか ／ 軽快な跳躍','低稳紧凑 ／ 圆转连绵|Low and compact / flowing circles|低く緊密 ／ 連続した円運動'],1,'长拳重舒展和节奏变化，南拳常见稳定步势与紧凑动作。A 将二者对调，C、D 混入太极拳的常见描述。这是风格概括，个别镜头可能例外。|Changquan favours reach and rhythmic contrast. Nanquan often appears compact and grounded. A reverses them. C and D mix in Taijiquan traits. Clips can vary.|長拳は伸びと緩急、南拳は安定と緊密さ。Aは逆、CとDは太極拳の特徴を含みます。個々の映像には例外があります。',dual,p=>{let r=row(p);link(r,'回看长拳|Changquan|長拳','watch.html?id=changquan');link(r,'回看南拳|Nanquan|南拳','watch.html?id=nanquan')});
 match('vpair',1,'风格匹配|Style pairs|特徴照合','将三种拳术与代表性审美特征配对|Match the three forms to their typical qualities|三拳種と特徴を合わせる',['长拳','南拳','太极拳'],null,['腾跃与开合的反差|Leaps and expansive contrasts|跳躍と開合の対比','步稳与短促节奏|Stable base and short accents|安定と短い拍子','圆转与虚实转换|Circular flow and weight shifts|円運動と虚実の転換'],'特征用于概括套路风格。分析一段具体影像时，仍需说明观察时段和镜头变化。|These describe styles. When analysing a film, specify the interval and cuts.|流派の概括と映像分析を区別し、時間帯とカットを明記します。');
 quiz('vrhythm',2,'节奏研究|Rhythm|リズム','比较两片动作节奏，如何减少剪辑对判断的干扰？|How can rhythm be compared with less editing bias?|編集の影響を抑えてリズムを比べるには？',['统计全片镜头总数|Count all cuts|カット総数','比较两个片尾的定格时长|Compare final holds|最後の静止時間','同速等长连续镜头内标记停顿与变速|Mark pauses and speed changes in equal uncut intervals at the same rate|同速・同時間の連続映像で停止と緩急を記録','比较同一秒人物的姿势幅度|Compare reach at one instant|同時刻の姿勢の大きさ'],2,'镜头数反映剪辑，片尾停顿只代表局部，单帧看不到速度变化。比较时统一播放速度，并区分身体停顿与剪辑切换。|Cuts describe editing, endings cover one phase, and one frame lacks speed. Use the same playback rate and mark cuts separately.|カット数は編集、終端は一部分、単一画像は速度を示しません。再生速度をそろえて編集点を別記します。',dual)
}
function culture(){
 topic='原典与非遗|Texts and heritage|古典と無形遺産';
 const docs=['luo_anxian_laozi_ziran_web','csb_zhigeweiwu_web','unesco_ich_convention_2003_zh','national_ich_list_2006','qunshu_zhiyao_lunyu_weilinggong_web'];
 function source(i,lv,label,q,opts,correct,ex,title){quiz('c'+i,lv,label,q,opts,correct,ex,null,p=>link(p,title,'assets/docs/'+docs[i]+'.pdf'))}
 source(0,0,'道法自然|Ziran|道法自然','《老子》“道法自然”中的“自然”更接近哪一层意思？|What does ziran mean in the Laozi passage above?|『老子』の「自然」に近い意味は？',['外在的山川与环境|Landscape and surroundings|外界の山河','事物自己如此的状态|Being so of itself|自ずからそうあること','模仿动物的形态|Imitation of animals|動物の模倣','人为设定的理想秩序|A designed ideal order|人為的な理想秩序'],1,'这里的“自然”可从“自己如此”理解。山川是现代常用义，仿生是动作形式，预设秩序强调外在安排。借此讨论导引时，应区分哲学解释和历史来源。|Ziran suggests being so of itself. Landscape is a modern sense, imitation a form, and design an external plan. A philosophical reading does not establish historical origins.|「自ずからそうある」の意。山河は現代的な用法、模倣は形、設計は外的な秩序。哲学的解釈と歴史的起源を区別します。','罗安宪《论老子哲学中的“自然”》 · PDF|Luo Anxian on ziran · Chinese PDF|羅安憲「自然」論・中国語PDF');
 source(1,2,'止戈为武|Wu and restraint|止戈為武','《左传》载楚庄王拒绝筑京观时说“夫文，止戈为武”。这段话最适合作为何种证据？|In the Zuo Commentary the king declines a victory monument. What does his reading of wu best document?|『左伝』の楚荘王が京観を拒む言葉は何の史料になるか？',['造字之初的构形动机|Original motive for the character|造字当初の動機','当时各家共同的文字训释|A consensus among schools|諸学派共通の解釈','以止战阐释武功的政治伦理|An ethical reading of martial achievement as ending conflict|戦いを止める政治倫理','后世拳种的师承规范|Teaching rules of later schools|後世の伝授規則'],2,'叙事借胜后如何处置讨论力量与节制。字源需考察早期字形，诸家共识需多种文献，后世师承需另查拳谱。|The narrative considers restraint after victory. Etymology needs early forms, consensus needs other texts, and later schools need their own records.|勝利後の節制を論じる場面です。字源は古い字形、共通説は複数文献、後世の伝承は別の記録で検討します。','《止戈为武》 · PDF|Reading wu · Chinese PDF|止戈為武・中国語PDF');
 source(2,1,'活态保护|Safeguarding|継承','某拳种留有大量影像，却已三年没有新学员。哪项方案最直接回应传承中断的风险？|A tradition has extensive footage but no new learners for three years. Which plan addresses the gap?|映像は多いが三年間新入生がいない。継承に最も直接役立つ計画は？',['补录代表人物的高清影像|Film more interviews|高精細記録を増やす','汇编不同年代的拳谱索引|Index manuals by date|拳譜索引を作る','由传承群体共办持续课程并记录不同版本|Sustain community-led classes and document variants|地域主体で継続講座を開き異伝を記録','用数字人扩充巡回展览|Expand digital touring exhibitions|デジタル巡回展を拡充'],2,'对照公约第2条和第15条。影像保存、档案检索和展览传播各有所长，持续教学和群体参与直接回应缺少学习者的问题。|See Articles 2 and 15. Filming, indexing and exhibiting help preservation and access. Community teaching addresses the learner gap.|条約第2・15条。撮影、目録、展示には保存と普及の価値があり、地域の継続教育が学び手の不足に応えます。','《保护非物质文化遗产公约》 · PDF|Convention · Chinese PDF|条約・中国語PDF');
 source(3,1,'核对名录|Listing|名録','要为太极拳撰写国家级非遗展签，哪组信息能直接核实名录身份？|Which fields verify a national heritage listing for Taijiquan?|太極拳の国家級登録を直接確認できる項目は？',['公布批次、项目名及编号|Batch, project title and number|公布回・項目名・番号','表演名称、演出日期及场馆|Show, date and venue|演目・日付・会場','传承人口述、习练人数及地区|Testimony, enrolment and area|口述・人数・地域','视频标题、制作单位及发布时间|Film title, studio and release|動画名・制作元・公開日'],0,'在第一批名录中检索“太极拳”，核对条目及申报地区。展演、参与人数与视频元数据回答的是传播问题，项目身份也不会自动延伸到每段生成影像。|Find Taijiquan in the first list and verify its entry and region. Performances and audience data reflect circulation. Listing does not certify an AI clip.|第一次名録で太極拳と申請地域を確認します。上演や人数は普及の記録で、登録はAI映像の認証ではありません。','第一批国家级非遗名录 · PDF|First national list · Chinese PDF|第一次名録・中国語PDF');
 source(4,2,'礼与自律|Reciprocity|礼と自律','同伴同意课堂拍摄，未谈公开展览。按“己所不欲，勿施于人”的换位思考，应先明确什么？|A partner agreed to classroom filming. Applying reciprocity, what should be clarified before exhibition?|授業内撮影には同意済み。公開展示の前に「恕」の観点から何を確かめるか？',['拍摄者是否愿意公开自己|Whether the filmer would consent|撮影者自身の意思','同伴对公开范围和呈现方式的选择|The partner’s choice of audience and presentation|本人の望む公開範囲と見せ方','班级多数是否支持公开|A class majority vote|クラスの多数意見','展览能否增加文化传播|Expected cultural reach|展示の普及効果'],1,'换位思考是理解他人的起点。自己的偏好、集体意见和传播收益都不能代替当事人的选择。这里将古典观念应用于现代情境。|Reciprocity prompts consultation. Personal preference, votes and reach do not express the partner’s wishes. This is a contemporary application.|相手の立場を考え本人に確認します。自分の好み、多数決、普及効果では代替できません。古典の現代的応用です。','《群书治要》引《论语》 · PDF|Analects excerpt · Chinese PDF|論語抜粋・中国語PDF')
}
let journal;
function report(){
 if(!journal)return;window.studyExport=()=>'';
 journal.replaceChildren();node(journal,'h3','研习记录与收藏|Study history & bookmarks|学習記録と保存');
 let rows=Object.entries(db).filter(([id])=>!['w2','w3'].includes(id)).map(([id,v])=>id.startsWith('v-')?{...v,label:'旧片记录 · 查看新版|Earlier film · View update|旧映像の記録・新版へ',href:'watch.html?id='+encodeURIComponent(id.slice(2))+'#study'}:/^d[123]$/.test(id)?{...v,topic:'图像与年代|Images and dates|図像と年代',href:'history.html?study='+id+'#study'}:v).filter(a=>a?.label&&typeof a.href==='string'&&/^(history|watch|practice|reflection)\.html\?/.test(a.href));
 if(!rows.length){node(journal,'p','完成一道研习题后，这里会保留首次与最近结果。|Your first and latest results will appear here.|初回と直近の結果が表示されます。');return}
 rows.sort((a,b)=>Number(!!b.star)-Number(!!a.star));
 let r=row(journal);node(r,'strong','首次答对|Correct first time|初回正解');node(r,'span',rows.filter(x=>x.first).length+' / '+rows.length);node(r,'strong','待复习|To revisit|要復習');node(r,'span',rows.filter(x=>!x.ok).length+'');
 rows.forEach(a=>{let r=row(journal);node(r,'b',(a.star?'★ ':'')+(a.ok?'✓':'○'));node(r,'span',a.topic);link(r,a.label,a.href);node(r,'small',a.first?'首次正确|Correct first try|初回正解':'首次有误|Missed first try|初回誤答');node(r,'span',a.ok?'最近正确|Latest correct|直近正解':'待复习|Review|要復習')});
 window.studyExport=()=>rows.map(a=>[a.star?'★':'',t(a.topic),t(a.label),a.first?'✓':'✗',a.ok?'✓':'✗',...([a.answer].flat()).map(t)].join(' · ')).join('\n')
}
function build(initial){
 deck=[];pos=0;
 if(page==='practice'){topic=action().title;({baduanjin:baduan,wuqin})[groupId]()}
 else ({history:historyDeck,watch:watchDeck,reflection:culture})[page]();
 if(initial)pos=Math.max(0,deck.findIndex(a=>a.id===(new URLSearchParams(location.search).get('study')||'').replace(/^v-/,'v2-')));
 render()
}
if(page==='practice'){
 root.id='knowledge-region';find('#study-slot').replaceWith(root);window.refreshStudy=()=>build(false)
}else find('#study-slot').replaceWith(root);
if(page==='reflection'){journal=document.createElement('div');journal.dataset.i18nIgnore='';journal.className='study study-log';find('#record-grid').before(journal);find('#refresh-records').addEventListener('click',()=>{try{db=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}report()});report()}
build(true);
new MutationObserver(()=>{[root,journal].filter(Boolean).forEach(el=>el.querySelectorAll('[data-word]').forEach(n=>{n.textContent=t(n.dataset.word)}))}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

