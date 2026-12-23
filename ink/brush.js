(()=>{
'use strict'
const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),blend=(a,b,t)=>a+(b-a)*t
const tones=['#163f3a','#a33e27']
const recipes=[
 ['云手','双腕一上一下，慢慢交换左右，看看两道弧线在哪里相遇。'],
 ['双手托天','双腕从腹前缓慢向上举，越过额头，山间的雾会散开。'],
 ['鸟戏','把手臂展向两侧，缓缓起落，试着唤出画中的白鹤。'],
 ['自由运笔','自由移动双腕。慢行墨浓，快行墨淡，在一点稍停，让墨迹晕开。']
]
const via={camera:'体感记录',demo:'动作演示',mouse:'手动绘制'}
function sheet(){let c=document.createElement('canvas');c.width=1280;c.height=800;return c}
window.InkModes.brush=api=>{
 const strokes=sheet(),ink=strokes.getContext('2d'),wash=sheet(),water=wash.getContext('2d')
 const el=api.panel
 el.innerHTML='<h3>选一式落笔</h3><div class="row" id="recipe">'+recipes.map((entry,i)=>'<button class="btn" data-recipe="'+i+'">'+entry[0]+'</button>').join('')+'</div><p id="cue"></p><div class="inkData"><span><i></i>左腕 · 黛青</span><span><i></i>右腕 · 朱砂</span><strong id="duration"></strong></div><div class="row"><button class="btn primary" id="seal">题款成画</button><button class="btn" id="clear">另起一卷</button><a class="note" href="workshop.html#trace/B01">读动画轨迹 ↗</a></div>'
 const buttons=[...el.querySelectorAll('[data-recipe]')],time=el.querySelector('#duration'),save=el.querySelector('#seal')
 let index=api.item==='B01'?1:0,prev=[null,null],age=0,seconds=0,bird=-1,horizon=.35,mist=.56,flying=false,still=[0,0],moved=0,prevHint='',span=0,raised=0,spread=0,cycle=0,ended=false
 let seed=4876
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function clear(){
  ink.clearRect(0,0,1280,800);water.clearRect(0,0,1280,800)
  prev=[null,null];still=[0,0];seconds=0;moved=0;span=raised=spread=0;bird=-1;mist=.56;horizon=.35;flying=false;prevHint='';ended=false;time.textContent='0.0 秒';save.disabled=true
 }
 function reset(){age=0;cycle=0;clear();buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));el.querySelector('#cue').textContent=recipes[index][1];api.status('抬动双腕，在画中落下第一笔。',0)}
 buttons.forEach((b,i)=>b.onclick=()=>{index=i;api.resume();reset()});el.querySelector('#clear').onclick=()=>{api.resume();reset()}
 function line(c,a,b,width,color,alpha,dx=0,dy=0){
  c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.lineCap='round';c.beginPath();c.moveTo(a.x+dx,a.y+dy);c.lineTo(b.x+dx,b.y+dy);c.stroke()
 }
 function dab(c,u,v,r,color,alpha){
  c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(u,v,r,0,tau);c.fill()
 }
 function bloom(x,y,r,color){
  const g=water.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'50');g.addColorStop(.63,color+'14');g.addColorStop(1,color+'00')
  water.globalAlpha=.75;water.fillStyle=g;water.fillRect(x-r,y-r,r*2,r*2)
 }
 function stroke(d,i,dt){
  let a=prev[i],color=tones[i]
  if(!a||Math.hypot(a.x-d.x,a.y-d.y)>225){prev[i]={...d,width:7};still[i]=0;return 0}
  const dist=Math.hypot(a.x-d.x,a.y-d.y)
  if(dist<(api.source==='camera'?3.6:1.1)){
   still[i]+=dt
   if(still[i]>.19&&still[i]<1&&moved>3)bloom(a.x+rand()*7-3.5,a.y+rand()*6-3,8+still[i]*26,color)
   return 0
  }
  const b={x:d.x,y:d.y},speed=dist/Math.max(.01,dt)
  still[i]=0
  const width=b.width=blend(a.width,4+17*Math.exp(-speed/265)+2*Math.sin(age*3.3+i),.35)
  line(water,a,b,width*2.1,color,.065)
  line(ink,a,b,width*.72,color,.59)
  for(let z=-7;z<=7;z++){
   const off=(z+.7*rand())*width*.077
   line(ink,a,b,.36+rand()*1.7,color,(.68-.04*Math.abs(z))*(.56+.42*rand()),off,-off*.72)
  }
  const flow=rand()
  if(flow>.53)bloom(b.x,b.y,1.7*width,color)
  if(flow>.84){
   for(let j=0;j<4;j++){
    const theta=rand()*tau,r=width*(.55+rand()*1.9)
    dab(ink,b.x+r*Math.cos(theta),b.y+r*Math.sin(theta),.48+rand()**3*3,rand()<.23?'#b1833a':color,.45+rand()*.36)
   }
  }
  prev[i]=b;return dist
 }
 function step(p,dt){
  if(ended)return
  age+=dt
  const l=p[15],r=p[16],w=Math.max(40,Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y)),sy=(p[11].y+p[12].y)/2
  const gap=Math.abs(r.x-l.x)/w,up=(sy-Math.max(l.y,r.y))/w
  span=Math.max(span,clamp((gap-.6)/2.55))
  spread=gap>2.65&&Math.abs(l.y-r.y)<w*.94&&Math.abs((l.y+r.y)/2-sy)<w*.88?spread+dt:0
  raised=up>.51?raised+dt:0
  horizon=blend(horizon,.35+.65*span,Math.min(1,dt*3.75))
  mist=Math.max(.03,mist-(raised>.12?dt*.87:dt*.046))
  if(!flying&&(spread>.32||index===2&&spread>.15)){flying=true;bird=0}
  if(bird>=0)bird+=dt
  let distance=stroke(l,0,dt)+stroke(r,1,dt)
  if(distance>0||moved>1){seconds+=dt;moved+=distance}
  if(seconds>=90)ended=true
  save.disabled=moved<12
  const label=ended?'本卷已满，请题款或另起一卷。':raised>.20?'托天 · 雾散见山':spread>.26?'展臂 · 白鹤出林':Math.min(...still)>.25&&moved>12?'停腕 · 墨迹渐渐晕开':index===1?'从腹前慢慢抬手，让雾散开。':index===2?'缓缓展臂，让白鹤飞出山林。':span>.94?'长卷已展。试着让两道墨迹交错。':'向两侧展臂，打开山水长卷。'
  if(prevHint!==label||Math.abs(horizon-span)>.004){api.status(label,span);prevHint=label}
  const s=seconds.toFixed(1)+' 秒';if(time.textContent!==s)time.textContent=s
 }
 function paper(c,printing){
  if(!printing){
   c.save()
   const edge=(1-horizon)*.23
   const v=c.createLinearGradient(0,0,1280,0)
   for(const [k,a]of [[0,.92],[edge,.72],[Math.min(.45,edge+.14),0],[1-edge-.14,0],[1-edge,.72],[1,.92]])v.addColorStop(k,'rgba(248,237,212,'+a*(1-horizon)+')')
   c.fillStyle=v;c.fillRect(0,0,1280,800)
   const fog=c.createRadialGradient(950,307,38,950,307,412)
   fog.addColorStop(0,'#fff6e4');fog.addColorStop(1,'#fff6e400');c.fillStyle=fog;c.globalAlpha=mist;c.fillRect(350,0,930,800)
   c.restore()
  }
  c.save();c.globalCompositeOperation='multiply';c.drawImage(wash,0,0);c.drawImage(strokes,0,0);c.restore()
  if(flying){
   const crane=api.animal('bird'),a=printing?1:clamp(bird/3.6)
   const size=112+32*Math.sin(Math.PI*a)
   c.save();c.globalAlpha=printing?1:clamp(bird*2)
   const x=1120-756*(1-(1-a)**2),y=415-317*a-83*Math.sin(a*Math.PI)
   c.drawImage(crane,x,y,size,size*crane.height/crane.width);c.restore()
  }
 }
 function draw(c,p){
  paper(c,false)
  if(!p){prev=[null,null];return}
  if(api.source!=='mouse'&&!ended)for(let i=0;i<2;i++){
   const a=p[15+i];dab(c,a.x,a.y,17,'#fff5dc',.84);dab(c,a.x,a.y,13,tones[i],.86);dab(c,a.x,a.y,4,'#fff8e8',1)
  }
  c.globalAlpha=1
 }
 function demo(){
  const t=age%17
  if(age>=17*(cycle+1)){clear();cycle++}
  let a=t*tau/7,l,r
  if(index===1){
   const v=(1-Math.cos(a))/2
   l=[564-45*Math.sin(a),550-v*451];r=[716+45*Math.sin(a),550-v*451]
  }else if(index===2){
   const v=(1-Math.cos(a))/2
   l=[449-v*202,546-v*386];r=[831+v*202,546-v*386]
  }else if(index===3){
   l=[600+312*Math.sin(a),380+215*Math.sin(2*a)];r=[730+251*Math.sin(a+.67),407+164*Math.cos(3*a)]
  }else{
   const q=t*tau/7.4-.28
   l=[565+229*Math.sin(q),404+159*Math.cos(q)+44*Math.sin(q*.5)]
   r=[722+230*Math.sin(q+.32),390-153*Math.cos(q+.3)+36*Math.sin(q*.85)]
   if(t>7.4){
    const e=clamp((t-7.4)/2),h=clamp((t-10.6)/2.7)
    l=[blend(l[0],290+260*h,e),blend(l[1],320-184*h,e)]
    r=[blend(r[0],990-260*h,e),blend(r[1],320-184*h,e)]
   }
  }
  return api.pose({l,r})
 }
 save.onclick=()=>{
  if(moved<12)return
  const pic=document.createElement('canvas');pic.width=1440;pic.height=1058
  const g=pic.getContext('2d')
  g.fillStyle='#f7f0dc';g.fillRect(0,0,1440,1058)
  g.save();g.translate(80,70);api.land(g);paper(g,true);g.restore()
  g.strokeStyle='#947343';g.lineWidth=2;g.strokeRect(70,60,1300,820)
  g.font='bold 45px SimSun,serif';g.fillStyle='#173a30';g.fillText('以身为笔　·　'+recipes[index][0],80,960)
  g.fillStyle='#675533';g.font='24px "Microsoft YaHei",sans-serif';g.fillText('卷间武韵　/　'+via[api.source]+'　·　双腕轨迹　·　'+seconds.toFixed(1)+' 秒',80,1010)
  g.fillStyle='#973a25';g.fillRect(1276,917,84,84);g.fillStyle='#fff1d7';g.font='32px SimSun,serif';g.fillText('身体',1285,951);g.fillText('书法',1285,986)
  const box=api.modal('我的身体书法','<div class="row"><button class="btn primary">保存水墨画</button><span class="note">仅保存墨迹与题款，不含摄像头画面。</span></div>')
  box.prepend(pic);box.querySelector('button').onclick=()=>api.save(pic,'以身为笔-'+via[api.source]+'-'+recipes[index][0]+'.png')
 }
 return {demo,step,draw,reset}
}
})()
