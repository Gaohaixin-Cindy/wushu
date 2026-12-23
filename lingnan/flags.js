// The two poles, the two cloths and their contact shadows are batched into three draws.
// Dimensions are metres. All shading and the embroidery texture use display RGB.
function windBanners(T,scene,k){
 const hall=k==='nanquan', desert=k==='daoshu'
 if(!hall&&!desert&&k!=='qiangshu')return ()=>{}
 const time={value:0}
 function silk(){
   const canvas=document.createElement('canvas')
   const W=canvas.width=desert?1024:384,H=canvas.height=desert?512:1152
   const g=canvas.getContext('2d'),tau=2*Math.PI
   let seed=19463
   function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   const silk=g.createLinearGradient(0,0,W,H)
   const cols=desert?['#581410','#ad2e17','#6d1b14','#932010']:hall?['#661a10','#c32e15','#8e180b','#a6220f']:['#5b1816','#9a2f23','#61181a','#80201a']
   cols.forEach((c,i)=>silk.addColorStop(i/3,c))
   g.fillStyle=silk;g.fillRect(0,0,W,H)
   const gold=hall?'#f6bb61':desert?'#fda146':'#dfa048'
   // Woven paths, cloud volutes and an eight-petal rosette, without raster dependencies.
   function stroke(path,width,alpha=1,c=gold){
     g.strokeStyle=c;g.lineWidth=width;g.globalAlpha=alpha;g.stroke(path)
   }
   function ring(r,w,a){const p=new Path2D();p.arc(0,0,r,0,tau);stroke(p,w,a)}
   function path(points){
     const p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));return p
   }
   function cloud(x,y,scale,r,a){
     g.save();g.translate(x,y);g.rotate(r);g.scale(scale,scale)
     stroke(new Path2D('M -99 15 C -58 20 -69 -9 -36 -4 C -43 -19 -29 -32 -15 -27 C -9 -59 31 -49 30 -28 C 67 -19 41 9 32 6 C 24 34 -10 18 1 -2 Q 8 -14 20 -3 C 29 7 13 9 11 4 M -67 16 C -33 16 -50 -6 -24 3 C -12 6 -25 -22 0 -18 M -56 32 Q -18 1 15 30 Q 32 40 60 17'),5,a)
     g.restore()
   }
   for(let y=-24;y<H+80;y+=85)for(let x=56;x<W+100;x+=115)cloud(x+((y+24)%170?50:0),y,.58,0,.11)
   function medallion(x,y,s,opacity){
     g.save();g.translate(x,y);g.scale(s,s)
     ring(92,3,opacity);ring(103,8,.58*opacity);ring(113,2,opacity)
     for(let i=0;i<8;i++){
       g.rotate(tau/8)
       stroke(new Path2D('M 0 -15 Q -36 -54 -8 -71 L 0 -88 L 8 -71 Q 36 -54 0 -15 Z M 0 -58 Q -11 -48 0 -32 Q 11 -48 0 -58'),4,opacity)
       stroke(path([[-22,-107],[0,-128],[22,-107]]),3,.7*opacity)
     }
     ring(12,5,opacity);g.restore()
   }
   if(desert){
     for(const [n,w,a] of [[13,13,.75],[35,4,.65],[49,1.8,.55]]){
       stroke(path([[825,n],[n,n],[n,H-n],[835,H-n]]),w,a)
     }
     medallion(295,H*.49,1.28,.68)
     cloud(465,145,.85,.06,.58);cloud(119,363,-.64,.12,.62)
     for(let j=0;j<2;j++){
       for(let i=40;i<844;i+=25){
         const y=j?H-20:20
         stroke(path([[i,y],[i+12,y+(j?-1:1)*13],[i+24,y]]),2.3,.57)
       }
     }
   }else{
     const point=hall?1138:687
     for(const [n,w,a] of [[11,14,.72],[35,3,.8],[47,3,.5]]){
       stroke(path([[n,H],[n,n],[W-n,n],[W-n,H]]),w,a)
       const y=point-n
       stroke(path([[n,y-101],[192,y],[W-n,y-101]]),w,a)
     }
     for(let x of [23,W-23])for(let y=39;y<H;y+=43){
       stroke(path([[x,y],[x-7,y+21],[x,y+42],[x+7,y+21],[x,y]]),2,.61)
     }
     medallion(192,hall?375:310,1.06,hall?.94:.78)
     cloud(185,125,1.32,-.08,.63);cloud(210,hall?605:502,-1.3,-.075,.65)
     if(hall){
       cloud(180,813,1.55,-.06,.67)
       g.save();g.translate(192,720);g.rotate(Math.PI/4);g.strokeStyle=gold;g.lineWidth=6;g.globalAlpha=.83;g.strokeRect(-28,-28,56,56);g.restore()
       medallion(192,951,.47,.68)
     }else{
       for(let i of [0,1])for(let j of [0,1]){
         const x=i?W-42:42
         stroke(path([[x,666+j*27],[x+(i?-1:1)*98,790+j*18],[x+(i?-1:1)*25,H]]),j?3:6,.73)
       }
     }
   }
   // Fine warp threads and aged, imperfect hems.
   let im=g.getImageData(0,0,W,H),pixels=im.data
   let chip=0
   const cuts=[.131,.188,.351,.456,.632,.695,.816,.956].map(v=>[v,.54+.185*Math.sin(42*v)])
   for(let y=0;y<H;y++){
     let v=y/H
     chip=chip*.8+(random()-.5)*14
     let end=1-.16*Math.abs(Math.sin(2.96*v*3.14))-.095*v+.011*Math.cos(66*v)+.007*chip
     for(let x=0;x<W;x++){
       const u=x/W, i=4*(y*W+x)
       let noise=(random()-.5)*18+(x%3?1:-6)+(y%4?1:-7)
       for(let j=0;j<3;j++)pixels[i+j]+=noise
       if(desert){
         let lost=u>end
         for(let j=0;j<cuts.length;j++){
           let cut=cuts[j][0]
           if(Math.abs(v-cut)>.123)continue
           let d=u-cuts[j][1]
           lost=lost||(d>0&&Math.abs(v-cut-.03*d-.005*Math.sin(u*53+cut*125))<d*(.098+random()*.045))
         }
         if(lost)pixels[i+3]=0
       }else{
         let x2=Math.abs(u-.5)*2
         let bottom=hall?.91+.09*(1-x2):.612+.388*Math.pow(x2,.72)
         if(v>bottom-.002*random())pixels[i+3]=0
       }
     }
   }
   g.putImageData(im,0,0)
   const map=new T.CanvasTexture(canvas)
   map.anisotropy=2;map.flipY=false
   return map
 }
 // A batched radial profile produces the wood, stone plinth, bronze ferrules and lance finials.
 function batch(){return {xyz:[],data:[],uv:[],idx:[]}}
 const rods=batch(),flags=batch(),shade=batch()
 function grid(target,n,m,make){
   const start=target.xyz.length/3
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const [x,y,z,anchor,side,type]=make(i/n,j/m,j)
     target.xyz.push(x,y,z);target.data.push(anchor,side,type);target.uv.push(i/n,j/m)
     if(i===0||j===0)continue
     const b=start+j*(n+1)+i
     target.idx.push(b-n-2,b-n-1,b,b,b-1,b-n-2)
   }
 }
 for(let side of [-1,1]){
   const left=side<0
   const depth=hall?5.85:desert?(left?5.94:5.51):(left?5.56:5.92)
   const z=hall?4.92-depth:-depth,h=depth*(hall?.625:.698)
   const x=h*(hall?.425*side:desert?(left?-.433:.315):(left?-.384:.325))
   const high=hall?2.60:desert?(left?2.46:2.58):(left?2.61:2.78)
   const width=hall?.38:desert?(left?1.58:1.31):.47
   const length=hall?1.29:desert?.78:1.68
   const start=hall?-width/2:desert?.022:.058
   // Types: 0 lacquer, 1 bronze, 2 stone, 3 dark iron, 4 cord.
   function turn(type,profile,bar=false,n=16,angle=0){
     grid(rods,n,profile.length-1,(u,v,j)=>{
       const [len,r]=profile[j], theta=angle+2*Math.PI*u
       const a=r*Math.cos(theta),b=r*Math.sin(theta)
       return [bar?len:a,bar?high+a:len,z+b,x,side,type]
     })
   }
   if(!hall){
     turn(2,[[0,.19],[.039,.19],[.052,.167],[.093,.167],[.103,.147],[.236,.134],[.25,.116],[.251,0]],false,4,Math.PI*.258)
     turn(3,[[.232,.083],[.263,.083],[.276,.057],[.3,.054],[.312,.041]],false,10)
     turn(0,[[.287,.037],[.46,.036],[high+.118,.025]])
     turn(1,[[.31,.041],[.336,.041],[.343,.037],[.418,.036],[.43,.04],[.451,.04],[.453,.036]])
     for(let y of [.47,.498,high-.16,high-.111,high+.032,high+.11]){
       const r=y<.6?.036:.026
       turn(1,[[y,r],[y+.003,r+.005],[y+.015,r+.005],[y+.02,r]])
     }
     turn(1,[[high+.095,.025],[high+.127,.039],[high+.136,.039],[high+.156,.026],[high+.168,.025],[high+.174,.036],[high+.181,.035],[high+.194,.016]])
     turn(1,[[high+.173,.021],[high+.224,.053],[high+.39,.001]],false,5,.36)
     if(desert){
       for(let i=0;i<5;i++){
         const y=high-i*length/4
         turn(4,[[y-.019,.026],[y-.013,.033],[y+.013,.033],[y+.018,.026]])
       }
     }
     // Surface tangent shadow; the left sun projects toward the camera and right.
     grid(shade,1,1,(u,v)=>[-.67+3.4*u,.013,z-.41+2.62*v,x,side,0])
   }
   if(!desert){
     const from=hall?start-.057:-.079,to=start+width+.06
     turn(0,[[from,.016],[to,.016]],true,12)
     for(let end of [from,to]){
       turn(1,[[end-.03,0],[end-.025,.023],[end-.016,.025],[end-.009,.018],[end+.014,.02],[end+.02,0]],true,12)
     }
     if(hall){
       for(let q of [from+.038,to-.038]){
         grid(rods,8,1,(u,v)=>[q+.005*Math.cos(2*Math.PI*u),high+v*.3,z+.005*Math.sin(2*Math.PI*u),x,side,4])
       }
     }
     for(let i=0;i<5;i++){
       const q=start+width*(.038+i*.231)
       turn(4,[[q-.012,.019],[q+.012,.019]],true,10)
     }
   }
   grid(flags,desert?56:22,desert?24:54,(u,v)=>[start+u*width,high-v*length,z,x,side,0])
 }
 const preamble=`
 attribute vec3 mounting;
 varying vec3 world;
 varying vec2 coord;
 varying float kind;
 float aspect(){return clamp(projectionMatrix[1][1]/projectionMatrix[0][0],1.02,2.18);}
 vec3 base(){
   vec3 p=position;
   #ifdef HALL
     p.x*=min(1.,aspect()*.56);
     // In narrow layouts the lions move toward the edge. Keep the cloth above them.
     p.y+=.14*(1.-smoothstep(1.07,1.45,aspect()))+.43*max(0.,2.6-p.y)*(1.-smoothstep(1.52,1.88,aspect()));
   #endif
   #ifdef HALL
     p.x+=mounting.x*aspect()*3.172/projectionMatrix[1][1];
   #else
     p.x+=mounting.x*aspect();
   #endif
   return p;
 }`
 const project=`
   world=p;coord=uv;kind=mounting.z;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 `
 const light=`
 varying vec3 world;
 varying vec2 coord;
 varying float kind;
 vec3 facing(){
   vec3 n=normalize(cross(dFdx(world),dFdy(world)));
   return n;
 }
 float grit(vec2 p){
   vec3 q=fract(vec3(p.xyx)*0.1031);
   q += dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z)-.5;
 }
 `
 function add(buf,name,vs,fs,uniforms={},transparent=false){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(buf.xyz,3))
   geom.setAttribute('uv',new T.Float32BufferAttribute(buf.uv,2))
   geom.setAttribute('mounting',new T.Float32BufferAttribute(buf.data,3))
   geom.setIndex(buf.idx)
   const mat=new T.ShaderMaterial({
      uniforms,defines:{[hall?'HALL':desert?'DESERT':'GARRISON']:1},
      transparent,depthWrite:!transparent,side:T.DoubleSide,
      vertexShader:preamble+vs+project+'}',fragmentShader:light+fs
   })
   mat.forceSinglePass=true
   const obj=new T.Mesh(geom,mat)
   obj.name='wind.'+name;obj.frustumCulled=false
   scene.add(obj)
 }
 add(rods,'standards','void main(){vec3 p=base();',`
 void main(){
   vec3 n=facing();
   vec3 key=normalize(vec3(-1.,.74,.18));
   vec3 V=normalize(cameraPosition-world);
   float lit=max(0.,dot(n,key));
   float flash=pow(max(0.,dot(n,normalize(key+V))),12.);
   float surface=grit(floor(world.xy*730.+world.z*579.));
   vec3 color;
   if(kind<.5){
     float grain=.06*sin(317.*coord.x+.74*sin(12.*world.y))+.052*cos(134.*coord.x);
     color=vec3(.21,.104,.066)*(.50+lit+grain)+.136*flash;
   }else if(kind<1.5){
     color=vec3(.56,.343,.13)*(.31+lit)+vec3(.66,.524,.35)*flash;
   }else if(kind<2.5){
     color=vec3(.49,.433,.37)*(.41+.79*lit+.093*surface)*smoothstep(-.12,.1,world.y);
   }else if(kind<3.5){
     color=vec3(.23,.178,.137)*(.45+lit)+.32*flash;
   }else{
     color=vec3(.434,.141,.062)*(.56+lit+.14*sin(127.*coord.y));
   }
   #ifdef DESERT
     color=color*vec3(1.06,.844,.616)+vec3(.098,.05,.032);
   #else
     color+=vec3(.081,.068,.056);
   #endif
   gl_FragColor=vec4(color+.024*surface,1.);
 }`)
 add(flags,'brocade',`
 uniform float seconds;
 void main(){
   vec3 p=base();
   float u=uv.x,v=uv.y,side=mounting.y;
   float t=seconds+.923*side;
   #ifdef DESERT
     float w=u*11.5-t*5.25+v*.91+.5*sin(v*7.+t);
     float puff=sin(w)+.46*sin(w*1.84+.71*v)+.28*cos(v*9.+w*2.1);
     float tails=u*u*smoothstep(.4,1.,u);
     p.z+=u*(.138*puff+.075*sin(t+v*4.)+.12)+.021*sin(v*13.)*smoothstep(0.,.2,u);
     p.y+=u*(-.21+.059*sin(1.79*t)+.047*sin(w*.66))+.052*tails*sin(v*20.+1.7*w);
     p.x+=u*(.069*cos(.64*w)+.033*cos(2.*w)+.035*sin(1.1*t));
     p.x=mix(mounting.x*aspect(),p.x,min(1.,.535*aspect()));
   #elif defined(HALL)
     float sway=sin(v*3.3-t*1.83+u*.4);
     p.x+=v*v*.034*sway;
     p.y+=.01*v*sin(9.*u-1.3*t);
     p.z+=.01+.022*sin(u*18.+v*v*.9*sway)+v*(.033*sway+.015*cos(7.*u+3.*v-t));
   #else
     float w=7.*v-3.55*t+.8*u;
     float flutter=sin(w)+.5*cos(2.12*w+4.*u)+.28*sin(3.9*w);
     p.x+=v*v*(.167+.098*sin(w*.65)+.025*flutter);
     p.z+=.029*sin(18.*u+.24*v)+v*(.058*flutter+.04*cos(7.*u+w));
     p.y+=v*v*(.045+.029*sin(5.*u-3.*t)+.023*cos(2.5*w));
   #endif
 `,`
 uniform sampler2D silkMap;
 void main(){
   vec4 dyed=texture2D(silkMap,coord);
   if(dyed.a<.47)discard;
   vec3 n=facing(),V=normalize(cameraPosition-world);
   vec3 fabric=dyed.rgb/max(dyed.a,.9);
   #ifdef DESERT
     vec3 sunlight=normalize(vec3(-1.,.67,.12));
     float f=dot(n,sunlight);
     float warm=pow(max(.0,f),2.);
     vec3 color=fabric*(.786+.408*f)+vec3(.152,.082,.042)*warm+vec3(.076,.018,.006);
     color*=.79+.21*smoothstep(.0,.124,coord.x);
   #else
     float f=dot(n,normalize(vec3(-.93,.4,.34)));
     vec3 color=fabric*(.718+.394*f)+vec3(.053,.04,.038);
     color*=.68+.32*smoothstep(.0,.123,coord.y);
     #ifdef HALL
       color*=vec3(.921,.882,.839);
     #endif
   #endif
   float sheen=pow(max(0.,1.-abs(dot(n,V))),3.);
   color+=vec3(.13,.092,.066)*sheen+.028*grit(floor(coord*vec2(480.,610.)));
   gl_FragColor=vec4(color,1.);
 }`,{seconds:time,silkMap:{value:silk()}})
 if(!hall)add(shade,'cast','void main(){vec3 p=base();',`
 void main(){
   vec2 p=coord*vec2(3.4,2.62)-vec2(.67,.41);
   vec2 d=normalize(vec2(.85,.675));
   float a=dot(p,d),b=dot(p,d.yx*vec2(-1.,1.));
   float w=.021+max(0.,a)*.054;
   float shadow=.46*exp(-b*b/(w*w))*(1.-smoothstep(.05,2.45,a))*smoothstep(-.02,.06,a);
   float offset=smoothstep(-.15,.042,a)*(1.-smoothstep(.03,.76,a));
   shadow+=.34*exp(-29.*b*b)*offset;
   shadow+=.49*exp(-dot(p,p)*25.);
   gl_FragColor=vec4(.072,.04,.046,min(.77,shadow));
 }`,{},true)
 return function update(t){time.value=t}
}

