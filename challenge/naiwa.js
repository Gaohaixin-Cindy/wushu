/* 奶蛙 · a single tapered body, softly shaded belly and independently articulated arms. */
(()=>{
 'use strict'
 const {sin,cos,abs,max,min,exp,pow,PI}=Math
 const sq=x=>x*x
 window.makeNaiwa=function(actor){
   const {part,mesh,shell,stroke,color,smooth}=MountainGuests
   const root=part(actor),body=part(root),hands=[],eyes=[]
   root.rotation.y=.822
   // The profile is shared by the face and torso, including the gently folded muzzle.
   const profile=[
     [.86,0,0,.04],[.884,.211,.222,.033],[.946,.419,.419,.018],
     [1.08,.603,.626,0],[1.265,.726,.775,.006],[1.46,.763,.824,.011],
     [1.663,.756,.823,.018],[1.868,.706,.775,.016],[2.083,.639,.691,.009],
     [2.281,.567,.565,-.011],[2.488,.482,.46,-.023],[2.649,.409,.395,-.016],
     [2.783,.366,.349,.02],[2.889,.346,.346,.096],[2.951,.342,.355,.148],
     [2.992,.338,.362,.158],[3.024,.333,.351,.161],[3.066,.332,.34,.167],
     [3.134,.325,.331,.174],[3.224,.298,.302,.165],[3.312,.226,.235,.157],
     [3.381,.123,.128,.148],[3.4,0,0,.145]]
   const point=shell(body,profile,(x,y,z)=>{
     const panel=smooth(1.16,.8,sq(x/(.629-.104*(y-1.65)))+sq((y-1.994)/.549))*smooth(.07,.33,z)
     const socket=exp(-sq((abs(x)-.184)/.131)-sq((y-3.174)/.113))*smooth(.21,.37,z)
     const sleeve=exp(-sq((abs(x)-.534)/.12)-sq((y-2.114)/.267))*smooth(-.09,.32,z)
     const wrist=exp(-sq((y-(1.719+.392*x*x))/.118))*smooth(.022,.24,abs(x))*smooth(.34,.63,z)
     const under=exp(-sq((y-2.892)/.096))*smooth(.177,.44,z)
     const gold=color('#edb447').lerp(color('#ffda62'),smooth(.868,3.34,y))
     return gold.lerp(color('#eecf92'),panel)
       .lerp(color('#77300e'),min(.93,sleeve*.59+wrist*.69+socket*.54+under*.17))
   },(x,y,f)=>max(f,0)*(
      .069*exp(-sq(x/.174)-sq((y-3.012)/.061))-
      .009*exp(-sq(x/.177)-sq((y-3.008)/.009))-
      .024*exp(-sq((abs(x)-.182)/.076)-sq((y-3.173)/.09))
   ),.071)
   const line=[]
   for(let k=-10;k<=10;k++){
     const v=k/10
     line.push([...point(3.008-.0015*sq(v),.457*v,.0026),.0062*(1-pow(v,8))])
   }
   stroke(body,line,'#482111',.007)
   for(const side of [-1,1]){
     const eye=part(body)
     eyes.push(eye)
     function patch(cx,cy,r,h,depth,tint,gloss){
       mesh(eye,48,14,(u,q)=>{
         const angle=cx+cos(u*2*PI)*q*r,dy=cy+sin(u*2*PI)*q*h
         const height=depth+.039*(1-sq(angle/.299)-sq(dy/.091))
         return point(3.175+dy,side*.634+angle,height)
       },tint,gloss,true)
     }
     patch(0,0,.297,.09,.006,(x,y)=>color('#6f9e59').lerp(color('#c6d574'),smooth(3.2,3.073,y)),.139)
     patch(-.048,-.008,.157,.052,.009,'#12210e',.02)
     patch(-.048,-.008,.146,.05,.013,'#080b09',.005)
     patch(-.102,.016,.014,.004,.017,'#b8c393',.049)
     // The ankle tapers before widening into a webbed, three-toed foot.
     const limb=part(root,side*.427,-.009,0)
     limb.rotation.y=side*.057
     shell(limb,[
       [.009,0,0,.121],[.016,.133,.315,.132],[.05,.161,.36,.165],
       [.111,.156,.332,.145],[.16,.12,.171,.037],[.21,.075,.091,0],
       [.261,.07,.079,.002],[.399,.12,.127,.015],[.6,.177,.19,.02],
       [.822,.216,.231,.011],[1.056,.244,.262,-.015],[1.153,.185,.21,-.026],[1.23,0,0,0]
     ],(x,y,z)=>{
       const toe=smooth(.015,.484,z)
       const joint=smooth(.4,.115,y)
       const occlusion=smooth(.65,1.031,y)*smooth(.36,-.11,side*x)
       return color('#edb34b').lerp(color('#765021'),joint*.78)
          .lerp(color('#483b17'),toe*joint).lerp(color('#8b3a0b'),occlusion*.74)
     },(x,y,f)=>smooth(.162,.062,y)*max(0,f)*(.012-.098*exp(-sq((abs(x)-.062)/.016))),.087)
     const arm=part(body,side*.444,2.322,.027)
     arm.scale.x=side
     hands.push(arm)
     const shade=(x,y,z)=>color('#f3bf46').lerp(color('#725223'),smooth(.702,.86,z-.36*x))
     stroke(arm,[
       [-.179,.204,-.045,0],[-.108,.102,-.018,.135],[.037,-.027,-.013,.2],
       [.112,-.201,.037,.207],[.136,-.34,.17,.194],[.128,-.398,.347,.191],
       [.072,-.443,.508,.184],[-.027,-.484,.644,.164],[-.103,-.492,.727,.151],
       [-.154,-.511,.763,.138],[-.184,-.502,.779,.12],[-.234,-.501,.8,0]
     ],shade,.057,.86)
     const fingers=(x,y,z)=>shade(x,y,z).lerp(color('#533e17'),smooth(-.16,-.296,x)*.87)
     for(let j=0;j<3;j++){
       const y=-.595+.078*j,len=-.292-.023*j
       stroke(arm,[
         [-.105,y+.028,.712,0],[-.174,y+.012,.778,.055],
         [-.239,y,.802+.012*j,.048],[len+.028,y-.012,.827+.013*j,.041],
         [len,y-.014,.831+.014*j,.03],[len-.016,y-.016,.833+.014*j,0]
       ],fingers,.048,.91)
     }
     stroke(arm,[
       [-.102,-.475,.746,0],[-.147,-.435,.751,.067],[-.192,-.39,.766,.058],
       [-.255,-.354,.783,.046],[-.278,-.35,.794,.036],[-.299,-.35,.793,0]
     ],fingers,.057)
   }
   return {
     update(t){
       const breath=sin(t*2.23),v=t%5.12
       body.scale.z=1+.011*breath
       body.scale.y=1+.003*breath
       body.position.y=-.003*breath
       hands.forEach((arm,i)=>arm.rotation.x=.017*sin(t*2.23+.34*i))
       for(const eye of eyes){
         eye.scale.y=1-.943*sin(PI*smooth(3.13,3.34,v))
         eye.position.y=3.175*(1-eye.scale.y)
       }
     }
   }
 }
})()
