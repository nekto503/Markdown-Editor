import {ViewPlugin,Decoration,WidgetType} from '@codemirror/view';
import {syntaxTree} from '@codemirror/language';
class W extends WidgetType{
  constructor(t,from){super();this.t=t;this.from=from}
  eq(o){return o.t===this.t&&o.from===this.from}
  toDOM(view){
    if(this.t==='•'){const s=document.createElement('span');s.textContent='•';return s}
    const c=document.createElement('input');c.type='checkbox';c.checked=/x/i.test(this.t);
    c.onmousedown=e=>{e.preventDefault();view.dispatch({changes:{from:this.from,to:this.from+3,insert:c.checked?'[ ]':'[x]'}})};
    return c;
  }
  ignoreEvent(){return true}
}
const COPY_ICON='<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15V6.2A2.2 2.2 0 0 1 7.2 4H15"/></svg>';
const CHECK_ICON='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
class C extends WidgetType{
  constructor(t){super();this.t=t}
  eq(o){return o.t===this.t}
  toDOM(){const b=document.createElement('button');b.className='copy';b.title='Скопировать код';b.setAttribute('aria-label','Скопировать код');b.innerHTML=COPY_ICON;b.onmousedown=e=>{e.preventDefault();navigator.clipboard.writeText(this.t).catch(()=>{});b.innerHTML=CHECK_ICON;b.classList.add('done');clearTimeout(b._t);b._t=setTimeout(()=>{b.innerHTML=COPY_ICON;b.classList.remove('done')},1400)};return b}
  ignoreEvent(){return true}
}
function build(view){
  const {state}=view,out=[],doc=state.doc;
  const active=(a,b)=>view.hasFocus&&state.selection.ranges.some(r=>r.from<=b&&r.to>=a);
  const lines=(a,b,cls)=>{for(let p=a;p<=b;){const l=doc.lineAt(p);out.push(Decoration.line({class:cls}).range(l.from));p=l.to+1}};
  const hide=(a,b,w)=>{if(b>a)out.push(Decoration.replace(w?{widget:w}:{}).range(a,b))};
  for(const v of view.visibleRanges)syntaxTree(state).iterate({from:v.from,to:v.to,enter(n){
    const {name,from,to}=n,par=n.node.parent,line=doc.lineAt(from);
    const h=name.match(/^(?:ATX|Setext)Heading(\d)/);
    if(h)lines(from,to,'h'+h[1]);
    else if(name==='FencedCode'){lines(from,to,'code');const t=n.node.getChild('CodeText');if(t)out.push(Decoration.widget({widget:new C(doc.sliceString(t.from,t.to)),side:1}).range(doc.lineAt(t.from).to))}
    else if(name==='Blockquote')lines(from,to,'quote');
    else if(/^(StrongEmphasis|Emphasis|Strikethrough|InlineCode|Link|Table)$/.test(name))out.push(Decoration.mark({class:'md-'+name}).range(from,to));
    if(name==='HeaderMark'&&par.name.startsWith('ATX')){if(!active(line.from,line.to))hide(from,Math.min(to+1,line.to))}
    else if(name==='QuoteMark'){if(!active(line.from,line.to))hide(from,Math.min(to+1,line.to))}
    else if(/^(EmphasisMark|StrikethroughMark)$/.test(name)||(name==='CodeMark'&&par.name==='InlineCode')){if(!active(par.from,par.to))hide(from,to)}
    else if((name==='LinkMark'||name==='URL'||name==='LinkTitle')&&par.name==='Link'){if(!active(par.from,par.to))hide(from,to)}
    else if(name==='TaskMarker'){if(!active(from,to))hide(from,to,new W(doc.sliceString(from,to),from))}
    else if(name==='ListMark'&&par.parent.name==='BulletList'&&!active(from,to+1)){
      const task=/^ \[[ xX]\]/.test(doc.sliceString(to,to+4));
      hide(from,task?to+1:to,task?null:new W('•',from));
    }
  }});
  return Decoration.set(out,true);
}
export const live=ViewPlugin.fromClass(class{
  constructor(v){this.decorations=build(v)}
  update(u){if(u.docChanged||u.selectionSet||u.focusChanged||u.viewportChanged||syntaxTree(u.startState)!==syntaxTree(u.state))this.decorations=build(u.view)}
},{decorations:v=>v.decorations});
