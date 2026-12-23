// A guided reading of the five animal images. All gesture gates use visible 2D cues.
(() => {
  const paths = 'assets/image/img_qing_wanshouxianshu_'
  const entries = [
    ['tiger','虎','低頭捻拳','huxi',3,1.75,'双臂前伸','画中“捻拳”如何描绘手形？动画里双臂前伸时，躯干也有变化。','双腕间距'],
    ['deer','鹿','轉頭顧尾','luxi',5,9,'双臂斜展','古文写回望，镜头却拍到背影。头与肩分别朝向哪里？','两腕高差'],
    ['bear','熊','左右擺腳','xiongxi',3,5,'侧倾向画左','文字写脚，画面也能看出两肩的侧移。只凭肩的位置能判断脚底受力吗？','肩部侧移'],
    ['monkey','猿','如猿爬樹','yuanxi',5,10,'肘弯近胸','在“爬樹”的意象里，屈肘与收手可能各在模仿什么？','双腕间距'],
    ['bird','鸟','如鳥飛','niaoxi',5,11.5,'双臂平展','这帧除了展臂，还呈现了单足支撑。怎样用上肢传达飞翔感？','双腕间距']
  ].map(([key,name,verse,video,no,time,caption,question,measure],i)=>{
    const id='0'+(i+1), action=i===3?'ape':key
    return { key,name,verse,time,caption,question,measure, action,
      frame:'assets/frames/wuqin/F'+id+'-0'+no+'.webp',
      page:paths+action+'.png',text:paths+action+'_text.png',
      video:'assets/video/vid_wuqin_'+id+'_'+video+'.mp4' }
  })
  const reading=[
    '动画侧身俯下，另一侧肘部有遮挡。正面体验只取屈肘、双手送出的先后变化。',
    '参照帧背向镜头。体验时面向镜头，以两腕的高差和头部偏移近似表现回望。',
    '参照帧里两脚分立，双手合在腹前。这里用两肩中点相对起点的横移量记录侧移。',
    '双手向同一侧收拢，肘部弯曲。可以留意收手时两腕之间还留有多少距离。',
    '参照帧同时有展臂和单足支撑。这里用双腕的间距和高度记录展臂，双脚可始终着地。'
  ]
  const serif = '"Noto Serif SC","Songti SC","SimSun",serif'
  const clamp = x=>Math.max(0,Math.min(1,x))
  const ease = x=>clamp(x)**2*(3-2*clamp(x))
  const length = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const midpoint = (a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
  function elbow(a,b,c) {
    if(!b || Math.min(length(a,b),length(b,c))<5) return null
    const d=((a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y))/(length(a,b)*length(b,c))
    return Math.acos(Math.max(-1,Math.min(1,d)))*180/Math.PI
  }
  const css = `
    .fa-panel {font-size:14px}
    .fa-list {display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
    .fa-list .btn{padding:0;min-width:0;height:45px;position:relative;font-size:20px}
    .fa-list .btn.fa-lit::before{content:"";position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:100%;background:#bb4b30}
    .fa-list .btn.fa-lit[aria-pressed=true]::before{background:#f8d58f}
    .fa-panel .fa-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:12px 0 7px}
    .fa-meta strong{font-size:18px}
    .fa-panel .fa-seen{color:var(--red);font-size:13px}
    .fa-panel .fa-example{display:flex;gap:11px;align-items:center;line-height:1.6}
    .fa-panel .fa-example img{width:35%;height:auto;object-fit:contain;border-radius:4px;cursor:zoom-in}
    .fa-panel .fa-example a{width:35%;flex:none}
    .fa-panel .fa-example a img{width:100%;display:block}
    .fa-panel .fa-quote{font-size:18px;letter-spacing:.08em;color:var(--red);margin:0}
    .fa-panel .fa-task{margin:12px 0;line-height:1.65}
    .fa-panel .row .btn{padding:7px 10px;flex:auto;font-size:14px}
    .fa-panel .fa-print{width:100%;margin-top:8px}
    .fa-panel .fa-help{font-size:13px;margin-top:10px;color:var(--muted);line-height:1.72}
    .fa-panel .fa-help summary{cursor:pointer;width:fit-content}
    .fa-read .fa-spread{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center}
    .fa-read .fa-spread img{width:100%;display:block;border-radius:3px}
    .fa-read .fa-spread a{min-width:0}
    .fa-read video{max-height:340px;width:100%;display:block;background:#121c16;border-radius:5px;margin:8px auto}
    .fa-read h4{font-size:19px;margin:1em 0 .5em}
    .fa-read p{line-height:1.8}
    .fa-read a{color:var(--red);text-decoration:underline;text-underline-offset:3px}
  `
  window.InkModes.beasts = api=>{
    const el=document.createElement('div')
    el.className='fa-panel'
    el.innerHTML=`<style>${css}</style><div class="fa-list" role="group" aria-label="选择五禽戏动作">
      ${entries.map(e=>'<button type="button" class="btn serif">'+e.name+'</button>').join('')}
      </div>
      <div class="fa-meta"><strong class="serif"></strong><span class="fa-seen"></span></div>
      <div class="fa-example"></div>
      <p class="fa-task"></p>
      <div class="row"><button type="button" class="btn fa-read-btn">图文对读</button><button type="button" class="btn fa-next">下一式</button></div>
      <button type="button" class="btn primary fa-print" hidden>保存五禽研习图</button>
      <details class="fa-help"><summary>怎样唤醒五禽？</summary><p>按提示停留约半秒。可任选一禽，集齐五禽后保存研习图。演示会自动换式，手动练习请点「下一式」。</p>
      <p>手腕、肘和肩都要入镜。参照五段本站动画中的局部特征，做简化的正面手势。平面图像难以判断前伸距离与真实转身角度。读数用画面中的两肩距离作单位。古文仅作史料阅读。</p></details>`
    api.panel.append(el)
    const $=s=>el.querySelector(s), tabs=Array.from(el.querySelectorAll('.fa-list button'))
    const read=$('.fa-read-btn'),next=$('.fa-next'),print=$('.fa-print')
    const names={demo:'动作演示',mouse:'拖动体验',camera:'体感观察'}
    let at=/^F0[1-5]$/.test(api.item)?Number(api.item[2])-1:0, phase=0, hold=0, elapsed=0, age=0, records=[], baseline=null, hint='', progress=-1, showing=false, complete=false
    const count=()=>records.filter(Boolean).length
    function prompt(){
      const manual=api.source==='mouse'
      return [
        phase?'两手向前送至肩高，分开到略宽于肩。':'先屈肘，让双腕靠近胸前。',
        manual?'一腕举高，另一腕放低，向两侧斜展。':'一手斜上举，另一手斜下展，轻轻转头望向一侧。',
        phase?(manual?'向一侧拖动两肩中点，离开起始位置。':'双手留在腹前，身体向一侧轻移。'):'两手靠近腹前，停一停，记下起点。',
        '屈肘收手，双腕靠近，在肩高处偏向同一侧。',
        '双臂向两侧展开，手腕与肩大致等高。'
      ][at]
    }
    function notify(s,p){
      const n=Math.round(clamp(p)*100)
      if(s!==hint||n!==progress){api.status(s,n/100);hint=s;progress=n}
    }
    function guide(){
      $('.fa-task').textContent=prompt()
      notify(prompt(),phase ? .5 : 0)
    }
    function panel(){
      const e=entries[at], rec=records[at]
      tabs.forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===at)
        b.classList.toggle('fa-lit',!!records[i])
        b.setAttribute('aria-label',entries[i].name+'戏'+(records[i]?'，已入画':'，待唤醒'))
      })
      $('.fa-meta strong').textContent=e.name+'戏 · '+e.caption
      $('.fa-seen').textContent='已入画 '+count()+' / 5'
      $('.fa-example').innerHTML=`<a href="${e.frame}" target="_blank" rel="noopener" title="放大演示帧"><img src="${e.frame}" alt="${e.name}戏第${e.time}秒"></a><div>
      ${rec?'<div class="fa-quote serif">「'+e.verse+'」</div><span class="note">清 · 《万寿仙书》</span>':'<span class="note">动画参照 · 第 '+e.time+' 秒<br>只取上身动作<br>双脚可始终着地</span>'}</div>`
      read.disabled=!rec
      read.textContent=rec?'古图与演绎':'唤醒后对读'
      read.classList.toggle('primary',!!rec&&count()<5)
      print.hidden=count()<5
      next.textContent=rec?'下一式':'跳至下一式'
      if(rec){
        $('.fa-task').textContent=e.question
        notify(count()===5?'五禽已入画。点选任一禽回看，或保存本次研习图。':e.name+'已入画。'+e.measure+'约 '+rec.value+' 倍肩宽。',1)
      }else guide()
    }
    function select(i){
      at=i;phase=0;hold=0;elapsed=0;age=0;baseline=null;hint='';complete=false
      panel()
    }
    function advance(){
      for(let j=1;j<5;j++){
        const i=(at+j)%5
        if(!records[i]){select(i);return}
      }
      select((at+1)%5)
    }
    function reset(){records=[];showing=false;select(at)}
    tabs.forEach((b,i)=>b.onclick=()=>{api.resume();select(i)})
    next.onclick=()=>{api.resume();advance()}
    print.onclick=save
    read.onclick=()=>{
      if(!records[at])return
      const e=entries[at]
      const box=api.modal(e.name+'戏 · 图文对读',`<section class="fa-read">
        <h4 class="serif">「${e.verse}」</h4>
        <p>${e.question}</p>
        <div class="fa-spread">
          <a href="${e.page}" rel="noopener" target="_blank"><img src="${e.page}" alt="${e.name}戏图">放大古图 ↗</a>
          <a href="${e.text}" rel="noopener" target="_blank"><img src="${e.text}" alt="${e.name}戏文字页">放大原文 ↗</a>
        </div>
        <p class="note">清代《万寿仙书》 · 识典古籍影印页，题句节录自上图。</p>
        <h4 class="serif">现代演绎 · ${e.time} 秒 · ${e.caption}</h4>
        <p>${reading[at]}</p>
        <video controls playsinline preload="metadata" poster="${e.frame}" src="${e.video}#t=${e.time}"></video>
        <p class="note">本站 AI 动画。古籍中的仿生意象可以有多种诠释，画面之间的相似性不能证明动作源流。</p>
        <a href="practice.html?group=wuqin&amp;action=${e.action}#book-heading" target="_blank" rel="noopener">到武身习练细读${e.name}戏 ↗</a>
      </section>`)
      const dlg=box?.closest('dialog')
      if(dlg){showing=true;dlg.addEventListener('close',()=>{showing=false;box.querySelector('video')?.pause()},{once:true})}
    }
    function step(p,dt){
      if(showing||!p)return
      elapsed+=dt
      if(records[at]){
        age+=dt
        if(complete&&age>2.35&&count()<5&&api.source==='demo')advance()
        return
      }
      const a=p[11],b=p[12],l=p[15],r=p[16], w=length(a,b)
      if(w<40){hold=0;notify('请面向镜头，露出两肩。',0);return}
      const c=midpoint(a,b),u=midpoint(l,r), y1=(l.y-c.y)/w,y2=(r.y-c.y)/w
      const span=length(l,r)/w, spread=Math.abs(r.x-l.x)/w
      const left=elbow(a,p[13],l),right=elbow(b,p[14],r)
      const manual=api.source==='mouse'
      const bent=manual||left!=null&&right!=null&&Math.max(left,right)<143
      const raised=Math.min(y1,y2)<-.36&&Math.max(y1,y2)>.09
      const face=p[0]&&Math.abs(p[0].x-c.x)>.14*w
      const low=Math.min(y1,y2)>.23&&Math.max(y1,y2)<1.72&&span<1.36
      const startChest=bent&&span<1.08&&Math.min(y1,y2)>-.28&&Math.max(y1,y2)<.87
      const move=baseline==null?0:Math.abs(c.x-baseline.x)/baseline.w
      const passes=[
        phase?Math.abs(y1)<.46&&Math.abs(y2)<.46&&spread>.88&&spread<2.07&&spread>baseline.span+.24:startChest,
        raised&&spread>1.05&&(manual||face),
        phase?move>.19&&low:low,
        bent&&span<1.18&&Math.abs(y1)<.49&&Math.abs(y2)<.49&&Math.abs(u.x-c.x)>.23*w,
        spread>2.38&&Math.abs(y1)<.54&&Math.abs(y2)<.54&&(l.x-c.x)*(r.x-c.x)<0
      ]
      const hit=passes[at], stages=(at===0||at===2)?2:1
      hold=hit?hold+dt:Math.max(0,hold-dt*2)
      let s=hit?'保持片刻，等待落墨…':prompt()
      if(!hit&&!manual&&[0,3].includes(at)&&!phase&&(left==null||right==null))s='请把手肘也放进画面。'
      if(!hit&&at===1&&raised&&spread>1.05)s='保持斜展，轻轻转头看向一侧。'
      notify(s,(phase+clamp(hold/.55))/stages)
      if(hold<.55)return
      if(phase+1<stages){
        phase++;baseline={x:c.x,w,span};hold=elapsed=0;guide();return
      }
      const value=(at===1?Math.abs(y1-y2):at===2?move:span).toFixed(2)
      records[at]={value}
      age=0;complete=true;panel()
    }
    // Wrist/elbow targets in stage space; identical decisions drive all three inputs.
    function demo(){
      const d=ease(elapsed/1.06)
      const aims=[
        phase?[505,304,775,304,486,378,795,378]:[583,371,697,371,471,483,809,483],
        [317,125,955,515,440,222,842,432],
        [583,514,697,514,490,468,790,468],
        [711,306,826,305,641,440,865,424],
        [208,301,1072,301,386,325,894,325]
      ]
      const from=phase?at===0? [583,371,697,371,471,483,809,483]:aims[2]:[475,619,805,619,496,462,784,462]
      const dx=at===2&&phase?-95*d:0
      const values=aims[at].map((v,i)=>from[i]*(1-d)+d*v+(i%2?0:dx))
      const pair=i=>values.slice(i,i+2)
      const p=api.pose({l:pair(0),r:pair(2),le:pair(4),re:pair(6),cx:640+dx,cy:315,w:202,shift:-dx})
      if(at===1&&p[0])p[0].x-=55*d
      return p
    }
    const slots=[
      [306,667,446,258,-167,18],[954,390,267,238,145,18],
      [890,646,356,222,274,-6],[319,262,263,228,-188,171],
      [806,124,323,199,452,198]
    ]
    function animal(g,i,f){
      const a=api.animal(entries[i].key)
      if(!a || !(a.naturalWidth||a.width))return
      const [x,y,w,h,dx,dy]=slots[i]
      const ratio=Math.min(w/a.width,h/a.height)
      const d=1-ease(f)
      g.save();g.globalAlpha*=ease(f*1.6)
      g.translate(x+d*dx,y+d*dy-(i===3||i===4?85:9)*Math.sin(Math.PI*d))
      if(i<3){
        // Dry brush ground strokes anchor the animals to the shore or ridge.
        const y0=[80,108,81][i], r=[151,105,104][i]
        g.save();g.translate(0,y0);g.scale(r,i===1?23:12)
        const wash=g.createRadialGradient(0,0,.01,0,0,1.18)
        wash.addColorStop(0,'#24382788');wash.addColorStop(1,'#37402a00')
        g.fillStyle=wash;g.fillRect(-1.2,-1.2,2.4,2.4);g.restore()
        if(i===1){
          g.save();g.translate(0,y0)
          g.scale(2.5,1)
          const shelf=g.createRadialGradient(8,0,5,8,0,65)
          shelf.addColorStop(0,'#46553586')
          shelf.addColorStop(.46,'#67736165')
          shelf.addColorStop(.81,'#93a1892c')
          shelf.addColorStop(1,'#9aa88600')
          g.fillStyle=shelf;g.scale(.4,1);g.beginPath()
          g.moveTo(-194,6);g.lineTo(-71,-2);g.lineTo(-30,3);g.lineTo(4,-8)
          g.lineTo(82,-4);g.lineTo(110,-17);g.lineTo(140,-10);g.lineTo(224,-31)
          g.lineTo(255,110);g.lineTo(-200,108)
          g.fill();g.clip()
          for(let j=0;j<67;j++){
            const x=-98+((j*61)%249),h=12*Math.sin(j*3.6)-12
            g.beginPath();g.moveTo(x,h)
            g.quadraticCurveTo(x+12,h+11,x+Math.sin(j*3)*9+7,12+7*Math.sin(j))
            g.globalAlpha=ease(f*1.6)*(.08+.13*Math.cos(j)**2)*clamp(1.2-Math.abs(x-18)/129)
            g.lineWidth=1+j%3;g.strokeStyle=['#534d34','#f2d9ac','#465337'][j%3];g.stroke()
          }
          g.restore()
        }
      }
      g.drawImage(a,-a.width*ratio/2,-a.height*ratio/2,a.width*ratio,a.height*ratio)
      g.restore()
    }
    function paint(g,finished=false){
      for(let i=0;i<5;i++){
        if(!finished&&!records[i])continue
        const f=finished||i!==at?1:age/1.4
        animal(g,i,f)
        if(f<1){
          const [x,y]=slots[i]
          g.save()
          for(let j=0;j<50;j++){
            const radius=40+ease(f)*(60+(j*23)%113)
            g.fillStyle=j%6?'#294034':'#ac6332'
            g.globalAlpha=.58*Math.sin(Math.PI*f)
            g.beginPath();g.arc(x+Math.cos(j*4)*radius,y+Math.sin(j*4)*radius*.63-60*f,2+(j%5),0,2*Math.PI);g.fill()
          }
          g.restore()
        }
      }
    }
    function draw(g,p){
      if(p && count()<5){
        g.save();g.globalAlpha=.8;api.body(g,p);g.restore()
      }
      if(!p&&!records[at]&&api.source==='camera'){hold=0;if(phase===1&&at===2){phase=0;baseline=null;guide()}}
      paint(g)
      if(count()===5) title(g)
    }
    function title(g){
      g.save();g.translate(621,375);g.textAlign='center'
      const fade=g.createRadialGradient(0,0,12,0,0,220)
      fade.addColorStop(0,'#fffdf4');fade.addColorStop(1,'#fffdf400')
      g.fillStyle=fade;g.fillRect(-224,-224,448,448)
      g.fillStyle='#21453b';g.font='72px '+serif
      for(const [i,x]of [...'五禽研习图'].entries())g.fillText(x,0,-142+i*83)
      g.fillStyle='#963f2d';g.fillRect(51,91,48,93)
      g.fillStyle='#fff4dc';g.font='33px '+serif;g.fillText('入',75,128);g.fillText('画',75,167)
      g.restore()
    }
    function save(){
      if(count()!==5)return
      const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=1330
      const g=canvas.getContext('2d')
      g.fillStyle='#f9f5e9';g.fillRect(0,0,1280,1330)
      g.save();g.beginPath();g.rect(0,0,1280,800);g.clip();api.land(g);paint(g,true);g.restore()
      function label(s,x,y,n,c='#21453b'){
        g.textAlign='center';g.fillStyle=c;g.font=n+'px '+serif;g.fillText(s,x,y)
      }
      title(g)
      label('卷 间 武 韵    ·    '+names[api.source]+'    /    '+new Date().toLocaleDateString('zh-CN'),640,858,26)
      entries.forEach((e,i)=>{
        const x=156+i*242
        label(e.name+'戏',x,956,49)
        label('「'+e.verse+'」',x,1017,28,'#903e2d')
        label(e.caption,x,1080,26)
        label(e.measure,x,1122,24)
        label(records[i].value+' 肩宽',x,1178,32,'#8e5d2f')
      })
      g.fillStyle='#c9b788';g.fillRect(70,1220,1140,1)
      label('摘句出自清代《万寿仙书》  ·  读数为触发时的二维观察，依画面肩宽折算。',640,1283,24)
      api.save(canvas,'五禽研习图-'+names[api.source]+'.png')
    }
    reset()
    return {step,draw,reset,demo,destroy(){el.remove()}}
  }
})()

