
/* Text-only localisation preserves player state, selected answers and user input.
   Business IDs and stored answer values always remain language-independent. */
(() => {
const raw=window.WUSHU_LOCALES||{};const normal=s=>s.replace(/\s+/g,' ').trim();
const dict=new Map(Object.entries(raw).map(([k,v])=>[normal(k),v]));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const fragments=[...dict.keys()].filter(k=>k.length>1&&!k.includes('${')).sort((a,b)=>b.length-a.length);
const pattern=new RegExp(fragments.map(esc).join('|'),'g');
const singles=[...dict.keys()].filter(k=>k.length===1).map(k=>new RegExp('(?<![\\u3400-\\u9fff])'+esc(k)+'(?![\\u3400-\\u9fff])','g'));
let language='zh';try{language=localStorage.getItem('wushu-language')||'zh';}catch{}
const queryLanguage=new URLSearchParams(location.search).get('lang');if(['zh','en','ja'].includes(queryLanguage))language=queryLanguage;if(!['zh','en','ja'].includes(language))language='zh';
const textCache=new WeakMap(),attrCache=new WeakMap();const originalTitle=document.title;
function translate(source){if(language==='zh')return source;const index=language==='en'?0:1;const key=normal(source),exact=dict.get(key);if(exact)return exact[index];
 let result=source.replace(pattern,m=>dict.get(m)[index]);
 // Single-character period names only match standalone labels, never inside words.
 singles.forEach(re=>{result=result.replace(re,m=>dict.get(m)[index]);});return result;
}
function ignored(element){return !element||!!element.closest('script,style,textarea,code,pre,[translate="no"],[data-i18n-ignore],.lang-switch');}
function applyText(node){if(ignored(node.parentElement))return;const current=node.nodeValue;let state=textCache.get(node);if(!state||current!==state.rendered)state={source:current,rendered:current};const next=translate(state.source);if(current!==next)node.nodeValue=next;state.rendered=next;textCache.set(node,state);}
function applyAttrs(element){if(element.closest('script,style,code,pre,[translate="no"],[data-i18n-ignore],.lang-switch'))return;let state=attrCache.get(element)||{};for(const attr of ['aria-label','title','placeholder','alt']){if(!element.hasAttribute(attr))continue;const current=element.getAttribute(attr);if(!state[attr]||current!==state[attr].rendered)state[attr]={source:current,rendered:current};const next=translate(state[attr].source);if(current!==next)element.setAttribute(attr,next);state[attr].rendered=next;}attrCache.set(element,state);}
function translateQuotes(){document.querySelectorAll('blockquote[translate="no"]:not(#closing-output)').forEach(q=>{let p=q.nextElementSibling;if(!p?.classList.contains('source-original')){p=document.createElement('p');p.className='source-original';p.setAttribute('data-i18n-ignore','');q.after(p);}p.hidden=language==='zh';const text=translate('项目译文／释义：')+translate(q.textContent);if(p.textContent!==text)p.textContent=text;});}
// Translate complete rich paragraphs before individual text nodes.
// Emphasis splits sentences in the DOM; translating fragments loses sentence context.
const richCache=new WeakMap();
function translateRich(){document.querySelectorAll('.style-introduction p').forEach(p=>{
 let state=richCache.get(p);if(!state){state={html:p.innerHTML,text:p.textContent,emphasis:[...p.querySelectorAll('strong')].map(n=>n.textContent),lang:null};richCache.set(p,state);p.setAttribute('data-i18n-ignore','');}
 if(state.lang===language)return;state.lang=language;
 if(language==='zh'){p.innerHTML=state.html;return;}
 const text=translate(state.text);p.replaceChildren();let rest=text;
 const terms=state.emphasis.map(translate).filter(t=>t&&text.includes(t));
 while(rest){let pos=-1,term='';for(const t of terms){const at=rest.indexOf(t);if(at>=0&&(pos<0||at<pos)){pos=at;term=t;}}
 if(pos<0){p.append(document.createTextNode(rest));break;}
 p.append(document.createTextNode(rest.slice(0,pos)));const strong=document.createElement('strong');strong.textContent=term;p.append(strong);rest=rest.slice(pos+term.length);
 }
});}
let scheduled=false;
function render(){scheduled=false;translateRich();const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const nodes=[];let n;while(n=walker.nextNode())nodes.push(n);nodes.forEach(applyText);document.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(applyAttrs);translateQuotes();
 const output=document.getElementById('closing-output'),input=document.getElementById('closing-input');if(output&&input&&!input.value.trim()&&output.dataset.userWritten!=='true'){output.textContent=translate('你的理解，将在这里留下。');}
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
function setLanguage(lang){language=['zh','en','ja'].includes(lang)?lang:'zh';document.documentElement.lang=language==='zh'?'zh-CN':language;try{localStorage.setItem('wushu-language',language);}catch{}
 try{const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);}catch{}
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));document.title=translate(originalTitle);
 const note=document.getElementById('translation-note');if(note){note.setAttribute('data-i18n-ignore','');note.hidden=language==='zh';note.textContent=translate('英文、日文为项目辅助译文；古籍原文、PDF与个人手札保留原语言。');}render();
}
window.WushuI18n={translate,setLanguage,get language(){return language;}};
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang)));
// Preserve explicitly typed words even if they happen to match a dictionary entry.
document.getElementById('generate-closing')?.addEventListener('click',()=>{if(document.getElementById('closing-input').value.trim())document.getElementById('closing-output').dataset.userWritten='true';});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download'))return;try{const url=new URL(a.href,location.href);if(url.origin===location.origin&&/\.html$/.test(url.pathname)){url.searchParams.set('lang',language);a.href=url.href;}}catch{}},true);
setLanguage(language);
new MutationObserver(mutations=>{if(mutations.some(m=>!ignored(m.target.nodeType===3?m.target.parentElement:m.target)))schedule();}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','alt']});
})();
