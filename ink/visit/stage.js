'use strict';
window.startStage = function(canvas, embedded=false, awards=false) {
 const {part}=MountainGuests;
 const R=new T.WebGLRenderer({antialias:true,alpha:true,canvas,powerPreference:'low-power'});
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,60);
 const {max,min,sin,cos,exp,sqrt,PI}=Math,container=canvas.parentElement;
 const clamp=x=>min(1,max(0,x)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 scene.add(new T.HemisphereLight(0xfffaea,0xfde0ba,1.85))
 let sun=new T.DirectionalLight(0xfff7de,2.35);sun.position.set(4,9,6);scene.add(sun)
 let tilt=.103;cam.position.set(0,16*sin(tilt),16*cos(tilt));cam.lookAt(0,0,0);
 function basic(c){return new T.MeshBasicMaterial({color:c})}
 function disk(g,r1,r2,y,height,paint){
   const disk=new T.Mesh(new T.CylinderGeometry(r1,r2,height,112),paint);disk.position.y=y;g.add(disk)
 }
 function ring(g,r,y,size,paint){
   const ring=new T.Mesh(new T.TorusGeometry(r,size,7,128),paint);ring.position.y=y;ring.rotation.x=PI/2;g.add(ring);return ring
 }
 function spot(g,x,y,z,w,h,alpha,tint){
   let plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{amt:{value:alpha},tint:{value:new T.Color(tint)}},
    vertexShader:'varying vec2 xy;void main(){xy=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 xy;uniform float amt;uniform vec3 tint;void main(){
      gl_FragColor=vec4(tint,amt*pow(max(1.-length(xy),0.),1.82));
      #include <colorspace_fragment>
     }`
   }));plane.rotation.x=-PI/2;plane.position.set(x,y,z);g.add(plane);return plane
 }
 const brass=new T.MeshStandardMaterial({color:'#e3b663',roughness:.54,metalness:.17});
 const jade=new T.MeshStandardMaterial({color:'#164b40',roughness:.42,metalness:.13});
 const stone=new T.MeshStandardMaterial({color:'#dae2ce',roughness:.72});
 const makePodium=g=>{
   spot(g,.10,-.172,.01,4.04,3.92,.51,'#354232');
   disk(g,1.218,1.143,-.127,.103,jade);disk(g,1.252,1.242,-.078,.048,brass);
   disk(g,1.267,1.253,-.049,.05,jade);disk(g,1.241,1.257,-.012,.023,stone);
   ring(g,1.247,-.016,.014,brass);ring(g,1.134,.001,.009,brass);ring(g,1.094,.001,.0035,basic('#a78e53'));
   ring(g,1.15,-.15,.007,brass);
   for(let i=0;i<24;i++){
     let a=PI*i/12;
     let detail=new T.Mesh(new T.OctahedronGeometry(i%3?.018:.037),brass);detail.position.set(1.255*sin(a),-.087,1.255*cos(a));detail.rotation.y=a;g.add(detail)
   }
   let shadows=[spot(g,.129,.002,-.02,2.59,1.88,.63,'#55310b')];
   for(let k of [-1,1])shadows.push(spot(g,k*.4,.005,.07,1.38,1.73,.84,'#592e13'))
   return shadows
 }
 const names=['fist','palm','niuniu','naiwa'],figures=[];
 function build(i){
   const make=[MountainGuests.lulu,MountainGuests.nailong,window.makeNiuniu,window.makeNaiwa][i];
   const group=part(scene),spin=part(group),actor=part(spin),m=make(actor);
   const shadows=makePodium(group);
   const wave=ring(group,1,.017,.014,new T.MeshBasicMaterial({color:0xffef9a,transparent:true,depthWrite:false}));
   const embers=new T.BufferGeometry(),buf=new Float32Array(3*48);
   embers.setAttribute('position',new T.BufferAttribute(buf,3));
   const sparks=new T.Points(embers,new T.PointsMaterial({color:0xffde7e,transparent:true,sizeAttenuation:false,size:4,depthWrite:false}));group.add(sparks);
   return {m,group,spin,actor,shadows,wave,sparks,buf,progress:0,yaw:0,target:0}
 }
 // The scroll needs its original two visitors. Award models are created on demand.
 if(!awards)figures.push(build(0),build(1));
 let running=0,paused=false,w=0,h=0,u=0,dx=0,mode='both',age=0,time=0,prev=0,drag=null,base=0,solo=1;
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
   // Supersample the small award portraits, especially the eyes and whisker lines.
   const pixelRatio=awards&&w<600?max(1.75,devicePixelRatio):devicePixelRatio;
   R.setPixelRatio(min(pixelRatio,2,Math.sqrt(2500000/(h*w))));R.setSize(w,h,false);
   u=min(.199*h,.157*w);dx=min(w*.240,h*.369);
   solo=min(.199*h,.265*w)/u;
   const unit=mode==='both'?u:solo*u;
   base=min(h-.405*unit-(h<274?25:42),h*.461+unit*1.692);
   if(!embedded&&w<590&&h>362&&mode!=='both')base=min(base,h-.4*unit-77);
   if(embedded){
     solo=Math.min(.227*h,.228*w)/u;
     base=h*.87;
   }
   if(awards){
     solo=Math.min(.238*h,.239*w)/u;
     base=(h+solo*u*3.04)*.5;
   }
   container.style.setProperty('--offset',dx+'px');container.style.setProperty('--base',base+'px');container.style.setProperty('--unit',unit+'px');
   cam.left=-w/2/u;cam.right=w/2/u;cam.bottom=(base-h)/u;cam.top=base/u;cam.updateProjectionMatrix();
   figures.forEach(({group},i)=>{group.position.x=mode==='both'?(i?dx:-dx)/u:0;group.scale.setScalar(mode==='both'?1:solo)});
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 function show(next){
   const id=names.indexOf(next);
   if(awards&&id>=0&&!figures[id])figures[id]=build(id);
   mode=next;age=0;prev=performance.now();drag=null;resize()
   figures.forEach((a,i)=>{
     const soloHere=mode===names[i];a.group.visible=mode==='both'||soloHere;
     a.yaw=0;a.target=0;
     a.spin.rotation.y=0;a.group.updateMatrixWorld();
   });
   if(mode==='ready'){R.render(scene,cam);cancelAnimationFrame(running);running=0}
   else if(!running&&!paused)running=requestAnimationFrame(loop)
 }
 canvas.addEventListener('pointerdown',e=>{
   if(mode==='ready'||!e.isPrimary||e.button!==0)return
   let a=figures[mode==='both'?(e.clientX>canvas.getBoundingClientRect().left+w/2?1:0):names.indexOf(mode)];
   drag={x:e.clientX,target:a.target,a};canvas.setPointerCapture(e.pointerId)
 });
 canvas.addEventListener('pointermove',e=>{
   if(drag&&e.isPrimary)drag.a.target=drag.target+(e.clientX-drag.x)*2.2/u
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null});
 show.turn=delta=>{
   const a=figures[names.indexOf(mode)];
   if(!a)return;
   a.target=delta===0?0:a.target+delta;
   if(reduced.matches)a.yaw=a.target;
 };
 // Read pixels in the same render turn, without preserving the WebGL buffer.
 show.portrait=()=>{
   if(mode==='ready'||R.getContext().isContextLost())return null;
   R.render(scene,cam);
   const out=document.createElement('canvas');
   out.width=canvas.width;out.height=canvas.height;
   out.getContext('2d').drawImage(canvas,0,0);
   return out;
 };
 const loop=now=>{
   running=requestAnimationFrame(loop);
   if(!w||!h||mode==='ready'||document.hidden)return
   const reducedMotion=reduced.matches;
   let dt=min(.22,(now-prev)/1000);
   if(dt<.015||(dt<.030&&!drag&&age>1.8))return;
   prev=now;time+=dt;age+=dt;
   for(let i=0;i<figures.length;i++){
     if(!figures[i])continue;
     let {m,group,spin,actor,shadows,wave,sparks,buf}=figures[i];if(!group.visible)continue;
     const a=figures[i],t=reducedMotion?5:age,sec=reducedMotion?0:time,active=mode!=='both';
     a.yaw+=(a.target-a.yaw)*(1-exp(-dt*17));
     spin.rotation.y=a.yaw+(active?(i?-.016:0):(i?-.126:.134))+(reducedMotion?0:.029*sin(sec*1.15+i*1.7));
     const intro=active&&!awards?smooth(t/.29):1;
     const squash=active&&!i?sin(PI*smooth((t-.22)/.18))*.10+sin(PI*smooth((t-.938)/.184))*.135:0;
     const jump=(!i&&active)?max(0,1-((t-.665)/.271)**2)*(awards ? .143 : .251):0;
     const breath=reducedMotion?0:.006*sin(2.55*sec+i);
     const scale=max(.001,intro+(awards ? .015 : .056)*sin(smooth((t-.17)/.36)*PI));
     actor.scale.set(scale*(1+squash*.48),scale*(1-squash+breath),scale*(1+squash*.48));
     actor.position.y=jump+(active&&i===1 ? .151*sin(PI*smooth(t/.52)) : 0);
     for(let s of shadows)s.material.uniforms.amt.value=(s===shadows[0]?.63:.88)*intro*(1-jump*1.45);
     const signal=active?sin(PI*smooth((t-.19)/1.66)):0;
     if(i>=2){
       m.update(sec);
     }else if(i){
       m.head.position.set(.105,1.987+breath*.76,.224);
       m.head.rotation.set(-.025+.014*sin(sec*2.12),.035*sin(sec*1.21),-.444+.021*sin(sec*2.32)-signal*.050);
       m.arms[0].rotation.z=.031*sin(2.8*sec)+.227*signal*sin((t-.33)*13);
       m.arms[0].rotation.x=.052+.194*signal;
     }else{
       m.head.rotation.set(-.006+.024*sin(2.3*sec)+.102*signal*sin(t*6),.064*sin(1.49*sec),.036*sin(sec*1.7)+.078*signal);
       m.arms.forEach((arm,k)=>{arm.rotation.z=(k?1:-1)*(.038+.035*sin(2.44*sec)+jump*1.55);arm.rotation.x=-.27*signal});
       m.fruit.position.y=1.234+.145*sin(PI*smooth((t-.652)/.52))*(active?1:0)
     }
     const blink=(sec+i*1.451+1.62)%4.45,openness=reducedMotion?1:1-.93*sin(PI*smooth(blink/.16));
     for(let eye of m.eyes||[]){eye.scale.y=openness;eye.position.y=eye.userData.line*(1-openness)}
     const fraction=active?clamp((t-.12)/1.25):1;
     wave.visible=sparks.visible=fraction<1;
     if(wave.visible){
       wave.scale.setScalar(.2+1.69*(1-(1-fraction)**3));wave.material.opacity=.79*(1-fraction);
       for(let j=0;j<48;j++){
         let ang=j*2.39996+fraction*.32,r=.49+.86*sqrt(fraction)+.184*sin(j*25);
         buf[j*3]=sin(ang)*r;buf[j*3+1]=(.17+(j%11)*.29)*fraction*(1.58-fraction*.64);buf[j*3+2]=cos(ang)*r
       }
       sparks.geometry.attributes.position.needsUpdate=true;sparks.material.opacity=sin(PI*fraction);sparks.material.size=max(1.4,3*R.getPixelRatio()*(1-.55*fraction))
     }
   }
   R.render(scene,cam);
 };
 show.pause=(on)=>{
   paused=on;cancelAnimationFrame(running);running=0;
   if(!paused&&mode!=='ready'){prev=performance.now();running=requestAnimationFrame(loop)}
 };
 show.destroy=()=>{
   show.pause(true);observer.disconnect();
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
   R.dispose();
 };
 resize();show(embedded?'ready':'both');return show
};
