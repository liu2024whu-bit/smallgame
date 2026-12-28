import {onSwipe} from './swipe.js';
import {sections,occasion,plateURL} from './catalog.js';
import {chinaDay} from './calendar.js';
import {makeEdition} from './edition.js';
import {createFinder,proofStyle,whenText} from './finder.js';

const $=id=>document.getElementById(id);
const door={christmas:'点亮树梢',spring:'去点小羊灯','year-end':'去湖边倒数',newyear:'去江边看日出',qixi:'去织鹊桥','mid-autumn':'去赏月',lantern:'去逛灯会'};
export function createFolio(enter,theatre){
  const last=new Map(),list=$('list'),tabs=$('tabs'),photo=$('print'),frame=$('picture');
  const page=$('book'),motion=matchMedia('(prefers-reduced-motion:no-preference)');
  let item,edition,turn;
  function turnPage(step){
    turn?.cancel();
    if(!step||!motion.matches||!frame.animate)return;
    turn=frame.animate([
      {opacity:.38,transform:'translateX('+step*13+'px)'},
      {opacity:1,transform:'translateX(0)'}
    ],{duration:320,easing:'cubic-bezier(.2,.68,.26,1)'});
  }
  function book(){
    const day=chinaDay();
    if(edition?.today!==day)edition=makeEdition(day);
    return edition;
  }
  function rows(chapter,index){
    const key=chapter.today+'-'+index;
    if(list.dataset.section===key)return;
    list.dataset.section=key;
    const group=chapter.groups[index];
    list.style.setProperty('--entries',group.length);
    const content=document.createDocumentFragment();
    for(const leaf of group){
      const opt=document.createElement('button');
      opt.dataset.id=leaf.id;
      const {when}=chapter.info.get(leaf.id),delta=chapter.nearest.get(leaf.id);
      proofStyle(opt,leaf.id);
      const name=document.createElement('span');
      name.textContent=leaf.name;
      opt.append(name);
      if(leaf.date){
        const date=document.createElement('small');
        date.textContent=delta===0?'今天':when;
        opt.append(date);
      }
      opt.onclick=()=>enter(leaf);
      content.append(opt);
    }
    list.replaceChildren(content);
  }
  function centre(animate=false){
    const active=list.querySelector('[aria-current]');
    if(!active||!list.clientWidth)return;
    list.scrollTo({left:active.offsetLeft-(list.clientWidth-active.clientWidth)/2,
      behavior:animate&&motion.matches?'smooth':'instant'});
  }
  // The wide layout can fit every miniature, phones only three or four.
  if('ResizeObserver' in window)new ResizeObserver(()=>centre()).observe(list);
  function select(next,step=0){
    const chapter=book(),index=next.section;
    const changed=item?.id!==next.id;
    const direction=step||Math.sign(index-(item?.section??index));
    item=next;
    page.dataset.season=index;
    last.set(index,next);
    for(const [i,tab] of [...tabs.children].entries())tab.setAttribute('aria-pressed',i===index);
    rows(chapter,index);
    for(const opt of list.children){
      if(opt.dataset.id===item.id)opt.setAttribute('aria-current','true');
      else opt.removeAttribute('aria-current');
    }
    centre(changed&&direction);
    const day=document.createElement('span');
    day.textContent=next.name;
    const stamp=whenText(chapter.info.get(next.id));
    $('date').replaceChildren(day,stamp?' '+stamp:'');
    $('name').textContent=next.title;
    $('name').classList.toggle('long-title',next.title.length>=6);
    $('sample').textContent=next.caption||next.invitation.first+next.invitation.second;
    $('enter-day').textContent=door[next.id]||next.invitation.action;
    frame.setAttribute('aria-label','走进'+next.name+' · '+next.title);
    proofStyle(frame,next.id);
    if(photo.getAttribute('src')!==plateURL(next)||photo.complete&&!photo.naturalWidth){
      // Keep the current chapter's matching miniature while the full print loads.
      photo.hidden=true;
      photo.onload=()=>{photo.hidden=!photo.naturalWidth;};
      photo.src=plateURL(next);
    }
    if(changed)turnPage(direction);
    theatre.play({id:next.id,motion:'live'},true);
    document.title='四季来信 · 第20圈以前';
  }
  for(const [i,name] of sections.entries()){
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>select(last.get(i)||book().groups[i][0]);
    tabs.append(button);
  }
  function nearby(step,from=item){
    const {order}=book(),at=order.indexOf(from);
    select(order[(at+step+order.length)%order.length],step);
  }
  $('day-prev').onclick=()=>nearby(-1);
  $('day-next').onclick=()=>nearby(1);
  page.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.isComposing)return;
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    const step=e.key==='ArrowLeft'?-1:1;
    e.preventDefault();
    if(tabs.contains(e.target)){
      const i=[...tabs.children].indexOf(e.target);
      const target=tabs.children[(i+step+sections.length)%sections.length];
      target.focus();target.click();return;
    }
    const fromList=list.contains(e.target);
    nearby(step,fromList?occasion(e.target.dataset.id):item);
    if(fromList)list.querySelector('[aria-current]').focus({preventScroll:true});
  });
  onSwipe(frame,()=>true,nearby);
  frame.onclick=$('enter-day').onclick=()=>enter(item);
  $('name').setAttribute('aria-live','polite');
  createFinder($,book,enter);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!$('book').hidden&&edition?.today!==chinaDay())select(item);
  });
  return key=>{
    $('book').hidden=false;
    select(occasion(key)||book().pick);
  };
}
