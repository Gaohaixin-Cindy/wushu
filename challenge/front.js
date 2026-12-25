(()=>{
 const pick=s=>document.querySelector(s),v=pick('.try-scene video'),play=pick('#pause-pose')
 const list=window.WushuPoses.filter(p=>p.video)
 let n=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const lang=()=>({en:2,ja:3}[document.documentElement.lang]||1)
 function titles(){
   const pose=list[n],i=lang()-2
   const names=i<0?[pose.title,pose.name]:pose.tr.slice(0,2).map(t=>t.split('|')[i])
   pick('#featured-pose').textContent=names.join(' · ')
   pick('#prev-pose').setAttribute('aria-label',['','上一个示范','Previous pose','前のお手本'][lang()])
   pick('#next-pose').setAttribute('aria-label',['','下一个示范','Next pose','次のお手本'][lang()])
   play.setAttribute('aria-label',(still?['','播放示范','Play','再生']:['','暂停示范','Pause','一時停止'])[lang()])
   play.classList.toggle('off',still)
 }
 function motion(){v.autoplay=!still;if(still)v.pause();else v.play().catch(()=>{});titles()}
 function show(next){
   n=(next+list.length)%list.length
   const id=list[n].id
   v.src='challenge/clips/'+id+'.mp4?v=six3'
   if(still)v.currentTime=2
   for (const a of [pick('#featured-pose'),pick('#try-current')]) a.href='challenge.html?id='+id
   motion()
 }
 if(still)v.currentTime=2
 play.onclick=()=>{still=!still;motion()}
 pick('#prev-pose').onclick=()=>show(n-1)
 pick('#next-pose').onclick=()=>show(n+1)
 new MutationObserver(titles).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 motion()
 const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)v.pause();else motion()})
 io.observe(v)
 const art=document.createElement('script')
 art.onload=()=>{pick('.crane img').src=window.dailyInk}
 art.src='js/daily-art.js';document.head.append(art)
})()
