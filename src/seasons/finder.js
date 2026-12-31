import {lightVerse} from './sky/verses.js';
import {proofFor} from './proofs.js';

// A festival can span two days, including the last and first day of a month.
export function whenText({dates,year},short=false){
  if(!dates.length)return '';
  const first=dates[0];
  if(short&&dates.length===2&&first.slice(0,2)===dates[1].slice(0,2)){
    return Number(first.slice(0,2))+'月'+Number(first.slice(2))+'、'+Number(dates[1].slice(2))+'日';
  }
  const range=dates.map((d,i)=>{
    const month=i&&first.slice(0,2)===d.slice(0,2)?'':Number(d.slice(0,2))+'月';
    return month+Number(d.slice(2))+'日';
  });
  return (short?'':year+'年')+range.join('、');
}

export function proofStyle(node,id){
  const {sheet,size,position}=proofFor(id);
  node.style.setProperty('--proof','url("'+new URL(sheet,document.baseURI).href+'")');
  node.style.setProperty('--tile',position);
  node.style.setProperty('--paper-size',size);
}

// The finder searches only printed captions and dates. It never looks at
// the sender's drafts, images or device history.
export function createFinder($,edition,select){
  const dialog=$('day-index'),input=$('day-query'),tabs=$('months'),list=$('day-matches');
  const filters=[['soon','近些天'],['any','随时'],['all','全年'],
    ...Array.from({length:12},(_,i)=>[i+1,(i+1)+' 月'])];
  let active='soon';
  function render(){
    const {results,info,nearest,today}=edition();
    const searching=!!input.value.trim();
    for(const [i,b] of [...tabs.children].entries()){
      b.setAttribute('aria-pressed',!searching&&filters[i][0]===active);
    }
    const matches=results(input.value,active);
    const soon=active==='soon'&&!searching;
    const [,m,d]=today.split('-');
    $('index-caption').textContent=soon?'今天是 '+Number(m)+' 月 '+Number(d)+' 日':matches.length?'共 '+matches.length+' 张画':'';
    const fragment=document.createDocumentFragment();
    for(const item of matches){
      const day=info.get(item.id),delta=nearest.get(item.id);
      const row=document.createElement('button'),name=document.createElement('span'),whenNode=document.createElement('small'),title=document.createElement('em');
      row.dataset.pick=item.id;
      proofStyle(row,item.id);
      name.textContent=item.name;
      const relative=soon&&delta===0?'今天':soon&&delta===1?'明天':'';
      if(day.dates.length){
        whenNode.append(relative||day.year+'年',document.createElement('br'),whenText(day,true));
      }else whenNode.textContent=day.when;
      title.textContent=item.date?.lunar&&item.date.lunar!==item.name?item.date.lunar:lightVerse(item).title;
      row.append(name,whenNode,title);
      row.onclick=()=>{dialog.close();select(item);};
      fragment.append(row);
    }
    list.replaceChildren(fragment);
    if(!matches.length){
      const empty=document.createElement('p');
      empty.textContent=searching?'没翻到这一页，试试节日名或日期？':'这个月还留着一页空白。';
      const reset=document.createElement('button');
      reset.textContent='翻看全年';reset.onclick=()=>filter('all');
      list.append(empty,reset);
    }
    list.scrollTop=0;
  }
  function filter(value){
    input.value='';active=value;
    render();
  }
  for(const [id,label] of filters){
    const button=document.createElement('button');
    button.textContent=label;button.dataset.filter=String(id);
    button.onclick=()=>filter(id);
    tabs.append(button);
  }
  list.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return;
    if(!e.key.startsWith('Arrow'))return;
    const results=[...list.querySelectorAll('[data-pick]')],i=results.indexOf(e.target);
    if(i<0)return;
    const cols=results[1]?.offsetTop===results[0].offsetTop?2:1;
    const step={ArrowDown:cols,ArrowUp:-cols,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!step)return;
    e.preventDefault();
    if(i+step<0)input.focus();
    else results[Math.min(i+step,results.length-1)].focus();
  });
  input.enterKeyHint='search';
  input.oninput=e=>{if(!e.isComposing)render();};
  input.oncompositionend=render;
  input.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Enter')list.querySelector('[data-pick]')?.click();
    if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus();}
  });
  $('find-day').onclick=()=>{
    const book=edition();
    filter(book.nearest.size?'soon':'all');
    dialog.showModal();
    fitKeyboard();
    if(matchMedia('(pointer:fine)').matches)input.focus();
  };
  // A software keyboard may shrink only the visual viewport. Keep a
  // result and the search field visible together on phones.
  const viewport=window.visualViewport;
  function fitKeyboard(){
    if(!dialog.open||!viewport)return;
    const compact=viewport.height<window.innerHeight-95&&viewport.scale===1;
    dialog.classList.toggle('typing',compact);
    if(compact){
      dialog.style.setProperty('--space',Math.round(viewport.height)+'px');
      dialog.style.setProperty('--offset',Math.round(viewport.offsetTop)+'px');
    }
  }
  viewport?.addEventListener('resize',fitKeyboard);
  viewport?.addEventListener('scroll',fitKeyboard);
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}
