function furnish(scene,load){
 const {sin,cos,PI}=Math, objects={}, flags=[], V=T.Vector3
 const wood=load(surface.wood), jade=0x163531,red=0xa11d10
 const mat=(color,props={})=>new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:32,...props})
 const timber=mat(0x88412b,{map:wood}), ebony=mat(0x472824,{map:wood}),gold=mat(0xcf8b37,{specular:0xffdb78,shininess:55}), dark=mat(jade), cord=mat(red)
 const steel=mat(0xddeeff,{specular:0xffffff,shininess:18}),silver=mat(0x718993,{specular:0xf0fcff})
 function add(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
 function group(g,...p){return add(g,new T.Group(),...p)}
 function mesh(g,geo,m,...p){let o=add(g,new T.Mesh(geo,m),...p);o.castShadow=true;return o}
 function box(g,m,x,y,z,w,h,d){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function rod(g,m,x,y,z,r,h,b=r,n=16){return mesh(g,new T.CylinderGeometry(r,b,h,n),m,x,y,z)}
 function line(g,m,a,b,r){let A=new V(...a),B=new V(...b),o=rod(g,m,...A.clone().lerp(B,.5).toArray(),r,A.distanceTo(B),r,8)
 o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());return o}
 function cloth(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');draw(ctx,w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return mat(0xffffff,{map:t})}
 function label(g,m,x,y,z,w,h){return mesh(g,new T.PlaneGeometry(w,h),m,x,y,z)}
 function item(key,parent,x,y,z){
  let o=objects[key]=group(parent,x,y,z)
  return o
 }
 function blade(g,levels){
  // Four polished facets meet along a raised spine.
  let sides=[[],[],[],[]]
  let last
  for(let [y,x,w,d] of levels){
   let a=[[x-w,y,0],[x,y,d],[x+w,y,0],[x,y,-d]]
   if(last)for(let k=0;k<4;k++){let l=(k+1)%4;sides[k].push(...last[k],...a[k],...a[l],...last[k],...a[l],...last[l])}
   last=a
  }
  sides.forEach((v,k)=>{let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.computeVertexNormals();mesh(g,b,k%2?steel:silver)})
 }
 function fringe(g,x,y,z,h,w){
  for(let i=0;i<16;i++){
   let a=i*PI/8,f=h*(.92+.1*sin(a*7))
   let o=rod(g,i%3?cord:mat(0xec3922),x+w*cos(a)*.47,y-f/2,z+w*sin(a)*.47,w*.09,f,w*.22,6)
   o.rotation.z=cos(a)*w*.9/h;o.rotation.x=-sin(a)*w*.9/h
  }
  rod(g,gold,x,y,z,w*.42,w*.54)
 }
 function makeSword(g,dao){
  rod(g,dark,0,-.55,0,.03,.31)
  for(let k=0;k<15;k++)rod(g,k%4?ebony:gold,0,-.69+.019*k,0,.033,.009).rotation.z=.15
  rod(g,gold,0,-.71,0,.038,.065,.052)
  rod(g,gold,0,-.396,0,.074,.055,.044).scale.z=.67
  if(dao){
   rod(g,gold,0,-.38,0,.111,.025).scale.z=.68
   blade(g,[[-.37,0,.052,.018],[.21,.014,.067,.022],[.45,.048,.077,.019],[.59,.094,.061,.013],[.74,.188,0,0]])
   fringe(g,0,-.728,0,.23,.046)
  }else{
   for(let i of [-1,1]){
    box(g,gold,i*.074,-.404,0,.12,.039,.048).rotation.z=-i*.31
    rod(g,gold,i*.123,-.409,0,.019,.05)
   }
   blade(g,[[-.37,0,.055,.018],[-.24,0,.05,.021],[.53,0,.036,.016],[.69,0,.021,.009],[.79,0,0,0]])
   rod(g,gold,0,-.353,0,.053,.04).scale.z=.42
   line(g,cord,[0,-.744,0],[0,-.836,0],.006);fringe(g,0,-.83,0,.23,.035)
  }
  for(let y of [-.677,-.469]){
   let ring=mesh(g,new T.TorusGeometry(.034,.004,6,24),gold,0,y,0);ring.rotation.x=PI/2
  }
  for(let x of [-1,1]){
   let stud=mesh(g,new T.OctahedronGeometry(.017),gold,x*.052,-.40,.035);stud.scale.y=.74
  }
  rod(g,mat(0x40a386),0,-.4,.051,.022,.012).rotation.x=PI/2
 }
 function makePole(g,spear){
  rod(g,timber,0,spear?-.17:0,0,.024,spear?1.99:2.2,.036)
  for(let y of [-1.08,-.94,spear?.76:.94,spear?.8:1.08])rod(g,gold,0,y,0,.038,.034)
  if(spear){rod(g,silver,0,.85,0,.021,.135,.038);blade(g,[[.89,0,.021,.014],[.966,0,.06,.021],[1.23,0,0,0]]);fringe(g,0,.808,0,.31,.103)}
  else for(let y of [-1,1])rod(g,cord,0,y,0,.036,.094)
 }
 function fan(g){
  let hub=group(g,0,-.25,0)
  for(let k=-10;k<=10;k++){
   let a=k*.136,h=.622+.018*cos(k*.31),x=h*sin(a),y=h*cos(a),z=k*.001
   line(hub,k===10||k===-10?gold:ebony,[0,0,z],[x,y,z],k===10||k===-10?.011:.005)
   if(k===10)continue
   let b=a+.136
   for(let [l,u,m] of [[.18,.202,gold],[.202,h-.025,k%2?cord:mat(0xdf3720)],[h-.025,h,gold]]){
    let geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([l*sin(a),l*cos(a),z,u*sin(a),u*cos(a),z,l*sin(b),l*cos(b),z+.008,u*sin(b),u*cos(b),z+.008],3))
    geo.setIndex([0,1,2,1,2,3]);geo.computeVertexNormals();mesh(hub,geo,m)
   }
  }
  rod(hub,gold,0,0,0,.033,.054).rotation.x=PI/2
  fringe(hub,0,-.03,0,.164,.024)
 }
 function book(g,name,i){
  box(g,mat(0xeddaad),0,0,0,.42,.597,.054)
  for(let d of [-1,1])box(g,mat([0x144340,0x7c231c,0x233a55][i]),0,0,d*.032,.436,.61,.012)
  for(let k=0;k<5;k++)box(g,gold,-.199,.24-k*.12,0,.055,.008,.092)
  label(g,cloth(128,464,(c,w,h)=>{c.fillStyle='#efdeaf';c.fillRect(0,0,w,h);c.strokeStyle='#764619';c.lineWidth=3;c.strokeRect(7,7,w-14,h-14)
   c.font='bold 82px SimSun,serif';c.fillStyle='#132d2a';Array.from(name+'谱').forEach((v,j)=>c.fillText(v,22,102+j*100))}),.114,.074,.04,.104,.383)
 }
 const gate=group(scene,8.94,0,2.25);gate.rotation.y=-1.75
 const tablet=cloth(768,208,(c,w,h)=>{
  c.fillStyle='#12221d';c.fillRect(0,0,w,h);c.fillStyle='#ffda93'
  c.font='bold 158px KaiTi,serif';c.textAlign='center';c.fillText('山 水 武 堂',w/2,158,w-94)
 })
 label(gate,tablet,0,2.21,1.636,1.56,.434)
 const silk=cloth(256,832,(c,w,h)=>{
  const v=c.createLinearGradient(0,0,w,0);['#801009','#c33313','#991609','#c52b10','#851309'].forEach((x,i)=>v.addColorStop(i/4,x));c.fillStyle=v;c.fillRect(0,0,w,h)
  c.strokeStyle=c.fillStyle='#f6c576';c.lineWidth=4;c.strokeRect(13,13,w-26,h-26);c.lineWidth=2;c.strokeRect(22,22,w-44,h-44)
  c.font='bold 166px KaiTi,serif';c.fillText('武',45,406);c.translate(128,345);c.rotate(PI/4);c.strokeRect(-87,-87,174,174)
 })
 for(let side of [-1,1]){
  let rack=group(scene,side*3.25,0,-.5);rack.rotation.y=-side*.35
  for(let j of [-1,1]){
   let x=j*.91
   box(rack,ebony,x,.084,0,.23,.16,.8);box(rack,ebony,x,.805,0,.128,1.5,.13)
   for(let h of [.19,1.36,1.54])box(rack,gold,x,h,0,.143,.043,.143)
   rod(rack,gold,x,1.62,0,.012,.12,.085,4)
   line(rack,timber,[x,.12,.32],[x,.53,0],.042)
  }
  for(let y of [.26,1.22,1.37])box(rack,timber,0,y,0,2.1,.108,.125)
  for(let y of [.27,1.38])box(rack,gold,0,y,.067,2,.013,.01)
  for(let j of [-1,1]){
   let k=(side===1?['qiangshu','gunshu']:['daoshu','jianshu'])[j===1?1:0]
   let o=item(k,rack,j*.44,side===1?1.34:1.19,.17)
   if(side===1)makePole(o,j<0);else makeSword(o,j<0)
   o.rotation.z=-j*.14
   for(let x of [-1,1])box(rack,gold,j*.44+x*.09,1.24,.155,.027,.05,.216)
  }
  const banner=group(scene,side*3.32,0,-3.93);banner.rotation.y=-side*.26
  rod(banner,ebony,0,2,0,.047,4,.064);rod(banner,gold,0,4.11,0,0,.23,.07)
  rod(banner,gold,0,3.81,0,.024,1.18).rotation.z=PI/2
  const flag=mesh(banner,new T.PlaneGeometry(.87,2.8,14,25),silk,0,2.39,.071)
  flags.push(flag)
  for(let z of [-6,2.8]){
   let lamp=group(scene,side*(z>0?5.05:2.22),0,z),stone=mat(0x646563)
   for(let [y,r,h,b] of [[.1,.21,.2,.3],[.46,.093,.55,.139],[.8,.257,.13,.187],[1.25,.078,.18,.34],[1.41,.019,.14,.079]])rod(lamp,stone,0,y,0,r,h,b,6)
   rod(lamp,mat(0xffd589,{emissive:0xffa423}),0,1,0,.17,.31,.2,6)
   for(let k=0;k<6;k++)rod(lamp,ebony,sin(k*PI/3)*.19,1,cos(k*PI/3)*.19,.019,.34)
  }
  for(let j=0;j<3;j++){
   let x=side*(5.7+.53*j)
   rod(scene,timber,x,.67,1.9,.174,1.34);for(let y of [.2,1.21])rod(scene,cord,x,y,1.9,.182,.075)
  }
 }
 const desk=group(scene,0,0,-2.56)
 for(let x of [-1.53,1.53])for(let z of [-.29,.29])box(desk,ebony,x,.36,z,.1,.72,.1)
 box(desk,timber,0,.692,0,3.45,.153,.78);box(desk,gold,0,.69,.394,3.45,.016,.013)
 ;['changquan','nanquan','taijiquan'].forEach((k,i)=>{
  let o=item(k,desk,-1.39+i*.67,1.071,.05);book(o,films[k].title,i);o.rotation.x=-.35
 })
 fan(item('taijishan',desk,.992,1.204,0))
 for(let [k,g] of Object.entries(objects)){
  let b=new T.Box3().setFromObject(g,true)
  g.userData.size=b.getSize(new V()).length()
  g.userData.rest=g.position.clone()
 }
 return {objects,flags}
}
