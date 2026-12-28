import {onSwipe} from './swipe.js';
import {sections,occasion,plateURL} from './catalog.js';
import {chinaDay} from './calendar.js';
import {makeEdition} from './edition.js';
import {createFinder,proofStyle} from './finder.js';

const $=id=>document.getElementById(id);
const door={christmas:'去听树上的铃铛',spring:'去点小羊灯','year-end':'去湖边倒数',newyear:'去江边看日出',qixi:'去织鹊桥','mid-autumn':'去赏月',lantern:'去逛灯会'};
export function createFolio(enter,theatre){
  const last=new Map(),list=$('list'),tabs=$('tabs'),photo=$('print'),frame=$('picture');
  let item,edition;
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
  function select(next){
    const chapter=book(),index=next.section;
    item=next;
    last.set(index,next);
    for(const [i,tab] of [...tabs.children].entries())tab.setAttribute('aria-pressed',i===index);
    rows(chapter,index);
    for(const opt of list.children){
      const active=opt.dataset.id===item.id;
      opt.toggleAttribute('aria-current',active);
      if(active){
        opt.setAttribute('aria-current','true');
        list.scrollLeft=opt.offsetLeft-(list.clientWidth-opt.clientWidth)/2;
      }
    }
    const {dates,year}=chapter.info.get(next.id);
    const date=dates[0];
    $('date').textContent=[next.name,date&&year+' 年 '+Number(date.slice(0,2))+' 月 '+Number(date.slice(2))+' 日'].filter(Boolean).join('　·　');
    $('name').textContent=next.title;
    $('sample').textContent=next.caption||next.invitation.first+next.invitation.second;
    $('enter-day').textContent=(door[next.id]||next.invitation.action)+'　›';
    frame.setAttribute('aria-label','走进'+next.name+' · '+next.title);
    proofStyle(frame,next.id);
    if(photo.getAttribute('src')!==plateURL(next)||photo.complete&&!photo.naturalWidth){
      photo.style.opacity=0;
      photo.onload=()=>{if(photo.naturalWidth)photo.style.opacity=1;};
      photo.src=plateURL(next);
    }
    theatre.play({id:next.id,motion:'live'},true);
    document.title='四季来信 · 第20圈以前';
  }
  for(const [i,name] of sections.entries()){
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>select(last.get(i)||book().groups[i][0]);
    tabs.append(button);
  }
  function nearby(step){
    const {order}=book(),at=order.indexOf(item);
    select(order[(at+step+order.length)%order.length]);
  }
  $('day-prev').onclick=()=>nearby(-1);
  $('day-next').onclick=()=>nearby(1);
  onSwipe(frame,()=>true,nearby);
  frame.onclick=$('enter-day').onclick=()=>enter(item);
  createFinder($,book,enter);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!$('book').hidden&&edition?.today!==chinaDay())select(item);
  });
  return key=>{
    $('book').hidden=false;
    select(occasion(key)||book().pick);
  };
}
