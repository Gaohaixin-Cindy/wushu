// A preview only changes the displayed figure. It never calls PoseRecords.record.
window.PoseHonors=(()=>{
 'use strict'
 const {t}=InkWords
 const $=id=>document.getElementById(id)
 const canvas=$('companion'),still=$('fallback'),dialog=$('result')
 const tiers=[
   {min:80,id:'fist',name:'噜噜|Lulu|ルル',rank:'先天武学圣体|Born to Master Wushu|天賦の武才',
    line:'我还在蓄力，你都能开宗立派了！|I’m still warming up. You could start your own school!|まだ準備中なのに、もう流派を開けそう！'},
   {min:70,id:'palm',name:'奶龙|Nailong|ナイロン',rank:'松弛派掌门|Master of Ease|ゆるり流の達人',
    line:'高手过招，记得给自己留一手。|A true master always keeps a move in reserve.|達人はとっておきの一手を残すもの。'},
   {min:60,id:'niuniu',name:'牛牛|Niuniu|ニュウニュウ',rank:'牛气少侠|Mighty Young Hero|元気な若き侠客',
    line:'这招有多牛？看我尾巴摇得多欢！|You’ve got moves. Just look at my tail wag!|しっぽが踊るほど、いい技だね！'},
   {min:0,id:'naiwa',name:'奶蛙|Naiwa|ナイワ',rank:'江湖萌新|Rookie of the Realm|江湖の新人',
    line:'先别急，陪我摸摸肚子再来一招。|A little belly rub, then let’s try again.|おなかをなでて、もう一回！'}
 ]
 const at=score=>tiers.find(tier=>score>=tier.min)
 const files=new Map()
 function load(url){
   if(!files.has(url))files.set(url,new Promise((resolve,reject)=>{
     const tag=document.createElement('script')
     tag.src=url
     tag.onload=resolve
     tag.onerror=()=>{files.delete(url);tag.remove();reject(Error(url))}
     document.head.append(tag)
   }))
   return files.get(url)
 }
 const images=()=>load('challenge/stills.js?v=calf5').then(()=>window.PoseStills)
 let stage,active=null,request=0,lost=false
 const live=async()=>{
   await load('museum/three.js')
   await Promise.all(['ink/visit/sculpt','ink/visit/stage','challenge/naiwa','challenge/niuniu']
     .map(src=>load(src+'.js?v='+(src==='challenge/niuniu'?'calf5':'award4'))))
   if(!stage)stage=startStage(canvas,true,true)
   return stage
 }
 function switchFigure(tier){
   const number=++request
   active=tier
   stage?.('ready')
   const name=t(tier.name)
   $('actorName').textContent=name
   $('speech').textContent=document.documentElement.lang==='en'?'“'+t(tier.line)+'”':'「'+t(tier.line)+'」'
   $('guests').dataset.guest=tier.id
   $('turnBar').style.visibility='hidden'
   canvas.style.visibility='hidden'
   canvas.setAttribute('aria-label',name+t('，左右拖动或按方向键旋转，Home 键回正|, drag or use arrow keys to rotate. Home resets.|、ドラッグか矢印キーで回転、Homeで正面へ'))
   still.hidden=true
   still.alt=name
   const current=()=>number===request&&dialog.open
   let ready=false
   images().then(pics=>{
     if(!current()||ready)return
     still.src=pics[tier.id];still.hidden=false
   }).catch(()=>{})
   if(lost)return
   live().then(show=>{
     if(!current()||lost)return
     show(tier.id)
     show.pause(document.hidden)
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
       if(!current()||lost)return
       ready=true
       still.hidden=true
       canvas.style.visibility='visible'
       $('turnBar').style.visibility='visible'
     }))
   }).catch(()=>{if(current())stage?.pause(true)})
 }
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault()
   lost=true;stage?.pause(true)
   if(active)switchFigure(active)
 })
 canvas.addEventListener('webglcontextrestored',()=>{
   lost=false
   if(active)switchFigure(active)
 })
 canvas.addEventListener('keydown',e=>{
   const turn={Home:0,ArrowLeft:-Math.PI/8,ArrowRight:Math.PI/8}[e.key]
   if(turn!==undefined){e.preventDefault();stage?.turn(turn)}
 })
 $('turnBack').onclick=()=>stage?.turn(0)
 function display(tier,preview){
   dialog.classList.toggle('scored',!preview)
   for(const id of ['comparison','breakdown','resultActions'])$(id).hidden=preview
   $('marks').hidden=preview
   $('gallery').hidden=!preview
   const title=preview?'galleryHeading':'rank'
   dialog.setAttribute('aria-labelledby',title)
   dialog.showModal()
   $(title).tabIndex=-1
   $(title).focus({preventScroll:true})
   dialog.scrollTop=0
   switchFigure(tier)
 }
 function gallery(id){
   const root=$('tiers'),selected=tiers.find(a=>a.id===id)||tiers[0]
   root.replaceChildren()
   tiers.forEach((v,i)=>{
     const item=document.createElement('button'),pic=new Image(),text=document.createElement('span')
     const title=document.createElement('strong'),name=document.createElement('small'),score=document.createElement('b')
     pic.alt=''
     images().then(pics=>{pic.src=pics[v.id]}).catch(()=>{pic.hidden=true})
     title.textContent=t(v.rank);name.textContent=t(v.name)
     text.append(title,name)
     score.textContent=v.min+'–'+(i?tiers[i-1].min-1:100)
     item.append(pic,text,score)
     item.dataset.guest=v.id
     item.setAttribute('aria-pressed',v===selected)
     item.onclick=()=>{
       if(active===v){stage?.turn(0);return}
       for(const b of root.children)b.setAttribute('aria-pressed',item===b)
       switchFigure(v)
     }
     root.append(item)
   })
   display(selected,true)
 }
 function clear(){
   request++;active=null;stage?.('ready')
   still.hidden=true
 }
 async function picture(tier){
   const img=new Image()
   img.src=(await images())[tier.id]
   await img.decode()
   return img
 }
 return {at,gallery,picture,result:tier=>display(tier,false),clear,pause:on=>stage?.pause(on||lost)}
})()
