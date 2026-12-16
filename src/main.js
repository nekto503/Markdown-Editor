import './fonts.js';
import './style.css';
import {listFold} from './fold.js';
import {Prec,EditorSelection} from '@codemirror/state';
import {marked} from 'marked';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';
import sql from 'highlight.js/lib/languages/sql';
import yaml from 'highlight.js/lib/languages/yaml';
import markdownLang from 'highlight.js/lib/languages/markdown';
import rust from 'highlight.js/lib/languages/rust';
import go from 'highlight.js/lib/languages/go';
import ini from 'highlight.js/lib/languages/ini';
import diff from 'highlight.js/lib/languages/diff';
import DOMPurify from 'dompurify';
import {createElement as lucideEl} from 'lucide';
import {Settings,Strikethrough,FileText,Info,SaveAll,CircleX,Square,Power,FolderOpen,Printer,BookOpen,Undo2,Redo2,Columns2,Link,Image as ImageIcon,Code,TextQuote,List,ListOrdered,ListChecks,Table,PenLine,Save,Plus,Minus,Maximize2,Sun,Moon,Trash,FileDown,ChevronLeft,ChevronRight,Eraser} from 'lucide';
import 'highlight.js/styles/github-dark.css';
import {EditorView,keymap} from '@codemirror/view';
import {history,historyKeymap,defaultKeymap,indentWithTab,undo,redo} from '@codemirror/commands';
import {markdown,markdownLanguage} from '@codemirror/lang-markdown';
import {open,save,ask,message} from '@tauri-apps/plugin-dialog';
import {readTextFile,writeTextFile,exists} from '@tauri-apps/plugin-fs';
import {getCurrentWindow,getAllWindows} from '@tauri-apps/api/window';
import {convertFileSrc} from '@tauri-apps/api/core';
import {WebviewWindow} from '@tauri-apps/api/webviewWindow';
import {invoke} from '@tauri-apps/api/core';
import {EditorState,Compartment} from '@codemirror/state';
import {lineNumbers,highlightActiveLine,highlightWhitespace} from '@codemirror/view';
import {closeBrackets,closeBracketsKeymap} from '@codemirror/autocomplete';
import {search,searchKeymap,openSearchPanel,highlightSelectionMatches} from '@codemirror/search';
import {indentUnit} from '@codemirror/language';
import {conf,key,combo,KEYS,settingsUI} from './settings.js';
import {live} from './live.js';

const LANGMAP={javascript:'javascript',js:'javascript',typescript:'typescript',ts:'typescript',python:'python',py:'python','c++':'cpp',cpp:'cpp',c:'cpp',bash:'bash','sh':'bash',shell:'bash',json:'json',xml:'xml',html:'xml',css:'css',java:'java',sql:'sql',yaml:'yaml',yml:'yaml',markdown:'markdown',md:'markdown',rust:'rust',rs:'rust',go:'go',ini:'ini',diff:'diff',plaintext:''};
for(const [n,reg] of Object.entries({javascript,typescript,python,bash,json,xml,css,java,cpp,sql,yaml,markdown:markdownLang,rust,go,ini,diff}))hljs.registerLanguage(n,reg);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
marked.use({gfm:true,breaks:true,
  renderer:{code(code,lang){const key=lang&&lang.trim().toLowerCase(),name=key&&LANGMAP[key]||'';
    let html=code;if(name){try{html=hljs.highlight(code,{language:name}).value}catch(e){html=esc(code)}}else html=esc(code);
    return `<pre><code class="hljs language-${esc(name||'plaintext')}">${html}</code></pre>`}}});
const renderMd=s=>{const raw=marked.parse(s,{async:false});return DOMPurify.sanitize(raw)};

