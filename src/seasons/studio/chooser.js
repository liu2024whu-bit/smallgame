import {backdrop,sceneOf,views} from '../scenes.js';
import {occasion,plateURL} from '../catalog.js';
import {develop,pigmentsReady} from '../gallery/atmosphere.js';
import {lightName} from '../sky/verses.js';
import {frameFor,ground,skyImage,vapour} from '../sky/view.js';
import {pigments} from '../sky/plates.js';
import {renderSky} from '../sky/draw.js';
import {colors} from './design.js';
import {looksFor,studyDesign} from './studies.js';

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

// Each small frame looks into the same painting. Its crop is applied to the
// light canvas as well as the image, so a lamp stays on its actual wick.
function viewfinder(button,card){
  const canvas=button.firstChild,i=Number(button.dataset.theme);
  const {x,y}=looksFor(card.id)[i];
  const quick=button.parentElement.id==='quick-looks';
  const zoom=i?(quick?1.46:2):1;
  const horizontal=zoom*1.5*canvas.height/canvas.width;
  const offset=(v,scale)=>i?Math.min(1,Math.max(0,(v*scale-.5)/(scale-1))):.5;
  const ox=offset(x,horizontal),oy=offset(y,zoom);
  canvas.style.backgroundImage='url("'+plateURL(occasion(card.id))+'")';
  canvas.style.backgroundSize='auto '+zoom*100+'%';
  canvas.style.backgroundPosition=ox*100+'% '+oy*100+'%';
  canvas.style.setProperty('--wash',colors[card.design.palette]);
  return {x:ox*canvas.width*(1-horizontal),y:oy*canvas.height*(1-zoom),
    w:canvas.width*horizontal,h:canvas.height*zoom,miniature:quick};
}

export function previews(rail){
  let current,waiting=false,lights=false,ink=false,version=0;
  const pending=new Map();
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting){pending.delete(target);continue;}
      const i=Number(target.dataset.theme),ticket=version;
      const card={id:current,motion:ink?'ink':'live',design:studyDesign({id:current},i)};
      if(!lights)pending.set(target,{card,rect:viewfinder(target,card)});
      else Promise.all([skyImage(card),vapour(),pigments(card.id)]).then(([paper,haze,art])=>{
        if(ticket!==version||!lights||current!==card.id||!target.isConnected)return;
        pending.set(target,{card,paper,haze,art});
        schedule();
      });
    }
    schedule();
  },{root:rail,rootMargin:'0px 12%'});
  function schedule(){
    if(waiting||!pending.size)return;
    waiting=true;
    pigmentsReady().then(atlas=>requestAnimationFrame(()=>draw(atlas)));
  }
  function draw(atlas){
    waiting=false;
    const start=performance.now();
    for(const [button,{card,rect,paper,haze,art}] of pending){
      pending.delete(button);
      observer.unobserve(button);
      const {width:w,height:h}=button.firstChild,ctx=button.firstChild.getContext('2d');
      if(rect)develop(ctx,rect,card,2.2);
      else{
        const view=frameFor(w,h,false,true);
        ground(ctx,w,h,card,paper,view,haze);
        renderSky(ctx,w,h,card,3.4,{atlas,art,view,small:true,live:true,painted:!!paper,print:true});
      }
      if(performance.now()-start>=3)break;
    }
    schedule();
  }
  return (id,showLights=false,onlyStars=false)=>{
    version++;lights=showLights;ink=onlyStars;
    observer.disconnect();observer.takeRecords();
    pending.clear();
    current=id;
    for(const button of rail.children)observer.observe(button);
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
  let current,selected,kind,ink,expanded=false,anchor=0,frame;
  let samples=[];
  const illustrate=previews(rail);
  function populate(id){
    samples=looksFor(id).map(({name},i)=>{
      const button=document.createElement('button'),canvas=document.createElement('canvas');
      canvas.width=i?264:720;canvas.height=i?176:480;canvas.setAttribute('aria-hidden','true');
      button.dataset.theme=i;
      button.setAttribute('aria-pressed','false');button.tabIndex=-1;
      button.append(canvas,document.createTextNode(kind==='lights'?lightName(id,i,name):name));
      button.onclick=()=>choose(i);
      return button;
    });
    rail.replaceChildren(...samples);
    rail.scrollLeft=rail.scrollTop=0;
    anchor=0;
    illustrate(id,kind==='lights',ink);
  }
  new ResizeObserver(()=>{if(current&&rail.clientWidth)reveal();}).observe(rail);
  // Keep neighbouring samples under the finger. Scroll just enough when crossing an edge.
  function reveal(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      const button=samples[anchor];
      if(!rail.clientWidth)return;
      if(expanded){
        const top=button.offsetTop-6,bottom=button.offsetTop+button.offsetHeight+4;
        if(top<rail.scrollTop||button.offsetHeight+10>=rail.clientHeight)rail.scrollTop=Math.max(0,top);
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
    // Keep the selected painting in view when the sheet changes shape.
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
  return (id,index,entering=false,onlyStars=false)=>{
    const active=$('studio').dataset.stage;
    const changed=current!==id||active!==kind||ink!==onlyStars;
    kind=active;ink=onlyStars;
    if(!changed&&selected===index&&!entering)return;
    if(changed){current=id;populate(id);}
    if(changed||expanded&&entering)spread(false);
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
