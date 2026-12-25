(() => {
'use strict'
const $=s=>document.querySelector(s),{tr,tours,to}=window.wuGuide
const icon='<svg aria-hidden="true"><use href="#up"/></svg>',arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>'
const {chapters}=window.WuSiteGuide
const lang=$('.language')
const line=Number(new URLSearchParams(location.search).get('line'))
let selected=Number.isInteger(line)&&tours[line]?line:0
function choose(i){
 selected=i
 const [name,intro,steps]=tours[i]
 document.querySelectorAll('#tours button').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
 $('#stops').innerHTML='<div class="question"><h3>'+tr(intro)+'</h3><a class="main-link" href="'+to(i,0)+'">'+tr('出发|Start|出発')+arrow+'</a></div>'+
 '<ol>'+steps.map(([url,name,note],n)=>'<li><a href="'+to(i,n)+'"><small>0'+(n+1)+'</small><strong>'+tr(name)+'</strong><span>'+tr(note)+'</span></a></li>').join('')+'</ol>'
}
function render(){

 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=tr(e.dataset.t))
 $('#currentLang').textContent=tr('中文|EN|日本語')
 document.title=tr('卷间武韵 · 追寻属于中国人的身体文化记忆|Wushu in the Pages · Chinese Martial Arts|巻間武韻 · 中国武術')
 $('#tours').innerHTML=tours.map(([name],i)=>'<button type="button" data-line="'+i+'">'+tr(name)+'</button>').join('')
 choose(selected)
 $('#chapters').innerHTML=chapters.map(([name,href,desc,links],i)=>'<article><a class="chapter ch'+[2,1,0,3][i]+'" href="'+href+'"><small>'+tr('卷'+('一二三四'[i])+'|Vol. '+(i+1)+'|第'+('一二三四'[i])+'巻')+'</small><h3>'+tr(name)+icon+'</h3></a><p>'+tr(desc)+'</p><div>'+links.map(([label,path,note])=>'<a href="'+path+'" title="'+tr(note)+'">'+tr(label)+icon+'</a>').join('')+'</div></article>').join('')
}
$('#tours').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return
 choose(+btn.dataset.line)
 try{const u=new URL(location.href);u.searchParams.set('line',selected);u.hash='route';history.replaceState(history.state,'',u)}catch{}
}
document.addEventListener('click',e=>{if(!e.target.closest('.language')||e.target.closest('[data-lang]'))lang.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')lang.open=false})
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
render()
})()

