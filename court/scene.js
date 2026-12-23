function courtView(canvas,onPick){
 const {PI,sin,cos,abs,min,max}=Math, V=T.Vector3, clamp=T.MathUtils.clamp
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.04,110), close=new T.Scene(),lens=new T.PerspectiveCamera(38,1,.01,20)
 const sway=buildValley(T,scene),{structure,sky,foliage}=scene.userData
 structure.castShadow=foliage.castShadow=true
 const load=url=>{let t=new T.TextureLoader().load(url,()=>{renderer.shadowMap.needsUpdate=true});t.colorSpace=T.SRGBColorSpace;return t}
 let sun=new T.DirectionalLight(0xffe5bc,2.42);sun.position.set(-6,9,-4);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:32});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00048;sun.shadow.normalBias=.013
 let fill=new T.HemisphereLight(0xfff1db,0xc3b4ae,1.62)
 scene.add(sun,fill);const key=new T.DirectionalLight(0xffebd2,2.12);key.position.set(-2,4,3)
 const rim=new T.DirectionalLight(0x98dfff,2.3);rim.position.set(3,2,-2);close.add(key,rim,new T.HemisphereLight(0xfff8e2,0xffc49b,1.53))
 const pave=load(courtAssets.tiles);pave.anisotropy=6
 const floor=new T.Mesh(new T.PlaneGeometry(17,17),new T.MeshLambertMaterial({map:pave,color:0xc6c9cd}))
 floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor)
 const {objects,flags}=furnish(scene,load)
 const wood=load(surface.bamboo),reed=new T.MeshBasicMaterial({map:wood,side:T.DoubleSide,alphaTest:.45})
 const bamboo=new T.Group();scene.add(bamboo)
 const stalks=new T.InstancedMesh(new T.CylinderGeometry(.032,.062,7,7),new T.MeshLambertMaterial({color:0x455733}),94)
 const sprays=new T.InstancedMesh(new T.PlaneGeometry(1.8,2.9),reed,94*6)
 bamboo.add(stalks,sprays);let tmp=new T.Object3D()
 for(let i=0;i<94;i++){
  let s=i%2?1:-1,x=s*(i<50?3.1+(i*7.143)%6:7.69+sin(i)),z=i<50?-7.3+sin(i*8):7*cos(i*6.17),a=sin(i*4)*.21,h=2.5+sin(i)
  tmp.rotation.set(0,0,a);tmp.position.set(x,h,z);tmp.updateMatrix();stalks.setMatrixAt(i,tmp.matrix)
  for(let j=0;j<6;j++){let l=cos(i+j*9)*3;tmp.position.set(x-l*sin(a)+.33*sin(j*8),h+l,z);tmp.rotation.set(.4*sin(j),i*j,.8*sin(j));tmp.updateMatrix();sprays.setMatrixAt(i*6+j,tmp.matrix)}
 }
 const season={value:2}
 function tint(mat,code){
  mat.onBeforeCompile=s=>{
   s.uniforms.season=season
   s.fragmentShader='uniform float season;\n'+s.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>')
  };mat.customProgramCacheKey=()=>code
 }
 tint(foliage.material,'float l=dot(outgoingLight,vec3(.56,.39,.05));if(season==1.)outgoingLight=l*vec3(.054,.255,.124);if(season==0.)outgoingLight=mix(l*vec3(.45,.77,.20),l*vec3(1.55,.76,.87),smoothstep(.39,.65,l));if(season==3.)outgoingLight=vec3(.76,.87,1.)*(l+.18);')
 tint(sky.material,'float l=dot(outgoingLight,vec3(.38,.43,.19));if(season==1.)outgoingLight=vec3(.48,.69,.72)*(l*.87+.1);if(season==0.)outgoingLight=mix(outgoingLight,vec3(.68,.91,.93)*l,.73);if(season==3.)outgoingLight=vec3(.66,.81,1.)*l+.055;')
 tint(structure.material,'if(season==3. && vColor.g>vColor.r*.99 && vColor.b>vColor.r*.86) outgoingLight+=vec3(.46,.52,.59);if(season==1.)outgoingLight*=vec3(.46,.73,.83);')
 tint(floor.material,'if(season==3.)outgoingLight=mix(outgoingLight,vec3(.64,.75,.84),smoothstep(.24,.51,length(vMapUv-.5))*.93);if(season==1.)outgoingLight*=vec3(.49,.73,.75);')
 const leaf=load(courtAssets.single),particleMat=new T.MeshBasicMaterial({map:leaf,side:T.DoubleSide,alphaTest:.33})
 const scatter=new T.InstancedMesh(new T.PlaneGeometry(1,1),particleMat,2300)
 for(let j=0;j<scatter.count;j++){
  let a=j*8.721,r=1+7*((j*4.18839)%1)**.36
  tmp.position.set(r*cos(a),.009+j%8*.0006,r*sin(a));tmp.rotation.set(-PI/2,0,a*7);tmp.scale.setScalar(.084+.04*cos(j));tmp.updateMatrix();scatter.setMatrixAt(j,tmp.matrix)
 }
 scene.add(scatter)
 const flakes=new T.InstancedMesh(new T.PlaneGeometry(1,1),particleMat,230),drops=new T.InstancedMesh(new T.PlaneGeometry(.006,.31),new T.MeshBasicMaterial({color:0xdbf4fa,opacity:.38,transparent:true,depthWrite:false,side:T.DoubleSide}),1700)
 const rings=new T.InstancedMesh(new T.RingGeometry(.96,1,24),new T.MeshBasicMaterial({color:0xbdebee,transparent:true,opacity:.31,depthWrite:false}),186)
 for(let o of [flakes,drops,rings]){scene.add(o);o.frustumCulled=false}
 const petals=new T.MeshBasicMaterial({color:0xffc6c7,side:T.DoubleSide})
 const round=new T.CircleGeometry(.5,8),flat=flakes.geometry
 function weather(i){
  season.value=i;scene.fog.color.set([0xece4cc,0xb2c8cc,0xf7deb7,0xc2d2e1][i]);scene.fog.density=[.043,.071,.035,.062][i]
  bamboo.visible=i===1||i===0;scatter.visible=flakes.visible=i!==1;rings.visible=drops.visible=i===1
  scatter.material=flakes.material=i===2?particleMat:petals;petals.color.set(i===0?0xffbcce:0xffffff);scatter.geometry=flakes.geometry=i===2?flat:round
  sun.intensity=[2.1,.48,2.65,1.18][i];fill.color.set([0xfffaec,0xd8faff,0xffeed3,0xd6efff][i]);renderer.shadowMap.needsUpdate=true
 }
 function wind(t){
  sway(t)
  for(let flag of flags){
   let p=flag.geometry.attributes.position
   for(let i=0;i<p.count;i++){let x=(i%15)/14,y=Math.floor(i/15)/25
    p.setXYZ(i,(x-.5)*.87+y*y*(.24+.21*sin(t*1.47+y*4)),( .5-y)*2.8+.065*y*sin(x*6+t*2),.13*y*sin(t*2.2-y*7+x*4)+.06*sin(x*13+t-y*6)*y)}
   p.needsUpdate=true;flag.geometry.computeVertexNormals()
  }
  let wet=drops.visible, o=wet?drops:flakes
  for(let j=0;j<o.count;j++){
   let a=j*39.5,x=(j*3.711)%17-8.5,z=(j*4.347)%16-8,y=7-(t*(wet?9+sin(j):.49+.21*sin(a))+a)%7
   if(wet&&Math.abs(z-camera.position.z)<1.25&&Math.abs(x-camera.position.x)<1.25)z-=3;tmp.position.set(x+(wet?y*.12:sin(a+t)*.61),y,z);tmp.rotation.set(wet?0:t*2+a,wet?0:a+t,wet?-.12:t+a)
   let s=wet?1:season.value===3?.029:.079+.04*cos(j);tmp.scale.set(s,season.value===0?s*.58:s,s);tmp.updateMatrix();o.setMatrixAt(j,tmp.matrix)
   if(wet&&j<rings.count){tmp.rotation.set(-PI/2,0,0);tmp.position.set(x,.013,z);tmp.scale.setScalar(((a+t*1.6)%1)*.25);tmp.updateMatrix();rings.setMatrixAt(j,tmp.matrix)}
  }
  o.instanceMatrix.needsUpdate=true;if(wet)rings.instanceMatrix.needsUpdate=true
 }
 const pins=document.getElementById('pins')
 const targets=Object.entries(objects).map(([k,g])=>{
  let b=document.createElement('button');b.textContent=films[k].title;b.dataset.key=k;b.onclick=()=>onPick(k);pins.append(b)
  let loc=g.getWorldPosition(new V());loc.y+=k.includes('shu')?(k==='gunshu'||k==='qiangshu'?1.55:1.18):.68
  return {k,b,loc}
 })
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 let w,h,ratio,port,selected=null,detail=null,zoom=1,spin=false,angle=0,pitch=0,fov=57,rotX=0,rotY=0
 let base=new V(),eye=new V(),aim=new V(),follow=new V(),start=0,opening=0,mode='court'
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:0x041414,transparent:true,depthWrite:false}))
 veil.position.z=-8;veil.scale.setScalar(28);veil.renderOrder=-10;close.add(veil)
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;ratio=w/h;port=matchMedia('(max-width:720px) and (orientation:portrait)').matches
  renderer.setPixelRatio(min(1.65,devicePixelRatio,Math.sqrt(2300000/(w*h))));renderer.setSize(w,h,false)
  camera.aspect=lens.aspect=ratio;lens.updateProjectionMatrix();base.set(0,port?2.15:2.06,port?6.93:5.65)
  point()
 }
 function point(){
  if(mode==='inspect'&&selected){
   let g=objects[selected],p=g.userData.rest.clone().applyMatrix4(g.parent.matrixWorld)
   eye.copy(p).add(new V(-Math.sign(p.x)*.54,.32,2.5));aim.copy(p)
  }else if(mode==='film'){eye.set(0,1.51,3.69);aim.set(0,1.34,-3)}
  else {eye.copy(base);aim.copy(base).add(new V(sin(angle),Math.tan(pitch-.073),-cos(angle)).multiplyScalar(6))}
 }
 function reset(){if(!detail){angle=pitch=0;fov=57}rotX=0;rotY=-.25;zoom=1;spin=false;point()}
 function show(next,k){
  if(selected){let old=objects[selected];old.visible=true;old.position.copy(old.userData.rest)}
  if(detail){close.remove(detail);detail=null}
  mode=next;selected=k;start=performance.now();opening=0
  if(next==='inspect'){
   let g=objects[k];detail=g.clone();detail.position.set(0,0,0);detail.rotation.set(0,0,0);close.add(detail)
   reset()
  }else point()
 }
 function draw(now){
  requestAnimationFrame(draw)
  if(document.hidden||mode==='film'&&now-start>1260||now-prev<30)return
  let dt=min(.12,(now-prev)*.001);prev=now
  const t=now/1000,blend=reduced?1:1-Math.exp(-dt*6.2)
  if(!reduced&&(!detail||opening<1))wind(t)
  camera.position.lerp(eye,blend);follow.lerp(aim,blend);camera.lookAt(follow)
  camera.fov+=((mode==='court'?fov:46)-camera.fov)*blend;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  if(mode==='court'){
   const layout=[]
   let clip=new V()
   for(let {k,b,loc} of targets){
    clip.copy(loc).project(camera)
    let x=(clip.x+1)*w/2,y=(1-clip.y)*h/2
    b.hidden=clip.z>1||clip.z<0||y<101||x<30||x>w-30||y>h-162||(h<720||ratio<1.12)&&['changquan','nanquan','taijiquan'].includes(k)
    if(k==='changquan')x-=14;if(k==='taijiquan')x+=15;if(k==='taijishan')x+=10;if(!b.hidden){
     let half=k.startsWith('taiji')?35:27
     if(layout.some(a=>abs(a.x-x)<a.half+half+3&&abs(a.y-y)<40))b.hidden=true
     else layout.push({x,y,half})
    }
    b.style.left=x+'px';b.style.top=y+'px'
   }
  }
  if(detail){
   let u=reduced?1:clamp((now-start-310)/570,0,1);opening=u*u*(3-2*u)
   let g=objects[selected];g.position.y=g.userData.rest.y+min(1,u*3)*.42;g.visible=u<.28
   detail.visible=u>=.28
   if(spin)rotY+=dt*.68
   detail.rotation.set(rotX,rotY,0,'YXZ')
   let sz=2*Math.tan(lens.fov*PI/360)*3
   let room=port?min(.45,ratio*.86):min(.65,(w-min(.36*w,415)-72)/h*.87)
   detail.scale.setScalar(sz*room*zoom/g.userData.size*(.19+.81*opening))
   detail.position.set(port?0:-sz*(min(.36*w,415)+w*.04)/(2*h)*opening,sz*((port?.159:.035)*opening-.048*(1-opening)),-3)
   veil.material.opacity=opening*.81
  }
  renderer.clear();renderer.render(scene,camera)
  if(detail){renderer.clearDepth();renderer.render(close,lens)}
 }
 let prev=0
 resize();wind(0);camera.position.copy(eye);follow.copy(aim);weather(2);addEventListener('resize',resize);requestAnimationFrame(draw)
 const touches=new Map(),ray=new T.Raycaster()
 let moved=false,span=0,origin
 const pinch=()=>{let [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 const magnify=v=>{if(detail)zoom=clamp(zoom*v,.5,2.85);else fov=clamp(fov/v,29,66)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===1){moved=false;origin=[e.clientX,e.clientY]}
  else{span=pinch();moved=true}
 }
 canvas.onpointermove=e=>{
  let p=touches.get(e.pointerId);if(!p)return
  let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
  if(touches.size>1){let d=pinch();if(span)magnify(d/span);span=d;return}
  if(Math.hypot(p.x-origin[0],p.y-origin[1])>5)moved=true
  if(detail){rotX+=dy*.013;rotY+=dx*.013}
  else{angle-=dx*.005;pitch=clamp(pitch+dy*.004,-.46,.18);point()}
 }
 canvas.onpointercancel=e=>touches.delete(e.pointerId)
 canvas.onpointerup=e=>{
  touches.delete(e.pointerId)
  if(moved||mode!=='court')return
  ray.setFromCamera({x:e.clientX/w*2-1,y:1-e.clientY/h*2},camera)
  let hit=ray.intersectObjects(Object.values(objects),true)[0]
  if(hit){let g=hit.object;while(g&&!g.userData.rest)g=g.parent
   let k=Object.keys(objects).find(k=>objects[k]===g);if(k)onPick(k)}
 }
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-160,160)*.0013))}
 return {show,weather,reset,rotate:()=>spin=!spin}
}
