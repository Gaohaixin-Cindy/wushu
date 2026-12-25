const rooms={"changquan":["长拳","云海武台"],"nanquan":["南拳","岭南武馆"],"taijiquan":["太极拳","湖畔松林"],"jianshu":["剑术","竹林初霁"],"daoshu":["刀术","大漠边关"],"gunshu":["棍术","银杏古寺"],"qiangshu":["枪术","雪映松庭"],"taijishan":["太极扇","江南园林"]};
const query=new URLSearchParams(location.search)
function withTour(path){
 const params=new URLSearchParams(location.search)
 const tour=params.get('tour')
 if(!/^[0-3]\.[0-3]$/.test(tour))return path
 const dest=new URL(path,location.href)
 dest.searchParams.set('tour',tour)
 if(params.has('lang'))dest.searchParams.set('lang',params.get('lang'))
 return dest.href
}
const choice=query.get('item')
const key=Object.hasOwn(rooms,choice)?choice:document.body.dataset.default||'changquan'
const [title,room]=rooms[key]
function mount(){
 const find=q=>document.querySelector(q),select=find('#switch')
 document.body.dataset.routine=key
 document.title=title+' · '+room+'｜卷间武韵'
 find('.brand').href=withTour('theatre.html?item='+key)
 find('#raw').href='watch.html?id='+key
 const challenges={changquan:'W01-1',nanquan:'W05-1',taijiquan:'W07-1'}
 if(challenges[key]){
  const challenge=document.createElement('a')
  challenge.id='challengePose'
  challenge.textContent='挑战此招'
  challenge.title='一招入卷 · '+title
  challenge.href='challenge.html?id='+challenges[key]
  find('#raw').before(challenge)
 }
 find('h1').textContent=title
 find('#name').textContent=room
 find('#boot b').textContent=room
 find('#baked').src='lingnan/'+(key==='nanquan'?'南拳':key)+'.mp4'
 for(const [k,[t,s]] of Object.entries(rooms)) select.add(new Option(t+'　·　'+s,k,false,k===key))
 select.onchange=()=>{location.href=withTour('shanshui.html?item='+select.value)}
 window.addEventListener('pageshow',()=>{select.value=key})
 const add=src=>new Promise((ok,fail)=>{
  const s=document.createElement('script')
  s.onload=ok;s.onerror=fail;s.src='lingnan/'+src+'.js';document.head.append(s)
 })
 const needs=[key]
 if(key!=='nanquan')needs.push('stage','film')
 if(['daoshu','nanquan'].includes(key))needs.push('flags')
 else if(!['taijiquan','qiangshu'].includes(key))needs.push('petals')
 Promise.all(needs.map(add)).then(()=>add('player')).catch(()=>{
    find('#boot').hidden=true
    const v=find('#baked');v.hidden=false;v.controls=true
    find('canvas').hidden=true
    find('footer').hidden=true
    v.play().catch(()=>{})
 })
}
mount()
