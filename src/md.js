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
import 'highlight.js/styles/github-dark.css';

const LANGMAP={javascript:'javascript',js:'javascript',typescript:'typescript',ts:'typescript',python:'python',py:'python','c++':'cpp',cpp:'cpp',c:'cpp',bash:'bash','sh':'bash',shell:'bash',json:'json',xml:'xml',html:'xml',css:'css',java:'java',sql:'sql',yaml:'yaml',yml:'yaml',markdown:'markdown',md:'markdown',rust:'rust',rs:'rust',go:'go',ini:'ini',diff:'diff',plaintext:''};
for(const [n,reg] of Object.entries({javascript,typescript,python,bash,json,xml,css,java,cpp,sql,yaml,markdown:markdownLang,rust,go,ini,diff}))hljs.registerLanguage(n,reg);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
marked.use({gfm:true,breaks:true,
  renderer:{code({text,lang}){const key=lang&&lang.trim().toLowerCase(),name=key&&LANGMAP[key]||'';
    let html=text;if(name){try{html=hljs.highlight(text,{language:name}).value}catch(e){html=esc(text)}}else html=esc(text);
    return `<pre><code class="hljs language-${esc(name||'plaintext')}">${html}</code></pre>`}}});
export const renderMd=s=>DOMPurify.sanitize(marked.parse(s,{async:false}));
