// 八段锦 B02 取样来自 data/traces.json，古弓与画轴条目沿用 museum/catalog.js。
(() => {
  'use strict';
  const bow = 'assets/studio/dp233091-qianlong-bow.jpg';
  const hunt = 'assets/studio/dp233329-qianlong-waterfowl.jpg';
  const clip = 'assets/video/vid_baduanjin_02_kaigong.mp4';
  const stages = ['胸前交叉','屈臂对拉','一臂侧展'];
  const samples = [0.36,1.60,2.56];
  const frames = stages.map((_,i) => 'assets/frames/baduanjin/B02-0'+(i+2)+'.webp');
  const clamp = x => Math.max(0,Math.min(x,1));
  function fade(x) { x=clamp(x); return x*x*(3-2*x); }
  const fmt = x => x==null?'—':x.toFixed(2)+' 倍';
  function angle(a,b,c) {
    if(!b)return;
    const x=a.x-b.x,y=a.y-b.y,u=c.x-b.x,v=c.y-b.y;
    const d=Math.hypot(x,y)*Math.hypot(u,v);
    if(d>20)return Math.acos(Math.max(-1,Math.min(1,(x*u+y*v)/d)))*180/Math.PI;
  }
  function read(p) {
    if(!p || !p[11] || !p[12] || !p[15] || !p[16])return;
    const cx=(p[11].x+p[12].x)/2,cy=(p[11].y+p[12].y)/2;
    const width=Math.abs(p[12].x-p[11].x);
    if(width<52 || Math.abs(p[12].y-p[11].y)>width*.74)return;
    const diff=Math.abs(p[15].x-p[16].x)/width;
    const high=Math.max(Math.abs(p[15].y-cy),Math.abs(p[16].y-cy))/width;
    const mid=((p[15].x+p[16].x)/2-cx)/width;
    const dir=mid<0?-1:1;
    const i=dir*(p[15].x-p[16].x)>0?15:16, j=31-i;
    const reach=dir*(p[i].x-cx)/width;
    return {width,diff,high,mid,dir,reach,grip:p[i],pull:p[j],
      extended:angle(p[i-4],p[i-2],p[i]),drawn:angle(p[j-4],p[j-2],p[j])};
  }

  function stroke(c,points,ink,w) {
    c.strokeStyle=ink;c.lineWidth=w;c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  function fill(c,points,ink) {
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=ink;c.fill();
  }

  // Recurved limbs are symmetric around the grip. Coordinates are local to its wrist.
  function paintBow(c,m,sign,opacity) {
    const {grip:g,pull:h,width,diff}=m;
    const z=Math.max(.57,Math.min(1.25,width/200,g.y/288,(800-g.y)/288));
    const stretch=fade((diff-.36)/2.24);
    const t=266-32*stretch;
    const depth=49+95*stretch;
    const x=(h.x-g.x)*sign/z, y=(h.y-g.y)/z;
    c.save();c.globalAlpha*=opacity;c.translate(g.x,g.y);c.scale(z*sign,z);c.lineJoin=c.lineCap='round';

    // Retain the original two wrist positions so even an angled draw stays attached.
    const string=[[-depth,-t],[Math.min(-depth,x),y],[-depth,t]];
    stroke(c,string,'rgba(39,27,12,.65)',4.6);
    stroke(c,string,'#f6dfad',2);
    const lacquer=c.createLinearGradient(-depth-60,0,9,0);
    lacquer.addColorStop(0,'#352719');lacquer.addColorStop(.43,'#8d3b1c');
    lacquer.addColorStop(.78,'#ad5125');lacquer.addColorStop(1,'#532514');
    const gold=c.createLinearGradient(-8,0,9,0);
    gold.addColorStop(0,'#a77430');gold.addColorStop(.55,'#ffe1a2');gold.addColorStop(1,'#835523');

    for(const side of [1,-1]){
      c.save();c.scale(1,side);
      const limb=new Path2D();
      limb.moveTo(0,28);limb.bezierCurveTo(2,t*.61,-depth*.68,t*.75,-depth-7,t*.79);
      limb.bezierCurveTo(-depth-19,t*.82,-depth-10,t*.95,-depth,t);
      for(const [w,col] of [[17,'rgba(244,218,156,.6)'],[14,'#392016'],[9,lacquer],[2,'#d69947']]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke(limb);
      }
      // Lacquered nock and small ivory collar.
      c.beginPath();c.moveTo(-depth-7,t*.79);
      c.bezierCurveTo(-depth-19,t*.82,-depth-10,t*.95,-depth,t);
      c.strokeStyle='#172e2a';c.lineWidth=10;c.stroke();
      for(const [u,v] of [[-depth,t],[-depth-8,t*.798],[-depth-10,t*.82]]){
        stroke(c,[[u-6,v+1.8],[u+6,v-1.8]],'#fad594',3.2);
      }
      c.fillStyle=gold;c.fillRect(-12,28,24,8);c.fillRect(-10,39,20,3);
      fill(c,[[0,46],[5,53],[0,64],[-5,53]],'#ffe8ae');c.restore();
    }
    c.fillStyle='#203d32';c.fillRect(-10,-28,20,56);
    for(let v=-22;v<28;v+=7)stroke(c,[[-9,v],[9,v-5]],'#c79552',2.2);
    c.fillStyle='#af3e24';c.beginPath();c.arc(0,0,5.6,0,Math.PI*2);c.fill();

    if(x < -depth-4){
      c.save();
      c.globalAlpha*=fade((diff-.48)/.48);
      c.translate(x,y);c.rotate(Math.atan2(-y,-x));
      const length=Math.hypot(x,y)+44;
      stroke(c,[[0,0],[length,0]],'#493423',7);
      stroke(c,[[0,-1],[length,-1]],'#f0c984',3.5);
      fill(c,[[length-6,0],[length-12,-9],[length+21,0],[length-12,9]],'#384845');
      fill(c,[[length-6,0],[length-12,-8],[length+20,0]],'#eff6ef');
      for(const k of [-1,1]){
        fill(c,[[6,0],[13,k*12],[50,k*9],[66,0]],'#9f3924');
        for(let i=0;i<4;i++)stroke(c,[[19+i*9,0],[13+i*9,8*k]],'#edbf7e',1.3);
      }
      c.restore();
    }
    for(const [u,v] of [[0,0],[x,y]]){
      c.beginPath();c.arc(u,v,14,0,2*Math.PI);
      c.strokeStyle='#fff2c8';c.lineWidth=2;c.stroke();
      c.beginPath();c.arc(u,v,19,0,2*Math.PI);c.strokeStyle='#99662e';c.lineWidth=1;c.stroke();
    }
    c.restore();
  }

  function reveal(c,sign,img,time) {
    const op=fade((time-.18)/.9);if(op<=0)return;
    c.save();c.globalAlpha*=op;
    if(img.complete&&img.naturalWidth) {
      c.save();c.translate(sign>0?42:942,162+20*(1-op));
      c.shadowColor='rgba(24,32,25,.28)';c.shadowBlur=16;c.shadowOffsetY=4;
      c.fillStyle='#f6eed9';c.fillRect(0,0,296,394);
      c.shadowColor='transparent';c.strokeStyle='#a38854';c.lineWidth=1;
      c.strokeRect(5,5,286,384);
      c.drawImage(img,298,386,381,458,12,12,272,327);
      c.fillStyle='#3a3929';c.font='22px "Noto Serif SC",SimSun,serif';
      c.textAlign='center';c.fillText('清 · 弋凫图轴（局部）',148,371);
      c.restore();
    }
    c.fillStyle='rgba(22,53,43,.92)';c.fillRect(392,654,496,80);
    c.strokeStyle='#dbba79';c.lineWidth=1;c.strokeRect(398,660,484,68);
    c.fillStyle='#f7edd1';c.font='bold 36px "Noto Serif SC",SimSun,serif';c.textAlign='center';
    c.fillText('器已隐去，形仍在身。',646,706);c.restore();
  }

  function demo(t) {
    // Ease through the B02 poses rather than playing back a camera image.
    const poses=[
      [0, [-.38,.48],[.46,.42],[-.68,.67],[.70,.74]],
      [1.4,[-.18,.26],[.18,.15],[-.51,.59],[.52,.71]],
      [2.1,[-.18,.26],[.18,.15],[-.51,.59],[.52,.71]],
      [3.7,[-.29,.14],[1.31,.09],[-1.06,.22],[1.05,.46]],
      [4.1,[-.29,.14],[1.31,.09],[-1.06,.22],[1.05,.46]],
      [5.9,[-.65,.07],[1.91,.09],[-1.25,.02],[1.16,.19]]
    ];
    let i=1;while(i<poses.length-1 && poses[i][0]<t)i++;
    const a=poses[i-1],b=poses[i],u=fade((t-a[0])/(b[0]-a[0]));
    const xy=j=>a[j].map((v,n)=>(n?318:596)+194*(v+(b[j][n]-v)*u));
    return {cx:596,cy:318,w:194,l:xy(1),r:xy(2),le:xy(3),re:xy(4)};
  }

  window.InkModes.bow=function(api){
    const panel=api.panel,painting=api.image(hunt);
    let stage,hold,values,sign,elapsed,gone,prev,spoken;
    panel.innerHTML=`
      <style>
      .gong-museum,.gong-frames{display:grid;gap:7px;margin:10px 0 14px}
      .gong-museum{grid-template-columns:1fr 1fr}
      .gong-museum button,.gong-frames button{font:inherit;color:var(--ink);background:#fffcf4;border:1px solid var(--line);padding:0;cursor:pointer;border-radius:6px;overflow:hidden}
      .gong-museum button:hover,.gong-frames button:hover{border-color:var(--gold)}
      .gong-museum img{display:block;width:100%;height:67px;object-fit:cover;object-position:70% 65%}
      .gong-museum button:first-child img{object-fit:contain;background:#bebcc4}
      .gong-museum span,.gong-frames span{display:block;line-height:1.45;font-size:13px;padding:5px 2px}
      .gong-meter{display:flex;align-items:baseline;justify-content:space-between;gap:4px;color:var(--ink);font-size:14px}
      .gong-meter output{font-size:22px;color:var(--red);font-variant-numeric:tabular-nums}
      .gong-frames{grid-template-columns:repeat(3,1fr)}
      .gong-frames img{width:100%;aspect-ratio:1.18;max-height:94px;object-fit:contain;background:#e4dfdb;display:block}
      .gong-frames small{display:block;font-size:12px;color:var(--muted)}
      .gong-frames button[aria-current=step]{outline:2px solid var(--gold);outline-offset:1px}
      .gong-frames button.seen{background:#deeadf;color:#234a40}
      .gong-frames button.seen small{color:#234a40}
      .gong-read{display:block;width:100%;text-align:center}
      .gong-note{padding:0;border:0;color:var(--red);background:none;font:inherit;text-decoration:underline;cursor:pointer;text-underline-offset:4px}
      </style>
      <div class="gong-museum">
        <button data-object="0" type="button"><img src="${bow}" alt=""><span>乾隆御用弓 ↗</span></button>
        <button data-object="1" type="button"><img src="${hunt}" alt=""><span>《弋凫图轴》↗</span></button>
      </div>
      <div class="gong-meter"><span>双腕水平间距 / 肩宽</span><output aria-live="off">—</output></div>
      <div class="gong-frames">${frames.map((src,i)=>`<button type="button" title="查看第 ${i*2+3} 秒演示定格" data-frame="${i}"><img src="${src}" alt=""><span>${stages[i]}<small>${i*2+3} 秒</small></span></button>`).join('')}</div>
      <button type="button" class="btn gong-read">读图 · 开弓的三个瞬间</button>
      <p class="note">先合腕，再对拉，向任一侧伸展。<button class="gong-note" type="button">触发条件</button></p>
    `;
    const out=panel.querySelector('output');
    const btns=Array.from(panel.querySelectorAll('[data-frame]'));
    const readBtn=panel.querySelector('.gong-read');
    const open=(href,txt)=>`<a class="btn" target="_blank" rel="noopener" href="${href}">${txt} ↗</a>`;
    function inspect(i){
      const src=i?hunt:bow;
      const title=i?'郎世宁等《乾隆皇帝弋凫图轴》':'木吉庆锦纹桦皮乾隆帝御用弓';
      const url='museum.html#'+(i?'dp233329':'dp233091');
      api.modal(title,`
       <p>${i?'看柳树下的蓝衣射手。向前推出的手与贴近面部的手各在做什么？':'从握把沿弓身向两端看，留意弧线如何转折。对照射猎图，试着找到握弓的手。'}</p>
       <a target="_blank" rel="noopener" href="${src}"><img src="${src}" alt="${title}" style="display:block;width:100%;max-height:52vh;object-fit:contain"></a>
       <p class="note">清 · 故宫博物院 · ${i?'故00006473':'故00170816'}</p>
       <div class="row">${open(src,'原图')}${open(url,'进入弓开如月展厅')}${open('museum.html#dp233342','另看一箭双鹿图')}</div>`);
    }
    function compare(i){
      const complete=stage===3;
      const label={demo:'演示',mouse:'拖动',camera:'体感'}[api.source];
      const modal=api.modal(complete?'器已隐去，形仍在身。':'左右开弓似射雕 · 三帧对读',`
        <p>${complete?'画中一手持弓、一手近面。八段锦里器械消失了，哪两处动作仍让人认出“开弓”？':'沿着两只手腕看，观察一手向外推、另一手向内收的过程。'}</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;background:#e9e5d6;padding:8px">
          ${complete?`<a style="flex:1 1 140px" href="${hunt}" target="_blank" rel="noopener"><img alt="清 · 乾隆皇帝弋凫图轴局部" src="${hunt}" style="width:100%;height:clamp(160px,30vh,272px);object-fit:cover;object-position:92% 70%;display:block"><small>故宫博物院 · 弋凫图轴局部 ↗</small></a>`:''}
          <a style="flex:1 1 204px" data-current href="${frames[i]}" target="_blank" rel="noopener"><img style="width:100%;height:clamp(160px,30vh,272px);object-fit:contain;background:#e4dfdb;display:block" src="${frames[i]}" alt="${stages[i]}"><small>站式八段锦 · 演示动画原帧 ↗</small></a>
        </div>
        <div class="row" style="margin:14px 0">${stages.map((s,n)=>`<button type="button" class="btn" aria-pressed="${n===i}" data-phase="${n}">${n*2+3} 秒 · ${s}</button>`).join('')}</div>
        <p data-sample></p>
        <p class="note">以双肩横向间距作尺。三帧分别取自本站动画 B02 的 3、5、7 秒。拍摄角度和转身都会改变投影，数值仅供观察，不能据此推断动作传承。</p>
        <div class="row">${open(clip,'完整动画')}${open('practice.html?group=baduanjin&action=02_kaigong#steps-region','八段锦分解')}${open('museum.html#dp233329','进馆看画')}</div>`);
      function select(n){
        const link=modal.querySelector('[data-current]');
        link.href=frames[n];link.querySelector('img').src=frames[n];link.querySelector('img').alt=stages[n];
        modal.querySelectorAll('[data-phase]').forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
        modal.querySelector('[data-sample]').textContent='双腕水平间距约为肩宽的 '+fmt(samples[n])+'。'+
          (values[n]!=null?'本次'+label+'触发时为 '+fmt(values[n])+'。':'');
      }
      modal.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>select(+b.dataset.phase));
      select(i);
    }
    for(const b of panel.querySelectorAll('[data-object]'))b.onclick=()=>inspect(+b.dataset.object);
    btns.forEach((b,i)=>b.onclick=()=>compare(i));
    readBtn.onclick=()=>compare(Math.min(stage,2));
    panel.querySelector('.gong-note').onclick=()=>api.modal('开弓 · 如何触发',`
      <p>面对镜头，双肩、肘和手腕都入画。左右皆可。只需徒手，在舒适范围内活动。</p>
      <ol>
       <li>双腕靠近胸前，横向间距在 0.78 倍肩宽以内，稍停。此处只比较位置，无法判断两臂交叠的前后次序。</li>
       <li>保持手在肩部附近，一手向侧面推开，另一手回收，间距超过 1 倍肩宽。</li>
       <li>一臂侧展、另一臂弯曲，双腕间距达到约 1.95 倍肩宽，停留半秒。拖动时只看手腕位置。</li>
      </ol>
      <p>取本站八段锦动画 B02 的三帧，以两腕水平距离除以两肩水平距离，约为 0.36、1.60、2.56。上述触发值作了放宽，只用于互动。</p>
      <p class="note">虚拟弓为示意绘制。二维估计受遮挡和视角影响，动画数据尚待人工复核，不作为专业动作标准。</p>`);
    function mark(){
      btns.forEach((b,n)=>{
        b.classList.toggle('seen',stage>n);
        b.setAttribute('aria-current',stage===n?'step':'false');
        b.querySelector('small').textContent=(stage>n?'✓ ':'')+(n*2+3)+' 秒';
      });
      readBtn.classList.toggle('primary',stage===3);
      readBtn.textContent=stage===3?'古画与今姿对读　↗':'读图 · 开弓的三个瞬间';
    }
    function reset(){
      stage=hold=elapsed=gone=prev=0;sign=1;values=[];spoken='';
      out.textContent='—';mark();api.status('双手在胸前靠近，稍停片刻。',0);
    }
    const steps=['双腕在胸前合拢，稍停片刻。','一手向外推，另一手向内收。','一臂侧展，另一臂屈肘，稍停半秒。','已解锁射猎图 · 对照今人徒手开弓的姿态。'];
    const delays=[.3,.14,.5];
    function step(p,dt){
      const m=read(p);if(!m){if(stage===3)return;spoken="";hold=0;out.textContent='—';api.status('面向镜头，让双肩与双腕都入画。',stage/3);return;}
      gone=0;const {diff,high,mid,dir,reach,extended,drawn}=m;
      const value=fmt(diff);
      if(out.textContent!==value)out.textContent=value;
      if(stage===3){if(!spoken){api.status(steps[3],1);spoken=steps[3];}return;}
      if(diff>.78 && Math.abs(mid)>.12)sign=dir;
      let ok=false,msg=steps[stage];
      if(high>.8) msg='让两手回到肩膀附近，再慢慢打开。';
      else if(stage===0)ok=diff<=.78 && Math.abs(mid)<.82;
      else if(stage===1)ok=diff>=1 && reach>.8;
      else if(diff>=1.95 && reach>=1.26){
        if(Math.abs(mid)<.12)msg='一手留在胸前，另一只手向外展开。';
        else if(api.source==='camera' && (extended==null || drawn==null))msg='把双肘也放进镜头，试着再退后一点。';
        else if(api.source==='camera' && (extended<112 || drawn>142))msg='向外推的一侧舒展，靠近胸前的一侧屈肘。';
        else ok=true;
      }
      hold=ok?hold+dt:0;
      if(hold>=delays[stage]){
        values.push(diff);stage++;hold=0;msg=steps[stage];mark();
      }
      const prog=stage===3?1:(stage+clamp(hold/delays[stage]))/3;
      if(msg!==spoken || prog!==prev){api.status(msg,prog);spoken=msg;prev=prog;}
    }
    function draw(c,p,dt){
      if(p && api.source==='demo')api.body(c,p);
      const m=read(p);
      if(!m){
        gone+=dt;
        if(gone>.25){hold=0;out.textContent='—';spoken='';}
      }
      if(stage===3)elapsed+=dt;
      if(m && elapsed<1.65){
        // When wrists cross, use their screen order to keep bow and draw hands distinct.
        const swapped=sign*(m.grip.x-m.pull.x)<0;
        if(swapped)[m.grip,m.pull]=[m.pull,m.grip];
        const opacity=1-fade((elapsed-.3)/1.35);
        if(stage>0 || m.high<.88)paintBow(c,m,sign,opacity);
      }
      if(stage===3)reveal(c,sign,painting,elapsed);
    }
    reset();
    return {step,draw,reset,demo:t=>api.pose(demo(t)),destroy(){panel.replaceChildren();}};
  };
})();