const $=s=>document.querySelector(s), win=getCurrentWindow();
const LUC={plus:Plus,x:CircleX,min:Minus,max:Maximize2,strike:Strikethrough,link:Link,image:ImageIcon,code:Code,quote:TextQuote,ul:List,ol:ListOrdered,task:ListChecks,table:Table,clear:Eraser,pen:PenLine,book:BookOpen,folder:FolderOpen,save:Save,saveas:SaveAll,print:Printer,pdf:FileDown,window:Square,closetab:CircleX,power:Power,gear:Settings,undo:Undo2,redo:Redo2,left:ChevronLeft,right:ChevronRight,trash:Trash,info:Info,sun:Sun,moon:Moon,columns2:Columns2};
const PH={x:'M6 6l12 12M18 6L6 18',bold:'M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z',italic:'M10 5h8M6 19h8M14 5l-4 14',hr:'M4 12h16',github:'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.73.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z'};
const REPO='https://github.com/nekto503/Markdown-Editor';
const icon=n=>LUC[n]?lucideEl(LUC[n]).outerHTML:`<svg viewBox="0 0 24 24"><path d="${PH[n]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(b=>{const n=b.dataset.i==='columns-2'?'columns2':b.dataset.i;b.innerHTML=icon(n)});
$('#side').innerHTML=[['new','plus','Новая вкладка'],['newWin','window','Новое окно'],['open','folder','Открыть файл'],['save','save','Сохранить'],['saveAs','saveas','Сохранить как…'],0,['print','print','Печать'],['pdf','pdf','Экспорт в PDF'],['del','trash','Удалить'],0,['closeTab','closetab','Закрыть вкладку'],['quitWin','x','Закрыть окно'],['quit','power','Выйти'],0,['settings','gear','Настройки'],['about','info','О приложении'],['github','github','GitHub']]
.map(a=>a?`<button data-cmd="${a[0]}">${icon(a[1])}${a[2]}</button>`:'<hr>').join('');

let tabs=[],cur,reading=false,curMode='edit';
const text=t=>(t===cur?view.state:t.state).doc.toString();
const cache=new WeakMap;
const dirty=t=>{const d=(t===cur?view.state:t.state).doc;let c=cache.get(d);if(!c||c[0]!==t.saved)cache.set(d,c=[t.saved,d.length!==t.saved.length||d.toString()!==t.saved]);return c[1]};
const label=t=>(conf.dot&&dirty(t)?'• ':'')+(conf.ext?name(t):name(t).replace(/\.\w+$/,''));
const name=t=>t.path?t.path.split(/[\\/]/).pop():'Без названия';
const plain=p=>!!p&&!/\.(md|markdown)$/i.test(p);
const view=new EditorView({parent:$('#editor')});
const comp=new Compartment();
const opts=txt=>{const on=(k,x)=>conf[k]?x():[];return [on('wrap',()=>EditorView.lineWrapping),on('numbers',lineNumbers),on('brackets',()=>[closeBrackets(),Prec.high(keymap.of(closeBracketsKeymap))]),
  on('activeLine',highlightActiveLine),on('matches',highlightSelectionMatches),on('invisible',highlightWhitespace),EditorState.tabSize.of(+conf.tab),indentUnit.of(' '.repeat(+conf.tab)),
  txt?[]:[markdown({base:markdownLanguage,addKeymap:conf.lists}),on('syntax',()=>live),on('folding',()=>listFold)]]};
const makeState=(doc,txt)=>EditorState.create({doc,extensions:[history(),keymap.of([indentWithTab,...defaultKeymap,...historyKeymap,...searchKeymap]),search({top:true}),
  EditorState.phrases.of({Find:'Найти',Replace:'Заменить',next:'Далее',previous:'Назад',all:'Все','match case':'Регистр','by word':'Целое слово',regexp:'Regex',replace:'Заменить','replace all':'Заменить все',close:'Закрыть'}),
  comp.of(opts(txt)),
  EditorView.updateListener.of(u=>{if(u.docChanged){const e=$('#tabs .on span');if(e)e.textContent=label(cur);$('#status').textContent='Изменено';renderLive()}
  if(u.docChanged||u.selectionSet)pos()})]});
let counted,counts='',later;
function pos(){const d=view.state.doc,h=view.state.selection.main.head,l=d.lineAt(h),out=()=>{const l=view.state.doc.lineAt(view.state.selection.main.head);$('#pos').textContent=(conf.stats?counts:'')+`Строка: ${l.number}   Столбец: ${view.state.selection.main.head-l.from+1}   UTF-8`};
  out();clearTimeout(later);if(conf.stats&&counted!==view.state.doc)later=setTimeout(()=>{counted=view.state.doc;const a=counted.toString();counts=`Слов: ${(a.match(/[\p{L}\p{N}]+/gu)||[]).length}   Символов: ${a.length}   `;out()},200)}
function drawTabs(fresh){$('#tabs').replaceChildren(...tabs.map(t=>{const d=document.createElement('div');d.className='tab'+(t===cur?' on':'')+(t===fresh?' new':'');
  const s=document.createElement('span');s.textContent=label(t);d.title=conf.fullpath&&t.path||'';d.oncontextmenu=e=>{e.preventDefault();menus.tab=[['x','Закрыть остальные',()=>closeMany(x=>x!==t)],['right','Закрыть вкладки справа',()=>closeMany((x,i)=>i>tabs.indexOf(t))]];menu(d,'tab')};const b=document.createElement('button');b.innerHTML=icon('x');
  b.onclick=e=>{e.stopPropagation();closeTab(t)};d.onclick=e=>{if(e.detail===2&&conf.dbl==='close')closeTab(t);else if(e.detail===2&&conf.dbl==='others')closeMany(x=>x!==t);else if(t!==cur)show(t)};d.append(s,b);return d}));
  requestAnimationFrame(arrows);requestAnimationFrame(()=>$('#tabs .on')?.scrollIntoView({block:'nearest',inline:'nearest'}))}
function arrows(){const t=$('#tabs'),no=t.scrollWidth<=t.clientWidth+1;$('#tl').hidden=$('#tr').hidden=no}
addEventListener('resize',arrows);$('#tl').onclick=()=>$('#tabs').scrollBy({left:-220});$('#tr').onclick=()=>$('#tabs').scrollBy({left:220});
function show(t,fresh){if(cur)cur.state=view.state;cur=t;view.setState(t.state);drawTabs(fresh);setViewMode(curMode);pos();const e=$('#editor');e.classList.remove('fade');e.offsetWidth;e.classList.add('fade')}
function add(doc='',path=null){const t={path,saved:doc,state:makeState(doc,plain(path))};tabs.push(t);show(t,t);return t}
async function closeTab(t=cur){if(conf.confirm&&dirty(t)&&!await ask(`Закрыть «${name(t)}» без сохранения?`,{kind:'warning'}))return;
  const i=tabs.indexOf(t);tabs.splice(i,1);if(t!==cur)return drawTabs();cur=null;tabs.length?show(tabs[Math.min(i,tabs.length-1)]):add()}
async function closeMany(f){for(const t of tabs.filter(f))await closeTab(t)}
function renderPreview(doc){
  if(!doc){const p=document.createElement('div');p.style.whiteSpace='pre-wrap';p.textContent=view.state.doc.toString();return $('#preview').replaceChildren(p)}
  const d=$('#preview');d.innerHTML=renderMd(doc);
  d.querySelectorAll('img').forEach(img=>{const s=img.getAttribute('src')||'';if(/^[a-zA-Z]:[\\/]|^\/|^\\\\/.test(s))img.src=convertFileSrc(s)});
  d.querySelectorAll('a').forEach(a=>a.target='_blank');
  d.querySelectorAll('pre').forEach(p=>{const t=p.textContent,b=document.createElement('button');b.textContent='Копировать';b.onclick=()=>navigator.clipboard.writeText(t);p.append(b)});
  if(conf.toc){const n=document.createElement('nav');n.id='toc';d.querySelectorAll('h1,h2,h3,h4').forEach(h=>{const b=document.createElement('button');b.textContent=h.textContent;b.style.marginLeft=(h.tagName[1]-1)*14+'px';b.onclick=()=>h.scrollIntoView();n.append(b)});d.prepend(n)}
  checkLinks(d);
}
function renderLive(){if(curMode==='split'||curMode==='read'){const doc=view.state.doc.toString();renderPreview(plain(cur.path)?'':doc)}}
let linkTimer;
function checkLinks(d){
  clearTimeout(linkTimer);linkTimer=setTimeout(async()=>{
    if(!cur||!cur.path)return;
    const dir=cur.path.split(/[\\/]/).slice(0,-1).join('/');
    for(const a of d.querySelectorAll('a[href]')){
      const h=a.getAttribute('href')||'';
      if(!h||/^([a-z]+:|#|\/\/)/i.test(h))continue;
      if(h.startsWith('/'))h=dir+'/'+h.slice(1);
      else h=dir+'/'+h;
      try{if(!await exists(h))a.classList.add('broken')}catch(e){}
    }
  },350);
}
function setViewMode(m){curMode=m;const r=m==='read',sp=m==='split';
  $('#editor').hidden=r;
  $('#preview').hidden=!r&&!sp;
  $('#pane-resize').hidden=!sp;
  $('#pane').classList.toggle('split',sp);
  $('#m-read').classList.toggle('on',r&&!sp);
  $('#m-edit').classList.toggle('on',m==='edit');
  $('.seg').classList.toggle('read',r&&!sp);
  document.querySelectorAll('#toolbar [data-menu],#toolbar [data-f],[data-cmd=undo],[data-cmd=redo]').forEach(b=>b.disabled=(!sp&&r)&&!plain(cur.path));
  if(sp||m==='read')renderLive();
  if(m==='edit'||sp)view.focus()}
function mode(r){reading=r;setViewMode(r?'read':'edit')}

function wrap(a,b){const st=view.state;
  if(b){const {from,to}=st.selection.main,x=st.sliceDoc(from,to)||'текст';view.dispatch({changes:{from,to,insert:a+x+b},selection:{anchor:from+a.length,head:from+a.length+x.length}});return view.focus()}
  const n=a.length,ch=a[0],has=k=>a==='*'?k%2===1:k>=n,run=x=>{let i=0;while(x[i]===ch)i++;return i},rev=x=>[...x].reverse().join('');
  view.dispatch(st.changeByRange(r=>{let {from,to}=r;if(r.empty){const w=st.wordAt(from);if(w)({from,to}=w);else return{changes:{from,insert:a+a},range:EditorSelection.cursor(from+n)}}
    const ch_=[];for(let p=from;p<=to;){const l=st.doc.lineAt(p);let i=Math.max(from,l.from),j=Math.min(to,l.to);p=l.to+1;
      if(i===l.from)i+=Math.min(j-i,l.text.match(/^\s*(#{1,6} |> |[-*+] (\[[ xX]\] )?|\d+\. )?/)[0].length);
      const raw=st.sliceDoc(i,j);i+=raw.length-raw.trimStart().length;j-=raw.length-raw.trimEnd().length;if(j<=i)continue;
      const x=st.sliceDoc(i,j),outer=has(Math.min(run(rev(st.sliceDoc(l.from,i))),run(st.sliceDoc(j,l.to)))),inner=x.length>2*n&&has(Math.min(run(x),run(rev(x))));
      if(outer)ch_.push({from:i-n,to:i},{from:j,to:j+n});else if(inner)ch_.push({from:i,to:i+n},{from:j-n,to:j});else ch_.push({from:i,insert:a},{from:j,insert:a})}
    const set=st.changes(ch_);return{changes:set,range:EditorSelection.range(set.mapPos(from,1),set.mapPos(to,-1))}}));view.focus()}
function prefix(p){const {doc,selection}=view.state,{from,to}=selection.main,ls=[];for(let n=doc.lineAt(from).number;n<=doc.lineAt(to).number;n++)ls.push(doc.line(n));
  const re=/^(\s*)(#{1,6} |> |[-*+] \[[ xX]\] |[-*+] |\d+\. )?/,kind=x=>/\[/.test(x)?'- [ ] ':/^\d/.test(x)?'1. ':/^[*+-]/.test(x)?'- ':x,off=p&&ls.every(l=>kind(l.text.match(re)[2]||'')===p);
  const set=view.state.changes(ls.map((l,i)=>{const [all,ind,old='']=l.text.match(re);return{from:l.from+ind.length,to:l.from+all.length,insert:off?'':p==='1. '?i+1+'. ':p}}));
  view.dispatch({changes:set,selection:view.state.selection.map(set,1)});view.focus()}
function insert(s){const {from,to}=view.state.selection.main;view.dispatch({changes:{from,to,insert:s},selection:{anchor:from+s.length}});view.focus()}
function table(r,c){const row=v=>'|'+Array(c).fill(v).join('|')+'|';insert('\n\n'+[row('     '),row(' --- '),...Array(r-1).fill(row('     '))].join('\n')+'\n\n')}
function editTable(kind){const {doc,selection}=view.state,head=selection.main.head,at=doc.lineAt(head);
  const is=n=>n>0&&n<=doc.lines&&doc.line(n).text.trim().startsWith('|');
  if(!is(at.number))return message('Поставьте курсор внутрь таблицы');
  let a=at.number,b=a;while(is(a-1))a--;while(is(b+1))b++;
  const rows=[];for(let n=a;n<=b;n++)rows.push(doc.line(n).text.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/));
  const r=at.number-a,c=Math.max(0,at.text.slice(0,head-at.from).split(/(?<!\\)\|/).length-2);
  if(kind==='+r')rows.splice(Math.max(r+1,2),0,rows[0].map(()=>'     '));
  if(kind==='-r'&&r>1)rows.splice(r,1);
  if(kind==='+c')rows.forEach((x,i)=>x.splice(c+1,0,i===1?' --- ':'     '));
  if(kind==='-c'&&rows[0].length>1)rows.forEach(x=>x.splice(c,1));
  view.dispatch({changes:{from:doc.line(a).from,to:doc.line(b).to,insert:rows.map(x=>'|'+x.join('|')+'|').join('\n')}});view.focus()}

async function write(as){try{const t=cur;let path=!as&&t.path;
  if(!path)path=await save({defaultPath:t.path||'Без названия.'+conf.format,filters:[{name:'Markdown',extensions:['md','markdown']},{name:'Обычный текст',extensions:['txt']}]});
  if(!path)return;const s=text(t);await writeTextFile(path,(conf.eol==='crlf'||conf.eol==='auto'&&t.crlf)?s.replace(/\n/g,'\r\n'):s);const changed=plain(t.path)!==plain(path);t.path=path;t.saved=s;if(changed){view.setState(makeState(s,plain(path)));mode(reading)}drawTabs();$('#status').textContent='Сохранено'}catch(e){message('Не удалось сохранить: '+e)}}
async function load(path){try{const had=tabs.find(t=>t.path===path);if(had)return show(had);
  const raw=await readTextFile(path),doc=raw.replace(/\r\n/g,'\n'),empty=!cur.path&&!text(cur)?cur:null;
  add(doc,path).crlf=raw.includes('\r\n');if(empty){tabs.splice(tabs.indexOf(empty),1);drawTabs()}}catch(e){message('Не удалось открыть: '+e)}}
async function openFile(){const p=await open({filters:[{name:'Текст и Markdown',extensions:['md','markdown','txt']},{name:'Все файлы',extensions:['*']}]});if(p)load(p)}
function print(){const r=reading;mode(true);document.title=name(cur).replace(/\.\w+$/,'');
  addEventListener('afterprint',()=>{document.title='Markdown Editor';mode(r)},{once:true});window.print()}
async function del(){const t=cur;if(!t.path)return closeTab();
  if(!await ask(`Переместить «${name(t)}» в корзину?`,{kind:'warning'}))return;
  try{await invoke('trash_file',{path:t.path});t.saved=text(t);closeTab(t)}catch(e){message('Не удалось удалить: '+e)}}
const cmd={new:()=>{reading=false;add()},open:openFile,save:()=>write(),saveAs:()=>write(true),closeTab:()=>closeTab(),
newWin:()=>new WebviewWindow('w'+Date.now(),{title:'Markdown Editor',width:1200,height:800,decorations:false}),
min:()=>win.minimize(),max:()=>win.toggleMaximize(),quitWin:()=>win.close(),quit:async()=>(await getAllWindows()).forEach(w=>w.close()),
print,del,pdf:()=>exportPdf(),undo:()=>undo(view),redo:()=>redo(view),settings:()=>showSettings(),tab:()=>cmd.new(),toggle:()=>mode(!reading),split:()=>cmd.split(),find:()=>{mode(false);openSearchPanel(view)},replace:()=>cmd.find(),about:()=>$('#about').showModal(),github:()=>invoke('open_url',{url:REPO}),
edit:()=>mode(false),read:()=>mode(true),split:()=>setViewMode(curMode==='split'?'edit':'split'),bold:()=>wrap('**'),italic:()=>wrap('*'),strike:()=>wrap('~~'),code:()=>wrap('`'),link:()=>wrap('[','](https://)'),image:()=>wrap('![','](путь)'),quote:()=>prefix('> '),
clear:()=>{const {from,to}=view.state.selection.main;const s=view.state.sliceDoc(from,to);if(s)insert(s.replace(/\*\*|~~|[*`]|^#{1,6} |^> /gm,''))}};

const menus={heads:[...[1,2,3,4,5,6].map(n=>['',`<span class="h${n}">Заголовок H${n}</span>`,()=>prefix('#'.repeat(n)+' ')]),['','Обычный текст',()=>prefix('')]],
add:[['table','Таблица ›','table'],['ul','Списки ›','lists'],['link','Ссылка',cmd.link],['image','Изображение',cmd.image],['pen','Дата и время',()=>insert(new Date().toLocaleString('ru'))],['book','Шаблоны ›','tpl'],['code','Блок кода',()=>insert('\n```\n\n```\n')],['hr','Разделитель',()=>insert('\n\n---\n\n')]],
tpl:['Заметка','README','Документация','Список задач','Дневник'].map(k=>['book',k,()=>{reading=false;add();insert(tpl[k])}]),
lists:[['ul','Маркированный',()=>prefix('- ')],['ol','Нумерованный',()=>prefix('1. ')],['task','Список задач',()=>prefix('- [ ] ')]],
table:[['table','Своя таблица…',()=>$('#grid').showModal()],['plus','Добавить строку',()=>editTable('+r')],['plus','Добавить столбец',()=>editTable('+c')],['x','Удалить строку',()=>editTable('-r')],['x','Удалить столбец',()=>editTable('-c')]]};
function fill(m,key){m.replaceChildren();
  if(key==='table'){const g=document.createElement('div');g.className='cells';
    for(let i=0;i<25;i++){const c=document.createElement('button');c.onclick=()=>table((i/5|0)+1,i%5+1);
      c.onmouseenter=()=>[...g.children].forEach((x,j)=>x.classList.toggle('on',j%5<=i%5&&(j/5|0)<=(i/5|0)));g.append(c)}
    m.append(g)}
  for(const [i,label,fn] of menus[key]){const b=document.createElement('button');b.innerHTML=(i?icon(i):'')+label;
    if(typeof fn==='string'){b.dataset.sub=fn;b.onmouseenter=b.onclick=()=>{const s=$('#sub');fill(s,fn);s.hidden=false;const p=m.getBoundingClientRect(),w=s.offsetWidth;
      s.style.left=(p.right+w+6<innerWidth?p.right+6:p.left-w-6)+'px';s.style.top=b.getBoundingClientRect().top-8+'px'}}
    else{b.onclick=fn;if(m.id==='menu')b.onmouseenter=()=>$('#sub').hidden=true}
    m.append(b)}
  m.hidden=false}
function menu(btn,id=btn.dataset.menu){const m=$('#menu'),r=btn.getBoundingClientRect();$('#sub').hidden=true;fill(m,id);
  m.style.left=Math.min(r.left,innerWidth-m.offsetWidth-8)+'px';m.style.top=r.bottom+6+'px'}
document.addEventListener('mousedown',e=>{if(e.target.closest('#toolbar,.pop'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cmd],[data-menu]');
  if(b?.dataset.menu)return menu(b);if(e.target.closest('[data-sub]'))return;$('#menu').hidden=$('#sub').hidden=true;if(b)cmd[b.dataset.cmd]()});
$('#grid').onclose=()=>{const d=$('#grid'),f=d.querySelector('form');if(d.returnValue==='ok')table(+f.r.value||1,+f.c.value||1)};
$('#about-github').onclick=()=>{cmd.github()};

const media=matchMedia('(prefers-color-scheme: dark)');
function apply(){const root=document.documentElement,st=root.style,v=(k,x)=>x?st.setProperty(k,x):st.removeProperty(k);
  root.dataset.theme=conf.theme==='auto'?(media.matches?'night':'light'):conf.theme;
  v('--acc',conf.accent);v('--ebg',conf.ebg);v('--fg',conf.text);v('--size',conf.size+'px');v('--lh',conf.line);v('--width',conf.width+'px');v('--pad',conf.pad+'px');v('--r',conf.radius+'px');v('--row',conf.density+'px');
  v('--align',conf.align);v('--hs',conf.hscale);v('--img',conf.img+'%');v('--pm',conf.margin+'mm');
  for(const [k,x] of Object.entries({noanim:!conf.anim,noimg:!conf.images,noborder:!conf.borders,codewrap:conf.codewrap}))root.classList.toggle(k,x);
  let p=$('#page');if(!p){p=document.createElement('style');p.id='page';document.head.append(p)}p.textContent=`@page{size:${conf.paper} ${conf.orient}}`;
  localStorage.setItem('view',JSON.stringify(conf))}
function changed(){apply();if(!cur)return;const fx=t=>comp.reconfigure(opts(plain(t.path)));view.dispatch({effects:fx(cur)});
  for(const t of tabs)if(t!==cur)t.state=t.state.update({effects:fx(t)}).state;view.requestMeasure();drawTabs();
  if(conf.view==='split'&&curMode!=='split')setViewMode('split');
  else if(conf.view!=='split'&&curMode==='split')setViewMode(curMode==='read'?'read':'edit');
  else setViewMode(curMode);
  renderLive();pos();autosave()}
media.onchange=apply;

let timer;function autosave(){clearInterval(timer);if(conf.autosave)timer=setInterval(async()=>{for(const t of tabs.filter(t=>t.path&&dirty(t))){const s=text(t);try{await writeTextFile(t.path,(conf.eol==='crlf'||conf.eol==='auto'&&t.crlf)?s.replace(/\n/g,'\r\n'):s);t.saved=s;drawTabs()}catch(e){$('#status').textContent='Ошибка автосохранения'}}},conf.every*1000)}
const html=()=>renderMd(text(cur));
async function exportAs(ext,data){const path=await save({defaultPath:name(cur).replace(/\.\w+$/,'')+'.'+ext,filters:[{name:ext,extensions:[ext]}]});if(path)await writeTextFile(path,data)}
const tpl={'Заметка':'# Заметка\n\n','README':'# Проект\n\nОписание.\n\n## Установка\n\n## Использование\n','Документация':'# Название\n\n## Обзор\n\n## API\n\n## Примеры\n','Список задач':'# Задачи\n\n- [ ] \n','Дневник':'# '+new Date().toLocaleDateString('ru')+'\n\n'};
// Resizable sidebar: wide, icon rail, or fully hidden.
const app=$('#app'), splitter=$('#side-resize');
let sideWidth=236, dragging=false;
const savedSide=Number(localStorage.getItem('sidebarWidth')); if(Number.isFinite(savedSide)&&localStorage.getItem('sidebarWidth')!==null) sideWidth=savedSide;
function setSideWidth(w){sideWidth=Math.max(0,Math.min(360,w));app.style.setProperty('--sidebar-width',sideWidth+'px');app.classList.toggle('side-hidden',sideWidth<44);app.classList.toggle('side-compact',sideWidth>=44&&sideWidth<150);localStorage.setItem('sidebarWidth',String(sideWidth))}
setSideWidth(sideWidth);
splitter.addEventListener('pointerdown',e=>{dragging=true;splitter.setPointerCapture(e.pointerId);document.body.style.cursor='col-resize';e.preventDefault()});
splitter.addEventListener('pointermove',e=>{if(dragging)setSideWidth(e.clientX)});
splitter.addEventListener('pointerup',()=>{dragging=false;document.body.style.cursor=''});
splitter.addEventListener('dblclick',()=>setSideWidth(sideWidth<150?236:64));

const paneResize=$('#pane-resize');let paneW=50,paneDrag=false;
const savedPane=localStorage.getItem('paneWidth');if(savedPane&&Number.isFinite(+savedPane))paneW=+savedPane;
function setPaneWidth(p){paneW=Math.max(20,Math.min(80,p));const s=paneResize.closest('#pane').style;s.setProperty('--pane',paneW+'%');localStorage.setItem('paneWidth',String(paneW))}
setPaneWidth(paneW);
paneResize.addEventListener('pointerdown',e=>{paneDrag=true;paneResize.setPointerCapture(e.pointerId);document.body.style.cursor='col-resize';e.preventDefault()});
paneResize.addEventListener('pointermove',e=>{if(paneDrag){const r=paneResize.parentElement.getBoundingClientRect();setPaneWidth((e.clientX-r.left)/r.width*100)}});
paneResize.addEventListener('pointerup',()=>{paneDrag=false;document.body.style.cursor=''});
async function exportPdf(){
  const previous=curMode, previousTitle=document.title, prevStatus=$('#status').textContent;
  setViewMode('read'); document.title=(name(cur).replace(/\.\w+$/,'')||'Markdown');
  setTimeout(()=>{$('#status').textContent='В диалоге печати выберите принтер «Сохранить как PDF»'},100) ;
  const restore=()=>{document.title=previousTitle;setViewMode(previous);$('#status').textContent=prevStatus};
  const onAfter=()=>{removeEventListener('afterprint',onAfter);restore()};
  addEventListener('afterprint',onAfter,{once:true});
  window.print();
  setTimeout(()=>{if(document.title!==previousTitle)restore()},60000);
}
const showSettings=settingsUI($('#settings'),changed,{
  'Статистика':()=>{const t=text(cur),n=r=>(t.match(r)||[]).length,w=n(/[\p{L}\p{N}]+/gu);return [`Символов: ${t.length}`,`Без пробелов: ${t.replace(/\s/g,'').length}`,`Слов: ${w}`,`Строк: ${t.split('\n').length}`,`Абзацев: ${t.split(/\n\s*\n/).filter(x=>x.trim()).length}`,`Заголовков: ${n(/^#{1,6} /gm)}`,`Ссылок: ${n(/(?<!!)\[[^\]]*\]\(/g)}`,`Изображений: ${n(/!\[[^\]]*\]\(/g)}`,`Таблиц: ${n(/^\|?\s*:?-{3,}.*\|/gm)}`,`Время чтения: ~${Math.ceil(w/200)} мин`].map(x=>[x])},
  'Экспорт':()=>[['Экспорт в PDF',()=>cmd.pdf()],['Экспорт в HTML',()=>{exportAs('html','<!doctype html><meta charset="utf-8">'+html())}],['Экспорт в TXT',()=>{const d=document.createElement('template');d.innerHTML=html();exportAs('txt',d.content.textContent)}],['Копировать как HTML',()=>{navigator.clipboard.writeText(html())}]],
  'О приложении':()=>[['Markdown Editor V1'],['Библиотеки: Tauri, CodeMirror, marked'],['Сбросить все настройки',()=>{localStorage.removeItem('view');location.reload();return false}]]});
addEventListener('keydown',e=>{if($('#settings').open)return;const c=combo(e),a=Object.keys(KEYS).find(k=>key(k)===c);if(a&&!(reading&&/^(bold|italic)$/.test(a))){e.preventDefault();e.stopPropagation();cmd[a]()}},true);
const keep=()=>{if(win.label==='main'&&cur)localStorage.setItem('session',JSON.stringify(conf.restore?tabs.map(t=>t.path?{p:t.path}:{d:text(t)}):[]))};
win.onCloseRequested(async e=>{if(tabs.some(dirty)&&!await ask('Есть несохранённые изменения. Закрыть окно?',{kind:'warning'}))e.preventDefault();else keep()});

(async()=>{const main=win.label==='main',file=main&&await invoke('startup_file');add();const first=cur;
  if(conf.view==='split')setViewMode('split');
  if(main&&conf.restore)for(const x of JSON.parse(localStorage.getItem('session')||'[]')){if(x.p)await load(x.p);else if(x.d)add(x.d).saved=''}
  if(file)await load(file);
  if(tabs.length===1&&cur===first&&main&&!localStorage.getItem('session')){const d="# Markdown Editor\n\nЛёгкий и быстрый редактор Markdown файлов для Windows.\n\n- [x] Красивый интерфейс\n- [x] Поддержка всех возможностей\n- [x] Мгновенное сохранение\n\n```js\nconsole.log('Hello, Markdown!');\n```\n";view.dispatch({changes:{from:0,insert:d}});first.saved=d;drawTabs()}
  if(tabs.length>1&&!first.path&&!text(first)){tabs.splice(tabs.indexOf(first),1);drawTabs()}
  if(conf.maximized)win.maximize();setInterval(keep,3000);autosave()})();
apply();

win.onDragDropEvent(async e=>{const t=e.payload.type;
  if(t==='over'){document.body.classList.add('dragover')}
  else if(t==='leave'){document.body.classList.remove('dragover')}
  else if(t==='drop'){document.body.classList.remove('dragover');
    for(const p of e.payload.paths){
      if(/\.(md|markdown|txt)$/i.test(p)){await load(p)}
      else if(/\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(p)){const n=p.split(/[\\/]/).pop();insert(`![${n.replace(/\.[^.]+$/,'')}](${p.replace(/\\/g,'/')})`)}
      else await load(p)}}});
