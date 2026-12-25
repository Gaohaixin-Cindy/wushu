(()=>{
 const key='wushu.challenges.v3',armKey='wushu.challenges.v2',legacyKey='wushu.challenges.v1'
 const valid=n=>Number.isInteger(n)&&n>=0&&n<=100
 function readRecords(storageKey,ids){
   let data
   try{data=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{data={}}
   const records={}
   for(const id of ids){
     const v=data?.[id]
     if(!valid(v?.latest))continue
     const best=valid(v.best)?Math.max(v.latest,v.best):v.latest
     const attempts=Number.isSafeInteger(v.attempts)&&v.attempts>0?v.attempts:1
     const on=Number.isFinite(v.on)&&v.on>0&&v.on<8.64e15?v.on:0
     records[id]={latest:v.latest,best,attempts,on}
   }
   return records
 }
 const load=()=>readRecords(key,WushuPoses.map(p=>p.id))
 let db=load()
 function record(id,score){
   db=load()
   const old=db[id]||{}
   db[id]={latest:score,best:Math.max(score,old.best||0),attempts:(old.attempts||0)+1,on:Date.now()}
   let saved=true
   try{localStorage.setItem(key,JSON.stringify(db))}catch{saved=false}
   return {...db[id],saved}
 }
 const all=()=>WushuPoses.filter(p=>db[p.id]).sort((a,b)=>db[b.id].on-db[a.id].on)
 window.PoseRecords={all,record,get:id=>db[id]}

 // Keep storage and progress shared with the challenge. Only the journal needs its display.
 const root=document.getElementById('practice-records')
 // The same IDs identify different movements in v1. Keep the original labels independent of the live set.
 const armLabels={
   "W01-1": "长拳 · 双臂平展|Long fist · Open wings|長拳 · 両腕を開く",
   "W01-2": "长拳 · 双手上架|Long fist · High guard|長拳 · 両手を上げる",
   "W05-1": "南拳 · 单掌外推|Southern fist · Palm push|南拳 · 片手で押す",
   "W05-2": "南拳 · 双拳收胸|Southern fist · Twin fists|南拳 · 両拳を引く",
   "W07-1": "太极拳 · 上下分掌|Tai Chi · Split palms|太極拳 · 上下に開く",
   "W07-2": "太极拳 · 抱圆收势|Tai Chi · Hold a circle|太極拳 · 円を抱く",
   "W08-1": "太极扇 · 横送扇|Tai Chi fan · Fan sweep|太極扇 · 扇を横へ",
   "W08-2": "太极扇 · 举扇亮掌|Tai Chi fan · Fan salute|太極扇 · 扇を上げる",
   "W04-1": "剑术 · 平刺收腰|Sword · Level thrust|剣術 · 水平に突く",
   "W04-2": "剑术 · 斜展剑势|Sword · Sloping wings|剣術 · 斜めに開く",
   "W02-1": "刀术 · 屈肘亮掌|Saber · Raised palm|刀術 · 掌を立てる",
   "W02-2": "刀术 · 举刀展臂|Saber · High saber|刀術 · 刀を上げる",
   "W03-1": "棍术 · 横棍推掌|Staff · Staff and palm|棍術 · 横に伸ばす",
   "W03-2": "棍术 · 双手架棍|Staff · High block|棍術 · 頭上で構える",
   "W06-1": "枪术 · 斜架枪|Spear · Diagonal guard|槍術 · 斜めに構える",
   "W06-2": "枪术 · 横枪出手|Spear · Level spear|槍術 · 横に突く"
}
 const legacyLabels={
   'W01-1':'长拳 · 俯身展臂|Long fist · Open arms|長拳 · 両腕を開く',
   'W01-2':'长拳 · 提膝冲拳|Long fist · Lift the knee|長拳 · 膝を上げる',
   'W02-1':'刀术 · 推掌展臂|Saber · Open palm|刀術 · 掌を押す',
   'W02-2':'刀术 · 举臂护顶|Saber · High guard|刀術 · 頭を守る',
   'W03-1':'棍术 · 斜持横棍|Staff · Diagonal staff|棍術 · 斜めに構える',
   'W03-2':'棍术 · 侧身亮掌|Staff · Side stance|棍術 · 横に開く',
   'W04-1':'剑术 · 转身斜展|Sword · Diagonal wings|剣術 · 斜めに開く',
   'W04-2':'剑术 · 腰间横剑|Sword · Sword at waist|剣術 · 腰で構える',
   'W05-1':'南拳 · 屈肘护胸|Southern fist · Chest guard|南拳 · 胸を守る',
   'W05-2':'南拳 · 双拳前伸|Southern fist · Double punch|南拳 · 両拳を突く',
   'W06-1':'枪术 · 斜举起势|Spear · Diagonal lift|槍術 · 斜めに上げる',
   'W06-2':'枪术 · 横枪平送|Spear · Level reach|槍術 · 水平に伸ばす',
   'W07-1':'太极拳 · 斜举分掌|Tai Chi · Part the palms|太極拳 · 掌を開く',
   'W07-2':'太极拳 · 胸前收合|Tai Chi · Gather in|太極拳 · 胸前で合わせる',
   'W08-1':'太极扇 · 弓步送扇|Tai Chi fan · Reach forward|太極扇 · 前に伸ばす',
   'W08-2':'太极扇 · 高举开扇|Tai Chi fan · Open the fan|太極扇 · 扇を広げる'
 }
 const t=s=>window.InkWords.t(s)
 const heading=()=>t('一招入卷 · 挑战记录|My pose challenges|一手入巻 · 挑戦履歴')
 const legacyHeading=()=>t('旧版挑战记录|Previous edition · Pose challenges|旧版の挑戦履歴')
 function describe(v,label,id){
   const best=t('最高 |Best |最高 ')+v.best
   const latest=t('最近 |Latest |前回 ')+v.latest
   const attempts=t('挑战 '+v.attempts+' 次|Attempts '+v.attempts+'|挑戦 '+v.attempts+' 回')
   const date=v.on?new Date(v.on).toLocaleDateString(document.documentElement.lang):''
   return {id,label,stats:best+'　'+latest+'　'+attempts,date}
 }
 function journalRows(){
   const rows=all().map(p=>{
     const {title,name}=window.InkWords.lang(p)
     return describe(db[p.id],title+' · '+name,p.id)
   })
   const archived=[[legacyKey,legacyLabels],[armKey,armLabels]].flatMap(([key,labels])=>{
     const data=readRecords(key,Object.keys(labels))
     return Object.entries(data).map(([id,v])=>({v,label:t(labels[id])}))
   }).sort((a,b)=>b.v.on-a.v.on).map(({v,label})=>describe(v,label))
   return {rows,archived}
 }
 function appendRow(parent,{id,label,stats,date}){
   const row=document.createElement(id?'a':'div')
   row.className='logPose'
   if(id)row.href='challenge.html?id='+id
   const title=document.createElement(id?'b':'strong'),summary=document.createElement('span'),day=document.createElement('small')
   title.textContent=label+(id?' ↗':'')
   summary.textContent=stats
   day.textContent=date
   row.append(title,summary,day);parent.append(row)
 }
 function render(){
   if(!root)return
   document.querySelectorAll('[data-pose-i18n]').forEach(el=>el.textContent=t(el.dataset.poseI18n))
   const {rows,archived}=journalRows()
   const archiveOpen=root.querySelector('details')?.open
   root.replaceChildren()
   const h=document.createElement('h3');h.className='serif'
   h.textContent=heading()+'　'+rows.length+' / '+WushuPoses.length
   const link=document.createElement('a');link.href='challenge.html';link.className='source-link'
   link.textContent=t('去挑战一招 ↗|Try a pose ↗|挑戦する ↗')
   root.append(h,link)
   if(!rows.length){
     const empty=document.createElement('p');empty.className='empty-record'
     empty.textContent=t('完成一次动作挑战，就能在这里回看成绩。|Complete a pose challenge to see your scores here.|挑戦を終えると、ここに結果が表示されます。')
     root.append(empty)
   }
   for(const row of rows)appendRow(root,row)
   if(archived.length){
     const details=document.createElement('details'),summary=document.createElement('summary')
     details.style.gridColumn='1 / -1'
     details.open=!!archiveOpen
     summary.style.cursor='pointer'
     summary.textContent=legacyHeading()+' ('+archived.length+')'
     details.append(summary)
     for(const row of archived)appendRow(details,row)
     root.append(details)
   }
 }
 function refresh(){db=load();render()}
 if(root){
   window.poseExport=()=>{
     db=load()
     const {rows,archived}=journalRows()
     const line=({label,stats,date})=>[label,stats,date].join('　')
     const lines=['【'+heading()+'】',...rows.map(line)]
     if(!rows.length)lines.push(t('暂无记录|No records yet|記録はありません'))
     if(archived.length)lines.push('','【'+legacyHeading()+'】',...archived.map(line))
     return lines.join('\n')
   }
   render()
   new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
   document.getElementById('refresh-records')?.addEventListener('click',refresh)
 }
 window.addEventListener('storage',e=>{if(!e.key||e.key===key||(root&&(e.key===legacyKey||e.key===armKey)))refresh()})
 window.addEventListener('pageshow',refresh)
})()
