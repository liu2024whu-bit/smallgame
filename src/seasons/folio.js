import {proofFor} from './proofs.js';
import {onSwipe} from './swipe.js';
import {sceneOf} from './scenes.js';
import {sections,occasion,plateURL} from './catalog.js';
import {chinaDay} from './calendar.js';
import {makeEdition,pad,dateLabel} from './edition.js';
import {createFinder,proofStyle} from './finder.js';
import {gesture} from './opening.js';

const $=id=>document.getElementById(id);
const narrow=matchMedia('(max-aspect-ratio:11/10),(max-width:629px)');
export function createFolio(read,write,theatre){
  const last=new Map();
  let item,edition;
  function book(){
    const day=chinaDay();
    if(edition?.today!==day)edition=makeEdition(day);
    return edition;
  }
  function rows(chapter,index){
    const list=$('list');
    const key=chapter.today+'-'+index;
    if(list.dataset.section===key)return;
    list.dataset.section=key;
    const group=chapter.groups[index];
    list.toggleAttribute('data-anytime',!group[0].date);
    list.style.setProperty('--entries',group.length);
    list.dataset.count=group.length;
    const content=document.createDocumentFragment();
    for(const leaf of group){
      const option=document.createElement('button');
      option.dataset.id=leaf.id;
      const {when}=chapter.info.get(leaf.id),delta=chapter.nearest.get(leaf.id);
      if(delta===0)option.dataset.today='';
      if(leaf.name.length>=5)option.dataset.long='';
      proofStyle(option,leaf.id);
      for(const text of [delta===0?'今天':when,leaf.name,leaf.title]){
        const part=document.createElement('span');
        part.textContent=text;option.append(part);
      }
      option.onclick=()=>select(leaf,true);
      content.append(option);
    }
    list.replaceChildren(content);
  }
  function paint(open){
    document.body.classList.toggle('reading',open);
    const chapter=book(),index=item.section;
    const {order,pick,info}=chapter;
    const {year,dates}=info.get(item.id);
    $('leaf-position').textContent=pad(order.indexOf(item)+1)+' / '+order.length;
    $('counter').textContent=pad(index+1)+' / '+pad(sections.length);
    for(const [i,button] of [...$('tabs').children].entries())button.setAttribute('aria-pressed',i===index);
    rows(chapter,index);
    for(const opt of $('list').children)opt.setAttribute('aria-pressed',opt.dataset.id===item.id);
    $('name').textContent=item.title;
    const second=item.date?.lunar!==item.name&&item.date?.lunar||(dates.length?year+' / '+dateLabel(dates):'');
    $('date').textContent=[item.name,second].filter(Boolean).join(' · ');
    $('year').textContent=item.date?year+' 年':'随时可寄';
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
    document.title=pick.id===item.id?'四季来信 · 第20圈以前':item.name+' · 四季来信';
  }
  function showPrint(){
    const photo=$('print');
    if(photo.getAttribute('src')!==plateURL(item)||photo.complete&&!photo.naturalWidth){
      // Keep the correct proof while the larger plate travels, also on a
      // slow connection or after a failed load. Never reuse yesterday's image.
      const proof=proofFor(item.id),frame=$('picture');
      photo.style.visibility='hidden';
      const thumb='url("'+proof.sheet+'")';
      frame.style.backgroundImage=narrow.matches?thumb:'';
      photo.onerror=()=>{frame.style.backgroundImage=thumb;};
      frame.style.backgroundPosition=proof.position;
      frame.style.backgroundSize=proof.size;
      photo.onload=()=>{
        if(!photo.naturalWidth)return;
        photo.style.visibility='';
        frame.style.removeProperty('background-image');
      };
      photo.src=plateURL(item);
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
    select(last.get(index)||book().groups[index][0],false);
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
    const {order}=book(),at=order.indexOf(item);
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
  createFinder($,book,leaf=>{
    select(leaf,true);
    if(!narrow.matches)$('picture').focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!$('book').hidden&&edition?.today!==chinaDay())paint(document.body.classList.contains('reading'));
  });
  return (key,open=!!key)=>{
    $('book').hidden=false;
    select(occasion(key)||book().pick,open);
  };
}
