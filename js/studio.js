(()=>{
'use strict'
const $=s=>document.querySelector(s), stage=$('#stage'),dlg=$('dialog'),{mov,frames}=ScrollData,{draw,entries}=JSON.parse($('#library').textContent),{read,save}=inkStore
const db={},rows=id=>frames.filter(x=>x.id===id),put=a=>db[a.id]=a
entries.forEach(put)
;[{"id": "archive-daoyin", "name": "马王堆《导引图》", "source": "武脉溯源 · 湖南博物院", "type": "古画", "date": "汉", "img": "assets/image/img_han_daoyintu_full.jpg", "url": "history.html?record=daoyin"}, {"id": "archive-dongwu","intro":"这件东吴漆盘出土于安徽马鞍山，盘面以人物与长棍表现技击场景。顺着棍身的方向观察双方站位，可以看到画师怎样在圆形盘面上安排两人之间的距离。", "name": "东吴棍术技击图漆盘", "source": "武脉溯源 · 中国体育博物馆在线展厅；1984年安徽马鞍山出土", "type": "文物", "date": "三国", "img": "assets/image/img_dongwu_lacquer_gunshu01.jpg", "url": "history.html?record=dongwu"}, {"id": "archive-tang","intro":"这件唐代泥俑出土于新疆吐鲁番阿斯塔纳。立体造型保留了人物持棍时的姿态，双臂的位置与下肢的支撑关系为观察唐代棍术形象提供了线索。", "name": "棍术泥俑", "source": "武脉溯源 · 中国体育博物馆在线展厅；新疆吐鲁番阿斯塔纳出土", "type": "文物", "date": "唐", "img": "assets/image/img_tang_figurine_gunshu01.jpg", "url": "history.html?record=tang"}, {"id": "archive-yuanxiao", "name": "《宪宗元宵行乐图》局部", "source": "武脉溯源 · 中国体育博物馆在线展厅；页面标注“中国历史博物馆藏品”", "type": "古画", "date": "明", "img": "assets/image/img_ming_yuanxiao_wushu_detail01.jpg", "url": "history.html?record=yuanxiao"}, {"id": "archive-mural", "name": "崇善寺枪术技击图壁画", "source": "武脉溯源 · 中国体育博物馆在线展厅；山西太原崇善寺壁画", "type": "古画", "date": "明", "img": "assets/image/img_ming_chongshansi_qiangshu01.jpg", "url": "history.html?record=mural"}, {"id": "archive-wanshou", "name": "《万寿仙书》五禽戏", "source": "武脉溯源 · 识典古籍《万寿仙书》影印页", "type": "典籍", "date": "清", "img": "assets/image/img_qing_wanshouxianshu_tiger.png", "url": "history.html?record=wanshou"}, {"id": "archive-baduanjin", "name": "《万寿仙书》八段锦坐功", "source": "武脉溯源 · 识典古籍《万寿仙书》卷一影印页", "type": "典籍", "date": "清", "img": "assets/image/img_qing_wanshouxianshu_baduanjin01.png", "url": "history.html?record=baduanjin"}, {"id": "archive-porcelain","intro":"这件清代青花瓷壶以拳术人物作为器身装饰。人物手臂的开合、躯干的朝向和脚下的站位构成画面的节奏，展现了武艺题材如何进入日常器物的装饰之中。", "name": "拳术纹青花瓷壶", "source": "武脉溯源 · 中国体育博物馆藏；图片据该馆在线展厅", "type": "文物", "date": "清", "img": "assets/image/img_qing_porcelain_quanshu01.jpg", "url": "history.html?record=porcelain"}, {"id": "archive-bingxi", "name": "《冰嬉图》", "source": "武脉溯源 · 故宫博物院", "type": "古画", "date": "清", "img": "assets/image/img_qing_bingxi_full01.jpg", "url": "history.html?record=bingxi"}, {"id": "archive-chart", "name": "《简化太极拳挂图》", "source": "武脉溯源 · Chinese Posters（chineseposters.net），条目 e17-247；1974年4月第18次印刷", "type": "古画", "date": "近现代", "img": "assets/image/img_modern_1974_taiji24_chart01.jpg", "url": "history.html?record=chart"}].forEach(put)
for(const m of mov){
 put({...m,name:m.title,type:m.id[0]==='W'?'武术':'招式',source:m.group+' · '+m.id+' · 本站动画',img:rows(m.id)[3].image,url:m.action?'practice.html?group='+(m.id[0]==='F'?'wuqin':'baduanjin')+'&action='+m.action+'#steps-region':'watch.html?id='+m.video.split('_ai_')[1].split('.')[0]})
 if(m.id[0]==='F')put({id:'print'+m.id,type:'古画',name:m.title+'图',source:'《万寿仙书》 · '+m.title,img:m.book,url:db[m.id].url})
}
put({id:'staff',name:'棍法图 · 第40页',source:'《少林棍法阐宗》PDF 40',type:'古画',img:db['NCL-05754'].img,url:db['NCL-05754'].url})
;[['华佗','T01'],['戚继光','NCL-05731'],['程宗猷','NCL-05754']].forEach(([name,k])=>put({name,id:name,source:db[k].name,type:'人物',url:db[k].url}))
const tabs={map:'山河有武',graph:'知识图谱',stats:'动作分析',trace:'轨迹观测',mirror:'古人邀你入画',draw:'今日武缘 · 随机探索',library:'典籍文物',quiz:'文物猜猜看',log:'武学足迹'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const b=(s,act,c='',more='')=>'<button data-a="'+esc(act)+'" class="'+c+'" '+more+'>'+s+'</button>', link=(s,u)=>'<a class="btn" href="'+esc(u)+'" '+(u.startsWith('http')?'target="_blank" rel="noopener"':'')+'>'+s+' ↗</a>'
const art=(a,src=a.img)=>src?'<img class="art" loading="lazy" alt="'+esc(a.name)+'" src="'+src+'">':(a.text?'<blockquote>'+esc(a.text.slice(a.text.indexOf(a.key),a.text.indexOf(a.key)+46))+'…</blockquote>':'')
const head=(k,n,d='')=>'<small class="eyebrow">卷间武韵　 /　'+k+'</small><h1>'+n+'</h1>'+d
const list=k=>read()[k]||[],uniq=(a,x)=>[...new Set([...a,x])],set=(k,v)=>save({...read(),[k]:v}),add=(k,x)=>set(k,uniq(list(k),x))
let timer
function tell(t){const el=$('#notice');el.textContent=t;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',2200)}
function bag(id){return b(list('bag').includes(id)?'移出藏囊':'＋ 武藏囊','bag:'+id)}
const card=(id,mode='')=>{const a=db[id];return '<div class="card" draggable="true" data-drag="'+id+'">'+art(a)+'<small>'+a.type+'　'+(a.date||'')+'</small><strong>'+a.name+'</strong><div class="row">'+b('查看','see:'+id)+(mode?b('＋ 选用',mode+':'+id):bag(id))+'</div></div>'}
const sample={T01:['F05','五禽的次序有记载，鸟戏的手位仍需另找图像。'],T02:['F01','比较两部史书列出的动物，留意名称与动作的区别。'],T03:['F03','熊与鸟是模仿的对象。可以比较身体意象，不能单凭此句确定传承。'],T04:['W01','留意手足如何配合，现代长拳可供观察。'],T05:['W05','目录记录了篇数，无法还原每一招。']}
function detail(id){
 const a=db[id];if(!a)return
 let left=art(a),extra='',m=a.type==='典籍'
 if(a.pages){
 left='<div class="viewer"><img draggable="false" id="leaf" alt="古籍选页"></div><div class="row">'+b('上一页','prev')+'<select id="leafno" aria-label="PDF页码">'+a.pages.map(n=>'<option>PDF '+n+'</option>').join('')+'</select>'+b('下一页','next')+b('−','out')+b('＋','in')+'</div>'
 extra='<p>影印选页 · 放大后拖动阅读。完整影印本见来源页。</p>'+(id==='NCL-05731'?b('读卷十四原文','see:T04')+link('看长拳',db.W01.url):link('看棍术',db.W03.url))
 }else if(a.text){
 const [mid,note]=sample[id]
 left='<div class="paper">'+esc(a.text).replaceAll(a.key,'<mark>'+a.key+'</mark>')+'</div>'
 extra=b('定位「'+a.key+'」','mark')+'<p>'+note+'</p>'+link('看'+db[mid].name,db[mid].url)+(id==='T03'?link('看鸟戏',db.F05.url):'')+'<p><small>维基文库贡献者 · 网页转录，保留注文与导航。<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank">CC BY-SA</a></small></p>'
 }else if(a.video)left='<video src="'+a.video+'" controls playsinline poster="'+a.img+'"></video>'
 else if(a.img)left='<div class="viewer"><img id="leaf" draggable="false" src="'+a.img+'" alt="'+a.name+'"></div>'+b('−','out')+b('＋','in')
 dlg.querySelector('article').innerHTML='<div class="split"><div>'+left+'</div><div><small>'+a.type+'　'+(a.date||'')+'</small><h2>'+a.name+'</h2>'+esc(a.original)+(a.type==='文物'?'<p><a class="btn primary" href="museum.html#'+id+'">三维观赏 ↗</a></p>':'')+(a.intro?'<p class="collection-intro" style="line-height:1.95;margin:1em 0;text-align:justify">'+esc(a.intro)+'</p><p style="font-size:.9em;color:#536861">'+esc(a.source)+'</p>'+ (a.ask?'<p style="border-left:3px solid #b76a39;padding-left:1em">边看边想　'+esc(a.ask)+'</p>':''):'<p>'+a.source+'</p><p>'+(a.ask||'')+'</p>')+extra+(['文物','古画'].includes(a.type)?'':'<div class="row">'+link(a.type==='定格'?'定位原片':a.video?'进入演示':'查看出处',a.url)+bag(id)+'</div>')+'</div></div>'
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
 if(m)add('read',id)
 if(a.type==='文物')add('seen',id)
 if(a.text)focusMark()
 const v=$('.viewer'),leaf=$('#leaf')
 if(v){
 let z=1,start
 const zoom=d=>{z=Math.min(4,Math.max(1,z+d));leaf.style.width=z*100+'%'}
 $('[data-a=in]').onclick=()=>zoom(.5);$('[data-a=out]').onclick=()=>zoom(-.5)
 v.onpointerdown=e=>{if(e.pointerType==='mouse'){v.setPointerCapture(e.pointerId);start=[e.clientX+v.scrollLeft,e.clientY+v.scrollTop]}}
 v.onpointermove=e=>{if(start&&e.buttons)v.scrollTo(start[0]-e.clientX,start[1]-e.clientY)}
 v.onlostpointercapture=()=>start=null
 if(a.pages){
 const s=$('#leafno'),go=i=>{s.selectedIndex=i;leaf.src='assets/studio/'+id+'-'+a.pages[i]+'.webp';v.scrollTo(0,0);$('[data-a=prev]').disabled=i===0;$('[data-a=next]').disabled=i===a.pages.length-1}
 $('[data-a=prev]').onclick=()=>go(s.selectedIndex-1);$('[data-a=next]').onclick=()=>go(s.selectedIndex+1);s.onchange=()=>go(s.selectedIndex);go(a.pages.indexOf(id==='NCL-05731'?258:40))
 }}
}
function focusMark(){const p=$('.paper');p.scrollTop=p.querySelector('mark').getBoundingClientRect().top-p.getBoundingClientRect().top+p.scrollTop-70}
dlg.onclose=()=>{if(dlg.open)return;dlg.querySelector('article').replaceChildren();if(tab==='log')journal()}
let tab,group=0,ticket,filter='',search='',game=0,swords=[]
function daily(){
 const tags=['习一式','读一卷','识一器','解一画']
 stage.innerHTML='<div class="hero"><small><span class="seal">笺</span>今日武缘</small><h1>今日，想从何处入武？</h1><p>翻一页拳谱，或从一件藏品读懂一个动作。</p><div class="row">'+tags.map((x,i)=>b(x,'group:'+i,i===group?'on':'')).join('')+'</div>'+b(ticket?'再抽一笺':'抽取武学笺','draw','primary')+'　'+link('问卷选练','today.html')+'<p><small>随机文化探索 · 不读取问卷，也不改变习练推荐</small></p></div><div id="ticket"></div>'
 if(ticket){const [id,line,q,...rest]=ticket,a=db[id]
 $('#ticket').innerHTML='<div class="panel split ticket"><div>'+art(a)+'</div><div><small>今日武缘　 /　'+tags[group]+'</small><h2>'+a.name+'</h2><p>'+line+'</p><p>'+q+'</p><div class="row">'+[id,...rest].map(k=>b(db[k].name,'see:'+k)).join('')+b('保存今日武学笺','keep','primary')+'</div></div></div>'
 }
}
function drawOne(){
 const items=draw[group],k='deck'+group;let used=list(k),pool=items.filter(t=>!used.includes(t[0]))
 if(!pool.length){pool=items.filter(t=>t[0]!==used.at(-1));used=[]}
 ticket=pool[Math.floor(Math.random()*pool.length)]
 save({...read(),[k]:[...used,ticket[0]],history:[{date:new Date().toLocaleDateString(),id:ticket[0]},...list('history')].slice(0,120)})
 daily();$('#ticket').scrollIntoView({block:'nearest'})
}
function shelf(mix){
 const options=mix?['藏囊','典籍','文物','古画','招式','武术','人物']:['典籍','文物','古画']
 return '<div class="row"><input id="query" placeholder="搜名称、年代、馆藏号" value="'+esc(search)+'">'+['',...options].map(k=>b(k||'全部','filter:'+k,filter===k?'on':'')).join('')+'</div><div id="shelf" class="grid"></div>'
}
function results(){
 const mix=false,all=entries.filter(a=>(!filter||(filter==='藏囊'?list('bag').includes(a.id):a.type===filter))&&[a.name,a.date,a.original,a.source].join(' ').toLowerCase().includes(search.toLowerCase()))
 $('#shelf').innerHTML=all.map(a=>card(a.id,mix?'pick':'')).join('')||'暂无材料，试试“全部”。'
}
function library(x){
 stage.innerHTML=head('数字典藏','从一页书，读到一件器','<p><a class="btn primary" href="museum.html">进入三维博物馆 ↗</a>　两部影印选页、五份转录与二十六件馆藏。故宫图片附馆藏来源，克利夫兰艺术博物馆图片为 CC0，中文题名供检索。</p>')+shelf(false);results();if(x&&db[x])detail(x)
}

function record(title,text,ids,note='',kind='武谱',still=''){
 const r={title,text,ids,note,kind,still,time:Date.now()}
 if(set('works',[r,...list('works')])){tell('已存入我的手札');showWork(r)}
}
function showWork(r){
 dlg.querySelector('article').innerHTML='<div class="panel ticket"><small>卷间武韵　 /　'+r.kind+'　'+new Date(r.time).toLocaleDateString()+'</small><h2>'+esc(r.title)+'</h2><div class="grid">'+r.ids.map(id=>'<div>'+art(db[id],r.still&&db[id].video?r.still:db[id].img)+b(db[id].name,'see:'+id)+'<br><small>'+db[id].source+'</small></div>').join('')+'</div><p>'+esc(r.text)+'</p><strong>'+esc(r.note)+'</strong></div><div class="row">'+b('下载武韵笺 PNG','png','primary')+'</div>'
 if(!dlg.open)dlg.showModal()
 $('[data-a=png]').onclick=()=>exportPng(r).catch(()=>alert('导出失败，请通过本地服务器或网站打开后再试。'))

}
// On file URLs drawing even same-folder images taints a canvas. Use packaged print-size copies.
let printArt
function getPrintArt(){
 if(!printArt)printArt=new Promise((resolve,reject)=>{
  const el=document.createElement('script')
  el.src='js/card-art.js'
  el.onload=()=>resolve(window.WushuPrintArt)
  el.onerror=()=>{printArt=null;reject(Error('card-art'))}
  document.head.append(el)
 })
 return printArt
}
async function exportPng(r){
 const local=location.protocol==='file:'?await getPrintArt():null
 const c=document.createElement('canvas');c.width=1080;c.height=1760
 const x=c.getContext('2d');x.fillStyle='#faf3e2';x.fillRect(0,0,1080,1760);x.strokeStyle='#ae8353';[32,40].forEach(i=>x.strokeRect(i,i,1080-i*2,1760-i*2))
 let y=115
 function lines(s,size,color='#23483e'){x.fillStyle=color;x.font=size+'px SimSun,serif';let t='';for(const ch of s){if(x.measureText(t+ch).width>890||ch==='\n'){x.fillText(t,90,y);y+=size*1.42;t=''}if(ch!=='\n')t+=ch}x.fillText(t,90,y);y+=size*1.42}
 lines('卷 间 武 韵　 /　'+r.kind,30,'#a44224');y+=38;lines(r.title,48)
 const w=900/r.ids.length
 for(const [i,id] of r.ids.entries()){
 const a=db[id],key=r.still&&a.video?r.still:a.img
 const src=local?local[key]||local[a.img]:key
 if(src){const im=new Image();im.src=src;await im.decode();let z=Math.min((w-14)/im.width,300/im.height);x.drawImage(im,90+i*w+(w-im.width*z)/2,y+150-im.height*z/2,im.width*z,im.height*z)}
 else{x.fillStyle='#a44224';x.font='48px SimSun';x.fillText(a.type,90+i*w+w/2-48,y+160)}
 }
 y+=365;lines(r.text,30);y+=28;lines('我的观察',28,'#a44224');lines(r.note.replace(/\s+/g,' ')||'留白待续',30);y+=26
 r.ids.forEach(id=>lines(db[id].name+'　'+db[id].source,22))
 y=1660;lines('高海馨　·　卷间武韵研习手札　　 '+new Date(r.time).toLocaleDateString(),26,'#a44224')
 const a=document.createElement('a');a.download='武韵笺-'+r.time+'.png';a.href=c.toDataURL();a.click()
}
function journal(){
 const s=read(),works=s.works||[],treasure=list('bag').filter(x=>db[x])
 const stats=[['古籍阅读',list('read').length],['器械探索',list('seen').length],['动作习练',list('practice').length],['考据任务',list('tasks').length],['收藏资料',treasure.length],['保存笺数',works.filter(x=>x.kind==='今日武学笺').length]]
 stage.innerHTML=head('本机保存','我的武学足迹','<p><a class="btn" href="reflection.html#journal">查看答题手札</a> <a class="btn" href="today.html#logbook">我的计划与导引签</a></p><p>按不同条目统计，作品按保存次数计算。习练仅记录主动标记的动作。</p>')+'<div class="split"><div class="panel">'+stats.map(([k,n])=>'<p>'+k+'　<meter max="'+Math.max(1,...stats.map(x=>x[1]))+'" value="'+n+'"></meter> '+n+'</p>').join('')+'</div><div class="panel">'+[['read','读过的书'],['practice','练过的动作'],['tasks','完成的任务']].map(([k,t])=>'<strong>'+t+'</strong><p>'+list(k).map(x=>db[x]?b(db[x].name,'see:'+x):esc(x)).join(' ')+'</p>').join('')+'</div></div><h2>我的作品与判断</h2>'+works.map((r,i)=>'<div class="panel"><small>'+r.kind+' · '+new Date(r.time).toLocaleString()+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.note)+'</p>'+b('重读与下载','work:'+i)+' '+b('删除','del:'+i)+'</div>').join('')+'<details><summary>抽笺记录 · '+list('history').length+'</summary>'+list('history').map(r=>b(r.date+' '+db[r.id].name,'see:'+r.id)).join('')+'</details><h2>武藏囊 · '+treasure.length+'</h2><div class="grid">'+treasure.map(id=>card(id)).join('')+'</div>'+link('回到武礼存思','reflection.html#journal')+'<h2>地图收藏</h2>'+list('places').map(i=>b(places[i].name,'savedPlace:'+i)).join(' ')
}

const blades=['dp230567','1915.232','1992.393'],ge=['1983.2','1972.155']
function quiz(x){if(x==='ge')game=1
 const gameTitles=['见微知著','真假兵器','跨越千年的剑']
 stage.innerHTML=head('文物猜猜看','第'+(game+1)+'关 · '+gameTitles[game])+'<div class="row">'+gameTitles.map((t,i)=>b(t,'game:'+i,i===game?'on':'')).join('')+'</div><div class="panel">'+[
 '<div class="crop">'+art({name:'局部'},db['1915.232'].img)+'</div><p>留意轮廓。这是哪一类器物？</p>'+['剑','刀','戈','佩饰'].map((t,i)=>b(t,'guess:'+i)).join(' '),
 '<div class="split">'+ge.map(x=>art({name:'藏品'},db[x].img)).join('')+'</div><p>外形像兵器的文物，就一定是用于战斗的吗？</p>'+b('一定','guess:0')+' '+b('未必','guess:1'),
 '<p>按从早到晚依次点选。观察三件器物的外形，提交后查看馆藏年代。</p><div class="grid">'+[blades[2],blades[0],blades[1]].map((x,i)=>'<div class="card">'+art({name:'剑',type:'剑'},db[x].img)+b('剑 '+('甲乙丙'[i])+(swords.includes(x)?' · '+(swords.indexOf(x)+1):''),'blade:'+x,swords.includes(x)?'on':'')+'</div>').join('')+'</div>'+b('核对年代','guess:2','primary',swords.length!==3?'disabled':'')+' '+b('重排','game:2')
 ][game]+'<div id="feedback" aria-live="polite"></div></div>'
}
function guess(i){
 const ok=game===2?String(swords)===String(blades):game===i
 $('.crop')?.classList.add('open');if(game===0)add('seen','1915.232');if(game===1)ge.forEach(x=>add('seen',x));if(game===2)blades.forEach(x=>add('seen',x))
 $('#feedback').innerHTML='<h3>'+(ok?'判断正确':'再看一眼')+'</h3>'+['这件藏品的馆方题名为 Sword，年代为汉代。','左为礼仪戈，右为戈形佩饰。两者的定名分别提示礼仪与装饰功能，不能仅凭轮廓推定实战用途。','乙 → 丙 → 甲。年代依据馆方著录，外形只提供线索。'][game]+'<div class="grid">'+[['1915.232'],ge,blades][game].map(x=>card(x)).join('')+'</div>'+b(game<2?'下一关':'回到第一关','game:'+((game+1)%3))
 if(ok)add('tasks','文物第'+(game+1)+'关')
}
const handlers={see:detail,mark:focusMark,bag:x=>{const l=list('bag');if(set('bag',l.includes(x)?l.filter(k=>k!==x):[...l,x])){document.querySelectorAll('[data-a="bag:'+x+'"]').forEach(n=>n.textContent=list('bag').includes(x)?'移出藏囊':'＋ 武藏囊');if(tab==='log'&&!dlg.open)journal();}},
 group:x=>{group=+x;ticket=null;daily()},draw:drawOne,keep:()=>record(db[ticket[0]].name,ticket.slice(1,3).join(' '),[ticket[0],...ticket.slice(3)],'','今日武学笺'),
 filter:x=>{filter=x;history.replaceState({filter,search},'');library()}, work:x=>showWork(list('works')[x]),del:x=>{if(confirm('删除这条手札？')){set('works',list('works').filter((_,i)=>i!==+x));journal()}},
 game:x=>{game=+x;swords=[];quiz()},guess:x=>guess(+x),blade:x=>{swords=swords.includes(x)?swords.filter(y=>y!==x):[...swords,x];quiz()},
}
document.onclick=e=>{const n=e.target.closest('[data-a]');if(n){const [k,x]=n.dataset.a.split(':');handlers[k]?.(x)}}
stage.oninput=e=>{if(e.target.id==='query'){search=e.target.value;history.replaceState({filter,search},'');results()}}
function route(){
 window.endMirror?.();window.endMirror=null
 if(dlg.open)dlg.close()
 const [k,x,i]=location.hash.slice(1).split('/')
 tab=Object.hasOwn(tabs,k)?k:'draw';filter=history.state?.filter||'';search=history.state?.search||''
 const part=[['map','library','graph','quiz'],['stats','trace'],['mirror'],['draw','log']].findIndex(ids=>ids.includes(tab))
 const items=[['map','library','graph','quiz'],['stats','trace'],['mirror'],['draw','log']][part]
 document.querySelectorAll('header a:not(.brand)').forEach((a,i)=>{if([2,1,0,3][i]===part)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 $('nav').innerHTML=(part===2?'<a href="today.html">今日宜练</a><a href="practice.html">分步习练</a>':'')+Object.entries(tabs).filter(([k])=>items.includes(k)).map(([id,t])=>'<a href="#'+id+'" class="'+(tab===id?'on':'')+'">'+t+'</a>').join('')
 ;({draw:daily,library,quiz,log:journal,map:atlas,graph:graphView,stats:statsView,trace:traceView,mirror:x=>window.startMirror(stage,mov,x)})[tab](x);scrollTo(0,0)
}
const {places,relations,traces,observations:obs,china}=JSON.parse($('#geo').textContent)
const options=(a,x)=>a.map(t=>'<option '+(t===x?'selected':'')+'>'+t+'</option>').join('')
const svg=(w,h,s)=>'<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>'
const navLink=(t,k)=>'<a class="btn" href="#'+k+'">'+t+' ↗</a>'
const dl=(n,k)=>'<a href="data/'+k+'" download>'+n+' ↓</a>'
const project=([x,y])=>[(x-72)*11.6,(55-y)*13.5]
let ground='',selected=0
function atlas(){
 const filters={era:'历史时期',group:'武术类别',weapon:'器械类型',media:'文化载体',batch:'非遗公布批次'}
 stage.innerHTML=head('武脉溯源　 /　中国武术文化地理图谱','山河有武')+'<div class="row layers">'+['全部','武术非遗','历史遗存','数字典藏'].map((t,i)=>b(t,'layer:'+i,i?'':'on')).join('')+'<button id="reset">重置</button></div><div class="filters">'+Object.entries(filters).map(([k,t])=>'<label>'+t+'<select data-f="'+k+'">'+options(['全部',...new Set(places.map(a=>a[k]))])+'</select></label>').join('')+'</div><div class="atlas"><div><div id="map"></div><div id="cities" class="row"></div></div><aside class="panel" id="place"></aside></div><details><summary>读图方法与数据下载</summary>按名录申报、出土、收藏三类地点定位。非遗资料来自国务院第一至三批国家级非遗名录，项目编号和出处收录在下方地域数据中。未获得发源地或流传地依据时不推定。市县代表点为近似位置，密集点引线避让。同地可有多条记录。非遗时期按公布时间，文物按所属年代。“未限定”表示名录未限定器械。武氏为第二批扩展项目。拳种介绍据中国非物质文化遗产网项目资料整理。<p><a href="assets/docs/national_ich_list_2006.pdf#page=11" target="_blank" rel="noopener">第一批国家级非遗名录 · 本站 PDF 第 11 页</a></p><p>地图边界 · <a href="https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json">DataV</a>　'+dl('地域数据','places.json')+'　'+dl('地理边界','china.geojson')+'</p></details>'
 if(!ground)ground=china.features.map((f,i)=>'<path fill="'+['#cadcca','#aecdc0','#b6d5ce','#ccdac2','#dbe2cc'][i%5]+'" stroke="#fdf9ec" stroke-width=".85" d="'+(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(poly=>poly.map(r=>'M'+r.map(c=>project(c).map(v=>v.toFixed(1)).join(',')).join('L')+'Z').join('')).join('')+'"><title>'+f.properties.name+'</title></path>').join('')
 const state=history.state?.atlas||{}
 let layer=state.layer||'全部'
 if(state.id!=null)selected=state.id
 stage.querySelectorAll('.layers [data-a]').forEach(n=>n.classList.toggle('on',n.textContent===layer))
 const fields=()=>[...stage.querySelectorAll('[data-f]')]
 fields().forEach((el,i)=>el.value=state.fields?.[i]||'全部')
 const update=()=>{
 const hits=places.map((a,i)=>i).filter(i=>(layer==='全部'||places[i].layer===layer)&&[...stage.querySelectorAll('[data-f]')].every(el=>el.value==='全部'||places[i][el.dataset.f]===el.value))
 if(!hits.includes(selected))selected=hits[0]
 history.replaceState({...history.state,atlas:{layer,id:selected,fields:fields().map(e=>e.value)}},'')
 const a=places[selected],cities=[...new Set(hits.map(i=>places[i].city))]
 const off={'永年县':[-55,-63],'邢台':[-66,-27],'天津':[48,-32],'沧州':[65,-2],'北京':[-25,-76],'焦作':[-93,0],'登封':[-106,28],'深州':[37,32],'亳州':[46,39],'泉州':[-21,-46],'台北':[65,-3],'峨眉山':[-55,-21],'长沙':[-5,28],'十堰':[-67,59],'莱阳':[62,10]}
 $('#map').innerHTML=svg(760,730,ground+cities.map(c=>{
 const i=hits.find(n=>places[n].city===c),r=places[i],[x,y]=project([r.x,r.y]),[dx,dy]=off[c]||[0,-24],color=a.city===c?'#b54221':r.layer==='武术非遗'?'#1a594d':r.layer==='历史遗存'?'#865327':'#305e89'
 return '<g role="button" tabindex="0" data-a="place:'+i+'" transform="translate('+x+' '+y+')"><path d="M0 0 L'+dx+' '+dy+'" stroke="'+color+'"/><circle r="6" fill="'+color+'" stroke="white"/><rect x="'+(dx-33)+'" y="'+(dy-12)+'" width="66" height="24" rx="4" fill="'+color+'"/><text x="'+dx+'" y="'+(dy+5)+'" fill="white" font-size="15" text-anchor="middle">'+c+'</text></g>'
 }).join(''))
 $('#cities').innerHTML='<strong>'+hits.length+' 条 · '+cities.length+' 地</strong>'+cities.map(c=>b(c,'place:'+hits.find(i=>places[i].city===c),c===a.city?'on':'')).join('')
 if(!a){$('#place').innerHTML='没有匹配记录，请调整筛选。';return}
 const item=db[a.ref],same=hits.filter(i=>places[i].city===a.city)
 $('#place').innerHTML='<small>'+a.layer+'　·　'+a.role+'　/　'+a.city+'</small><h2>'+a.name+'</h2>'+(same.length>1?'<div class="row">'+same.map(i=>b(places[i].name,'place:'+i,i===selected?'on':'')).join('')+'</div>':'')+'<p>'+a.no+'　'+(a.role==='申报地'?a.batch+' · '+({'第一批':2006,'第二批':2008,'第三批':2011})[a.batch]+' 年'+(a.name==='武氏太极拳'?'扩展':''):a.era)+'</p>'+(a.story?'<div class="lineage"><h3>'+a.story[0]+'</h3><strong>历史渊源</strong><p>'+a.story[1]+'</p><strong>传承与发展</strong><p>'+a.story[2]+'</p></div><div class="row">'+b(list('places').includes(selected)?'取消收藏':'收藏地点','favorite')+(selected===0?b('读少林棍法','see:NCL-05754'):selected===13?navLink('看五禽姿态','mirror/F05'):'')+'</div>':art(item)+'<p>'+(item.video?'对照展演 · '+item.name+'（不标作本地流派）':'馆藏与图像 · '+item.name)+'</p><div class="row">'+b('查看材料','see:'+a.ref)+b(list('places').includes(selected)?'取消收藏':'收藏地点','favorite')+(item.video?navLink('轨迹','trace/'+item.id):'')+'</div>')
 }
 handlers.place=x=>{if(+x!==selected)history.pushState({...history.state},'');selected=+x;update();if(innerWidth<800)$('#place').scrollIntoView({block:'start'})}
 handlers.favorite=()=>{const l=list('places');set('places',l.includes(selected)?l.filter(x=>x!==selected):[...l,selected]);update()}
 handlers.layer=i=>{layer=$('[data-a="layer:'+i+'"]').textContent;stage.querySelectorAll('.layers [data-a]').forEach(n=>n.classList.toggle('on',n.textContent===layer));update()}
 $('#reset').onclick=()=>{history.replaceState({},'');selected=0;atlas()}
 stage.querySelectorAll('[data-f]').forEach(n=>n.onchange=update);update()
}
for(const f of obs){
 const m=db[f.id]
 put({id:f.frame,type:'定格',name:f.frame+' · '+f.stage,img:f.image,source:m.name+' · '+f.time+' 秒',url:m.url.replace('#steps-region','')+'&frame='+Number(f.frame.slice(-1))+'#flow'})
}
const colors={人物:'#ae4933',功法:'#255747',器械:'#966919',文物:'#256779',古籍:'#966247',动作:'#685880'}
const type=k=>db[k]?.type==='定格'?'动作':db[k]?.video?'动作':db[k]?.type==='人物'?'人物':db[k]?.type==='典籍'?'古籍':db[k]||k==='故宫博物院'?'文物':'刀剑棍枪扇弓'.includes(k)?'器械':'功法'
const title=k=>db[k]?.name||k
function graphView(){
 stage.innerHTML=head('武脉溯源　 /　知识图谱','一式从何来？')+'<div class="row">'+['华佗','五禽戏','八段锦','故宫博物院','武术展演','程宗猷'].map(k=>b(k,'node:'+k)).join('')+'<select id="nodes" aria-label="跳到节点"></select></div><div class="atlas"><div><div id="network"></div><div class="row">'+Object.entries(colors).map(([k,v])=>'<span style="color:'+v+'">● '+k+'</span>').join('')+'</div></div><aside class="panel" id="node"></aside></div>'+dl('关系表','relations.json')
 const all=[...new Set(relations.flatMap(r=>r.slice(0,2)))]
 $('#nodes').innerHTML=all.map(k=>'<option value="'+k+'">'+title(k)+'</option>').join('')
 $('#nodes').onchange=e=>handlers.node(e.target.value)
 handlers.node=k=>{
 if(history.state?.node&&history.state.node!==k)history.pushState({},'')
 history.replaceState({...history.state,node:k},'')
 $('#nodes').value=k
 const near=relations.filter(r=>r.slice(0,2).includes(k)),a=db[k]
 function node(id,x,y){
 const name=title(id),label=name.length>8?name.slice(0,7)+'…':name
 return '<g transform="translate('+x+' '+y+')" role="button" tabindex="0" data-a="node:'+id+'"><title>'+name+'</title><rect x="-73" y="-22" width="146" height="44" rx="22" fill="'+colors[type(id)]+'"/><text text-anchor="middle" y="6" fill="white" font-size="17">'+label+'</text></g>'
 }
 let lines='',dots=''
 near.forEach(([from,to,r],i)=>{
 const t=2*Math.PI*i/near.length-Math.PI/2,dx=Math.cos(t)*270,dy=Math.sin(t)*230
 lines+='<path stroke="#98866a" stroke-width="1.8" '+(/比较|关联|对照|对读/.test(r)?'stroke-dasharray="6 6"':'')+' d="M350 275l'+dx+' '+dy+'"/><text x="'+(350+dx*.56)+'" y="'+(280+dy*.56)+'" text-anchor="middle" fill="#653e27" stroke="#fff9eb" stroke-width="6" paint-order="stroke" font-size="16">'+r+'</text>'
 dots+=node(from===k?to:from,350+dx,275+dy)
 })
 $('#network').innerHTML=svg(700,550,lines+dots+node(k,350,275))
 $('#node').innerHTML='<small>'+type(k)+'　 /　'+near.length+' 条关联</small><h2>'+title(k)+'</h2>'+(a?art(a)+'<p>'+a.source+'</p>'+(a.type==='人物'?link('文献来源',a.url):b('查看资料','see:'+k)):'')+(a?.video?navLink('动作与定格','trace/'+k):'')+'<p>选择相邻节点继续展开。虚线表示主题比较。</p><div class="row">'+near.map(([x,y,r])=>b((x===k?'→ ':'← ')+r+' · '+title(k===x?y:x),'node:'+(k===x?y:x))).join('')+'</div>'
 }
 handlers.node(history.state?.node||'五禽戏')
}

const labels=['双臂分展','躯干倾斜','下肢屈曲','双腕近同高','单脚支撑','双腕过肩']
const groupOf=id=>obs.filter(f=>f.id===id)
function measure(id,j){const a=groupOf(id).filter(f=>f.features[j]!=null),n=a.filter(f=>f.features[j]).length;return {n,d:a.length,r:n/(a.length||1)}}
function gallery(fs){
 return fs.map(f=>'<div class="card">'+art(db[f.id],f.image)+'<small>'+f.frame+'　'+f.time+' s</small><strong>'+f.stage+'</strong>腕位（左 / 右） '+f.left+' / '+f.right+'<br>'+f.direction+' · '+f.support+' · '+f.tool+'<div class="row">'+link('原片',db[f.id].url.replace('#steps-region','')+'&frame='+Number(f.frame.slice(-1))+'#flow')+navLink('轨迹','trace/'+f.id)+'</div></div>').join('')
}
const method='<details><summary>样本、方法与局限　＋</summary><p>21 段本站动画，每段选取 6 帧。每格为符合帧数 / 可判读帧数。遮挡、裁切或无法判读的项目不计入该项分母。样本比例不代表时长，也不能推及整个拳种。</p><p>AI 对照画面逐帧目视编码，MediaPipe 辅助定位，未经人工复标。左右按人物自身。分展指双臂明显分向身体两侧，倾斜含前后俯仰或侧倾，屈曲指可见屈膝，双腕高差目测不超过约一掌为近同高，仅反映高度对称。单脚指仅一足着地。腕高相对同侧肩判断，近肩不算过肩。器械按片目分类。</p>'+dl('126 帧标注','observations.json')+'</details>'
function statsView(){
 const B=mov.filter(a=>a.id.startsWith('B')),F=mov.filter(a=>a.id.startsWith('F'))
 stage.innerHTML=head('习武观影　 /　21 段动画 · 126 张定格','动静之间','<p>从画面特征回到原片。每个数字都可以点开核查。</p>')+method+'<div class="panel"><h2>八段锦 · 动作矩阵</h2><p>符合帧数 / 可判读帧数　·　颜色越深，占比越高</p><div class="scroll"><table><tr><th>观察项</th>'+B.map((a,i)=>'<th title="'+a.title+'">第'+(i+1)+'式</th>').join('')+'</tr>'+labels.map((t,j)=>'<tr><th>'+t+'</th>'+B.map(a=>{const {r,n,d}=measure(a.id,j);return '<td>'+b(d?n+' / '+d:'—','cell:'+a.id+'-'+j,'','style="background:rgba(27,87,71,'+(.05+r*.93)+');color:'+(r>.54?'white':'#20463e')+'"')+'</td>'}).join('')+'</tr>').join('')+'</table></div><div id="samples"></div></div><div class="panel"><h2>五禽戏 · 姿态比较</h2><div class="row">'+F.map(a=>b(a.title,'animal:'+a.id)).join('')+'</div><div class="split"><div id="radar"></div><div id="scores"></div></div><div id="birds"></div></div><div class="panel"><h2>八套展演 · 器械分布</h2><p>以每段动画为一项，点选查看对应演示。</p>'+['徒手','长器械','短器械','扇类'].map(w=>{const a=mov.slice(0,8).filter(m=>groupOf(m.id)[0].tool===w);return b(w+'　'+a.length+' / 8　'+a.map(m=>m.title).join('、'),'tool:'+w,'bar','style="--w:'+a.length/8*100+'%"')}).join('')+'<div id="weapons"></div></div>'
 handlers.cell=x=>{const [id,j]=x.split('-'),hit=groupOf(id).filter(f=>f.features[j]);$(id[0]==='F'?'#birds':'#samples').innerHTML='<h3>'+db[id].name+' · '+labels[j]+' · '+hit.length+' 帧</h3><div class="grid">'+(hit.length?gallery(hit):'没有符合条件的可判读帧。')+'</div>'}
 handlers.tool=x=>{$('#weapons').innerHTML='<div class="grid">'+mov.slice(0,8).filter(m=>groupOf(m.id)[0].tool===x).map(m=>'<div>'+art(db[m.id])+link('观看'+m.title,db[m.id].url)+'</div>').join('')+'</div>'}
 handlers.animal=id=>{
 const axes=labels.slice(0,5),pt=(i,r)=>[225+Math.sin(i*Math.PI*.4)*r,190-Math.cos(i*Math.PI*.4)*r]
 const poly=(r,c)=>'<polygon points="'+axes.map((_,i)=>pt(i,typeof r==='number'?r:125*r[i]).join(',')).join(' ')+'" stroke="'+c+'" fill="'+c+'" fill-opacity=".09" stroke-width="2"/>'
 const values=k=>axes.map((_,j)=>measure(k,j).r)
 stage.querySelectorAll('[data-a^="animal:"]').forEach(n=>n.classList.toggle('on',n.dataset.a==='animal:'+id))
 $('#radar').innerHTML=svg(450,360,[125,94,63,32].map(r=>poly(r,'#c3cebe')).join('')+axes.map((t,i)=>'<path d="M225 190L'+pt(i,125)+'" stroke="#a99"/><text text-anchor="middle" x="'+pt(i,167)[0]+'" y="'+pt(i,165)[1]+'" font-size="16">'+t+'</text>').join('')+poly(axes.map((_,i)=>F.reduce((n,a)=>n+values(a.id)[i],0)/5),'#42756c')+poly(values(id),'#ae482a'))
 $('#scores').innerHTML='<h3>'+db[id].name+'</h3><p>朱红为所选动物，青绿为五组比例的等权均值。外圈为 100%。</p>'+axes.map((t,j)=>{const m=measure(id,j);return b(t+'　'+m.n+' / '+m.d+'　'+Math.round(m.r*100)+'%','cell:'+id+'-'+j)}).join(' ');$('#birds').innerHTML=''
 }
 handlers.animal('F05');handlers.cell('B01-5');handlers.tool('长器械')
}
function traceView(id){
 if(!traces[id])id='B01'
 stage.innerHTML=head('习武观影　 /　轨迹观测','一招一迹')+'<div class="row"><a class="btn" href="ink.html#brush">以身为笔 · 画双腕轨迹 ↗</a></div>'+'<div class="row"><select id="clip" aria-label="动作">'+mov.map(a=>'<option value="'+a.id+'" '+(a.id===id?'selected':'')+'>'+a.id+' · '+a.title+'</option>').join('')+'</select>'+['手腕','手肘','肩部'].map((t,i)=>b(t,'joint:'+i)).join('')+'</div><div class="panel"><div class="film"><video controls playsinline preload="metadata" src="'+db[id].video.replace("assets/video/vid_ai_", "court/video/vid_ai_")+'"></video><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg></div><p><strong style="color:#ae3826">● 左侧</strong>　<strong style="color:#226290">● 右侧</strong>　<span id="seconds"></span>　'+b('全程轨迹','full')+'</p><p>按人物自身左右标示。播放或拖动进度条可查看最近两秒。MediaPipe Pose Landmarker Lite 约每秒取 4 帧，可见度低于 0.55 时断线。画面坐标未抵消镜头移动，遮挡、转身和动画造型可能造成误识。</p>'+dl('六个上肢点的采样数据','traces.json')+'　'+link('完整演示',db[id].url)+'</div><h2>六个观察点</h2><div class="grid">'+gallery(groupOf(id))+'</div>'+method
 const v=stage.querySelector('video'),g=$('.film svg'),data=traces[id];let joint=0,full=true
 $('#clip').onchange=e=>location.hash='trace/'+e.target.value
 function drawPath(){
 const t=v.currentTime,points=full?data:data.filter(r=>r[0]<=t+.05&&r[0]>=t-2)
 $('#seconds').textContent=(full?'全程':'最近两秒')+' · '+t.toFixed(2)+' 秒'
 g.innerHTML=['#d44126','#146ba9'].map((color,side)=>{
 let path='',last
 for(const r of points){const a=r[5-joint*2+side];if(a)path+=(last?'L':'M')+(a[0]*1000)+' '+(a[1]*1000);last=a}
 return '<path d="'+path+'" fill="none" stroke="white" stroke-width="7"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="4"/>'+(last?'<circle cx="'+last[0]*1000+'" cy="'+last[1]*1000+'" r="9" fill="'+color+'" stroke="white" stroke-width="3"/>':'')
 }).join('')
 }
 v.ontimeupdate=drawPath;v.onplay=v.onseeking=()=>{full=false;drawPath()};handlers.full=()=>{full=!full;drawPath()};handlers.joint=i=>{joint=+i;stage.querySelectorAll('[data-a^="joint:"]').forEach((n,j)=>n.classList.toggle('on',j===joint));drawPath()};handlers.joint(0)
}
stage.onkeydown=e=>{if(e.target.matches('g[data-a]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}}


handlers.savedPlace=x=>{selected=+x;location.hash='map'}
window.onhashchange=route
window.addEventListener('wu-revisit-workshop',route)
window.addEventListener('popstate',()=>{if(tab===location.hash.slice(1)&&['map','graph'].includes(tab)){const y=scrollY;route();scrollTo(0,y)}})
route()
})()

