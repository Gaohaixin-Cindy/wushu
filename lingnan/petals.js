// A deterministic clock shared with the video keeps the wind, wings and leaf fall
// in step when the viewer pauses, scrubs or plays back at quarter speed.
function naturalMotion(T,scene,k){
 const {sin,cos,PI}=Math, tau=2*PI, duration=361/24
 const clamp=x=>Math.min(1,Math.max(0,x))
 const fade=x=>{x=clamp(x);return x*x*(3-2*x)}
 let seed=0x46362
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 if(k==='changquan'){
  // Six swifts in two loose groups. Their wings bend from shoulder to wrist and
  // sweep backwards on recovery, with longer gliding intervals between strokes.
  const pos=[],color=[],ids=[],birds=[]
  const profiles=[[.00,.19,-.13],[.24,.21,-.10],[.47,.18,-.10],[.71,.07,-.16],[.89,-.10,-.25],[1,-.29,-.31]]
  const jet=[[.42,.002,.052],[.32,.062,.042],[.22,.074,.043],[.11,.091,.005],[-.07,.088,-.013],[-.26,.049,0],[-.34,.034,.015]]
  for(let i=0;i<6;i++){
   const group=i>2, near=i%3===0
   const b={phase:(group?3.29:.34)+.27*(i%3),p:tau*rand(),size:near?.174:group?.098:.123,
    alt:group?2.81+rand()*.34:2.41+rand()*.43,bank:rand(),strokes:34+Math.floor(rand()*10),
    loop:group?2:1,rx:group?2.24:2.40,dx:group?-.32:.13,
    bones:[]}
   birds.push(b)
   function vert(x,y,z,tint,wing=0){
    let shade=(near?.20:group?.41:.32)*tint
    b.bones.push([x,y,z,wing])
    pos.push(x,y,z);color.push(shade*1.04,shade*.98,shade*.97)
    return pos.length/3-1
   }
   const face=(a,b,c,d)=>ids.push(a,b,c,c,d,a)
   for(let j=0;j<jet.length;j++)for(let p=0;p<6;p++){
    let [z,w,h]=jet[j], a=p*PI/3
    const u=vert(w*cos(a),h+w*.8*sin(a),z,.82+.25*sin(a))
    if(j){let v=p===5?u-5:u+1;face(u,v,v-6,u-6)}
   }
   for(const side of [-1,1]){
    let tip=vert(side*.175,-.013,-.575,.88),stem=vert(0,.018,-.361,1)
    let a=vert(side*.046,0,-.226,.81),c=vert(0,0,-.23,.85)
    face(a,tip,stem,c)
    for(let j=0;j<profiles.length;j++){
     const [x,z,w]=profiles[j]
     const m=vert(side*x,.013,z,1.13,side),n=vert(side*x,0,(z+w)*.5,.91,side)
     vert(side*x,-.031,w,.84,side)
     if(j){face(m-3,m,n,n-3);face(n-3,n,n+1,n-2)}
    }
   }
  }
  const geo=new T.BufferGeometry()
  const attr=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(ids)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}))
  mesh.frustumCulled=false;mesh.name='云间归燕';scene.add(mesh)
  function flight(t){
   let j=0,time=t*tau/duration
   for(let b of birds){
    const arc=time*b.loop+b.phase,phase=time*b.strokes+b.p+.84*sin(3*time+b.p)
    const beating=.13+.87*fade(.46+.89*cos(4*time+b.p))
    const x=b.dx+b.rx*sin(arc)+.12*sin(3*time+b.p)
    const y=b.alt+.24*sin(2*arc+.41)+.076*cos(4*time+b.p)-.015*sin(phase)*beating
    const z=-7.31+.44*cos(arc)+.12*sin(2*arc+b.p)
    const heading=Math.atan2(b.rx*.46*cos(arc),-.63*sin(arc)),bank=.32+.22*sin(arc+b.bank)
    const pitch=.14*cos(2*arc+.41)
    const sy=sin(heading),cy=cos(heading),sr=sin(bank),cr=cos(bank)
    for(const [bx,by,bz,wing] of b.bones){
     let u=bx,v=by,w=bz
     if(wing){
      let span=Math.abs(bx),hinge=Math.min(span,.47),tip=span-hinge
      let arm=.23+beating*.78*sin(phase),wrist=-.20+beating*1.06*sin(phase-.86)
      u=wing*(hinge*cos(arm)+tip*cos(wrist))
      v+=hinge*sin(arm)+tip*sin(wrist)
      w-=.19*tip*beating*(1.+cos(phase))
     }
     const lateral=u*cr-v*sr,height=v*cr+u*sr+pitch*w
     attr.setXYZ(j++,x+b.size*(lateral*cy+w*sy),y+b.size*height,z+b.size*(w*cy-lateral*sy))
    }
   }
   attr.needsUpdate=true
  }
  flight(0);return flight
 }
 const ginkgo=k==='gunshu', bamboo=k==='jianshu', flower=k==='taijishan'
 if(!ginkgo&&!bamboo&&!flower)return ()=>{}
 const count=ginkgo?39:bamboo?15:32, still=ginkgo?27:bamboo?6:17
 // Slightly cupped, twisted blades. The UV profiles below describe the fan,
 // lance and notched blossom shapes at any projected pixel size.
 const geo=new T.PlaneGeometry(bamboo?.37:1,1,6,8)
 const pos=geo.attributes.position
 for(let j=0;j<pos.count;j++){
  let x=pos.getX(j),y=pos.getY(j)
  pos.setZ(j,(bamboo?.38:.13)*y*y+(bamboo?1.3:.28)*x*x+.23*x*y)
 }
 const varied=new T.InstancedBufferAttribute(new Float32Array(4*(count+still)),4).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('tint',varied)
 const mat=new T.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  vertexShader:`
   attribute vec4 tint; varying vec4 shade; varying vec2 coord;
   void main(){
    coord=uv;shade=tint;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 coord; varying vec4 shade;
   float shape(float d){float a=max(fwidth(d)*.61,.001);return 1.-smoothstep(-a,a,d);}
   void main(){
    float u=coord.x-.5, v=coord.y;
    float d, coverage;
    vec3 col;
    ${ginkgo?`
     vec2 p=vec2(u*1.82,v*1.65-.602);
     float r=length(p),angle=atan(p.x,max(.001,p.y));
     float edge=.91-.144*exp(-abs(angle)*14.)-.127*pow(abs(angle)*.86,4.)
                +.023*sin(angle*18.+.4)+.012*cos(angle*45.);
     float inner=.29*abs(p.x)+.07*p.x*p.x;
     d=max(r-edge,inner-p.y);
     float stem=max(abs(p.x+.33*p.y*p.y)-.016,max(p.y-.025,-.53-p.y));
     coverage=shape(min(d,stem));
     float ridge=cos(angle*52.+p.x*4.)*(1.-smoothstep(.09,.37,fwidth(angle)));
     float edgeGlow=1.-smoothstep(.0,.09,edge-r);
     col=mix(vec3(.76,.345,.041),vec3(1.,.805,.133),smoothstep(-.09,.82,p.y));
     col+=vec3(.053,.061,.028)*ridge+vec3(.074,.10,.081)*edgeGlow;
     col+=vec3(.03,.105,.043)*cos(6.*angle+1.2);
    `:bamboo?`
     float mid=.053*sin(4.74*v-.73);
     float w=.094*pow(max(.0,sin(v*3.14159)),.82)*(1.32-.78*v);
     float dist=u*.37-mid;
     d=abs(dist)-w;coverage=shape(d);
     float rib=1.-smoothstep(0.,.012+fwidth(dist)*.55,abs(dist));
     float veins=.016*sin(260.*dist+11.*v);
     col=mix(vec3(.077,.18,.086),vec3(.417,.531,.198),v);
     col+=vec3(.075,.094,.047)*(rib+smoothstep(-.012,.014,dist))+vec3(veins);
    `:`
     float x=u+.056*sin(v*3.8);
     float rad=.348*pow(max(.0,sin(v*3.14159)),.53)*(.54+v);
     float nick=.95-.123*exp(-abs(x)*15.);
     d=max(abs(x)-rad,v-nick);
     coverage=shape(d);
     float vein=sin(48.*x/(v+.57)+v*2.);
     col=mix(vec3(.922,.324,.384),vec3(1.,.908,.847),smoothstep(.0,.87,v));
     col.g+=.061*sin(4.*x)+.027*vein;
     col+=vec3(.046,.061,.076)*(1.-smoothstep(.0,.056,-d));
    `}


    if(coverage<.006)discard;
    gl_FragColor=vec4(col*shade.rgb,coverage*shade.a);
   }`
 })
 mat.forceSinglePass=true
 const mesh=new T.InstancedMesh(geo,mat,count+still)
 mesh.name=ginkgo?'金叶疏落':flower?'桃瓣随风':'竹叶随雨'
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.renderOrder=2
 scene.add(mesh)
 const pose=new T.Object3D(),leaves=[]
 for(let i=0;i<count+still;i++){
  const rest=i>=count
  const d=2.88+3.77*rand(), side=i%2===0?-1:1
  const size=(ginkgo?.12:bamboo?.197:.076)*(.57+.64*rand())
  const a=.16+.397*rand()
  leaves.push({i,rest,d,side,size,x:d*side*a,seed:rand(),phase:tau*rand(),
    brightness:.82+.31*rand(),variation:rand(),spin:rand()*tau,
    flutter:11+Math.floor(6*rand()),rate:bamboo?3:flower?2:(rand()<.48?2:3)})
 }
 // Draw the more distant particles first. Each leaf flutters around a shared
 // current, slows at the floor, then settles before re-entering from above.
 leaves.sort((a,b)=>b.d-a.d)
 function fall(t){
  const time=t*tau/duration
  for(let j=0;j<leaves.length;j++){
   const o=leaves[j],a=o.phase
   const phase=o.rest?.85:(time/tau*o.rate+o.seed)%1
   const progress=Math.min(1,phase/.865)
   const airborne=o.rest?0:1-fade((progress-.935)/.065)
   const clock=time-Math.max(0,phase-.865)*tau/o.rate
   const wind=.17*sin(clock*2+a*.33)+.094*cos(clock*4+o.d*.85)
   const wave=clock*o.flutter+a
   const live=sin(wave),atten=fade(13*phase)*fade(12*(1-phase))
   const x=o.x+.4*(progress-.5)+(wind+.126*live+.087*sin(7*clock+a))*(o.rest?0:1)
   const z=-o.d+.15*(o.rest?0:1)*cos(clock*7+a+2*progress)
   const height=1.67+.349*o.d
   const y=height*(1-progress)+airborne*(.047*cos(2*wave)+.055*sin(time*6+a))
   const bounce=o.rest?0:.029*sin(PI*clamp((phase-.865)/.066))
   const lean=airborne*(.99+.60*live+.22*sin(7*clock+a))
   pose.position.set(x,Math.max(.005+.18*o.size,y)+bounce,z)
   pose.rotation.set(-PI/2+lean,o.spin+(o.rest?0:.83*cos(wave+a)+1.6*progress),o.spin+(o.rest?0:.73*cos(wave)+.31*cos(8*clock+a)),'YXZ')
   pose.scale.set(o.size*(.89+.23*o.variation),o.size,o.size)
   pose.updateMatrix()
   mesh.setMatrixAt(j,pose.matrix)
   const shine=airborne*(.14*live+.085*sin(wave*2+a)+.06)
   const light=(o.brightness+shine)*(.85+.15*airborne)
   const alpha=(o.rest?.89:atten)*(.98-.052*(o.d-2.88))
   const tint=(o.variation-.5)*.24
   varied.setXYZW(j,light*(1+tint*.37),light*(1-tint),light*(1-tint*.72),alpha)
  }
  varied.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true
 }
 fall(0);return fall
}

