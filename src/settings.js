export const THEMES=[['light','Светлая'],['sepia','Сепия'],['rose','Роза'],['night','Ночь'],['black','Чёрная'],['nord','Норд'],['forest','Лес'],['plum','Слива'],['auto','Как в Windows']];
const b=(k,l,d=true)=>[k,l,'b',d], r=(k,l,d,a,z,s=1)=>[k,l,'r',d,[a,z,s]], s=(k,l,d,o)=>[k,l,'s',d,o.split(';').map(x=>x.split(':'))], c=(k,l,d='')=>[k,l,'c',d];
export const PAGES={
'Внешний вид':[['theme','Тема','theme','night'],c('accent','Акцентный цвет','#2f6bed'),c('ebg','Фон редактора'),c('text','Цвет текста'),r('size','Размер шрифта',16,10,36),r('line','Межстрочный интервал',1.6,1.2,2.2,.1),r('width','Ширина текста',1600,500,1600,50),r('pad','Отступы редактора',20,0,60,2),r('radius','Скругление',8,0,16),s('density','Плотность','38','32:Компактная;38:Стандартная;44:Просторная'),b('anim','Анимации')],
'Редактор':[b('syntax','Оформление Markdown при редактировании'),b('numbers','Номера строк',false),b('wrap','Перенос строк'),b('brackets','Автозакрытие скобок и кавычек'),b('lists','Продолжать списки по Enter'),b('activeLine','Подсветка текущей строки',false),b('matches','Подсветка совпадений'),b('invisible','Невидимые символы',false),s('tab','Ширина табуляции','4','2:2;4:4;8:8'),b('folding','Сворачивание блоков')],
'Предпросмотр':[s('view','Режим просмотра','single','single:Одно поле (переключатель);split:Редактор и просмотр рядом'),s('align','Выравнивание','left','left:По левому краю;justify:По ширине'),r('hscale','Размер заголовков',1,.7,1.5,.1),b('borders','Границы таблиц'),b('codewrap','Переносить строки в коде',false),b('images','Показывать изображения'),r('img','Масштаб изображений, %',100,20,100,5),b('toc','Оглавление',false)],
'Файлы':[b('autosave','Автосохранение',false),s('every','Интервал','30','10:10 секунд;30:30 секунд;60:60 секунд'),b('restore','Восстанавливать вкладки'),s('format','Формат по умолчанию','md','md:.md;markdown:.markdown;txt:.txt'),s('eol','Переносы строк','auto','auto:Как в файле;lf:LF;crlf:CRLF')],
'Вкладки и окна':[b('ext','Показывать расширение'),b('fullpath','Полный путь при наведении'),b('dot','Индикатор несохранённых изменений'),b('confirm','Подтверждать закрытие несохранённых'),b('maximized','Запускать развёрнутым',false),s('dbl','Двойной клик по вкладке','none','none:Ничего;close:Закрыть;others:Закрыть остальные')],
'Горячие клавиши':[],'Статистика':[b('stats','Показывать в нижней панели')],
'Экспорт':[s('paper','Размер страницы','A4','A4:A4;A5:A5;letter:Letter'),s('orient','Ориентация','portrait','portrait:Книжная;landscape:Альбомная'),r('margin','Поля, мм',16,0,30)],
'О приложении':[]};
export const KEYS={new:['Новый документ','Ctrl+N'],tab:['Новая вкладка','Ctrl+T'],open:['Открыть','Ctrl+O'],save:['Сохранить','Ctrl+S'],saveAs:['Сохранить как','Ctrl+Shift+S'],newWin:['Новое окно','Ctrl+Shift+N'],print:['Печать','Ctrl+P'],closeTab:['Закрыть вкладку','Ctrl+W'],quitWin:['Закрыть окно','Ctrl+Shift+W'],bold:['Жирный','Ctrl+B'],italic:['Курсив','Ctrl+I'],find:['Найти','Ctrl+F'],replace:['Заменить','Ctrl+H'],toggle:['Чтение / редактирование','Ctrl+Shift+P']};
const defaults={keys:{}};Object.values(PAGES).flat().forEach(x=>defaults[x[0]]=x[3]);
export const conf={...defaults,...JSON.parse(localStorage.getItem('view')||'{}')};
if(conf.theme==='dark')conf.theme='night';
export const key=a=>conf.keys[a]??KEYS[a][1];
export const combo=e=>(e.ctrlKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey?'Shift+':'')+e.code.replace(/^(Key|Digit)/,'');
const hex=v=>{const c=getComputedStyle(document.documentElement).getPropertyValue(v).trim();return c.length===4?'#'+[...c.slice(1)].map(x=>x+x).join(''):c};
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
export function settingsUI(dialog,changed,extra){
  let page='Внешний вид';
  const set=(k,v)=>{conf[k]=v;changed()};
  function draw(){
    const nav=el('nav',{},...Object.keys(PAGES).map(n=>el('button',{textContent:n,className:n===page?'on':'',onclick:()=>{page=n;draw()}})));
    const body=el('div',{className:'body'},el('h3',{textContent:page}));
    let card;
    for(const [k,label,type,,o] of PAGES[page]){
      if(!card)body.append(card=el('div',{className:'card'}));
      const pick=v=>{set(k,v);draw()};let ctl,out='';
      if(type==='theme'){card.append(el('div',{className:'themes'},...THEMES.map(([v,t])=>{const x=el('button',{className:conf[k]===v?'on':'',onclick:()=>pick(v)},el('i',{},'Aa'),el('span',{textContent:t}));x.firstChild.dataset.theme=v;return x})));card=null;continue}
      if(type==='s'&&o.length<=3)ctl=el('div',{className:'segs'},...o.map(([v,t])=>el('button',{textContent:t,className:String(conf[k])===v?'on':'',onclick:()=>pick(v)})));
      else{
        if(type==='s'){ctl=el('select',{},...o.map(([v,t])=>el('option',{value:v,textContent:t})));ctl.value=conf[k]}
        else ctl=el('input',{type:{b:'checkbox',r:'range',c:'color',t:'text'}[type]});
        if(type==='r'){Object.assign(ctl,{min:o[0],max:o[1],step:o[2]});out=el('output',{textContent:conf[k]})}
        if(type==='b')ctl.checked=conf[k];else if(type!=='s')ctl.value=conf[k]||(type==='c'?(k==='ebg'?hex('--bg'):k==='text'?hex('--fg'):'#2f6bed'):'');
        ctl.oninput=()=>{set(k,type==='b'?ctl.checked:type==='r'?+ctl.value:ctl.value);if(out)out.textContent=ctl.value};
        if(type==='c')ctl=el('div',{className:'colors'},...(k==='accent'?['#2f6bed','#7c5cff','#e0518a','#e8833a','#1fa97a'].map(v=>{const x=el('button',{title:v,className:conf[k]===v?'on':'',onclick:()=>pick(v)});x.style.background=v;return x}):[el('button',{className:'reset',textContent:'Как в теме',onclick:()=>pick('')})]),ctl);
      }
      card.append(el(/^(segs|colors)$/.test(ctl.className)?'div':'label',{className:'row'},el('span',{textContent:label}),out,ctl));
    }
    if(page==='Горячие клавиши'){
      const q=el('input',{placeholder:'Поиск действия',oninput:()=>body.querySelectorAll('label').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(q.value.toLowerCase()))});
      const warn=el('p');body.append(q,warn);
      for(const a in KEYS){const i=el('input',{readOnly:true,value:key(a)});
        i.onkeydown=e=>{if(e.key==='Escape'||e.key==='Tab'||/^(Control|Shift|Alt|Meta)/.test(e.key))return;e.preventDefault();
          const v=combo(e);if(!e.ctrlKey&&!e.altKey&&!/^F\d/.test(e.key))return warn.textContent='Добавьте Ctrl или Alt';const busy=Object.keys(KEYS).find(x=>x!==a&&key(x)===v);if(busy)return warn.textContent=`${v} уже занято: ${KEYS[busy][0]}`;
          i.value=v;set('keys',{...conf.keys,[a]:v})};
        body.append(el('label',{},el('span',{textContent:KEYS[a][0]}),i))}
      body.append(el('button',{textContent:'Вернуть стандартные',onclick:()=>{set('keys',{});draw()}}));
    }
    for(const [text,fn] of extra[page]?.()||[])body.append(fn?el('button',{textContent:text,onclick:()=>{if(fn()!==false)dialog.close()}}):el('p',{textContent:text}));
    const top=dialog.querySelector('h3')?.textContent===page?dialog.querySelector('.body').scrollTop:0;
    dialog.replaceChildren(nav,body,el('button',{className:'close',textContent:'✕',onclick:()=>dialog.close()}));body.scrollTop=top;
  }
  return ()=>{draw();dialog.showModal()};
}
