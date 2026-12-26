import {dateLabel} from './edition.js';
import {proofFor} from './proofs.js';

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
      const {when,year,dates}=info.get(item.id),delta=nearest.get(item.id);
      const row=document.createElement('button'),name=document.createElement('span'),whenNode=document.createElement('small'),title=document.createElement('em');
      row.dataset.pick=item.id;
      proofStyle(row,item.id);
      name.textContent=item.name;
      const label=soon&&delta===0?'今天':soon&&delta===1?'明天':item.date&&dates.length?year+' / '+dateLabel(dates):when;
      whenNode.textContent=label;
      title.textContent=item.date?.lunar&&item.date.lunar!==item.name?item.date.lunar:item.title;
      row.append(name,whenNode,title);
      row.onclick=()=>{dialog.close();select(item);};
      fragment.append(row);
    }
    list.replaceChildren(fragment);
    if(!matches.length){
      const empty=document.createElement('p');
      empty.textContent=searching?'这几个字没找着。换个叫法，或许就有了。':'这个月还留着一页空白。';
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
  input.oninput=e=>{if(!e.isComposing)render();};
  input.oncompositionend=render;
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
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
