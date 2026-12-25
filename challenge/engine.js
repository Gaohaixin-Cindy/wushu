/* Front-facing exercise. Only shoulders, elbows and wrists enter the comparison.
 * Camera landmarks are normalized by the video size. Use the source aspect ratio. */
(()=>{
 'use strict'
 const ids=[11,12,13,14,15,16], sides=[11,12]
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const vec=(p,i,j)=>({x:p[j].x-p[i].x,y:p[j].y-p[i].y})
 const avg=v=>v.reduce((s,x)=>s+x,0)/v.length
 const median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]
 const angle=(a,b)=>Math.atan2(Math.abs(a.x*b.y-a.y*b.x),a.x*b.x+a.y*b.y)*180/Math.PI
 const bend=(p,i)=>angle(vec(p,i,i+2),vec(p,i+2,i+4))
 function grade(e,good,bad){
   const k=Math.max(0,Math.min(1,(Math.abs(e)-good)/(bad-good)))
   return 1-k*k*(3-2*k)
 }
 // The same compact drawing is used by the on-screen guide and scorer.
 function drawing(pose){
   const p=[]
   for(const i of sides){
     const sign=i===11?-1:1
     p[i]={x:.5+sign*.086,y:.54}
     for(let k=0;k<2;k++){
       const a=pose.angles[(i-11)*2+k]*Math.PI/180
       const from=p[i+2*k],r=k?.138:.149
       p[i+2*k+2]={x:from.x+sign*r*Math.cos(a),y:from.y+r*Math.sin(a)}
     }
   }
   return p
 }
 const start='请正对镜头，让两侧肩膀都入镜'
 const inside=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1
 const visible=(p,limit=.32)=>inside(p)&&(p.visibility??1)>=limit&&(p.presence??1)>=.40
 function framing(lm,aspect){
   if(!Number.isFinite(aspect)||aspect<=0||!sides.every(i=>visible(lm?.[i])))return start
   if(Math.abs(lm[11].x-lm[12].x)*aspect<.052)return '请靠近镜头一点，并保持上身清晰'
   return null
 }
 function check(lm,aspect,pose){
   const error=framing(lm,aspect)
   if(error)return error
   // When wrists overlap, a model can locate the second wrist with reduced
   // confidence. Require a visible partner and two actual, nearby coordinates.
   const close=(pose.id==='SALUTE'||pose.id==='B01')&&inside(lm[15])&&inside(lm[16])&&
     Math.hypot((lm[15].x-lm[16].x)*aspect,lm[15].y-lm[16].y)<.76*Math.abs(lm[11].x-lm[12].x)*aspect&&
     (visible(lm[15])||visible(lm[16]))
   const missing=ids.filter(i=>!visible(lm[i],i>14&&close ? .15 : .32))
   if(!missing.length)return null
   if(missing.some(i=>lm[i]?.y<.01))return '手举出画面了，请把镜头稍微抬高'
   if(missing.some(i=>lm[i]?.y>.99))return '手在画面下方，请把镜头稍微压低'
   if(missing.some(i=>lm[i]?.x<.01||lm[i]?.x>.99))return '请离镜头远一点，让双手都入镜'
   if(pose.id==='SALUTE')return '两手稍微分开一点，露出手腕就好'
   if(pose.id==='B01')return '双手稍微分开，手肘可以弯一点'
   return '请露出两侧手肘和手腕，避免手臂相互遮挡'
 }
 function normalize(lm,aspect){
   // Order by shoulder position, then keep that whole arm together, including in a mirror.
   const p=[]
   for(const i of ids){
     const a=lm[lm[11].x<lm[12].x?i:i%2?i+1:i-1]
     p[i]={x:a.x*aspect,y:a.y}
   }
   const length=avg(sides.map(i=>dist(p[i],p[i+2])+dist(p[i+2],p[i+4])))
   const width=dist(p[11],p[12])
   if(length<.06||length<width*.44||length>width*4.6)return null
   // A short projected shoulder line must not magnify a slight turn of the body.
   const scale=.8*length+.2*Math.min(length*1.35,width*1.67)
   const result=[]
   for(const i of sides){
     const sign=i===11?-1:1
     result[i]={x:sign*.30,y:0}
     for(const j of [i+2,i+4]){
       const d=dist(p[j],p[j-2])
       if(d<.045*scale||d>1.28*scale)return null
       const v=vec(p,i,j)
       result[j]={x:result[i].x+v.x/scale,y:v.y/scale}
     }
   }
   return result
 }
 const reflect=p=>p.map((_,i)=>{const v=p[i%2?i+1:i-1];return {x:-v.x,y:v.y}})
 function compare(a,b,id){
   // A folded arm can put a wrist almost exactly over a shoulder. The
   // shoulder-to-wrist angle is then noisy, so rely on the two segments.
   const align=(i,j)=>grade(angle(vec(a,i,j),vec(b,i,j)),17,81)
   const directions=sides.map(i=>{
     const reach=Math.min(dist(a[i],a[i+4]),dist(b[i],b[i+4]))
     const w=.36*Math.min(1,reach/.48)
     return (1-w)*(.51*align(i,i+2)+.49*align(i+2,i+4))+w*align(i,i+4)
   })
   // Both arms matter. Matching just one side of a T or a bow is insufficient.
   const pair=v=>.7*avg(v)+.3*Math.min(...v)
   let arms=pair(directions)
   let wrists=pair([15,16].map(i=>grade(dist(a[i],b[i]),.19,.88)))
   const elbows=pair(sides.map(i=>grade(bend(a,i)-bend(b,i),21,90)))
   // Account for the defining feature of each pose, with wide comfortable
   // ranges, so a horizontal reach, a side push and a drawn bow stay distinct.
   const spread=Math.abs(a[15].x-a[16].x)
   const [high,low]=[a[15].y,a[16].y].sort((x,y)=>x-y)
   const leastRaised=Math.max(a[13].y,a[14].y)
   const flex=Math.max(bend(a,11),bend(a,12))
   const below=(v,ok,poor)=>grade(Math.max(0,v-ok),0,poor-ok)
   const above=(v,ok,poor)=>below(-v,-ok,-poor)
   let shape=1
   switch(id){
     case 'W01-1':shape=above(spread,2.03,1.46)*below(Math.max(Math.abs(high),Math.abs(low)),.30,.61)*below(flex,44,80);break
     case 'W07-1':shape=above(low-high,.50,.13)*below(high,.01,.37);break
     case 'W05-1':shape=above(low,.36,.11)*below(spread,2.16,2.58)*above(flex,35,5)*below(flex,128,173);break
     case 'B01':shape=below(low,-.49,-.16);break
     case 'B02':shape=below(leastRaised,.23,.49)*below(spread,1.99,2.47)*above(flex,110,65);break
     case 'SALUTE':shape=below(spread,.46,.86)*below(low,.49,.80)*below(low-high,.28,.61);break
   }
   arms*=.76+.24*shape
   wrists*=.47+.53*shape
   const total=40*arms+30*wrists+20*elbows
   const worst=dist(a[15],b[15])>dist(a[16],b[16])?15:16
   const dy=a[worst].y-b[worst].y
   let tip='定势很稳，肩臂和示范很接近'
   if(shape<.65)tip={
     'W01-1':'双手向两边打开，尽量与肩同高',
     'W07-1':'一手抬到脸旁，另一手放低',
     'W05-1':'一手侧推，另一手往肋旁收',
     'B01':'把两只手都举到头顶上方',
     'B02':'一手收回胸前，两肘抬到肩高',
     'SALUTE':'双手靠拢，停在胸口前方'
   }[id]
   else if(total<80){
     if(Math.abs(dy)>.32)tip=dy>0?'试着把手腕再抬高一些':'试着把手腕放低一些'
     else if(elbows<.75)tip=bend(a,worst-4)>bend(b,worst-4)?'试着将手臂再舒展一些':'试着放松手肘，略微屈臂'
     else if(wrists<.76)tip=dist(a[15],a[16])<dist(b[15],b[16])?'双手可以再分开一些':'双手可以再靠近一些'
     else tip='对照示范，调整手臂伸展的方向'
   }
   return {total,tip,items:[['手臂方向',arms,40],['双腕位置',wrists,30],['手肘屈伸',elbows,20]]}
 }
 const drift=(a,b)=>Math.sqrt(avg([13,14,15,16].map(i=>dist(a[i],b[i])**2)))
 function create(pose){
   const target=normalize(drawing(pose),1)
   let samples,frozen,progress
   const reset=()=>{samples=[];frozen=null;progress=0}
   reset()
   const wait=(hint,status='waiting')=>({hint,status,progress,score:null,parts:[]})
   function update(lm,aspect,now=performance.now()){
     if(frozen)return frozen
     if(!Number.isFinite(now)){reset();return wait(start)}
     let last=samples.at(-1)
     if(last&&(now<last.time||now-last.time>950)){reset();last=null}
     const problem=check(lm,aspect,pose)
     if(problem)return wait(problem)
     const p=normalize(lm,aspect)
     if(!p)return wait('请稍微转向镜头，露出手肘和手腕')
     if(last&&now===last.time)return wait('请保持定势','holding')
     samples.push({time:now,p})
     samples=samples.filter(v=>now-v.time<=2000)
     // Use recent samples for a fast response as the arms settle. Keep
     // at least three actual readings even on low-frame-rate cameras.
     const recent=samples.filter(v=>now-v.time<=850)
     const windowed=recent.length>=3?recent:samples.slice(-3)
     // Estimate a typical pose first. Exclude occasional flipped or jumping limbs,
     // and require the latest observation to agree before capturing a postcard.
     const center=p.map((_,i)=>({x:median(windowed.map(v=>v.p[i].x)),y:median(windowed.map(v=>v.p[i].y))}))
     const here=v=>drift(v.p,center)<.23
     const cluster=windowed.filter(here)
     if(!cluster.length||cluster.at(-1)!==samples.at(-1)){
       progress=0
       return wait('动作就位后，请稍作停留','holding')
     }
     // Allow extra time to lift the hands if the participant is still at rest.
     const atRest=sides.every(i=>center[i+4].y>.80&&Math.abs(center[i+4].x-center[i].x)<.36)
     const span=atRest?samples.filter(here):cluster
     let duration=0
     for(let i=1;i<span.length;i++)duration+=Math.min(atRest?800:360,span[i].time-span[i-1].time)
     const required=atRest?1450:480
     progress=Math.min(.99, duration/required,cluster.length/3)
     if(duration<required||cluster.length<3||cluster.length<windowed.length*.62)
       return wait(atRest?'请照图抬手，摆好后停一下':progress>.64?'很好，再保持一下':'保持动作，左右均可','holding')
     const mean=p.map((_,i)=>({x:avg(cluster.map(v=>v.p[i].x)),y:avg(cluster.map(v=>v.p[i].y))}))
     const motion=avg(cluster.map(v=>drift(v.p,mean)))
     const direct=compare(mean,target,pose.id),reverse=compare(reflect(mean),target,pose.id)
     const mirrored=reverse.total>direct.total
     const result=mirrored?reverse:direct
     result.items.push(['动作稳定',grade(motion,.046,.205),10])
     const parts=result.items.map(([label,value,max])=>({label,score:Math.round(value*max),max}))
     const score=parts.reduce((s,v)=>s+v.score,0)
     frozen={status:'done',score,parts,mirrored,progress:1,hint:result.tip}
     return frozen
   }
   return {reset,update,framing}
 }
 window.WushuEngine=Object.freeze({create,drawing,visible})
})()
