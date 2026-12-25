/* 卷外奇遇 · hand modelled around the supplied front views, in local units.
   Face patches follow the surface parametrization; the limbs have local pivots. */
'use strict';
window.MountainGuests = (() => {
  const V=(...q)=>new T.Vector3(...q), TAU=Math.PI*2, {sin,cos,pow,abs,sqrt,max,min}=Math;
  function part(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function smooth(a,b,x){let t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
  function color(c){return new T.Color(c)}
  const yellow='#ffdb47', peach='#ffd23c', gold='#ffbd24', orange='#ff8b3a',claw='#885233';
  function geom(parent,geo,tint,gloss=.18,shine=0){
    let attr=geo.getAttribute('position'),cols=[];
    if(typeof tint==='function'){
      for(let i=0;i<attr.count;i++){
        const c=tint(attr.getX(i),attr.getY(i),attr.getZ(i));cols.push(c.r,c.g,c.b);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
    }
    const mat=new T.ShaderMaterial({
      side:T.DoubleSide,vertexColors:true,
      uniforms:{pig:{value:typeof tint==='function'?color(0xffffff):color(tint)},gloss:{value:gloss},shine:{value:shine}},
      vertexShader:`varying vec3 n,c,eye;uniform vec3 pig;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;eye=-p.xyz;c=color*pig;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying vec3 n,c,eye;uniform float gloss,shine;
      void main(){
        vec3 N=normalize(n),V=vec3(0.,0.,1.);if(dot(N,V)<0.)N=-N;
        vec3 key=normalize(vec3(-.74,.66,.81)), fill=normalize(vec3(.78,.36,.52));
        float dif=dot(N,key), up=N.y*.5+.5;
        vec3 bounce=vec3(.51,.286,.138)*(.95-up)+vec3(.234,.26,.30)*up;
        vec3 light=bounce+vec3(.79,.765,.69)*smoothstep(-.6,1.,dif)+vec3(.25,.27,.32)*max(0.,dot(N,fill));
        float edge=pow(1.-max(dot(N,V),.0),2.25);
        float sun=pow(max(dot(N,normalize(vec3(.78,.85,-.36))),0.),2.);
        float soft=pow(max(dot(N,normalize(key+V)),0.),12.);
        float glint=pow(max(dot(N,normalize(key+V)),0.),68.);
        vec3 col=c*light+gloss*vec3(1.,.93,.72)*(.36*soft+.37*edge+.32*glint);
        col+=vec3(1.,.82,.46)*(.38+gloss)*sun*(.4+edge*2.);
        col=mix(col,c,shine);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
    });
    const m=new T.Mesh(geo,mat);parent.add(m);return m
  }
  function bulb(parent,p,r,c,g=.18,s=0){
    let m=geom(parent,new T.SphereGeometry(1,40,28),c,g,s);
    m.position.set(...p);m.scale.set(...r);return m
  }
  function mesh(parent,a,b,func,c,gloss=.16,loop=false,shine=0){
    let p=[],ix=[],w=a+1;
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
      p.push(...func(i/a,j/b));if(i<a&&j<b){let k=j*w+i;ix.push(k,k+1,k+w,k+1,k+1+w,k+w)}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();
    if(loop){let n=geo.attributes.normal;for(let j=0;j<=b;j++){
      let m=j*w,v=V().fromBufferAttribute(n,m).add(V().fromBufferAttribute(n,m+a)).normalize();n.setXYZ(m,...v);n.setXYZ(m+a,...v)
    }}
    return geom(parent,geo,c,gloss,shine)
  }
  const cubic=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  function interp(rows,t,k){
    let i=min(rows.length-2,Math.floor(t));return cubic(rows[max(i-1,0)][k]||0,rows[i][k]||0,rows[i+1][k]||0,rows[min(rows.length-1,i+2)][k]||0,t-i)
  }
  function shell(parent,prof,col,warp,g=.18){
    function point(y,angle,out=0){
      let i=0;while(i<prof.length-2&&y>prof[i+1][0])i++;
      let l=i,h=i+1;for(let j=0;j<16;j++){const m=(l+h)*.5;if(interp(prof,m,0)>y)h=m;else l=m}
      const t=(l+h)/2;
      let rx=interp(prof,t,1),rz=interp(prof,t,2),cz=interp(prof,t,3);
      let x=sin(angle)*rx,z=cos(angle)*rz+cz;
      return [x+out*sin(angle),y,z+out*cos(angle)+(warp?warp(x,y,cos(angle)):0)]
    }
    mesh(parent,96,(prof.length-1)*6,(u,v)=>{
      let f=v*(prof.length-1),y=interp(prof,f,0);
      return point(y,(u-.5)*TAU)
    },col,g,true);return point
  }
  // Variable-radius rounded sweep tubes with a parallel transported frame.
  function stroke(parent,rows,c,g=.13,oval=1){
    let curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>V(x,y,z)),false,'catmullrom',.5);
    let n=rows.length*5,V0=V(0,0,1),frames=[];
    for(let i=0;i<=n;i++){
      let t=i/n,dir=curve.getTangent(t),r=max(.00005,interp(rows,t*(rows.length-1),3));
      let x=V().crossVectors(dir,V0);if(x.length()<.01)x.crossVectors(dir,V(1,0,0));x.normalize();
      V0=V().crossVectors(x,dir).normalize();
      frames.push([curve.getPoint(t),x.multiplyScalar(r),V0.clone().multiplyScalar(r*oval)])
    }
    return mesh(parent,32,n,(u,v)=>{
      const [p,x,y]=frames[Math.round(v*n)];return p.clone().addScaledVector(x,sin(u*TAU)).addScaledVector(y,cos(u*TAU))
    },c,g,true)
  }
  // Surface nets blend the short legs and lower torso into one continuous silhouette.
  function suit(parent,fn,mat,low,high,size=.031){
    const nx=Math.ceil(2.24/size),ny=Math.ceil((high-low)/size),nz=nx,s=nx*ny;
    let field=new Float32Array(s*nz),ids=new Int32Array(s*nz),v=[],ix=[],q=[1,nx,s];
    let corners=[0,1,nx,nx+1,s,s+1,s+nx,s+nx+1],edges=[];
    for(let i=0;i<8;i++)for(let a=0;a<3;a++)if(!(i&(1<<a)))edges.push([i,a]);
    for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)field[x+y*nx+z*s]=fn(x*size-1.12,y*size+low,z*size-1.12);
    for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
      let k=x+y*nx+z*s,inside=field[k]<0;
      if(corners.every(d=>(field[k+d]<0)===inside))continue;
      let p=[0,0,0],count=0;
      for(let [i,a] of edges){
        let a0=k+corners[i],d=field[a0],e=field[a0+q[a]];if((d<0)===(e<0))continue;
        count++;p[0]+=i&1;p[1]+=(i>>1)&1;p[2]+=(i>>2)&1;p[a]+=d/(d-e)
      }
      ids[k]=v.length/3;v.push((x+p[0]/count)*size-1.12,(y+p[1]/count)*size+low,(z+p[2]/count)*size-1.12);
      for(let a=0;a<3;a++)if((field[k+q[a]]<0)!==inside){
        let j=q[(a+1)%3],h=q[(a+2)%3],l=ids[k],m=ids[k-j],n=ids[k-j-h],o=ids[k-h];
        if(inside)ix.push(l,m,n,l,n,o);else ix.push(l,n,m,l,o,n)
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();
    return geom(parent,geo,mat,.165)
  }
  const union=(a,b,k)=>min(a,b)-pow(max(k-abs(a-b),0),2)*.25/k;
  const ell=(x,y,z,a,b,d)=>(Math.hypot(x/a,y/b,z/d)-1)*min(a,b,d);
  function eye(face,point,side,theta,y,w,h,tilt,iris,kind){
    const g=part(face);
    const pos=(x,v,d)=>point(y+v+tilt*x,side*(theta+x),d);
    function patch(cx,cy,rx,ry,depth,dome,col,gl=.02,shine=0){
      return mesh(g,56,12,(u,r)=>{
        let x=cx+rx*cos(TAU*u)*r,b=cy+ry*sin(TAU*u)*r;
        return pos(x,b,(depth+dome*(1-r*r))*(kind?.63:1))
      },col,gl,true,shine)
    }
    patch(0,.004,w*1.016,h*1.028,.004,.021,'#78431f',.01);
    patch(0,0,w,h,.009,.018,'#fffaf4',.12,.3);
    let cx=-w*(kind?.14:.10),cy=kind?-.004:0,r=h*(kind?.951:.883),rw=w*(kind?.864:.787);
    patch(cx,cy,rw,r,.031,.014,'#2c2618');
    patch(cx,cy,rw*.91,r*.93,.036,.015,(x,y0)=>color(iris[0]).lerp(color(iris[1]),smooth(y+h*.45,y-h*.74,y0)),.078);
    patch(cx,cy+.004,rw*(kind?.692:.739),r*(kind?.690:.75),.049,.01,kind?'#0f1109':'#171314',kind?.002:.022);
    const sign=side===1?-1:1;
    patch(cx+sign*w*(kind?.038:.25),cy+h*(kind?.06:.36),w*(kind?.108:.163),h*(kind?.104:.155),.061,.003,'#ffffff',.1,.97);
    if(!kind)patch(cx-sign*w*.36,cy-h*.29,w*.07,h*.067,.062,.002,'#fffee7',.1,.95);
    g.userData.line=y;return g
  }
  function smile(parent,point,y,w,h,shade,rad=.0065){
    let path=[];
    for(let i=0;i<=20;i++){
      const u=i/10-1, a=w*u;
      path.push([...point(y+h*(pow(u,2)+.02*sin(4*u)),a,.0045),rad*sqrt(max(0,1-pow(u,8)))])
    }
    stroke(parent,path,shade,.01);
  }
  function lulu(root){
    const pivot=part(root),arms=[],eyes=[];
    // A flattened foot, bifurcating trouser cuffs and a small turned waistband.
    for(let s of [-1,1]){
      let foot=part(pivot,s*.45,0,0);
      shell(foot,[[.005,0,0,.055],[.010,.158,.184,.05],[.045,.2,.242,.05],[.105,.207,.248,.042],[.18,.219,.24,.027],[.27,.22,.234,0],[.32,0,0]],
        (x,y,z)=>color('#ffda50').lerp(color('#cc701e'),.85*smooth(.15,.245,y)));
    }
    shell(pivot,[[.41,0,0],[.48,.44,.44],[.82,.763,.612],[1.02,.781,.633],[1.27,.747,.586],[1.44,.67,.54],[1.64,.582,.494],[1.83,.373,.38],[1.91,0,0]],
      (x,y,z)=>color('#ffe965').lerp(color('#da7826'),max(.72*smooth(1.185,1.676,y),.46*smooth(.92,.76,y),.46*smooth(.57,.78,abs(x)))),null,.138);
    suit(pivot,(x,y,z)=>{
      const X=abs(x);
      let trunk=ell(x,y-.79,z,.805,.542,.660),leg=ell(X-.45,y-.457,z,.317,.47,.435);
      let q=union(trunk,leg,.13);
      q=-union(-q,y-(.165+.035*max(0,.56-X)),.066);
      return -union(-q,.815+.075*(x*x)-y,.04);
    },(x,y,z)=>color('#ff8e3d').lerp(color('#c24f22'),.7*smooth(.52,.0,y)*smooth(.42,.15,abs(x))),-.12,1.1,.023);
    for(let s of [-1,1]){
      let arm=part(pivot,s*.57,1.49,.01);arms.push(arm);arm.scale.x=s;
      stroke(arm,[[-.085,.018,0,0],[.021,-.02,-.005,.136],[.195,-.21,.024,.169],[.312,-.49,.036,.169],[.35,-.676,.068,.153],[.312,-.808,.107,.131],[.27,-.861,.135,.081],[.22,-.88,.14,0]],
        (x,y,z)=>color('#ffe055').lerp(color('#eda52b'),smooth(.1,-.1,z)*.52),.17,.92);
      bulb(arm,[.24,-.733,.198],[.078,.105,.076],'#ffdb49').rotation.z=-.31;
      for(let i=0;i<2;i++)stroke(arm,[[.305,-.804+i*.039,.24,.002],[.37,-.791+i*.04,.221,.0045],[.422,-.78+i*.04,.183,.001]],'#d18626');
    }
    const head=part(pivot,0,1.9,0);
    const shape=shell(head,[[-.395,0,0,.055],[-.357,.464,.43,.068],[-.265,.778,.689,.053],[-.10,.969,.837,.042],[.101,1.075,.904,.019],[.332,1.046,.898,.006],[.568,.944,.808,-.024],[.788,.856,.762,-.03],[.962,.72,.647,-.031],[1.085,.5,.47,-.042],[1.137,.298,.316,-.03],[1.157,0,0,-.03]],
      (x,y,z)=>{
        let t=smooth(.0,.28,z)*smooth(.81,.559,y+.284*x*x)*smooth(-.39,-.21,y-.18*x*x);
        return color('#ffeb58').lerp(color('#ffad17'),.98*t).lerp(color('#f78423'),.44*smooth(.08,-.34,y)*t)
          .lerp(color('#e48729'),.52*smooth(1.064,1.165,y)*smooth(.50,.15,Math.hypot(x,z)));
      },(x,y,f)=>.221*Math.pow(max(0,f),.95)*Math.exp(-pow((y-.17)/.348,2)),.139);
    for(let s of [-1,1]){
      const ear=part(head,s*.738,.823,-.135);ear.scale.x=s;
      stroke(ear,[[-.112,-.118,0,0],[-.029,-.042,0,.173],[.097,.049,-.01,.119],[.18,.124,-.019,.063],[.218,.161,-.022,0]],'#ffde43',.122,.65);
      const fold=bulb(ear,[.068,.047,.06],[.106,.043,.034],'#faba32',.075);fold.rotation.z=.762;
      eyes.push(eye(head,shape,s,.516,.753,.196,.123,.098,['#4b86ca','#bbdeff'],false))
    }
    smile(head,shape,-.119,.246,.083,'#5a2b15',.0076);
    let fruit=part(head,-.072,1.234,-.033);
    shell(fruit,[[-.178,0,0],[-.158,.168,.142],[-.11,.245,.234],[0,.282,.252],[.102,.246,.232],[.172,.148,.155],[.20,.048,.062],[.214,0,0]],(x,y)=>color('#ff9716').lerp(color('#ffcb2a'),smooth(-.1,.21,y)),null,.27);
    stroke(fruit,[[0,.16,0,.032],[0,.211,0,.034],[.012,.27,0,.029],[.018,.284,0,0]],'#83ae34');
    return {pivot,head,arms,eyes,fruit,h:3.43}
  }
  function nailong(root){
    const pivot=part(root),arms=[],eyes=[];
    // The belly is painted into the volume to keep a single smooth silhouette.
    suit(pivot,(x,y,z)=>{
      let X=abs(x),torso=ell(x+.035,y-1.075,z-.03,.858-.104*(y-1),.817,.728-.088*(y-1));
      let leg=ell(X-.485,y-.328,z-.018,.279,.658,.356);
      let under=union(union(leg,torso,.255),ell(x-.02,y-1.673+.16*x,z+.003,.795,.662,.673),.24);
      return -union(-under,y-.029,.084);
    },(x,y,z)=>{
      let b=smooth(1.18,.79,pow((x+.045)/.626,2)+pow((y-1.054+.046*x)/.677,2))*smooth(.08,.3,z);
      const underChin=y+.354*x-.39*(x-.14)**2;
      let dark=max(1.15*smooth(1.46,2.022,underChin)*smooth(-.12,.46,z),.43*smooth(.52,.09,abs(x))*smooth(.67,.16,y))+.18*(1-smooth(.15,.42,y));
      return color('#ffd252').lerp(color('#ffe3a4'),b).lerp(color('#8a3910'),min(1,dark))
    },-.118,2.53,.024);
    for(let s of [-1,1]) for(let i=-1;i<=1;i++){
      let n=part(pivot,s*(.485+i*.161),0,.303-.035*abs(i));
      n.rotation.y=s*i*.27;n.scale.set(1.14,1,1.16);
      stroke(n,[[0,.096,-.057,0],[0,.099,-.017,.062],[0,.08,.052,.052],[0,.055,.108,.026],[0,.044,.127,0]],claw,.173);
    }
    const head=part(pivot,.105,1.987,.224);head.scale.set(1.047,1.026,1.025);
    const shape=shell(head,[[-.194,0,0,.082],[-.15,.308,.267,.067],[-.063,.537,.494,.052],[.11,.724,.649,.016],[.307,.819,.747,.004],[.48,.846,.789,0],[.696,.817,.76,-.02],[.901,.772,.699,-.041],[1.098,.68,.611,-.049],[1.271,.519,.462,-.052],[1.391,.286,.259,-.042],[1.44,0,0,-.036]],
      (x,y,z)=>color('#ffca4a').lerp(color('#ffdf62'),smooth(.29,1.4,y)).lerp(color('#d58a28'),.28*smooth(.34,-.05,y))
        .lerp(color('#ab560f'),smooth(.447,.119,Math.hypot((abs(x)-.342),y-.78))*.37*smooth(.45,.68,z))
        .lerp(color('#be711d'),.38*Math.exp(-(((y-.458)/.033)**2+((abs(x)-.082)/.088)**2))*smooth(.6,.77,z)),
      (x,y,f)=>max(f,0)*(.061*Math.exp(-pow((y-.34)/.22,2))-.064*Math.exp(-pow((abs(x)-.342)/.19,2)-pow((y-.783)/.20,2))),.193);
    for(let s of [-1,1])eyes.push(eye(head,shape,s,.452,.783,.204,.152,.018,['#123318','#79ad45'],true));
    smile(head,shape,.438,.171,.038,'#cc8734',.0055);
    for(let s of [-1,1]){
      const d=bulb(head,shape(.476,s*.171,.005),[.007,.008,.005],'#d89124',.032);d.rotation.y=s*.21;
    }
    // Short lifted foreleg with three nails and a pink pad. The other tucks behind the hip.
    let arm=part(pivot,-.513,1.848,.117);arms.push(arm);
    stroke(arm,[[.175,-.195,0,0],[.05,-.103,.008,.268],[-.143,.024,.036,.266],[-.331,.189,.062,.213],[-.415,.356,.125,.19],[-.465,.539,.204,.229],[-.486,.675,.220,.178],[-.5,.765,.233,0]],
      (x,y,z)=>color('#ffcb42').lerp(color('#c47726'),smooth(-.33,-.16,x)*smooth(.02,.22,z)*.5),.136,.937);
    const pad=bulb(arm,[-.454,.596,.388],[.132,.094,.04],'#ffa47a',.084);pad.rotation.z=.69;
    for(let i=-1;i<=1;i++){
      let a=.31+i*.827,x=-.481-.169*sin(a),y=.572+.17*cos(a);
      stroke(arm,[[x,y,.21,0],[x-.027*sin(a),y+.018*cos(a),.229,.056],[x-.078*sin(a),y+.075*cos(a),.238,.043],[x-.116*sin(a),y+.117*cos(a),.249,0]],claw);
    }
    let hip=part(pivot,.502,1.737,-.062);arms.push(hip);
    stroke(hip,[[-.155,-.068,.013,0],[.008,-.037,.016,.241],[.22,-.077,.012,.233],[.451,-.257,.062,.199],[.578,-.426,.094,.194],[.521,-.602,.134,.183],[.409,-.739,.204,.143],[.315,-.820,.257,0]],(x,y,z)=>color('#ffcb46').lerp(color('#bf7223'),smooth(.49,.13,x)*.70));
    for(let i=-1;i<=1;i++)bulb(hip,[.346+i*.065,-.807+i*.036,.284-i*.043],[.045,.069,.042],claw).rotation.z=-.38;
    stroke(pivot,[[0,.75,-.159,0],[0,.65,-.45,.258],[.06,.469,-.722,.227],[.229,.391,-.997,.133],[.365,.47,-1.149,.07],[.411,.587,-1.201,0]],peach,.13);
    return {pivot,head,arms,eyes,h:3.46}
  }
  return {lulu,nailong,part,geom,bulb,mesh,shell,stroke,suit,eye,smile,color,smooth,ell,union,V}
})();
