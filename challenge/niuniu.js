/* 牛牛 · the forehead, muzzle, brows and smile share one curved face.
   All positions are local, in the same units as the other visitors. */
(()=>{
 'use strict'
 window.makeNiuniu=function(actor){
  const {part,mesh,shell,stroke,color,smooth,suit,ell,union}=MountainGuests
  const {sin,cos,sqrt,pow,abs,max,min,exp,PI}=Math
  const sq=x=>x*x, TAU=PI*2, white='#fffdf5',black='#24232a', hoof='#252121'
  const ink=color(black),cream=color(white),blush=color('#ff716b'),peach=color('#ffdac5')
  const head=part(actor,0,1.52,.375),ears=[],eyes=[],lids=[]
  head.scale.set(.864,.767,.83)
  const width=y=>1.20*(y<.83?pow(max(0,1-pow(1-y/.83,2.6)),.393):pow(max(0,1-pow((y-.83)/1.55,2.42)),.44))
  const muzzle=(x,y)=>sq(x/1.17)+sq((y-.65)/.601)
  function surface(x,y,f){
    const bulge=.245*pow(max(0,1-.66*muzzle(x,y)),1.6)
    const socket=.063*exp(-sq((abs(x)-.448)/.314)-sq((y-1.391)/.239))
    const grin=.035*exp(-sq((abs(x)-.376)/.074)-sq((y-.663)/.072))
    return .802*width(y)*f+smooth(0,.5,f)*(bulge-socket-grin)
  }
  function point(x,y,d=0){
    const f=sqrt(max(0,1-sq(x/width(y))))
    return [x,y,surface(x,y,f)+d]
  }
  // A broad white blaze with two asymmetric black markings over the ears.
  mesh(head,208,134,(u,v)=>{
    const y=1.19*(1-cos(PI*v)),x=width(y)*sin(TAU*u),z=surface(x,y,cos(TAU*u))
    return [x,y,z]
  },(x,y,z)=>{
    const ax=abs(x),cheek=sq((ax-.762)/.283)+sq((y-.923)/.209)
    const edge=.191+.897*smooth(2.285,1.126,y)+.024*sin(12*y+1.72*x)+.012*cos(18*y+2*x)+.128*exp(-sq((y-1.759)/.261))
    const patch=smooth(edge-.041,edge+.041,ax+.88*smooth(.24,-.78,z))
    const c=cream.clone().lerp(ink,patch*smooth(.942,1.031,y+.075*sin(5*x+3*z)-.277*z))
    if(z<=0)return c
    const front=smooth(0,.38,z)
    c.lerp(peach,.86*front*smooth(1.23,.688,muzzle(x,y)))
    c.lerp(blush,.91*front*exp(-cheek*1.28))
    const eye=sq((ax-.446)/.283)+sq((y-1.398)/.255)
    c.lerp(color('#624236'),.32*smooth(1.76,1,eye)*smooth(1.18,1.44,y))
    c.lerp(color('#a33524'),.43*exp(-sq((ax-.377)/.065)-sq((y-.661)/.047)))
    c.lerp(color('#a76144'),.3*exp(-sq((ax-.32)/.11)-sq((y-.885)/.057)))
    return c
  },.059,true)
  function oval(parent,x,y,w,h,slope,depth,rise,c,g=.016,lum=0){
    return mesh(parent,56,13,(u,r)=>{
      const X=w*r*cos(TAU*u),Y=y+h*r*sin(TAU*u)+slope*X
      return point(x+X,Y,depth+rise*(1-r*r))
    },c,g,true,lum)
  }
  function strokeOnFace(points,tint){
    stroke(head,points.map(([x,y,r,d=.004])=>[...point(x,y,d),r]),tint,.012,.68)
  }
  for(const s of [-1,1]){
    // Cream horns, curved gently back towards the crown.
    stroke(head,[
      [s*.603,1.941,.088,0],[s*.689,2.071,.102,.198],
      [s*.772,2.18,.1,.174],[s*.846,2.32,.077,.138],
      [s*.854,2.455,.056,.094],[s*.827,2.538,.045,.053],[s*.797,2.566,.034,0]
    ],(x,y)=>color('#ba7e4c').lerp(color('#ffe2b4'),smooth(2.05,2.32,y))
      .lerp(color('#fff3d9'),.78*smooth(2.28,2.51,y)),.085)
    const ear=part(head,s*.897,1.621,-.124);ears.push(ear);ear.scale.x=s
    // Thick rounded fold framing the cupped inner ear.
    const radius=v=>pow(max(0,sin(PI*v)),.46)*(.96+.08*v)
    mesh(ear,72,56,(u,v)=>{
      const f=cos(TAU*u),q=sin(TAU*u),w=radius(v)
      return [.772*v,.255*v+.319*w*q,
         .181*v+w*(.183*f-.162*pow(max(f,0),4)-.083*q)]
    },(x,y,z)=>{
      const v=x/.772,dy=y-.255*v
      const inner=sq((dy+.087-.235*(v-.65))/.152)+sq((v-.65)/.293)
      const rose=color('#dc8b76').lerp(color('#ffdec1'),smooth(.27,.962,v))
      return ink.clone().lerp(rose,smooth(1.24,.73,inner)*smooth(-.015,.014,z-.181*v+.083*dy/.319))
    },.069,true)
    // Short relaxed eyebrows and dark, softly domed eyes.
    strokeOnFace([[s*.253,1.718,0],[s*.304,1.755,.022],[s*.416,1.789,.032],[s*.526,1.782,.026],[s*.601,1.745,.012],[s*.632,1.719,0]],'#382821')
    const eye=part(head);eyes.push(eye)
    const X=.445*s,Y=1.399
    oval(eye,X,Y+.007,.268,.257,s*.04,.006,.022,'#38221e')
    oval(eye,X,Y-.002,.254,.24,s*.04,.014,.048,'#fffdf3',.09,.49)
    const ix=.40*s,iy=1.387
    oval(eye,ix,iy,.202,.205,0,.055,.033,'#201212',.007)
    oval(eye,ix,iy,.19,.193,0,.064,.033,(x,y)=>color('#1f1414').lerp(color('#aa5627'),smooth(iy+.018,iy-.177,y)),.015)
    oval(eye,ix,iy+.018,.153,.159,0,.094,.014,'#120a0b',.003,.7)
    oval(eye,ix-.062,iy+.094,.047,.046,0,.112,.006,'#ffffff',0,1)
    oval(eye,ix+.069,iy-.052,.021,.022,0,.112,.004,'#fffced',0,1)
    const lid=part(head);lids.push(lid)
    stroke(lid,Array.from({length:13},(_,j)=>{
      const u=j/6-1
      return [...point(X+.21*u,1.438-.09*u*u,.024),.021*(1-u*u)]
    }),black,.014)
    oval(head,s*.32,.88,.087,.04,s*.412,.004,.008,'#934e3f')
    oval(head,s*.32,.877,.078,.033,s*.412,.012,.005,'#48201d')
    for(let j=0;j<3;j++){
      const x=.679+j*.082,y=.943+j*.006
      strokeOnFace([[s*(x-.019),y+.036,0],[s*x,y,.007],[s*(x+.02),y-.031,0]],'#dd6154')
    }
  }
  // The smile curls up at the dimples; a small tongue peeks out below.
  const lip=x=>.562+.106*sq(x/.387)
  const jaw=x=>lip(x)-.168*pow(max(0,1-sq(x/.387)),.87)
  mesh(head,84,18,(u,v)=>{
    const x=(u-.5)*.774
    return point(x,lip(x)*v+jaw(x)*(1-v),.009)
  },(x,y)=>color('#451818').lerp(color('#fc877e'),
      smooth(.548,.481,y+1.94*x*x)*smooth(0,.019,y-jaw(x))),.014)
  for (const s of [-1,1]){
    strokeOnFace([[s*.329,lip(.329),.003],[s*.373,.661,.014],[s*.401,.675,0]],'#713524')
  }
  // A short spotted coat, cloven hooves and a swishing tail.
  const coat=(x,y,z)=>{
    const spot=sq((x+.642)/.244)+sq((y-.845)/.188)+sq((z-.421)/.269)
    const saddle=sq((x-.115)/.635)+sq((y-1.75)/.545)+sq((z+.543)/.514)
    const side=sq((x-.715)/.25)+sq((y-1.076)/.231)+sq((z-.282)/.278)
    const rear=sq((x+.465)/.413)+sq((y-.794)/.423)+sq((z+.609)/.423)
    return cream.clone().lerp(ink,smooth(1.11,.89,min(spot,saddle,side,rear)))
      .lerp(color('#a98e73'),.66*smooth(1.11,1.65,y)*smooth(-.12,.36,z)+.25*smooth(.503,.124,y))
      .lerp(color('#714a31'),.51*exp(-sq((y-.966-.101*x)/.241))*smooth(.18,.62,z))
  }
  const body=part(actor)
  suit(body,(x,y,z)=>{
    const torso=ell(x,y-1.237,z+.071,.864-.093*(y-1.1),.922,.780-.045*(y-1.1))
    const leg=ell(abs(x)-.419,y-.547,z+.032,.219+.143*(y-.425),.533,.257+.134*(y-.425))
    const under=union(torso,leg,.198)
    return -union(-under,y-.108,.038)
  },coat,-.06,2.28,.029)
  for(const s of [-1,1]){
    const foot=part(actor,s*.419,0,-.032);foot.rotation.y=s*.168
    for(const k of [-1,1]){
      const toe=part(foot,k*.077,0,.01);toe.rotation.y=k*.082
      shell(toe,[[.001,0,0],[.004,.074,.164,.02],[.021,.097,.213,.037],[.084,.096,.203,.032],[.143,.095,.174,.017],[.177,.088,.144],[.186,0,0]],hoof,null,.061)
    }
  }
  // Crossed forelegs. The near wrist rests on the far forearm, with the
  // second hoof tucked under the opposite elbow, as in the supplied pose.
  const sleeveShadow=color('#aa8966')
  const sleeve=(x,y,z)=>cream.clone().lerp(sleeveShadow,
    .72*smooth(1.22,1.56,y)+.28*smooth(.62,.24,z))
  stroke(body,[
    [-.471,1.598,.126,0],[-.607,1.472,.265,.206],[-.743,1.278,.435,.216],
    [-.736,1.079,.590,.211],[-.597,.977,.706,.205],[-.373,.959,.778,.184],
    [-.115,1.001,.828,.153],[.139,1.103,.779,.126],[.247,1.131,.714,.098],[.33,1.167,.69,0]
  ],(x,y,z)=>sleeve(x,y,z).lerp(sleeveShadow,.54*smooth(-.674,-.143,x)*smooth(.967,1.152,y)),.083)
  stroke(body,[
    [.167,1.106,.755,0],[.229,1.14,.742,.099],[.32,1.155,.675,.109],[.427,1.137,.638,.086],[.501,1.117,.614,0]
  ],hoof,.054)
  stroke(body,[
    [.444,1.652,.119,0],[.605,1.494,.254,.196],[.741,1.335,.429,.205],
    [.765,1.189,.590,.197],[.637,1.145,.753,.189],[.423,1.159,.869,.175],
    [.151,1.206,.949,.157],[-.064,1.247,.952,.138],[-.18,1.269,.935,.119],[-.239,1.281,.919,0]
  ],sleeve,.076)
  stroke(body,[
    [-.129,1.26,.94,0],[-.166,1.261,.934,.119],[-.239,1.27,.907,.123],
    [-.348,1.239,.822,.113],[-.432,1.19,.743,.09],[-.491,1.136,.659,0]
  ],hoof,.068)
  const tail=part(body,.012,.861,-.665)
  tail.scale.x=1.222
  stroke(tail,[[-.064,.066,.064,0],[0,0,.055,.044],[.221,-.125,-.135,.031],[.587,-.123,-.18,.024],[.878,.037,-.152,.024],[.916,.279,-.124,.023],[.886,.373,-.12,.017]],white,.10)
  stroke(tail,[[.914,.268,-.124,.008],[.882,.386,-.116,.081],[.853,.479,-.12,.065],[.798,.587,-.107,.003]],black,.071)
  return {update(t){
    const breathe=sin(2.21*t),nod=sin(t*1.67)
    head.position.y=1.52+.009*breathe
    head.rotation.set(-.101+.014*nod,.045*sin(.95*t),.043+.027*sin(1.24*t))
    body.scale.z=1+.008*breathe
    tail.rotation.z=-.102+.134*sin(2.2*t);tail.rotation.y=-.077+.146*sin(1.8*t)
    ears.forEach((e,i)=>{e.rotation.z=(i?1:-1)*(.04*sin(t*2+i)+.16*pow(max(0,cos(t*2.45+i*1.4)),16)*sin(13*t))})
    const blink=.94*pow(max(0,cos((t-3.1)*1.67)),174)
    for(const eye of eyes){eye.visible=blink<.65;eye.scale.y=1-blink;eye.position.y=1.399*blink}
    for(const lid of lids)lid.visible=blink>=.65
  }}
 }
})()
