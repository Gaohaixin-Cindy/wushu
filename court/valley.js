// Autumn practice court. Static scenery is batched into shared textured geometry.
function buildValley(T,scene){
  const {PI,sin,cos,sqrt,abs,pow,min,max}=Math,tau=2*PI
  let seed=2451
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const rr=(a,b)=>a+r()*(b-a)
  const V=(...q)=>new T.Vector3(...q),C=c=>new T.Color(c),skyColor=0xf7deb7
  const tex=name=>{
    const map=new T.TextureLoader().load(courtAssets[name])
    map.colorSpace=T.SRGBColorSpace;return map
  }
  scene.fog=new T.FogExp2(skyColor,.035)
  scene.background=C(0xb0c7cf)
  const skyMap=tex('sky'),rad=54,scale=rad*tau/7168
  const sky=new T.Mesh(new T.CylinderGeometry(rad,rad,1800*scale,192,1,true),new T.MeshBasicMaterial({map:skyMap,fog:false,side:T.BackSide}))
  sky.position.y=1.28+(862-768)*scale;skyMap.repeat.y=1800/1536;skyMap.offset.y=-132/1536;skyMap.repeat.x=-1;skyMap.offset.x=1;scene.add(sky)
  const rough=tex('rough')
  rough.wrapS=rough.wrapT=T.RepeatWrapping
  let positions=[],colors=[],uv=[],indices=[]
  
  const vertex=(p,col,u,v)=>{positions.push(...p);colors.push(...col);uv.push(u,v)}
  function quad(a,b,c,d,col,dark=1,w=.75,h=.75){
    const n=positions.length/3,base=C(col),low=base.clone().multiplyScalar(dark)
    indices.push(n,n+1,n+2,n,n+2,n+3)
    vertex(a,low,0,0);vertex(b,low,w,0);vertex(c,base,w,h);vertex(d,base,0,h)
  }
  function tube(a,b,r1,r2,col,n=7,grain=0,cap=false){
    const A=V(...a),B=V(...b),axis=B.clone().sub(A).normalize()
    const u=(abs(axis.y)>.91?V(0,0,1):V(0,1,0)).cross(axis).normalize(),v=axis.clone().cross(u)
    let last
    for(let i=0;i<=n;i++){
      const angle=tau*i/n,dir=u.clone().multiplyScalar(cos(angle)).addScaledVector(v,sin(angle)),j=1+(i===0||i===n?0:rr(-grain,grain))
      const l=A.clone().addScaledVector(dir,r1*j),q=B.clone().addScaledVector(dir,r2*j)
      if(last){
        const factor=max(.4,1.22-.41*dir.x+.54*dir.y+.19*dir.z+rr(-grain,grain))
        quad(last.l,l,q,last.q,C(col).multiplyScalar(factor),.74,.18,.98)
        if(cap){
          for (const [x,y,z] of [[last.l,l,A],[last.q,q,B]]){
            const k=positions.length/3;indices.push(k,k+1,k+2)
            for(const pt of [x,y,z])vertex(pt,C(col),pt.x*.9,pt.y*.9)
          }
        }
      }
      last={l,q}
    }
  }
  function box(p,x,y,z,w,h,d,col,f=1){
    const point=(a,b,c)=>p(x+w*a*.5,y+h*b*.5,z+d*c*.5)
    const sides=[[1,1],[-1,1],[-1,-1],[1,-1]]
    const bottom=sides.map(([a,b])=>point(a,-1,b)),top=sides.map(([a,b])=>point(a,1,b))
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(bottom[i],bottom[j],top[j],top[i],C(col).multiplyScalar(f*[1.32,1.05,.75,.64][i]),.84,w*.55,max(.12,h*.54))
    }
    quad(...top,C(col).multiplyScalar(f*1.85),1,w*.84,d*.78)
    quad(...bottom,C(col).multiplyScalar(f*.46))
  }
  const transform=(x,y,z,s=1,angle=0)=>(a,b,c)=>[x+s*(a*cos(angle)+c*sin(angle)),y+b*s,z+s*(c*cos(angle)-a*sin(angle))]
  const tile=0x42484b,gold=0xf4b965,red=0x8c3025,wood=0x5e3224,dark=0x312125,stone=0x948982,beige=0xdfba7f
  function lantern(p,x,h,z,s=1){
    const a=(y)=>p(x,h+y*s,z)
    const levels=[[0,.014],[-.25,.014],[-.25,.091],[-.305,.091],[-.36,.167],[-.446,.197],[-.56,.197],[-.659,.166],[-.697,.086],[-.74,.086],[-.74,.018],[-.83,.018],[-1.09,.046]]
    for(let i=1;i<levels.length;i++){
      const [y1,r1]=levels[i-1],[y2,r2]=levels[i]
      const c=i===1?dark:i===12?0xf43a10:i<4||i>8?gold:i===5||i===6?0xf85422:0xc93213
      tube(a(y1),a(y2),r1*s,r2*s,c,10)
    }
  }
  function hall(x,z,angle,s,gate=false){
    const p=transform(x,0,z,s,angle),b=(...a)=>box(p,...a)
    for(let i=0;i<4;i++){b(0,.05+.105*i,0,6.72-i*.21,.106,4.65-.43*i,0x756958);b(0,.096+.105*i,0,6.74-i*.21,.036,4.68-.43*i,stone)}
    if(!gate){
    b(0,1.42,-1.33,5.56,2,.15,0x2e1f1e)
    for(let i=-2;i<=2;i++){
      const X=1.065*i
      b(X,1.42,-1.19,1.025,1.78,.11,wood)
      b(X,1.6,-1.12,.89,1.18,.035,0xb47d4e)
      b(X,.78,-1.12,.89,.37,.045,0x462827)
      for(let j=-3;j<=3;j++)b(X+j*.12,1.6,-1.075,.024,1.24,.031,dark)
      for(let j=-3;j<=3;j++)b(X,1.6+j*.16,-1.061,.95,.03,.036,dark)
    }
    for(let side of [-1,1]){
      b(side*2.69,1.44,-.28,.14,2.04,2.28,0x45292a)
      b(side*2.69,1.63,-.2,.16,1.12,1.96,beige,.55)
      for(let k=0;k<11;k++)b(side*2.69,1.63,k*.19-1.13,.22,1.16,.066,dark)
      for(let k=0;k<6;k++)b(side*2.69,1.1+k*.20,-.18,.22,.04,1.98,dark)
    }
    }else{
      for(const side of [-1,1]){
        b(side*1.95,1.42,-1.31,1.67,2.1,.16,red)
        for(let k=-2;k<=2;k++)b(side*1.95+k*.31,1.42,-1.18,.042,1.99,.08,wood)
        b(side*1.95,1.16,-1.11,1.67,.096,.09,gold)
        tube(p(side*1.14,.4,-1.29),p(side*1.14,2.6,-1.29),.14,.14,red,12)
      }
      b(0,2.21,1.57,1.69,.55,.085,dark)
      for(let j of [-1,1])b(0,2.21+j*.256,1.63,1.69,.028,.028,gold)
    }
    for(let X of [-2.68,-1.14,1.14,2.68]){
      for(const [start,end,r,c] of [[.41,.55,.184,stone],[.55,.65,.155,wood],[.65,2.4,.116,red],[.66,.7,.12,gold],[2.28,2.317,.12,gold]]){
        tube(p(X,start,1.31),p(X,end,1.31),r*s,r*s,c,10)
      }
      for(let j=0;j<3;j++){
        b(X,2.29+j*.11,1.31,.41+j*.17,.095,.39+j*.23,j===1?0x39504c:wood)
        for(let a of [-1,1])b(X+a*(.148+.085*j),2.28+j*.1,1.33,.082,.106,.46+j*.22,0x966136)
      }
    }
    for(let i=0;i<4;i++)b(0,2.48+i*.075,0,6.1+i*.15,.081,3.5+i*.12,[red,0x30433d,wood,0x2d2420][i])
    b(0,2.915,0,5.41,.41,1.75,0x2a2020)
    b(0,2.694,0,6.22,.17,4.11,0x3b2421)
    for(const side of [-1,1]){
      for(let i=-8;i<8;i++){
        const eave=(u,h)=>p(side*(2.99+.35*abs(u)**4),2.67+h+.218*abs(u)**4,2.32*u)
        const a=i/8,c=(i+1)/8
        quad(eave(a,-.134),eave(c,-.134),eave(c,.034),eave(a,.034),0x42281e)
      }
      const x=2.17*side
      quad(p(x,2.67,-2.29),p(x,2.67,2.29),p(x,3.49,0),p(x,3.49,0),wood)
    }
    for(let j=-20;j<=20;j++)b(j*.152,2.597,2,.07,.063,.32,0x91573a)
    for(let i of [-1,1])lantern(p,i*1.91,2.552,1.62,.92*s)
    for(let side of [-1,1]){
      let last
      for(let i=-33;i<=33;i++){
        const t=i/33,u=abs(t),v=pow(u,4)
        let row=[]
        for(let j=0;j<=6;j++){
          const a=j/6
          row.push(p((2.18+1.37*a)*t,2.68+.39*a*v+.94*(1-a)**2+.021*(i%2),2.35*side*a*(1+.03*v)))
          if(last&&j){
            quad(last[j-1],row[j-1],row[j],last[j],C(tile).multiplyScalar((i%2===0?1.24:.79)*(side>0?1:.85)),1,.19,.2)
            if(i%2===0)tube(row[j-1],row[j],.029*s,.029*s,0x586160,4)
          }
        }
        if(last){
          const drop=q=>[q[0],q[1]-.105*s,q[2]]
          quad(drop(last[6]),drop(row[6]),row[6],last[6],wood)
          tube(last[6],row[6],.039*s,.039*s,tile,4)
        }
        if(i===-33||i===33){
          for(let a=1;a<=6;a++)tube(row[a-1],row[a],.069*s,.072*s,tile)
          tube(row[6],p(3.73*t,3.38,2.6*side),.082*s,.017*s,0x4b5852)
          tube(row[6],p(3.52*t,2.88,2.41*side),.01*s,.01*s,gold)
          tube(p(3.52*t,2.87,2.41*side),p(3.52*t,2.77,2.41*side),.036*s,.066*s,gold)
        }
        last=row
      }
    }
    b(0,3.68,0,4.62,.19,.23,tile)
    for(const a of [-1,1])tube(p(a*2.13,3.69,0),p(a*2.38,3.94,0),.138*s,.053*s,tile)
  }
  hall(-5.94,-8.4,.22,1.03)
  hall(8.94,2.25,-1.75,1,true)
  hall(-2.65,9.35,PI,1.03)
  hall(-9.44,3.18,PI/2,1.12)
  function drum(x,z,angle){
    const p=transform(x,0,z,1,angle),b=(...a)=>box(p,...a)
    for(const s of [-1,1]){
      b(s*.78,.073,0,.32,.146,.88,wood)
      b(s*.78,.84,-.06,.105,1.51,.11,red)
      b(s*.78,1.58,-.06,.145,.067,.145,gold)
      b(s*.78,1.67,-.06,.093,.1,.093,wood)
      tube(p(s*.72,.18,0),p(s*.22,.54,0),.052,.05,wood)
      tube(p(s*.781,.2,.31),p(s*.781,.69,0),.037,.047,red)
    }
    b(0,.24,0,1.75,.09,.12,dark)
    b(0,1.07,-.18,1.82,.113,.148,0x4c3023)
    const center=z=>p(0,1,z)
    for(const side of [-1,1]){
      tube(center(0),center(side*.32),.63,.566,red,32)
      tube(center(.29*side),center(.35*side),.582,.581,0x231e19,32)
      tube(center(.35*side),center(.356*side),.54,.54,0xf2d5ac,32,0,true)
      for(let j=0;j<26;j++){
        let a=tau*j/26,point=z=>p(.514*sin(a),1+.514*cos(a),side*z)
        tube(point(.356),point(.375),.017,.012,wood,6,0,true)
      }
    }
  }
  drum(-3.6,-5.4,.22)
  drum(5.66,4.38,-2.2)
  // Courtyard perimeter and balustrade.
  for(let i=0;i<4;i++){
    const p=transform(0,0,0,1,PI*i/2),b=(...a)=>box(p,...a)
    for(let j=-5;j<=5;j++){
      let x=j*1.69
      if((i===0&&x<-2)||(i===2&&x>-.5&&x<6.1)||(i===1&&x>-6.65&&x<.7)||(i===3&&x>-.93&&x<5.4))continue
      b(x,.08,-7.95,1.66,.16,.422,stone)
      b(x,.491,-7.95,1.71,.117,.178,0x6e4931)
      for(let k=-2;k<=2;k++)b(x+k*.29,.304,-7.95,.086,.334,.108,0x6b4736)
      b(x-.839,.36,-7.95,.218,.72,.218,stone)
      b(x-.839,.63,-7.95,.26,.091,.26,0x625d5a)
      tube(p(x-.839,.69,-7.95),p(x-.839,.83,-7.95),.143,.019,stone,8)
    }
  }
  // Crooked ginkgo branches carrying clusters of individually shaded leaves.
  let clusters=[]
  function tree(x,z,s,rot){
    const p=transform(x,0,z,s,rot),bark=0x463027
    const twig=(from,dir,depth,rad)=>{
      const to=from.map((v,i)=>v+dir[i])
      tube(p(...from),p(...to),rad*s,rad*s*.77,bark,depth===2?7:4,.26)
      if(depth===0){
        for(let j=0;j<4;j++){
          const u=rr(-.36,.39)
          clusters.push([p(to[0]+rr(-.46,.46),to[1]+u,to[2]+rr(-.56,.56)),rr(.67,1.45)*s,u])
        }
      }else for(let j=0;j<3;j++)twig(to,[dir[0]*.57+rr(-.62,.62),dir[1]*.51+rr(-.36,.48),dir[2]*.52+rr(-.68,.68)],depth-1,rad*.52)
    }
    const limb=(path,j=2)=>{
      // A continuous bark surface on a spline, with lengthwise fluting.
      const curve=new T.CatmullRomCurve3(path.map(q=>V(...p(...q))))
      const steps=(path.length-1)*2,sections=j===3?24:10
      const pts=curve.getPoints(steps)
      const center=j===3?V(0,0,1):V(1,0,0)
      let last,h=0,prev
      for(let i=0;i<=steps;i++){
        const a=pts[i],n=pts[min(steps,i+1)].clone().sub(pts[max(0,i-1)]).normalize()
        const u=n.clone().cross(prev||center).normalize(),v=u.clone().cross(n)
        prev=v
        const rad=.5*s*(path[i>>1][3]+path[Math.ceil(i/2)][3])
        let row=[]
        if(i)h+=a.distanceTo(pts[i-1])
        for(let k=0;k<=sections;k++){
          const theta=tau*(k/sections+.018*sin(h*2.8))
          const rr=rad*(1+.074*sin(theta*5.0+h*1.5)+.048*sin(theta*11+h*2.6)+.043*sin(theta*17+h*4.3))
          const dir=u.clone().multiplyScalar(cos(theta)).addScaledVector(v,sin(theta))
          const col=C(0x4e3126).multiplyScalar(max(.23,1.1-.53*dir.x+.12*dir.z+rr*.32+.34*sin(theta*7+h)+.23*sin(theta*11+h*2)))
          row.push(positions.length/3)
          vertex(a.clone().addScaledVector(dir,rr),col,4*k/sections,h*.48)
          if(last&&k)indices.push(row[k-1],row[k],last[k],row[k-1],last[k],last[k-1])
        }
        last=row
      }
      for(let i=1;i<path.length;i++){
        const b=path[i]
        if(i>=j){
          twig(b.slice(0,3),[rr(-.89,.8),rr(.21,.72),rr(-.88,.97)],2,.057)
          twig(b.slice(0,3),[rr(-.9,.86),rr(.11,.94),rr(-.94,.97)],1,.038)
        }
      }
    }
    for(let i=0;i<13;i++){
      const a=tau*i/13
      tube(p(.17*cos(a),.51,.17*sin(a)),p(1.09*cos(a),-.085,1.09*sin(a)),.165*s,.084*s,bark,7,.21)
    }
    limb([[0,-.23,0,.61],[-.16,.62,.01,.38],[-.11,1.36,-.05,.34],[-.39,2.14,.07,.27],[-.24,2.66,.18,.21],[-.52,3.73,.19,.17],[-.44,4.71,.27,.09]],3)
    limb([[-.25,1.38,0,.194],[-.79,1.83,-.1,.167],[-1.33,2.07,-.27,.122],[-1.77,2.44,-.29,.093],[-2.84,2.51,-.65,.047],[-3.81,2.83,-.82,.013]],2)
    limb([[-1.74,2.46,-.28,.093],[-2,3.19,-.2,.065],[-1.85,4.1,-.56,.05]],1)
    limb([[-.04,.99,-.02,.18],[.45,1.95,.18,.145],[1.18,2.23,.3,.108],[1.74,3.12,.63,.059],[1.61,3.82,.61,.035]],2)
    limb([[.54,1.98,.18,.101],[.48,2.84,1.03,.067],[.17,3.19,1.73,.032]],1)
  }
  tree(6.12,-6.48,1.036,-.57);tree(-5.19,4.85,.89,2.45)
  tree(5.99,6.05,.88,3.15);tree(-7.17,-3.91,1.14,2.13)
  // Grass and ferns on the edge of the courtyard.
  for(const [x,z,scale] of [[4.68,-5.98,1.1],[-5.26,-5.46,.84],[5.77,6.26,1.3],[-6.1,5.23,.78],[2.7,-7.17,.52],[-1.9,-7.46,.42],[-7.65,-1.63,.85],[7.16,-3.04,1.05]]){
    for(let j=0;j<13;j++){
      const X=x+rr(-1.16,1.16),Z=z+rr(-.65,.65)
      for(let k=0;k<18;k++){
        const a=r()*tau,h=rr(.24,.61)*scale,side=rr(.07,.42)*scale
        const blade=(s,t)=>[X+sin(a)*s*s*side+cos(a)*t,h*s,Z+cos(a)*s*s*side-sin(a)*t]
        const col=C(r()<.67?0xc6a55d:0xa79149).multiplyScalar(rr(.65,1.58))
        quad(blade(0,-.014),blade(0,.014),blade(.56,.009),blade(.56,-.009),col,.29)
        quad(blade(.56,-.009),blade(.56,.009),blade(1,0),blade(1,0),col)
        if(k===3||k===6){
          quad(blade(.9,-.019),blade(.9,.019),blade(1.34,0),blade(1.34,0),0xfbe3af)
        }
      }
    }
  }
  // Structures in front of the player are cut away on distant orbit views.
  const nearCourt={value:0}
  scene.userData.courtClip=nearCourt
  function cutaway(material){
    material.onBeforeCompile=shader=>{
      shader.uniforms.nearCourt=nearCourt
      shader.fragmentShader='uniform float nearCourt;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (gl_FragCoord.w * nearCourt > 1.0) discard;')
    }
    return material
  }
  const court=cutaway(new T.MeshBasicMaterial({map:rough,side:T.DoubleSide,vertexColors:true}))
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); 
  geom.setIndex(indices)
  const structure=new T.Mesh(geom,court);scene.add(structure)
  const tuft=new T.PlaneGeometry(1,1,2,2),tip=tuft.attributes.position
  for(let i=0;i<tip.count;i++)tip.setZ(i,.58*(tip.getX(i)**2+tip.getY(i)**2)+.062*sin(i*3))
  const crown=tex('crown');crown.anisotropy=4
  const foliage=new T.InstancedMesh(tuft,new T.MeshBasicMaterial({map:crown,alphaTest:.47,side:T.DoubleSide}),clusters.length)
  const dummy=new T.Object3D()
  clusters.forEach(([pos,size,u],i)=>{
    dummy.position.set(...pos)
    dummy.rotation.set(rr(-1.52,.63),r()*tau,r()*PI)
    dummy.scale.set(size,size,1);dummy.updateMatrix();foliage.setMatrixAt(i,dummy.matrix)
    const f=.69+u*.77+rr(-.27,.26)+Math.min(.23,(pos[1]-2.7)*.15)
    foliage.setColorAt(i,C(r()<.3?0xffc66a:0xfff4b5).multiplyScalar(max(.23,f)*1.2))
  })
  cutaway(foliage.material);scene.add(foliage)
  Object.assign(scene.userData,{sky,structure,foliage});return t=>{foliage.position.x=sin(t*.75)*.025;foliage.position.z=sin(t*1.2)*.013}
}

