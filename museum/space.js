// 云庭 · 实时建筑、庭院与展陈。场景坐标 Y 向上。
function makeSpace(canvas){
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
const {PI,cos,sin,abs,pow}=Math, tau=PI*2, V=(...x)=>new T.Vector3(...x), color=c=>new T.Color(c)
const camera=new T.PerspectiveCamera(57,1,.045,170),mirror=camera.clone(), ray=new T.Raycaster()
const target=new T.WebGLRenderTarget(768,480,{type:T.UnsignedByteType})
const scene=new T.Scene(),loader=new T.TextureLoader(),tex={},mat={},G={
 box:new T.BoxGeometry(),col:new T.CylinderGeometry(1,1,1,20),rod:new T.CylinderGeometry(1,1,1,8),
 orb:new T.SphereGeometry(1,16,10),panel:new T.PlaneGeometry(),stone:new T.DodecahedronGeometry(1,1)}
let seed=123,r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),rr=(a,b)=>a+(b-a)*r()
let dirty=true,room,water,cloud,light,markers=[],hits=[],walls=[],batches={},parent=new T.Matrix4()
const mtx=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler()
for(const [k,url] of Object.entries({...art,...surface})){
 const t=tex[k]=loader.load(url,()=>{renderer.shadowMap.needsUpdate=true;dirty=true})
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy())
 if(['wood','slate','tiles','grain'].includes(k))t.wrapS=t.wrapT=T.RepeatWrapping
}
tex.slate.repeat.set(5,5)
const basic=opt=>new T.MeshBasicMaterial(opt)
for(let name of ['wood','grain','slate','tiles','plain','pine','bamboo']){
 const option={map:tex[name]||null}
 if(['pine','bamboo'].includes(name))Object.assign(option,{side:T.DoubleSide,alphaTest:.39})
 mat[name]=new T.MeshLambertMaterial(option)
}
mat.unlit=basic({side:T.DoubleSide});mat.metal=new T.MeshPhongMaterial({specular:0xcda16b,shininess:25})
function painted(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
const soft=painted(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);[1,.65,.25,.07,0].forEach((n,i)=>a.addColorStop(i*.25,'rgba(255,255,255,'+n+')'));g.fillStyle=a;g.fillRect(0,0,128,128)})
mat.shade=basic({transparent:true,map:soft,depthWrite:false,opacity:.76})
mat.glow=basic({transparent:true,map:soft,depthWrite:false,blending:T.AdditiveBlending,opacity:.5,side:T.DoubleSide})
mat.glass=new T.MeshPhongMaterial({transparent:true,color:0xe1fff6,opacity:.092,depthWrite:false,specular:0xfcffef,shininess:90,side:T.DoubleSide})
mat.sheen=basic({transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
const W=0x673c28,B=0x38231d,D=0x211915,A=0xd5ab63,S=0xa4a59b
function transform(x,y,z,rx,ry,rz,w,h,d){
 return mtx.compose(V(x,y,z),q.setFromEuler(eu.set(rx,ry,rz,'YXZ')),V(w,h,d))
}
function at(x,y,z,angle,fn){
 const prev=parent;parent=prev.clone().multiply(transform(x,y,z,0,angle,0,1,1,1));fn();parent=prev
}
function shape(geo,k,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let key=geo+'_'+k
 const b=batches[key]??={geo:G[geo],m:mat[k],arr:[]}
 b.arr.push([transform(x,y,z,rx,ry,rz,w,h,d).clone().premultiply(parent),color(col)])
}
const box=(x,y,z,w,h,d,c=W,k='wood',rx=0,ry=0,rz=0)=>shape('box',k,c,x,y,z,w,h,d,rx,ry,rz)
const panel=(x,y,z,w,h,c,k,rx=0,ry=0,rz=0)=>shape('panel',k,c,x,y,z,w,h,1,rx,ry,rz)
const col=(x,y,z,rad,h,c,k='wood')=>shape('col',k,c,x,y,z,rad,h,rad)
const shade=(x,y,z,w,h)=>panel(x,y,z,w,h,0x0e0d0a,'shade',-PI/2)
function beam(a,b,rad,c,k='wood'){
 const d=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5)
 let e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),'YXZ')
 shape('rod',k,c,...mid,rad,d.length(),rad,e.x,e.y,e.z)
}
function addMesh(g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.applyMatrix4(parent);scene.add(o);return o
}
function flush(){
 for(const b of Object.values(batches)){
  let o=new T.InstancedMesh(b.geo,b.m,b.arr.length)
  b.arr.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  o.castShadow=!b.m.transparent&&!b.m.isMeshBasicMaterial&&b.m!==mat.slate
  o.receiveShadow=!b.m.transparent;scene.add(o)
 }
 batches={}
}
function sign(x,y,z,text,w,h,ink='#f4d69b',bg='#22332c',border=true){
 let key=[text,ink,bg,w,h,border].join(':')
 if(!mat[key])mat[key]=basic({map:painted(Math.round(w*198),Math.round(h*198),(g,W,H)=>{
  g.fillStyle=bg;g.fillRect(0,0,W,H)
  if(border){g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(7,7,W-14,H-14);g.lineWidth=1;g.strokeRect(12,12,W-24,H-24)}
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
  let v=H>W,F=Math.min((v?W:H)*.76,(v?H:W)*.84/text.length)
  g.font=F+'px STXingkai,KaiTi,STKaiti,serif'
  ;[...text].forEach((ch,i)=>g.fillText(ch,W/2+(v?0:1)*(i-(text.length-1)/2)*F*1.08,H*.53+(v?1:0)*(i-(text.length-1)/2)*F*1.1))
 })})
 panel(x,y,z,w,h,0xffffff,key)
}
function mark(x,y,z,key,label,w=1,h=1,depth=1){
 let p=V(x,y,z).applyMatrix4(parent),dir=V(0,0,1).transformDirection(parent)
 let o=new T.Mesh(G.box,mat.unlit);o.scale.set(w,h,depth);o.position.set(x,y,z);o.applyMatrix4(parent);o.updateMatrixWorld()
 let tag={p,key,label,dir,top:h/2}
 o.userData=tag;hits.push(o);markers.push(tag)
 return tag
}
function sky(){
 const g=new T.CylinderGeometry(73,73,146,128,1,true)
 if(!mat.sky)mat.sky=basic({map:painted(4096,2304,()=>{}),side:T.BackSide,fog:false})
 const m=mat.sky
 if(!m.map.done){
 const paint=()=>{const c=m.map.image,g=c.getContext('2d')
 g.fillStyle='#d2d7c9';g.fillRect(0,0,4096,2304)
 const grad=g.createLinearGradient(0,0,0,1000);grad.addColorStop(0,'#63989d');grad.addColorStop(1,'#dde1cf')
 g.fillStyle=grad;g.fillRect(0,0,4096,1100)
 g.save();g.translate(4096,0);g.scale(-1,1)
 g.drawImage(tex.sky.image,0,-65,4096,1470);g.restore()
 const fade=g.createLinearGradient(0,0,0,180);fade.addColorStop(0,'#83acac99');fade.addColorStop(1,'#83acac00')
 g.fillStyle=fade;g.fillRect(0,0,4096,180)
 g.fillStyle='rgba(86,155,156,.13)';g.fillRect(0,0,4096,2304)
 m.map.needsUpdate=true;m.map.done=true;dirty=true}
 if(tex.sky.image)paint();else tex.sky.source.addEventListener?.('update',paint)
 m.refresh=paint
 }
 const o=addMesh(g,m,0,4,0);o.rotation.y=-1.3
}
function lantern(x,y,z,size=1){
 at(x,y,z,0,()=>{
 let h=.59*size,R=.22*size
 col(0,h*.96,0,.016,h*.84,B)
 col(0,0,0,R,h,0xffcc80,'unlit')
 for(let side of [-1,1]){
  col(0,h*.51*side,0,R*1.1,.065,B);col(0,h*.41*side,0,R*1.01,.022,A,'metal')
 }
 for(let i=0;i<8;i++)col(R*sin(PI*i/4),0,R*cos(PI*i/4),.011,h,B)
 col(0,-h*.88,0,.03,h*.64,0x9c2915);col(0,-h*.64,0,.051,.07,A,'metal')
 panel(0,0,R+.03,h*2.8,h*2.8,0xff9634,'glow')
 })
}
function pillar(x,z,H=4.5){
 col(x,H*.5,z,.18,H,0x613424)
 for(let [y,R,h,c] of [[.16,.29,.3,S],[.33,.245,.11,0x60645f],[.47,.198,.11,D],[.56,.195,.035,A],[H-.63,.19,.04,A],[H-.48,.22,.21,B]]){
  col(x,y,z,R,h,c,c===A?'metal':'grain')
 }
 for(let i=0;i<3;i++){box(x,H-.33+i*.17,z,.59+i*.36,.14,.5+i*.22,i==1?0x714032:B);box(x,H-.265+i*.17,z,.6+i*.36,.016,.53+i*.22,A,'metal')}
 shade(x,.012,z,1.7,1.55)
}
function lattice(x,z,w,h,base=0){
 box(x,base+.42,z,w,.84,.15,B)
 box(x,base+.43,z+.075,w-.18,.59,.032,0x76452c)
 for(let i=0;i<=10;i++)box(x+w*(i/10-.5),base+h/2+.38,z,i%5===0?.092:.036,h-.8,.094,B)
 for(let a of [.84,1.04,h-.28,h-.56,h-1,h])box(x,base+a,z,w,.056,.11,B)
 for(let i of [-1,1])box(x+i*w*.24,base+h-.785,z+.055,.28,.28,.046,0xc28d53,'wood',0,0,PI/4)
}
function pine(x,y,z,f){
 at(x,y,z,rr(0,6),()=>{
 let a=[0,0,0]
 for(let j=1;j<=6;j++){
 let b=[f*(sin(j*1.18)*.34+j*.09),j*f*.72,f*.38*sin(j*.83)]
 beam(a,b,(.224-j*.025)*f,0x57402e,'grain')
 if(j>1)for(let i=0;i<3;i++){
 let t=j*3.71+i*2.25,L=(7-j)*f*rr(.24,.45),u=[b[0]+cos(t)*L,b[1]+rr(-.28,.4)*f,b[2]+sin(t)*L]
 beam(b,u,.048*f,0x58392c,'grain')
 for(let k=0;k<4;k++){
 let s=[u[0]+rr(-.55,.55)*f,u[1]+rr(.2,.6)*f,u[2]+rr(-.54,.54)*f]
 beam(u,s,.021*f,B)
 for(let a of [0,PI/2])panel(...s,1.78*f,.92*f,0xdde7c3,'pine',rr(-.75,-.2),a+rr(-.6,.6))
 }
 }
 a=b
 }
 })
}
function bamboo(x,z,n){
 for(let i=0;i<n;i++){
 let X=x+rr(-1.2,1.2),Z=z+rr(-.7,.7),H=rr(3.4,8),a=rr(-1,1),b=rr(-.6,.6)
 beam([X,0,Z],[X+a,H,Z+b],rr(.017,.046),0x455e32)
 for(let t=.34;t<1;t+=.18){
 let k=rr(-1,1)
 panel(X+t*a+k*.39,t*H,Z+t*b,1.13,2.26,0xfff8da,'bamboo',0,rr(-1,1),k*.9)
 }
 }
}
function roof(w,d,y){
 const pts=[],uv=[],idx=[],N=52,M=14
 function point(i,j){
  let t=j/M,u=(i/N-.5)*2
  return [u*(w/2-t*d*.46),y+2.54*pow(t,1.55)+pow(abs(u),6)*(1.37-1.07*t),d*.5*(1-t)]
 }
 for(let side of [-1,1]){
 let offset=pts.length/3
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
 let [x,h,z]=point(i,j);pts.push(x,h,z*side);uv.push(i*4/N,j/M*1.23)
 let n=offset+j*(N+1)+i
 if(j<M&&i<N)idx.push(n,n+1,n+N+1,n+1,n+N+2,n+N+1)
 if(i<N&&[0,M].includes(j)){
 let [x2,h2,z2]=point(i+1,j)
 beam([x,h,z*side],[x2,h2,z2*side],j?.14:.077,0x353f40,'grain')
 if(j===0){
 beam([x,h-.13,z*side],[x2,h2-.13,z2*side],.085,0x593727)
 beam([x,h-.21,z*side],[x2,h2-.21,z2*side],.026,A,'metal')
 for(let k=0;k<3;k++)shape('orb','grain',0x525b5b,x+k*(x2-x)/3,h+(h2-h)*k/3,z*side,.066,.067,.096)
 }
 }
 if(j<M&&(i===0||i===N)){
 let [X,H,Z]=point(i,j+1)
 beam([x,h+.06,z*side],[X,H+.06,Z*side],.158,0x3c4949,'grain')
 if(j===0)beam([x,h+.06,z*side],[x+Math.sign(x)*.44,h+.55,(z+.4)*side],.088,0x404742)
 }
 }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 mat.tiles.side=T.DoubleSide;mat.tiles.color.set(0x505e63)
 g.computeBoundingSphere();let o=addMesh(g,mat.tiles);o.castShadow=true;o.receiveShadow=true
 for(let i of [-1,1]){
 let x=i*(w/2-d*.46)
 for(let a=0;a<5;a++)col(x+i*.14*a,y+2.91+.04*a*a,0,.22-a*.022,.36,0x344447,'grain')
 }
}
function pavilion(n,angle,title){
 at(0,0,0,angle,()=>at(0,0,-13.8,0,()=>{
 const W=n===5?17.5:15,H=4.5
 box(0,.075,0,W+.42,.15,6.4,S,'grain')
 box(0,2.2,-.3,W,4.32,3.55,0xf6c88b,'unlit')
 for(let i=-3;i<=3;i++){
 let x=i*W/7
 if(i)lattice(x,1.58,W/7,4.05,.16)
 else{
 box(0,2.08,1.53,W/7,3.92,.17,D)
 for(let a of [-1,1]){box(a*.55,2,1.68,1,3.66,.16,W>16?0x824531:0x653527)
 for(let j=0;j<4;j++)box(a*.55,.62+j*.91,1.78,.79,.67,.045,B)
 shape('orb','metal',A,a*.17,1.94,1.84,.086,.086,.06)}
 }
 }
 for(let i=0;i<=7;i++){
 let x=(i-3.5)*W/7
 pillar(x,2.66)
 if(i%2===1&&i<7||i===4)lantern(x,3.29,3.01,.93)
 }
 box(0,4.44,0,W+.22,.35,6.07,B)
 for(let y of [4.28,4.54])box(0,y,3.05,W+.28,.044,.12,A,'metal')
 for(let i=-31;i<=31;i++)box(W*i/62,4.64,0,.105,.21,7.52,0x82482c)
 roof(W+2.04,7.85,4.74)
 box(0,4.1,3.19,3.5,1.05,.21,D)
 sign(0,4.1,3.31,title,3.36,.94)
 for(let j=0;j<3;j++)box(0,.132-.041*j,3.31+.26*j,3.68,.08,.3,S,'grain')
 mark(0,1.87,3.19,n,title,3.2,3.78,1.4)
 }))
}
function waterPlane(){
 let uniform={u:{value:target.texture},time:{value:0}}
 const m=new T.ShaderMaterial({uniforms:uniform,vertexShader:'varying vec4 clip;varying vec2 p;void main(){p=position.xy;gl_Position=clip=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec4 clip;varying vec2 p;uniform sampler2D u;uniform float time;void main(){vec2 uv=.5+.5*clip.xy/clip.w;float t=time*.72;float d=sin(p.x*4.+t+p.y*13.)*.32+sin(p.x*2.+sin(p.y*6.+t)+p.y*25.-t)*.37+cos(47.*p.y+sin(p.x*3.+t))* .28;uv+=vec2(.002,.011)*d;vec3 c=texture2D(u,vec2(uv.x,1.-uv.y)).rgb;gl_FragColor=vec4(c*vec3(.47,.62,.59)+vec3(.022,.083,.075)+.035*d,1.);\n#include <colorspace_fragment>\n}'})
 water=addMesh(new T.PlaneGeometry(15.6,14),m,0,-.087,0);water.rotation.x=-PI/2;water.renderOrder=1
}
function garden(){
 sky()
 for(let side of [-1,1]){
  box(0,-.14,side*10.25,27,.28,6.5,0xc3c5b8,'slate')
  box(side*10.65,-.14,0,5.7,.28,14,0xc3c5b8,'slate')
  box(0,.025,side*7.08,15.88,.09,.19,S,'grain')
  box(side*7.84,.025,0,.21,.09,14.24,S,'grain')
 }
 for(let i of [-1,1])for(let j of [-1,1]){
  at(0,0,0,(i>0?0:PI)+(j>0?1:-1)*PI/4,()=>{
   box(0,1.6,-14.9,9,3.2,.32,0xf3ecd4,'grain');box(0,3.24,-14.9,9.3,.2,.88,0x4b4f50)
   bamboo(0,-14,19);bamboo(2,-14.6,12)
  })
  let x=i*6.6,z=j*4.7
  for(let k=0;k<23;k++){
   let h=rr(.18,1.19)
   shape('stone','grain',r()>.5?0x89877b:0x5a645d,x+rr(-1.22,1.22),-.16,z+rr(-1.88,1.88),rr(.22,.91),h,rr(.3,.95),r(),r(),r())
  }
  if(i===j)pine(x,0,z,1.45);else bamboo(x,z,10)
  for(let k=0;k<16;k++){
   let X=x+rr(-1,1),Z=z+rr(-1.5,1.5)
   panel(X,.53,Z,1.05,1.14,0xbcd581,'bamboo',0,rr(-1.35,1.35),rr(-1,1))
  }
  for(let k=0;k<33;k++){
   let X=x*.66+rr(-1.7,1.7),Z=z+rr(-1.4,1.4),R=rr(.08,.25)
   shape('orb','plain',r()>.6?0x819346:0x536b45,X,-.07,Z,R,.019,R*.88)
   if(k%9===0)for(let n=0;n<8;n++)shape('orb','plain',0xffb4a0,X+.052*cos(n*.785),.036,Z-.052*sin(n*.785),.042,.088,.025,0,n*.785,-.49)
  }
 }
 pavilion(5,0,'武学藏书阁');pavilion(1,PI/2,'兵器馆');pavilion(4,-PI/2,'导引馆');pavilion(6,PI,'武艺长廊')
 waterPlane()
}

