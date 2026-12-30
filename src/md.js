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
import katex from 'katex';

const LANGMAP={javascript:'javascript',js:'javascript',typescript:'typescript',ts:'typescript',python:'python',py:'python','c++':'cpp',cpp:'cpp',c:'cpp',bash:'bash','sh':'bash',shell:'bash',json:'json',xml:'xml',html:'xml',css:'css',java:'java',sql:'sql',yaml:'yaml',yml:'yaml',markdown:'markdown',md:'markdown',rust:'rust',rs:'rust',go:'go',ini:'ini',diff:'diff',plaintext:''};
for(const [n,reg] of Object.entries({javascript,typescript,python,bash,json,xml,css,java,cpp,sql,yaml,markdown:markdownLang,rust,go,ini,diff}))hljs.registerLanguage(n,reg);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const slug=t=>String(t).trim().toLowerCase().replace(/\s+/g,'-').replace(/[^\p{L}\p{N}-]+/gu,'').replace(/-+/g,'-').replace(/^-|-$/g,'');
const headingMeta=raw=>{const m=raw.match(/^(.*?)\s*\{#([^}]+)\}\s*$/);const label=(m?m[1]:raw).replace(/[*`_~]/g,'').trim();const anchor=m?m[2].trim():slug(label);return {anchor,label};};
const callouts={NOTE:{label:'Примечание',cls:'note',icon:'i'},TIP:{label:'Совет',cls:'tip',icon:'+'},IMPORTANT:{label:'Важно',cls:'important',icon:'!'},WARNING:{label:'Предупреждение',cls:'warning',icon:'!'},CAUTION:{label:'Осторожно',cls:'caution',icon:'!'},INFO:{label:'Инфо',cls:'info',icon:'i'},SUCCESS:{label:'Готово',cls:'success',icon:'?'}};
const stripAnchor=raw=>raw.replace(/\s*\{#[^}]+\}\s*$/,'');
const icoSvg={note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',tip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg>',important:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',warning:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',caution:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',success:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>'};

// Extract math expressions ($$...$$ and $...$) into safe placeholders.
// Code blocks/inline code are preserved as-is so math inside them is never processed.
const preprocessMath=s=>{
  const math=[];
  const parts=s.split(/(```[\s\S]*?```|`[^`\n]*`)/g);
  const processed=parts.map(part=>{
    if(part==='')return part;
    if(/^(```|`)/.test(part))return part;
    let r=part;
    r=r.replace(/\$\$([\s\S]+?)\$\$/g,(m,expr)=>{math.push(['block',expr]);return `@@MATH${math.length-1}@@`;});
    r=r.replace(/(?<!\$)\$([^$\n]+?)\$/g,(m,expr)=>{math.push(['inline',expr]);return `@@MATH${math.length-1}@@`;});
    return r;
  }).join('');
  return {source:processed,math};
};

// Strip a Microsoft Learn-style callout block from the source. Returns {source}.
const preprocessCallouts=s=>{
  const lines=s.split('\n');
  const out=[];
  let i=0;
  while(i<lines.length){
    const m=lines[i].match(/^>\s*\[!([A-Za-z][A-Za-z\s-]*)\]\s*$/);
    if(m&&callouts[m[1].trim().toUpperCase()]){
      const key=m[1].trim().toUpperCase();
      const meta=callouts[key];
      const bodyLines=[];
      let j=i+1;
      while(j<lines.length){
        const l=lines[j];
        if(/^>\s*\[!([A-Za-z][A-Za-z\s-]*)\]\s*$/.test(l))break;
        if(/^>\s?/.test(l)){bodyLines.push(l.replace(/^>\s?/,''));j++;continue}
        if(l.trim()===''){
          let k=j;
          while(k<lines.length&&lines[k].trim()==='')k++;
          if(k<lines.length&&/^>\s?/.test(lines[k])&&!/^>\s*\[!([A-Za-z][A-Za-z\s-]*)\]\s*$/.test(lines[k])){bodyLines.push('');j++;continue}
          break;
        }
        break;
      }
      while(bodyLines.length&&bodyLines[bodyLines.length-1].trim()==='')bodyLines.pop();
      const body=bodyLines.join('\n').trim();
      const rendered=body?marked.parse(body,{async:false}):'';
      const icon=icoSvg[meta.cls]||icoSvg.note;
      out.push(`<div class="callout callout-${meta.cls}"><div class="callout-title"><span class="callout-icon">${icon}</span><span>${meta.label}</span></div><div class="callout-body">${rendered}</div></div>`);
      i=j;
    } else {out.push(lines[i]);i++}
  }
  return out.join('\n');
};

marked.use({gfm:true,breaks:true,
  renderer:{
    code({text,lang}){const key=lang&&lang.trim().toLowerCase(),name=key&&LANGMAP[key]||'';
      let html=text;if(name){try{html=hljs.highlight(text,{language:name}).value}catch(e){html=esc(text)}}else html=esc(text);
      return `<pre><code class="hljs language-${esc(name||'plaintext')}">${html}</code></pre>`},
    heading({tokens,depth}){
      const raw=tokens.map(t=>t.raw||t.text||'').join('');
      const h=headingMeta(raw);
      let baseTokens=tokens;
      const last=tokens[tokens.length-1];
      if(last&&last.type==='text'&&last.text){
        const stripped=last.text.replace(/\s*\{#[^}]+\}\s*$/,'').trimEnd();
        if(stripped!==last.text)baseTokens=[...tokens.slice(0,-1),{...last,text:stripped,raw:stripped}];
      }
      const inner=this.parser.parseInline(baseTokens);
      return `<h${depth} id="${esc(h.anchor)}">${inner}</h${depth}>`;
    }
  }
});

export const renderMd=s=>{
  if(!s)return '';
  const {source,math}=preprocessMath(s);
  let out=preprocessCallouts(source);
  const hasToc=/^\[TOC\]\s*$/im.test(out);
  if(hasToc){
    const heads=marked.lexer(out).filter(t=>t.type==='heading').map(t=>{
      const h=headingMeta(t.text);
      return {depth:t.depth,anchor:h.anchor,label:h.label};
    });
    const nav=`<nav class="toc"><h2>Содержание</h2><ul>${heads.map(h=>`<li class="l${h.depth}"><a href="#${esc(h.anchor)}">${esc(h.label)}</a></li>`).join('')}</ul></nav>`;
    out=out.replace(/^\[TOC\]\s*$/im,nav);
  }
  const html=DOMPurify.sanitize(marked.parse(out,{async:false}));
  let result=html;
  math.forEach(([mode,expr],i)=>{
    const displayMode=mode==='block';
    const rendered=katex.renderToString(expr.trim(),{displayMode,throwOnError:false});
    result=result.replace(`@@MATH${i}@@`,()=>rendered);
  });
  return result;
};
