
/* Shared enhancements: navigation, route links, local PNG export. No content is uploaded. */
(() => {
const params=new URLSearchParams(location.search), page=location.pathname.split('/').pop()||'index.html';
const tr=s=>window.WushuI18n?window.WushuI18n.translate(s):s;
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x;};
// Preserve native form values: translated option labels must never become business values.
document.querySelectorAll('option:not([value])').forEach(o=>o.value=o.textContent);
if(params.get('journey')==='1'){
 const box=el('aside',null,'journey-strip shell');box.setAttribute('aria-label','首次体验路线');
 const p=el('p');const strong=el('strong','跟着一份材料走');p.append(strong,document.createTextNode(' · 读图、比较、判断，再留下自己的理解。'));box.append(p);
 const routes=[['history.html?record=wanshou&journey=1','读虎戏图'],['practice.html?group=wuqin&action=tiger&journey=1#knowledge-region','观察与答题'],['reflection.html?journey=1#closing','留下结语']];
 routes.forEach(([url,label])=>{const a=el('a',label);a.href=url;if(url.startsWith(page))a.setAttribute('aria-current','step');box.append(a);});
 const main=document.querySelector('main');main.insertBefore(box,main.firstChild);
}
// Chapter links stay available only for regions shown by the selected practice.
const jumps=document.querySelector('.section-jump');if(jumps){const update=()=>jumps.querySelectorAll('[data-region]').forEach(a=>{const region=document.getElementById(a.dataset.region);a.hidden=!!region?.hidden;});update();['steps-region','pose-region','lecture-region','knowledge-region'].forEach(id=>{const n=document.getElementById(id);if(n)new MutationObserver(update).observe(n,{attributes:true,attributeFilter:['hidden']});});}
// Measure the fixed header after wrapping and language changes.
const header=document.querySelector('.site-header');
if(header){const syncHeader=()=>document.documentElement.style.setProperty('--site-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');syncHeader();if(window.ResizeObserver)new ResizeObserver(syncHeader).observe(header);window.addEventListener('resize',syncHeader);}
const download=document.getElementById('download-closing');if(download)download.addEventListener('click',async()=>{
 const input=document.getElementById('closing-input'),status=document.getElementById('closing-status');const value=input.value.trim().slice(0,180);
 if(!value){status.textContent='请先写下一句自己的理解。';return;}
 document.getElementById('generate-closing').click();download.disabled=true;
 try{
 if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1500))]);
 const c=document.createElement('canvas');c.width=1200;const ctx=c.getContext('2d');ctx.font='42px Georgia, "Noto Serif SC", "Microsoft YaHei", serif';
 const lines=[];for(const para of value.split('\n')){let line='';for(const ch of [...para]){if(ctx.measureText(line+ch).width>980&&line){lines.push(line);line=ch;}else line+=ch;}lines.push(line);}
 c.height=Math.max(760,380+lines.length*72);ctx.fillStyle='#F7F8F7';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#E2EDE9';ctx.fillRect(35,35,c.width-70,c.height-70);ctx.strokeStyle='#2C4A40';ctx.lineWidth=2;ctx.strokeRect(60,60,c.width-120,c.height-120);
 ctx.fillStyle='#A85A38';ctx.font='23px "Microsoft YaHei", sans-serif';ctx.fillText(tr('卷间武韵 · 我的思考'),110,135);ctx.fillStyle='#2C4A40';ctx.font='42px Georgia, "Noto Serif SC", "Microsoft YaHei", serif';lines.forEach((l,i)=>ctx.fillText(l,110,245+i*72));
 ctx.font='22px "Microsoft YaHei", sans-serif';ctx.fillStyle='#555555';ctx.fillText(tr('在阅读与体验之间，留下自己的理解。'),110,c.height-120);ctx.strokeStyle='#A85A38';ctx.strokeRect(1010,c.height-160,45,45);
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG');const u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download='wushu-my-reflection.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);status.textContent='已生成 PNG 图片，请查看浏览器下载记录。';
 }catch{status.textContent='图片暂时无法生成，你仍可以导出 TXT 保存文字。';}finally{download.disabled=false;}
});
})();