const groupCache=new Map()
function model(n){
 if(groupCache.has(n))return groupCache.get(n).clone()
 let raw=Uint8Array.from(atob(models[n-1]),c=>c.charCodeAt(0)),buf=raw.buffer
 const len=new DataView(buf).getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+len)))
 const attr=i=>{const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],A=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array
 return new T.BufferAttribute(new A(buf,28+len+v.byteOffset,a.count*(a.type==='SCALAR'?1:3)),a.type==='SCALAR'?1:3)}
 const obj=new T.Group()
 for(let p of doc.meshes[0].primitives){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',attr(p.attributes.POSITION));geo.setAttribute('normal',attr(p.attributes.NORMAL));geo.setIndex(attr(p.indices))
  const m=doc.materials[p.material].pbrMetallicRoughness
  let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:new T.Color().fromArray(m.baseColorFactor),metalness:m.metallicFactor*.78,roughness:m.roughnessFactor,side:T.DoubleSide}))
  mesh.castShadow=true;mesh.receiveShadow=true;obj.add(mesh)
 }
 groupCache.set(n,obj);return obj.clone()
}
const environment=painted(768,384,(g,w,h)=>{
 const sky=g.createLinearGradient(0,0,0,h);['#ffedcc','#bdb2a2','#352f24','#695339','#292520'].forEach((c,i)=>sky.addColorStop(i/4,c));g.fillStyle=sky;g.fillRect(0,0,w,h)
 for(let i=0;i<3;i++){
  g.fillStyle='#faf5e6';for(let j=0;j<6;j++)g.fillRect(74+i*279+13*j,87,10,110)
  g.fillStyle='#fff';g.fillRect(i*231,47,99,9)
 }
})
environment.mapping=T.EquirectangularReflectionMapping
mat.glass.envMap=environment;mat.glass.reflectivity=.7;mat.glass.combine=T.AddOperation
function frame(x,y,z,w,h,key){
 box(x,y,z,w+.36,h+.36,.104,B)
 box(x,y,z+.066,w+.28,h+.28,.038,0xdcc395,'plain')
 mat[key]??=basic({map:tex[key]})
 panel(x,y,z+.09,w,h,0xfff6e4,key)
 for(let j of [-1,1])box(x,y+j*(h*.5+.16),z+.08,w+.4,.056,.09,A,'metal')
}
function cabinet(id,x,z,turn){
 const a=records[id],h=a.num?2.52:2.82,w=2.04
 at(x,0,z,turn,()=>{
 shade(0,.018,0,4.45,2.76)
 box(0,.38,0,1.95,.74,1.16,0x30251e)
 for(let j=-10;j<=10;j++)box(j*.093,.412,.59,.039,.49,.044,0x684933)
 for(let j of [.105,.69,.804])box(0,j,0,w,.027,1.25,A,'metal')
 box(0,.76,0,w+.026,.09,1.29,D)
 box(0,.822,0,w-.09,.027,1.14,0xd9c6a1,'plain')
 sign(0,.403,.63,fmt(a),1.56,.303,'#f8db9b','#2f2923')
 if(a.num){
  box(0,1.68,0,w,1.68,1.2,0xffffff,'glass')
  for(let i of [-1,1]){
   box(i*1,1.68,-.586,.025,1.7,.025,A,'metal')
   box(i*.997,1.68,.59,.009,1.68,.009,0xdef6e8,'sheen')
  }
  box(0,h,0,w+.03,.035,1.21,0x63452a,'metal')
  box(0,h-.025,0,w-.1,.016,1.06,0xffdf96,'unlit')
  panel(0,1.76,-.575,1.98,1.56,0xffbb65,'glow')
  const obj=model(a.num);obj.scale.setScalar(.73);obj.position.set(0,1.644,.03)
  let bbox=new T.Box3().setFromObject(obj),base=bbox.min.y
  if(base>1.02){
   for(let i of [-1,1])col(i*.36,(base+.8)/2,0,.016,base-.73,A,'metal')
  }else col(0,.866,0,.33,.059,B)
  shade(0,.844,0,1.66,.94)
  obj.applyMatrix4(parent);scene.add(obj)
 }else if(art[a.id]){
  const ratio=tex[a.id].image?.width/tex[a.id].image?.height||1
  let W=Math.min(1.79,1.76*ratio)
  frame(0,1.9,0,W,W/ratio,a.id)
 }else{
  box(0,1.675,0,1.42,1.68,.12,0x273e39)
  box(0,1.675,.071,1.32,1.58,.03,0x1a2831)
  for(let i=0;i<5;i++)box(-.57,1.1+i*.27,.098,.14,.012,.02,0xf9e9be)
  sign(.28,1.69,.092,a.name.split('·')[0],.46,1.38,'#28221c','#efdfb7')
 }
 mark(0,1.35,0,id,a.name,w,2.52,1.25)
 walls.push({x,z,w:abs(cos(turn))*1.06+abs(sin(turn))*.62,h:abs(sin(turn))*1.06+abs(cos(turn))*.62})
 })
}
function shelf(x,z,id){
 at(x,0,z,0,()=>{
 box(0,2,-.24,2.34,4,.28,B)
 for(let i of [-1,1])box(i*1.11,2,0,.13,4,.74,W)
 for(let j=0;j<5;j++){
  box(0,j*.71+.43,0,2.25,.09,.73,W)
  for(let k=0;k<12;k++){
   let h=rr(.39,.585),X=-.946+.17*k
   box(X,.474+j*.71+h*.5,.061,.156,h,.44,[0x646d71,0xa56c42,0xa4936c,0x809689][Math.floor(r()*4)])
   box(X,.41+j*.71+h,.287,.095,.044,.02,0xe6d5ac)
  }
 }
 box(0,4,0,2.48,.18,.82,B)
 sign(0,3.73,.4,records[id].name.split('·')[0],2,.42)
 mark(0,2,0,id,'阅读选页',2.3,4,.82)
 })
}
function hall(n,list){
 sky()
 box(0,-.1,0,21,.2,14.8,0x88877e,'slate')
 box(0,2.93,-7,21,6,.24,[0,0x434633,0x4d2521,0x414133,0x32584e,0x513623,0x372c24][n],'grain')
 box(0,2.93,7.3,21,6,.26,0x38251c)
 box(0,6,0,21,.18,14.8,B)
 for(let j=-10;j<=10;j++){
  box(j,3,-6.85,.063,6,.066,0x926139)
  box(j,3,7.08,.067,6,.088,W)
  box(j,5.85,0,.14,.25,14.6,0x77492e)
 }
 for(let j=-3;j<=3;j++){
  box(0,5.48,j*2.17,21,.61,.28,W)
  box(0,5.14,j*2.17,21,.029,.29,0xbc975c,'unlit')
  for(let i of [-1,1])lantern(i*7.45,4.44,j*2.17)
 }
 for(let i of [-1,1]){
  for(let j=-2;j<=2;j++){
   let z=j*2.84
   bamboo(i*11.94,z,9)
   at(i*10,0,z,-i*PI*.5,()=>{
    lattice(0,0,2.86,5.61)
    pillar(-1.39,.33,5.36)
   })
  }
  for(let x of [3.97,8.35]){
   pillar(i*x,-5.78,5.23);pillar(i*x,6.72,5.23)
   lantern(i*x,4.22,-5.12,1.16)
  }
  sign(i*2.93,2.82,-6.71,i<0?'觀器以知其用':'讀圖以察其形',.65,3.96,'#302c20','#cbb28b')
  box(i*1.24,2.17,6.97,2.4,4.34,.2,0x74432e)
 }
 at(0,0,6.75,PI,()=>{
 sign(0,3.45,.05,'山水庭院',3,.7)
 mark(0,1.88,0,0,'回庭院',4.5,3.74,.49)
 })
 let key=[null,'archive-mural','archive-yuanxiao','archive-bingxi','archive-daoyin','NCL-05731','archive-bingxi'][n]
 let ratio=tex[key].image?.width/tex[key].image?.height||1.8,wide=Math.min(4.82,3.6*ratio)
 if(n===3){
  sign(0,3.06,-6.66,'弓開如月',1.34,4.03,'#392d1d','#e1c898')
  for(let i of [-1,1])for(let j=0;j<6;j++)box(i*(1+j*.26),2.73,-6.62,.046,4.38,.12,0xcd9862,'metal')
 }else{
  frame(0,3.2,-6.7,wide,wide/ratio,key)
  mark(0,3.2,-6.6,key,'展墙 · '+records[key].name,wide,Math.min(3,wide/ratio),.28)
 }
 if(n===5){
  shelf(-5.93,-6.39,'NCL-05731');shelf(5.93,-6.39,'NCL-05754')
  at(0,0,-.26,0,()=>{
   box(0,.94,0,2.73,.14,.95,0x673926)
   for(let i of [-1,1])for(let j of [-1,1])box(i*1.25,.45,j*.38,.112,.91,.11,B)
   box(0,1.018,.04,1.54,.018,.62,0xffedc3,'plain')
   col(.95,1.17,0,.11,.31,B)
   for(let i=-2;i<3;i++)beam([.95,1.15,0],[.95+i*.065,1.66+r()*.15,.11*r()],.018,A)
   mark(0,.79,0,'NCL-05731','翻阅《纪效新书》',2.72,1.4,1)
   walls.push({x:0,z:-.26,w:1.4,h:.55})
  })
 }else{
  for(let i of [-1,1]){
   const words=[[],['金戈','初鳴'],['劍影','千年'],['射藝','引弦'],['導引','養形'],[],['武藝','長廊']][n]
   sign(i*6,2.94,-6.63,words[i===1?1:0],1.67,3.64,'#efdbac','#243d35')
   for(let k of [-1,1])box(i*6,2.94+k*1.87,-6.6,1.99,.089,.12,A,'metal')
  }
 }
 for(let x of [-3,0,3]){
  panel(x,.014,-2.66,5.5,4.8,0xffbd66,'glow',-PI/2)
  col(x,4.97,-2.7,.127,.25,B);col(x,4.823,-2.7,.121,.025,0xffedbd,'unlit')
  panel(x,4.81,-2.67,.94,.91,0xffd894,'glow')
  const lamp=new T.SpotLight(0xffdfac,20,7,.45,.97,2)
  lamp.position.set(x,4.83,-2.25);lamp.target.position.set(x,.8,-3.41);scene.add(lamp,lamp.target)
 }
 let slots=[[0,-3.35,0],[-3.09,-3.22,.21],[3.09,-3.22,-.21],[-6.33,-2,.82],[6.33,-2,-.82],[-6.61,.91,1.17],[6.61,.91,-1.17],[-6.62,3.85,1.48],[6.62,3.85,-1.48]]
 if(n===4||n===5)slots[0]=null
 if(n===5)slots[1]=[-3.52,-2.58,.32]
 list.forEach((id,i)=>{if(slots[i])cabinet(id,...slots[i])})
}
function clean(){
 scene.children.forEach(o=>{
 if(o.isInstancedMesh||o.isLight)o.dispose?.()
 if(o.geometry&&!Object.values(G).includes(o.geometry)&&!o.isGroup)o.geometry.dispose()
 })
 if(water)water.material.dispose()
 scene.clear();water=null;markers=[];hits=[];walls=[]
}
function enter(n,list){
 clean();room=n;seed=1691+n
 scene.background=color(0xdedcc7)
 scene.fog=new T.FogExp2(0xe8e1c9,n?.013:.018)
 scene.environment=environment;scene.environmentIntensity=.54
 let ambient=new T.HemisphereLight(0xfff5df,n?0xac8370:0xb2b5a7,n?1.48:1.69)
 light=new T.DirectionalLight(n?0xffdfa6:0xffebc9,n?2.08:3.02)
 light.position.set(n?-22:-13,n?13:16,n?8:10)
 light.castShadow=true;let size=n?12:20
 Object.assign(light.shadow.camera,{left:-size,right:size,bottom:-size,top:size,near:.1,far:66})
 light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.027;light.shadow.bias=-.00026;light.shadow.radius=2
 scene.add(ambient,light)
 if(!n)garden();else hall(n,list)
 flush()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1350},(_,i)=>i%3===1?rr(.18,5.44):rr(-9,9)),3))
 mat.dust??=new T.PointsMaterial({color:0xffdb8a,transparent:true,map:soft,size:.033,opacity:.64,depthWrite:false,blending:T.AdditiveBlending})
 cloud=new T.Points(geo,mat.dust);scene.add(cloud)
 renderer.shadowMap.needsUpdate=true;dirty=true
 return markers
}
const study=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,30)
lens.position.z=6;study.environment=environment;study.environmentIntensity=.79
study.add(new T.HemisphereLight(0xfff9e8,0xffe3cd,1.62))
for(let [c,i,x,y,z] of [[0xffefcd,2.1,-3,5,4],[0xd0f8ff,1.1,4,1,2],[0xffe0b8,2.4,3,2,-4]]){
 let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);study.add(l)
}
let specimen
function select(n){
 if(specimen)study.remove(specimen)
 specimen=n?model(n):null
 if(specimen)study.add(specimen)
 dirty=true
}
function resize(){
 const W=canvas.clientWidth,H=canvas.clientHeight
 if(!W||!H)return
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65,Math.sqrt(2400000/(W*H))))
 renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix()
 target.setSize(768,Math.min(1024,Math.round(768*H/W)));dirty=true
}
function aim(view){
 camera.position.set(view.x,view.y,view.z)
 camera.rotation.set(view.pitch,view.yaw,0,'YXZ');camera.fov=view.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();dirty=true
}
function draw(t,view){
 if(specimen){
 const a=camera.aspect,b=(innerWidth<760?1.49:1.38)/Math.min(1,a)/view.scale
 Object.assign(lens,{top:b,bottom:-b,left:-b*a,right:b*a});lens.updateProjectionMatrix()
 specimen.rotation.set(view.rx,view.ry,0,'XYZ')
 renderer.render(study,lens);return
 }
 if(mat.sky&&!mat.sky.map.done&&tex.sky.image)mat.sky.refresh()
 cloud.position.y=.24*sin(t*.35);cloud.rotation.y=t*.018
 if(water){
  if(dirty){
   mirror.copy(camera);mirror.position.y=-camera.position.y-.174;mirror.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
   water.visible=false;renderer.setRenderTarget(target);renderer.render(scene,mirror);renderer.setRenderTarget(null);water.visible=true
  }
  water.material.uniforms.time.value=t
 }
 dirty=false;renderer.render(scene,camera)
}
function hit(u,v){
 ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera)
 const first=ray.intersectObjects(hits,false)[0]
 if(first)return first.object.userData
 const pt=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
 if(!pt||abs(pt.x)>(room?9:10.55)||abs(pt.z)>(room?6.62:10.45))return
 if(!room&&abs(pt.x)<7.92&&abs(pt.z)<7.24)return
 if(walls.some(b=>abs(pt.x-b.x)<b.w+.45&&abs(pt.z-b.z)<b.h+.45))return
 return {floor:true,x:pt.x,z:pt.z}
}
function project(tag){
 let p=tag.p.clone();p.y+=tag.top*(room?.95:.31)
 let dist=p.distanceTo(camera.position)
 let v=p.project(camera)
 if(v.z>1||v.z<0||dist<1.5||abs(v.x)>.96||abs(v.y)>.91)return null
 return {x:(v.x+1)*50,y:(1-v.y)*50,d:dist}
}
return {enter,resize,aim,select,draw,hit,project,ready:()=>Object.keys(art).every(k=>tex[k].image?.width)}
}
