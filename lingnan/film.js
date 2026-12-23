function finishMaterial(T,k,u){
 return new T.ShaderMaterial({uniforms:u,defines:{[k.toUpperCase()]:1},
 vertexShader:'varying vec2 pos;void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}',
 depthTest:false,depthWrite:false,
 fragmentShader:`
 varying vec2 pos;
 uniform sampler2D film,hall;
 uniform vec3 tint;
 uniform vec2 shape,px,shoe1,shoe2,pad;
 uniform float scale,base,time,lift,nearby,offset;
 float noise(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 float spot(vec2 v,vec2 size){v/=size;return exp(-dot(v,v));}
 vec2 sourcePoint(vec2 uv){return vec2(.5+(uv.x-.5)*pad.x,uv.y*pad.y);}
 float alpha(vec2 uv){
  uv=sourcePoint(uv);
  if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return 0.;
  return smoothstep(.034,.968,texture2D(film,vec2(uv.x,.5*clamp(uv.y,.0014,.9986))).r);
 }
 vec3 actor(vec2 uv){uv=sourcePoint(uv);return texture2D(film,vec2(uv.x,.5+.5*clamp(uv.y,.0013,.9987))).rgb;}
 float foot(vec2 p,vec2 toe){
  if(toe.x<0.)return 0.;
  vec2 d=p-toe;
  return (.68*spot(d,vec2(.043,.0065))+.34*spot(d,vec2(.074,.015))+.17*spot(d-vec2(.026,-.008),vec2(.106,.025)))*(1.-smoothstep(.00,.19,lift));
 }
 float mirror(vec2 p,vec2 toe,float seed){
  if(toe.x<0.||p.y>=toe.y)return 0.;
  float dy=toe.y-p.y;
  return alpha(vec2(p.x+seed*.009,toe.y+dy*1.17))*exp(-dy*8.)*spot(p-toe,vec2(.101,.18));
 }
 #ifdef QIANGSHU
 float flakes(vec2 p,float count,float speed,float seed){
   vec2 q=p*vec2(shape.x,1.)*count+seed;
   q+=vec2(-time*.014+.018*cos(time*.82+seed+p.y*3.),time*speed)*count;
   vec2 id=floor(q);
   float v=noise(id+seed);
   vec2 centre=vec2(.5+.30*sin(81.*v+time*.85),.23+.54*noise(id.yx+3.7));
   float width=count*(.00083+.00116*v);
   return spot(fract(q)-centre,vec2(width,width*1.19))*smoothstep(.56,.9,v)*(.69+.25*cos(v*52.+time));
 }
 #endif
 void main(){
  vec2 p=pos;
  vec2 uv=vec2(.5+(p.x-.5-offset)*shape.x/shape.y/scale,(p.y-base)/scale);
  float a=alpha(uv);
  float n=noise(gl_FragCoord.xy+floor(time*24.))-.5;
  float r=length((p-.5)*vec2(1.,.79));
  vec3 low=textureLod(hall,p,3.6).rgb;
  #ifdef DAOSHU
   vec3 c=textureLod(hall,p,0.).rgb;
   c+=clamp((c-textureLod(hall,p,1.45).rgb)*.27,-.024,.024);
  #else
   float level=.24+.41*smoothstep(.3,.71,r)+1.36*nearby;
   #if defined(QIANGSHU) || defined(CHANGQUAN)
    level=.10+.21*smoothstep(.3,.71,r)+.49*nearby;
   #endif
   vec3 c=textureLod(hall,p,level).rgb;
   c=mix(c,low,.032+nearby*.084);
  #endif
  c+=max(low-.63,0.)*.11;
  c*=1.-.29*smoothstep(.23,.748,r);
  c=(c-.4)*1.044+.393;
  float darkness=foot(uv,shoe1)+foot(uv,shoe2);
  vec2 anchor=shoe1.x<0.?shoe2:shoe2.x<0.?shoe1:.5*(shoe1+shoe2);
  if(anchor.x>=0.){
   vec2 d=uv-anchor;
   vec2 v=vec2(uv.x+d.y*1.99,anchor.y-d.y*3.25);
   float castPart=0.;
   if(d.y<.0&&d.y>-.30){
    float width=.009-.111*d.y+lift*.018;
    for(int j=0;j<6;j++){
     float angle=float(j)*1.047+.77*n;
     castPart+=alpha(v+vec2(cos(angle),1.46*sin(angle))*width);
    }
   }
   float size=mix(1.,1.25,lift);
   darkness+=(.23-.067*lift)*spot(d,vec2(.176,.046)*size)+(.062-lift*.026)*castPart*exp(min(0.,d.y*4.))*smoothstep(.0,.032,-d.y);
   #ifdef JIANSHU
    darkness+=.31*max(mirror(uv,shoe1,n),mirror(uv,shoe2,n))*(1.-lift);
   #endif
   #ifdef CHANGQUAN
    darkness*=.80;
   #endif
   c*=1.-vec3(.98,.925,.826)*min(.813,darkness);
  }
  if(a>.001){
    vec3 face=actor(uv);
    vec3 soft=.25*(actor(uv+vec2(px.x,0.))+actor(uv-vec2(px.x,0.))+actor(uv+vec2(0.,px.y))+actor(uv-vec2(0.,px.y)));
    face+=clamp(.41*(face-soft),-.038,.038);
    float lum=dot(face,vec3(.27,.64,.09));
    float rim=.7*(1.-alpha(uv+px*vec2(-1.7,2.3)))+.3*(1.-alpha(uv+px*vec2(-5.,4.9)));
    face=mix(face,vec3(lum),.07);
    face=face*tint*(.96+.051*uv.y)+vec3(.007,.013,.016);
    face=mix(face,low,.041*(1.-lum));
    #ifdef DAOSHU
     face=(face-.42)*1.052+.42;
     face+=vec3(.115,.083,.049)*rim*(1.-.6*lum);
    #elif defined(QIANGSHU)
     face+=vec3(.163,.148,.119)*rim*(1.-.63*lum);
    #else
     face+=vec3(.197,.134,.067)*rim*(1.-.5*lum);
    #endif
    face+=vec3(.051,.034,.017)*spot(uv-vec2(.353,.8),vec2(.25,.38));
    #if defined(JIANSHU) || defined(DAOSHU)
     float glint=smoothstep(.736,1.,lum)*rim;
     face+=vec3(.53,.67,.74)*glint*(.39+.61*pow(.5+.5*sin(time*9.+uv.x*11.),4.));
    #endif
    face=mix(face,c,(1.-a)*.13);
    c=mix(c,face,a);
  }
  #ifdef QIANGSHU
   float snow=.50*flakes(p,15.,.047,3.7)+.39*flakes(p,9.,.079,14.1);
   c=mix(c,vec3(.952,.971,1.),snow*(1.-.96*a));
  #elif !defined(JIANSHU)
   vec2 grain=(p+vec2(-.009,.012)*time)*vec2(39.,25.);
   #ifdef DAOSHU
     grain=(p+vec2(-.19,.019)*time)*vec2(22.,55.);
   #endif
   float q=noise(floor(grain));
   c+=vec3(.28,.191,.096)*spot(fract(grain)-vec2(.5+.37*sin(q*49.+time),.5+.28*cos(q*317.+time)),vec2(.014+.025*q))*smoothstep(.66,.964,q)*(1.-a*.82);
  #endif
  gl_FragColor=vec4(c+.011*n,1.);
 }`})
}
async function projector(canvas,video){
 const k=key
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,preserveDrawingBuffer:true})
 const display=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const cam=new T.PerspectiveCamera(38.5,2,.06,80)
 const clock={value:0}
 const stage=await landscape(T,k,{time:clock,fogMap:{value:airMap(T)}})
 const wind=(k==='daoshu'&&typeof windBanners==='function')?windBanners(T,stage,k):()=>{}
 const natural=(typeof naturalMotion==='function'&&['changquan','gunshu','taijishan','jianshu'].includes(k))?naturalMotion(T,stage,k):()=>{}
 const tex=new T.VideoTexture(video);tex.colorSpace=T.NoColorSpace
 const rt=new T.WebGLRenderTarget(1024,576,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,samples:window.devicePixelRatio<=1.25?2:0,colorSpace:T.NoColorSpace,depthBuffer:true})
 const u={time:clock}
 for(const [j,value] of Object.entries({film:tex,pad:new T.Vector2(clip.padded?clip.w/(clip.w+288):1,clip.padded?clip.h/(clip.h+60):1),hall:rt.texture,shape:new T.Vector2(2,clip.w/clip.h),px:new T.Vector2(1/clip.w,1/clip.h),shoe1:new T.Vector2(),shoe2:new T.Vector2(),tint:new T.Vector3(...zones[k].slice(2)),scale:1,base:0,nearby:0,lift:0,offset:0}))u[j]={value}
 display.add(new T.Mesh(new T.PlaneGeometry(2,2),finishMaterial(T,k,u)))
 let yaw=0,tilt=0,zoom=0,aspect=2
 const clamp=T.MathUtils.clamp
 function size(w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(k==='daoshu'?2:1.65,window.devicePixelRatio)){
   if(!w||!h)return
   const res=Math.min(dpr,Math.sqrt((k==='daoshu'?3200000:2160000)/(w*h))),width=Math.round(w*res),height=Math.round(h*res)
   aspect=w/h
   renderer.setSize(width,height,false)
   rt.setSize(width,height)
   u.shape.value.x=cam.aspect=aspect
 }
 function draw(t){
   if(video.readyState<2)return
   const f=clamp(Math.round(t*fps),0,last),[s,b,near,x,y,xx,yy,lift]=steps[f]
   const portrait=clamp((1.48-aspect)/.42,0,1)
   const cameraMotion=zones[k][1]*Math.sin(.324*t+.81)*.186
   const yRot=clamp(yaw+cameraMotion,-.106,.106)
   cam.fov=2*Math.atan(Math.tan(38.5*Math.PI/360)*Math.min(1,1.965/aspect)/(1+zoom+near*.104+.63*Math.abs(yRot)+.35*Math.abs(tilt)+.009*(1-Math.cos(.8*t))))*180/Math.PI
   cam.position.set(Math.sin(yRot)*focusZ,bodyHeight+tilt,(Math.cos(yRot)-1)*focusZ)
   cam.lookAt(0,bodyHeight,-focusZ);cam.updateProjectionMatrix()
   clock.value=t
   wind(t);natural(t)
   renderer.setRenderTarget(rt);renderer.render(stage,cam);renderer.setRenderTarget(null)
   u.nearby.value=near
   u.scale.value=s*(1+zoom)*(1-portrait*.08*(1-near))
   u.base.value=(b-.66)*(1+zoom)+.66
   if(k==='changquan'){
    // Zoom around the feet, keep the contact area on the foreground paving.
    const anchor=1.-Math.max(x<0?0:y,xx<0?0:yy)
    const ground=b+anchor*s
    u.base.value=ground*(1-.57*zoom)-anchor*u.scale.value
   }
   if(k==='qiangshu'){
    // Pan only in the opening close-up, when the thrust travels right.
    const narrow=1.-T.MathUtils.smoothstep(aspect,1.54,1.82)
    const lead=1.-T.MathUtils.smoothstep(f,48,73)
    u.offset.value=-.092*narrow*lead
   }
   u.lift.value=lift
   u.shoe1.value.set(x,1-y);u.shoe2.value.set(xx,1-yy)
   tex.needsUpdate=true
   renderer.render(display,lens)
 }
 size()
 return {size,draw,look(x,y,z){yaw=clamp(yaw+x,-.096,.096);tilt=clamp(tilt+y,-.115,.115);zoom=clamp(zoom+z,0,.31)},reset(){yaw=tilt=zoom=0}}
}
