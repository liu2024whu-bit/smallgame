import {setPaper} from './sky/daylight.js';
import {lightVerse} from './sky/verses.js';
import {onSwipe} from './swipe.js';
import {sections,occasion} from './catalog.js';
import {tone} from './sky/view.js';
import {signTitle} from './sky/title.js';
import {chinaDay} from './calendar.js';
import {makeEdition} from './edition.js';
import {createFinder,proofStyle,whenText} from './finder.js';

const $=id=>document.getElementById(id);
// The first step is a place to go. Save the little action for the scene.
const door={
  newyear:'去江边',laba:'去喝碗粥',eve:'回家吃饭',spring:'去点小羊灯',
  valentine:'进花店',lantern:'逛灯市','start-spring':'去看梅花','little-year':'去窗边',
  'womens-day':'偷个闲',arbor:'看看新叶',equinox:'去看花',qingming:'沿河走走',
  reading:'翻开书','mothers-day':'回家看看',labour:'去码头',youth:'去球场','dragon-head':'去放风筝',
  may20:'进放映厅','childrens-day':'去操场','dragon-boat':'去看龙舟','fathers-day':'听会儿广播',
  solstice:'去听风铃',qixi:'去桥边','start-summer':'去挂彩蛋','minor-heat':'去乘凉',
  'teachers-day':'去看老师','mid-autumn':'去赏月',autumn:'捡片银杏叶',national:'去长城',
  chongyang:'登高去',halloween:'敲敲门','start-autumn':'沿田埂走','white-dew':'去河边',
  'start-winter':'往窗外看',thanks:'去厨房','winter-solstice':'吃汤圆','christmas-eve':'去窗前',
  christmas:'点亮树梢','year-end':'去湖边倒数','heavy-snow':'去看雪',hello:'去路口',
  birthday:'去许愿',meeting:'翻开旧本子',graduation:'回教室',exam:'找找好运',
  journey:'去送行',ordinary:'去小店看看',goodnight:'去看月亮'
};
// A single detail from the watercolour sheet marks the way in.
const leaves=[9,2,12,5,15,11];
const motif={christmas:15,newyear:12,valentine:1,'mid-autumn':3,solstice:7,
  birthday:15,qixi:10,may20:1,'minor-heat':7,national:6,ordinary:14,reading:0,
  'dragon-boat':7,arbor:4,'dragon-head':13,meeting:5,exam:4,goodnight:15,journey:12};
export function createFolio(enter,theatre){
  const last=new Map(),list=$('list'),tabs=$('tabs'),frame=$('picture');
  const page=$('book'),motion=matchMedia('(prefers-reduced-motion:no-preference)');
  let item,edition,turn;
  const heading=$('name');
  function turnPage(step){
    turn?.cancel();
    if(!step||!motion.matches||!frame.animate)return;
    turn=page.querySelector('.season-title').animate([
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
    setPaper(page,next);
    const [night,middle]=tone(next.id),petal=motif[next.id]??leaves[index];
    page.style.setProperty('--night',night);
    page.style.setProperty('--middle',middle);
    page.style.setProperty('--petal',(petal%4*100/3)+'% '+(Math.floor(petal/4)*100/3)+'%');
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
    const verse=lightVerse(next);
    if(next.name===verse.title&&!stamp)$('date').replaceChildren();
    else if(stamp){
      const when=document.createElement('time');
      when.textContent=stamp;
      const {year,dates}=chapter.info.get(next.id);
      if(dates.length===1)when.dateTime=year+'-'+dates[0].slice(0,2)+'-'+dates[0].slice(-2);
      $('date').replaceChildren(day,when);
    }else $('date').replaceChildren(day);
    heading.replaceChildren(...Array.from(verse.title,ch=>{
      const brush=document.createElement('span');
      brush.textContent=ch;return brush;
    }));
    signTitle(heading);
    $('name').classList.toggle('long-title',verse.title.length>=6);
    $('sample').textContent=next.caption;
    $('enter-day').textContent=door[next.id]||'走进画里';
    frame.setAttribute('aria-label','走进'+next.name+' · '+verse.title);
    proofStyle(page,next.id);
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
