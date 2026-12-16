import {gutter,GutterMarker} from '@codemirror/view';
import {codeFolding,foldEffect,unfoldEffect,foldedRanges,syntaxTree} from '@codemirror/language';
const LI=/^(\s*)([-*+]|\d+[.)])\s/;
function range(state,l){const d=state.doc,m=l.text.match(LI);if(!m||/Code/.test(syntaxTree(state).resolveInner(l.from+m[1].length,1).name))return;
  const prev=l.number>1?d.line(l.number-1).text:'',head=!m[1]&&!LI.test(prev)&&!/^\s+\S/.test(prev);let end=l.to;
  for(let n=l.number+1;n<=d.lines;n++){const t=d.line(n).text;if(!t.trim()||!(t.search(/\S/)>m[1].length||head&&LI.test(t)))break;end=d.line(n).to}
  return end>l.to?{from:l.to,to:end}:undefined}
const done=(state,l)=>{let r;foldedRanges(state).between(l.to,l.to,(from,to)=>{if(from===l.to)r={from,to}});return r};
class M extends GutterMarker{constructor(c){super();this.c=c}eq(o){return o.c===this.c}
  toDOM(){const s=document.createElement('span');s.className='fold'+(this.c?' closed':'');s.title=this.c?'Развернуть':'Свернуть';s.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';return s}}
export const listFold=[codeFolding(),gutter({class:'cm-fold',
  lineMarker(v,b){const l=v.state.doc.lineAt(b.from);return done(v.state,l)?new M(true):range(v.state,l)?new M(false):null},
  lineMarkerChange:()=>true,
  domEventHandlers:{mousedown(v,b){const l=v.state.doc.lineAt(b.from),f=done(v.state,l),r=f||range(v.state,l);if(r)v.dispatch({effects:(f?unfoldEffect:foldEffect).of(r)});return !!r}}})];
