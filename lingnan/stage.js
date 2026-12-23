// Coordinates are in metres. Centre the movement on the same mark as the perspective camera.
const bodyHeight=1.22, focusZ=4.60
const zones={
 changquan:[.61,.051,1.05,.953,.91],
 taijiquan:[.729,.053,.984,1.006,.954],
 taijishan:[.73,.041,1.0,.975,.956],
 gunshu:[.680,.063,1.072,.973,.86],
 qiangshu:[.624,.048,.99,.99,1.048],
 daoshu:[.64,.072,1.035,.94,.862],
 jianshu:[.699,.074,.92,1.011,.974]
}
function relief(T,k){
 // Reproject the perspective plate onto the terrace, lake and distant landscape.
 const geom=new T.PlaneGeometry(1,1,240,144)
 const pos=geom.attributes.position, uv=geom.attributes.uv
 const bed=zones[k][0],f=2*Math.tan(20*Math.PI/180)
 const sm=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
 for(let i=0;i<pos.count;i++){
  const x=(uv.getX(i)-.5)*1.19,v=(uv.getY(i)-.5)*1.17
  const y=.5-v,edge=sm(.24,.50,Math.abs(x)),floor=bodyHeight/(f*Math.max(.025,y-.5))
  let z=bodyHeight/(f*(bed-.5))
  const ridge=z
  if(k==='jianshu')z-=edge*1.83+1.05*sm(.32,.50,-x)
  if(k==='taijiquan'||k==='taijishan'){
    let bank=sm(.26,.47,-x)+.62*sm(.32,.50,x)
    let above=Math.min(k==='taijiquan'?31:22,(bodyHeight+.37)/(f*Math.max(.03,y-.5)))
    z=above*(1-bank)+bank*(ridge-1.5)
  }
  // A masonry facade meets the ground in a hard line. Keep columns and gates rigid on orbit.
  if(k==='gunshu'||k==='qiangshu'||k==='daoshu'||k==='changquan')z=Math.min(ridge,floor)
  else z=T.MathUtils.lerp(Math.max(5.48,z),floor,sm(bed-.122,bed+.007,y))
  pos.setXYZ(i,x*2*f*z,bodyHeight+v*f*z,-z)
  uv.setXY(i,x+.5,v+.5)
 }
 geom.computeBoundingSphere()
 return geom
}
function airMap(T){
 let a=new Uint8Array(256*256),v=38573
 for(let i=0;i<a.length;i++){v=(Math.imul(v,1664525)+1013904223)>>>0; a[i]=v>>>24}
 let map=new T.DataTexture(a,256,256,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.needsUpdate=true
 return map
}
async function landscape(T,k,shared){
 const world=new T.Scene()
 const map=await new T.TextureLoader().loadAsync(plateURL)
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping
 map.anisotropy=2;map.colorSpace=T.NoColorSpace
 const mat=new T.ShaderMaterial({
  defines:{[k.toUpperCase()]:1},
  uniforms:{...shared,plate:{value:map}},
  vertexShader:`
   varying vec3 samplePos;
   void main(){
    samplePos=vec3(uv,1.)*(-position.z);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
  uniform sampler2D plate,fogMap;
  uniform float time;
  varying vec3 samplePos;
  float soft(vec2 p){return texture2D(fogMap,p/256.).r;}
  float haze(vec2 p){return soft(p)*.55+soft(2.17*p)*.28+soft(4.29*p)*.17;}
  float area(float y,float ctr,float w){float s=(y-ctr)/w;return exp(-s*s);}
  void main(){
    vec2 p=samplePos.xy/samplePos.z;
    float y=1.-p.y,x=p.x,t=time;
    float gleam=0.;
    #if defined(TAIJIQUAN) || defined(TAIJISHAN)
     #ifdef TAIJIQUAN
      float water=smoothstep(.551,.59,y)*(1.-smoothstep(.714,.728,y))*smoothstep(.14,.274,x)*(1.-smoothstep(.887,.952,x));
     #else
      float water=smoothstep(.58,.645,y)*(1.-smoothstep(.724,.73,y))*smoothstep(.06,.12,x)*(1.-smoothstep(.947,.99,x));
     #endif
     vec2 wave=vec2(x*25.+.58*t,145.*y-1.63*t);
     float sw=soft(wave)+.45*soft(wave*1.71+vec2(0.,3.4*t));
     p.y+=(.011*(sw-.727)+.0014*sin(417.*y+2.36*t))*water;
     gleam=.16*water*smoothstep(1.,1.35,sw);
    #endif
    #ifdef CHANGQUAN
     // Only the sea of clouds drifts. The balustrade and the distant roof retain their silhouette.
     float cloud=smoothstep(.25,.345,y)*(1.-smoothstep(.387,.422,y))*smoothstep(.15,.33,x)*(1.-smoothstep(.69,.75,x));
     p.x+=cloud*(.002*sin(t*.42)+.0012*sin(t*.29+5.*p.y));
    #endif
    #ifdef DAOSHU
     float cloth=smoothstep(.648,.682,x)*(1.-smoothstep(.68,.69,x))*area(y,.404,.033);
     p.y+=cloth*.007*sin(120.*x-6.*t);
    #endif
    #ifdef JIANSHU
     float canopy=smoothstep(.303,.49,abs(x-.5))*(1.-smoothstep(.10,.40,y));
     p.xy+=canopy*.0015*vec2(sin(2.*t+16.*y),cos(t+24.*x));
    #endif
    vec3 c=texture2D(plate,p).rgb+gleam;
    #ifdef TAIJIQUAN
     float fog=haze(vec2(x*7.-t*.28,37.*y-.21*t));
     c=mix(c,vec3(.99,.984,.93),.27*fog*area(y,.552,.044)*smoothstep(.1,.25,x));
     c*=1.-.085*smoothstep(.726,.786,y)*soft(vec2(x*15.+.18*sin(t),18.*y+.2*cos(t)));
    #endif
    #ifdef CHANGQUAN
     float flo=haze(vec2(x*9.-.33*t,y*17.-.1*t));
     c=mix(c,vec3(1.,.94,.92),.26*area(y,.36,.059)*smoothstep(.26,.80,flo)*smoothstep(.13,.28,x));
    #endif
    #ifdef QIANGSHU
     float mist=haze(vec2(x*7.-.17*t,y*27.+.12*sin(t*.63)));
     float valley=area(y,.262,.081)*smoothstep(.17,.32,x)*(1.-smoothstep(.625,.75,x));
     c=mix(c,vec3(.78,.864,.962),.23*valley*smoothstep(.14,.89,mist));
    #endif
    #ifdef DAOSHU
     float breeze=.44*sin(t*.78)+t*1.15;
     float plume=haze(vec2(x*4.-breeze,y*16.-.37*t+sin(8.*x+.41*t)));
     float sweep=haze(vec2(x*6.-2.7*breeze,y*44.+.53*t));
     c=mix(c,vec3(1.,.78,.54),.108*area(y,.64,.12)*smoothstep(.27,.85,plume)+.052*area(y,.75,.117)*smoothstep(.26,.93,sweep));
    #endif
    #ifdef GUNSHU
     c*=1.-.09*soft(vec2(19.*x+sin(1.31*t)*.15,21.*y+.31*cos(t)))*smoothstep(.65,.79,y);
    #endif
    #ifdef JIANSHU
     c*=vec3(.89,.98,.97);
     c+=vec3(.045,.05,.041)*haze(vec2(x*7.-.41*t,14.*y+.08*t))*area(y,.60,.11);
    #endif
    gl_FragColor=vec4(c,1.);
  }`
 })
 const obj=new T.Mesh(relief(T,k),mat)
 world.add(obj)
 return world
}

