import {backdrop,sceneOf,views} from '../scenes.js';
import {occasion,plateURL} from '../catalog.js';
import {develop,pigmentsReady} from '../gallery/atmosphere.js';
import {background,colors,theme,themes} from './design.js';

// CSS custom properties can be consumed in a stylesheet one folder below the page.
const landscape=view=>'url("'+new URL(backdrop(view),document.baseURI).href+'")';

// Keep native select behaviour, including type-ahead and the system picker on older phones.
export function decorateField(input,key){
  if(key!=='view'&&key!=='palette')return;
  const sample=(id,n)=>key==='view'?landscape(views[n-1]||sceneOf(id).view):colors[n];
  for(const option of input.options){
    if(key==='view'&&!option.index)continue;
    option.style.setProperty('--sample',sample(null,option.index));
  }
  let previous;
  return id=>{
    const state=key==='view'?id+':'+input.selectedIndex:input.selectedIndex;
    if(state===previous)return;
    previous=state;
    if(key==='view')input.options[0].style.setProperty('--sample',sample(id,0));
    input.style.setProperty('--sample',sample(id,input.selectedIndex));
  };
}

// Only the visible prints need their light. Reuse them while the sender edits this card.
// The queue contains public artwork and preset values only, never photos or writing.
function previews(samples){
  let current,waiting=false;
  const pending=new Map();
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      const i=Number(target.dataset.theme);
      if(!isIntersecting){pending.delete(target);continue;}
      const card={id:current,motion:'live',design:theme({id:current},i)};
      const canvas=target.firstChild;
      canvas.style.backgroundImage=i?landscape(background(card)):'url("'+plateURL(occasion(current))+'")';
      canvas.style.setProperty('--wash',colors[card.design.palette]);
      pending.set(target,card);
    }
    schedule();
  },{root:samples[0].parentElement,rootMargin:'0px 12%'});
  function schedule(){
    if(waiting||!pending.size)return;
    waiting=true;
    pigmentsReady().then(()=>requestAnimationFrame(draw));
  }
  function draw(){
    waiting=false;
    const start=performance.now();
    for(const [button,card] of pending){
      pending.delete(button);
      observer.unobserve(button);
      const canvas=button.firstChild;
      const rect={w:canvas.width,h:canvas.height,miniature:button!==samples[0]};
      develop(canvas.getContext('2d'),rect,card,2.2,-1,[],rect.miniature);
      if(performance.now()-start>=3)break;
    }
    schedule();
  }
  return id=>{
    observer.disconnect();
    pending.clear();
    for(const button of samples){
      const canvas=button.firstChild;
      if(current&&canvas.style.backgroundImage){
        canvas.style.removeProperty('background-image');
        canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
      }
      observer.observe(button);
    }
    current=id;
  };
}

export function createChooser($,choose){
  const drawer=$('studio-scene'),rail=document.createElement('div');
  rail.id=rail.className='scene-samples';
  rail.setAttribute('role','group');
  rail.setAttribute('aria-label','布景小样');
  const header=$('look-name').parentElement;
  header.parentElement.after(rail);
  const position=header.querySelector('small');
  const all=document.createElement('button');
  all.id='look-all';all.setAttribute('aria-controls',rail.id);
  header.parentElement.prepend(header);
  header.after(all);
  let current,selected,expanded=false,anchor=0,frame;
  const samples=themes.map(([label],i)=>{
    const button=document.createElement('button'),canvas=document.createElement('canvas');
    canvas.width=i?264:480;canvas.height=i?176:320;canvas.setAttribute('aria-hidden','true');
    button.dataset.theme=i;
    button.setAttribute('aria-pressed','false');button.tabIndex=-1;
    button.append(canvas,document.createTextNode(label));
    button.onclick=()=>choose(i);
    rail.append(button);
    return button;
  });
  const illustrate=previews(samples);
  new ResizeObserver(()=>{if(current&&rail.clientWidth)reveal();}).observe(rail);
  // Keep neighbouring samples under the finger. Scroll just enough when crossing an edge.
  function reveal(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      const button=samples[anchor];
      if(!rail.clientWidth)return;
      if(expanded){
        const top=button.offsetTop-6,bottom=button.offsetTop+button.offsetHeight+4;
        if(top<rail.scrollTop)rail.scrollTop=top;
        else if(bottom>rail.scrollTop+rail.clientHeight)rail.scrollTop=bottom-rail.clientHeight;
      }else{
        const left=button.offsetLeft-4,right=button.offsetLeft+button.offsetWidth+4;
        if(left<rail.scrollLeft)rail.scrollLeft=left;
        else if(right>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=right-rail.clientWidth;
      }
    });
  }
  function spread(on){
    expanded=on;
    if(on)drawer.style.setProperty('--album-height',drawer.clientHeight+'px');
    else drawer.style.removeProperty('--album-height');
    drawer.toggleAttribute('data-album',on);
    all.setAttribute('aria-expanded',on);
    all.setAttribute('aria-label',on?'收起布景小样':'查看全部'+samples.length+'套布景');
    all.textContent=on?'收起':'全部';
    if(current)reveal();
  }
  spread(false);
  all.onclick=()=>spread(!expanded);
  drawer.addEventListener('keydown',e=>{
    if(!expanded||e.key!=='Escape')return;
    e.stopPropagation();e.preventDefault();
    spread(false);all.focus({preventScroll:true});
  });
  // The original print spans two rows. Use the nearest edge in the chosen direction.
  function vertical(i,down){
    const a=samples[i];
    let nearest=i,distance=Infinity;
    for(const [j,b] of samples.entries()){
      const [upper,lower]=down?[a,b]:[b,a];
      const gap=lower.offsetTop-upper.offsetTop-upper.offsetHeight;
      if(gap<0)continue;
      const dx=a.offsetLeft-b.offsetLeft+(a.offsetWidth-b.offsetWidth)/2;
      const d=Math.hypot(dx,gap);
      if(d<distance){distance=d;nearest=j;}
    }
    return nearest;
  }
  rail.onkeydown=e=>{
    const i=samples.indexOf(e.target),last=samples.length-1;
    if(i<0||e.altKey||e.ctrlKey||e.metaKey)return;
    let to={ArrowLeft:i?i-1:last,ArrowRight:i<last?i+1:0,Home:0,End:last}[e.key];
    if(expanded&&(e.key==='ArrowUp'||e.key==='ArrowDown'))to=vertical(i,e.key==='ArrowDown');
    if(to===undefined)return;
    e.preventDefault();samples[to].focus({preventScroll:true});choose(to);
  };
  return (id,index,entering=false)=>{
    const changed=current!==id;
    if(!changed&&selected===index&&!entering)return;
    if(expanded&&(changed||entering))spread(false);
    if(changed){current=id;illustrate(id);}
    position.textContent=index<0?'共 '+samples.length+' 套':(index+1)+' / '+samples.length;
    samples[selected]?.setAttribute('aria-pressed',false);
    samples[anchor].tabIndex=-1;
    if(index>=0)anchor=index;
    else if(changed)anchor=0;
    samples[anchor].tabIndex=0;
    samples[index]?.setAttribute('aria-pressed',true);
    selected=index;
    if(index>=0||changed||entering)reveal();
  };
}
