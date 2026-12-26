import {proofFor} from './proofs.js';
import {onSwipe} from './swipe.js';
import {sceneOf} from './scenes.js';
import {sections,leaves,occasion} from './catalog.js';
import {suggestion,dayOf,lunar,folioYear} from './calendar.js';
import {gesture} from './opening.js';

const $=id=>document.getElementById(id);
const narrow=matchMedia('(max-aspect-ratio:11/10),(max-width:629px)');
const pad=n=>String(n).padStart(2,'0');
const when=(item,year)=>{
  const day=dayOf(item.id,year);
  return day?day.slice(0,2)+' / '+day.slice(2):lunar[item.id]||(item.section===5?'随时':'节气');
};
export function createFolio(read,write,theatre){
  const last=new Map();
  const entriesOn=index=>leaves.filter(x=>x.section===index).sort((a,b)=>
    dayOf(a.id,folioYear(index)).localeCompare(dayOf(b.id,folioYear(index))));
  const picked=suggestion(leaves);
  const order=sections.flatMap((_,i)=>entriesOn(i));
  let item;
  function paint(open){
    document.body.classList.toggle('reading',open);
    const index=item.section;
    $('leaf-position').textContent=pad(order.indexOf(item)+1)+' / '+order.length;
    const year=folioYear(index);
    const isHere=picked.item.id===item.id;
    $('counter').textContent=pad(index+1)+'　/　'+pad(sections.length);
    for(const [i,button] of [...$('tabs').children].entries())button.setAttribute('aria-pressed',i===index);
    const list=$('list');
    const key=year+'-'+index;
    if(list.dataset.section!==key){
      list.dataset.section=key;
      list.toggleAttribute('data-anytime',index===5);
      list.replaceChildren();
      for(const leaf of entriesOn(index)){
        const option=document.createElement('button');
        option.dataset.id=leaf.id;
        const proof=proofFor(leaf.id);
        option.style.setProperty('--proof','url("'+new URL(proof.sheet,document.baseURI).href+'")');
        option.style.setProperty('--tile',proof.position);
        for(const text of [when(leaf,year),leaf.name,leaf.title]){
          const part=document.createElement('span');
          part.textContent=text;option.append(part);
        }
        option.onclick=()=>select(leaf,true);
        list.append(option);
      }
    }
    for(const opt of list.children)opt.setAttribute('aria-pressed',opt.dataset.id===item.id);
    $('name').textContent=item.title;
    const day=dayOf(item.id,year);
    const stamp=day?year+' / '+when(item,year):'';
    const second=lunar[item.id]!==item.name&&lunar[item.id]||stamp;
    $('date').textContent=[item.name,second].filter(Boolean).join(' · ');
    $('year').textContent=index===5?'随时可寄':year+' 年';
    $('sample').textContent=item.caption||gesture(item)[0][0];
    $('print').alt=item.name+' · '+item.title;
    if(!narrow.matches||open)showPrint();
    else theatre.stop();
    $('open-label').textContent=gesture(item)?'画里藏着一封信':sceneOf(item.id).name+' · 拆信';
    $('picture').setAttribute('aria-label',item.name+'，'+$('open-label').textContent);
    $('chapter').hidden=!item.chapter;
    if(item.chapter){
      $('chapter').textContent=item.chapter[0]+' ›';
      $('chapter').href=item.chapter[1];
    }
    if(narrow.matches&&open&&!$('leaf-turn').contains(document.activeElement)){
      window.scrollTo(0,0);
      $('name').focus({preventScroll:true});
    }
    document.title=(isHere?'四季来信 · 第20圈以前':item.name+' · 四季来信');
  }
  function showPrint(){
    const photo=$('print');
    if(photo.getAttribute('src')!==item.art){
      const proof=proofFor(item.id);
      // While a swipe loads the full plate, never put the previous day under its new caption.
      photo.style.visibility='hidden';
      const frame=$('picture');
      frame.style.backgroundImage=narrow.matches?'url("'+proof.sheet+'")':'';
      frame.style.backgroundPosition=proof.position;
      photo.onload=()=>{
        if(!photo.naturalWidth)return;
        photo.style.visibility='';
        frame.style.removeProperty('background-image');
      };
      photo.src=item.art;
    }
    theatre.play({id:item.id,motion:'live'},true);
  }
  narrow.addEventListener('change',()=>{
    if($('book').hidden)return;
    if(!narrow.matches||document.body.classList.contains('reading'))showPrint();
    else theatre.stop();
  });
  function select(next,open,turning=false){
    const changed=next!==item;
    item=next;
    last.set(item.section,item);
    if(location.hash!=='#'+item.id)history.replaceState(null,'','#'+item.id);
    paint(open);
    if(changed&&(open||!narrow.matches)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('picture').animate?.([{opacity:.65,translate:turning?(turning*14)+'px 0':'0 3px'},{opacity:1,translate:'0 0'}],{duration:290,easing:'ease-out'});
  }
  function turn(index){
    index=(index+sections.length)%sections.length;
    select(last.get(index)||entriesOn(index)[0],false);
  }
  for(const [i,name] of sections.entries()){
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>turn(i);
    $('tabs').append(button);
  }
  $('next').onclick=()=>turn(item.section+1);
  $('prev').onclick=()=>turn(item.section-1);
  function nearby(step){
    const at=order.indexOf(item);
    select(order[(at+step+order.length)%order.length],true,step);
  }
  $('day-prev').onclick=()=>nearby(-1);
  $('day-next').onclick=()=>nearby(1);
  onSwipe($('picture'),()=>narrow.matches,nearby);
  onSwipe($('list'),()=>narrow.matches,step=>turn(item.section+step));
  $('picture').onclick=()=>read(item);
  $('write').onclick=()=>write(item);
  $('back').onclick=()=>{
    document.body.classList.remove('reading');
    if(narrow.matches)theatre.stop();
    $('list').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    window.scrollTo(0,0);
  };
  return (key,open=!!key)=>{
    $('book').hidden=false;
    const next=occasion(key)||picked.item;
    select(next,open);
  };
}
