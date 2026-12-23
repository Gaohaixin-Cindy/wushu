(()=>{
 const key='wushu-studio-v1',lang=()=>({en:1,ja:2}[document.documentElement.lang]||0),tr=s=>s.split('|')[lang()]||s.split('|')[0];
 function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
 function save(obj){try{localStorage.setItem(key,JSON.stringify(obj));return true}catch{alert('本机存储不可用，本次未保存。');return false}}
 window.inkStore={read,save}
 window.inkCollect=(id,k='bag')=>{const s=read();s[k]=[...new Set([...(s[k]||[]),id])];if(save(s)){
 const n=document.createElement('div');n.style='position:fixed;bottom:12%;left:50%;transform:translateX(-50%);background:#234d41;color:white;z-index:999;padding:10px 20px;border-radius:10px';n.textContent=tr(k==='bag'?'已收入武藏囊|Collected|収集しました':'已记入手札|Logged|記録しました');document.body.append(n);setTimeout(()=>n.remove(),1800)}}
 const page=location.pathname.split('/').pop().split('.')[0].replace(/^theatre-list$/,'theatre')||'index'
 if(page!=='index'){
 const trail=document.createElement('div');trail.id='way23';trail.dataset.i18nIgnore='';if(page!=='workshop')trail.className='belowHeader'
 const areas={history:'武脉溯源',practice:'武身习练',theatre:'习武观影',watch:'习武观影',about:'项目说明',today:'今日宜练',reflection:'武礼存思'}
 const parents={map:'history',library:'history',graph:'history',stats:'theatre',trace:'theatre',mirror:'practice',log:'reflection',quiz:'history',draw:'reflection'}
 function paint(){
 const parent=page==='workshop'?parents[location.hash.slice(1).split('/')[0]]||'history':page==='watch'?'theatre':page
 const prev=window.navigation?.entries?.()[window.navigation.currentEntry.index-1]
 const back=prev?.url?new URL(prev.url).origin===location.origin:!window.navigation&&((document.referrer&&new URL(document.referrer).origin===location.origin)||history.length>1)
 trail.innerHTML='<button type="button">← '+(back?'上一步':page==='workshop'||page==='watch'?'返回'+areas[parent]:'返回导览')+'</button><span>'+areas[parent]+'</span>'+(parent==='practice'&&page!=='workshop'?'<a href="workshop.html#mirror">古人邀你入画 ↗</a>':'')+'<a href="index.html#guide">全站导览 ☰</a>'
 if(!back&&!['workshop','watch'].includes(page))trail.firstChild.hidden=true
 trail.firstChild.classList.toggle('float23',scrollY>330);trail.firstChild.onclick=()=>{if(back)history.back();else location.href=page==='workshop'||page==='watch'?parent+'.html':'index.html#volumes'}
 }
 document.querySelector('main').before(trail);paint();window.addEventListener('pageshow',paint);window.addEventListener('hashchange',paint);window.addEventListener('popstate',paint)
 window.navigation?.addEventListener('currententrychange',paint)
 window.addEventListener('scroll',()=>trail.firstChild.classList.toggle('float23',scrollY>330),{passive:true})
 }
 if(page==='workshop')return
 const m={index:['#invitation','draw','今日武缘|Daily discovery|今日の武縁'],history:['#sources','library','古籍与文物 · 33 条资料|Library|資料室'],today:['#daily','draw','今日武缘 · 随机探索，独立于问卷|Random discovery · separate from survey|今日の武縁・質問票とは別です'],reflection:['#record-grid','log','我的武学足迹|Studio journal|工房手帳'],theatre:['#films','trace','动作轨迹|Trajectories|軌跡'],practice:['#practice-entries','trace','动作轨迹|Trajectories|軌跡'],watch:['#study-slot','trace','动作轨迹|Trajectories|軌跡'],about:['#sources','library','新增资料 · 馆藏号、版本与出处|Collection records|資料一覧']}[page]
 if(!m||page==='index'||page==='today')return
 const box=document.createElement('div');box.dataset.i18nIgnore='';box.style='display:flex;align-items:center;flex-wrap:wrap;gap:12px 26px;padding:15px 20px;margin:18px auto;background:linear-gradient(95deg,#e2eee6,#fcf6e8);border-left:3px solid #a75233;color:#234b3f;border-radius:3px;font-size:15px'
 function update(){box.replaceChildren();for(const [id,t] of [[m[1],m[2]],['draw','今日武缘 · 随机探索|Daily draw|今日の武縁'],['mirror','古人邀你入画|Pose studio|姿勢体験'],['map','山河有武|Atlas|地図'],['graph','知识图谱|Relations|関係図'],['stats','动作分析|Movement data|動作分析'],['quiz','文物猜猜看|Museum quiz|文物クイズ'],['log','武学足迹|Journal|手帳']]){
 if(!({history:['library','map','graph','quiz'],theatre:['stats','trace'],watch:['stats','trace'],reflection:['draw','log'],about:['library'],practice:[]}[page]||[]).includes(id))continue
 if(box.querySelector('a[href$="#'+id+'"]'))continue
 const a=document.createElement('a');a.href='workshop.html#'+id;a.textContent=tr(t)+' ↗';box.append(a)}
 if(page==='practice'){box.innerHTML='<a href="today.html">'+tr('今日宜练 · 制订计划|Daily plan|今日の予定')+' ↗</a>'}
 if(page==='reflection'){const s=read(),n=document.createElement('small');n.textContent=tr('典籍阅读|Read|読書')+' '+(s.read||[]).length+'　'+tr('习练|Practice|練習')+' '+(s.practice||[]).length+'　'+tr('武学笺|Notes|札')+' '+(s.works||[]).filter(w=>w.kind==='今日武学笺').length;box.append(n)}}
 update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});window.addEventListener('pageshow',update)
 const anchor=document.querySelector(m[0]);if(anchor)anchor.before(box);else document.querySelector('main').append(box)
})()
