import {intervals,surfacePixels} from './frames.js';
import {atlasPath,layer,motif,fade,seed,tau} from './pigment.js';
import {sceneOf,strength,backdrop} from '../scenes.js';
import {picture,surrounds} from './paintings.js';
import {defaults,background,inPicture,timeRate} from '../studio/design.js';
import {drawPendants} from '../photos/pendants.js';
import {scenery,tint,writing as lettering} from './light.js';
import {gather} from './developing.js';
import {imageAt} from '../photos.js';

const {min,sin,cos}=Math;
let atlas,loading;
export function pigmentsReady(){
  return loading??=imageAt(atlasPath).then(img=>atlas=img,()=>{loading=null;});
}
// Share the same painted light between the physical page, take-home image and film.
export function develop(ctx,rect,card,t,beat=-1,touches=[],outside=false,photos=[],sealed=false,image,small=false){
  const {x=0,y=0,w,h}=rect,look=defaults(card),motion=strength(card.motion);
  const source=sceneOf(card.id);
  const scene=outside?{...source,view:background(card)}:source;
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  const rate=timeRate(card);
  const speed=t*rate;
  const p=layer(ctx,w,h,atlas,(motion||1)*[.59,1,1.36][look.glow],look,speed,small);
  p.miniature=!!rect.miniature;
  tint(p);
  if(motion){
    const render=outside?surrounds:picture;
    if(card.motion==='ink'&&!outside&&!sealed)gather(p,image,beat);
    render(p,scene,speed,card.motion!=='soft',beat<0?-1:beat*rate);
    scenery(p,speed,outside);
    if(touches.length)responses(p,scene,t,touches,outside);
  }
  if(!outside&&!sealed){
    lettering(p,card,t,beat,photos);
    if(photos.length&&inPicture(card))drawPendants(p,card,photos,t);
  }
  ctx.restore();
}
function responses(p,source,t,touches,outside){
  const {path,spark,wind}=p.look;
  const scene=path?{kind:['','firework','lantern','butterfly','flower','flight'][path]}:source;
  for(const event of touches){
    const u=(t-event.time)/event.life;
    if(u<0||u>=1)continue;
    const {x,y,hand}=event;
    if(scene.kind==='rain'&&!hand){
      p.wave(x,y,96,u,4);
      continue;
    }
    if(outside&&['bridge','moon'].includes(scene.kind)&&y>.57){
      const dx=x+.029*sin(u*2.6),dy=y-.065*u;
      p.point(0,dx,dy,137,fade(u)*.57,1,1);
      p.object(motif.lotus,dx,dy,66-24*u,.062*sin(u*6),fade(u));
      p.wave(dx,dy+.033,67,u,0);
      continue;
    }
    if(!hand){
      if(['firework','candles','tree'].includes(scene.kind)){
        p.burst(x,y,u,165,[1,0,2,6,4],67);
      }else if(['rose','flower','ginkgo','maple','moon','leaf','gold'].includes(scene.kind)){
        const shape={rose:1,flower:0,ginkgo:5,maple:6,moon:3,leaf:4,gold:3}[scene.kind];
        for(let i=0;i<10;i++){
          const a=i*2.399;
          const d=(96+seed(i)*108)*Math.sqrt(u);
          p.object(shape,x+cos(a)*d/p.w,y+(sin(a)*d+u*u*162)/600,15+seed(i)*23,a+u*5,fade(u));
        }
      }else if(scene.kind==='lantern'){
        p.object(motif.sky,x+.034*sin(u*5)+[0,-.16,.16][wind]*u,y-u*.53,91-54*u,.06*sin(9*u),fade(u));
      }else if(scene.kind==='butterfly'){
        p.object(motif.blue,x+.12*sin(5*u),y-.44*u,85-37*u,.37*cos(5*u),fade(u),.56+.42*sin(43*u));
      }else if(scene.kind==='flight'){
        const direction=wind===1?-1:1;
        p.object(motif.plane,x+direction*u*.63,y-.39*u-.11*sin(5*u),95-52*u,direction*(.14-.48*cos(5*u)),fade(u),direction);
      }else{
        p.wave(x,y,126,u,0);
      }
    }
    if(spark===1||spark===2){
      p.object(spark===1?motif.blush:motif.gold,x+.062*u*sin(x*18),y+.068*u,26-9*u,u*5,fade(u));
    }
    const n=hand?(p.small?4:6):28;
    for(let i=0;i<n;i++){
      const r=(hand?44:132)*Math.sqrt(u)*(.4+.7*seed(i));
      const a=i*tau*.618+u*.53;
      const px=x+cos(a)*r/p.w,py=y+(sin(a)*r-u*33)/600;
      if(spark===3&&i===1)p.star(2,px,py,32,1-u);
      p.point(spark===2?0:spark===3?2:[0,4,2,6][i%4],px,py,(spark===4?32:hand?13:17)*(1-u*.69),1-u,1,spark===4?1:0);
    }
  }
}
function render(surface,card,time,beat,events,outer,photos,sealed,image,small){
  const ctx=surface.getContext('2d'),{width:w,height:h}=surface;
  if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  if(card)develop(ctx,{w,h},card,time,beat,events,outer,photos,sealed,image,small);
}
// Only one animation clock is alive. Reflow, preview, navigation and visibility
// changes don't allocate an extra loop, and motion preferences also apply on arrival.
export function createTheatre($){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const spread=$('book-light'),inside=$('ink-light'),outside=$('air');
  let card,book=false,frame=0,visible=true,time=0,now=0,opened=-1,paused=false,lastTrail=0;
  let photos=[];
  let overlay=inside,events=[],ripples=[],seen=true,writing=false;
  const replay=$('replay');
  replay.textContent='↻';replay.title='重放画里的动效';
  replay.setAttribute('aria-label',replay.title);
  const sky=$('landscape');
  const pause=$('pause');
  const touchScreen=matchMedia('(pointer:coarse), (max-width:850px)');
  const art=$('art'),plate=$('illustration'),sheet=$('print-sheet');
  let previousAir=0,dirty=false,airDirty=false;
  const active=()=>card&&!document.hidden&&visible;
  function queue(){
    if(!frame&&active())frame=requestAnimationFrame(draw);
  }
  function invalidate(air=false){
    dirty=true;
    if(air)airDirty=true;
    queue();
  }
  function fit(surface){
    const [w,h]=surfacePixels(surface.clientWidth,surface.clientHeight,devicePixelRatio,
      surface===outside,touchScreen.matches);
    if(!w||!h||w===surface.width&&h===surface.height)return;
    surface.width=w;surface.height=h;
    invalidate(surface===outside);
  }
  const observer=new IntersectionObserver(changes=>{
    for(const change of changes)if(change.target===overlay){
      seen=change.isIntersecting;
      if(seen)invalidate();
    }
  });
  const sizing=new ResizeObserver(entries=>{
    for(const {target} of entries)if(target===overlay||!book&&target===outside)fit(target);
  });
  function draw(ms){
    frame=0;
    if(!active())return;
    const moving=!paused&&card.motion!=='still';
    const small=touchScreen.matches;
    const gallery=document.body.classList.contains('in-gallery');
    const [every,ambient]=intervals(book,card.motion==='soft',small,writing,seen,ripples.length);
    if(!dirty&&ms-now<every){queue();return;}
    if(now&&moving)time+=min(.1,(ms-now)/1000);
    now=ms;
    const beat=opened<0?-1:time-opened;
    if(events.length)events=events.filter(e=>time<e.time+e.life);
    const copy=paused&&reduce.matches?{...card,motion:'still'}:card;
    if(seen)render(overlay,copy,time,beat,events,false,photos,!book&&sheet.classList.contains('sealed'),plate,small);
    if(!book&&!gallery&&(airDirty||moving&&ms-previousAir>=ambient)){
      if(ripples.length)ripples=ripples.filter(e=>time<e.time+e.life);
      render(outside,copy,time,beat,ripples,true,[],false,null,small);
      previousAir=ms;airDirty=false;
    }
    dirty=false;
    if(moving&&(seen||!book&&!gallery))queue();
  }
  function resume(){
    now=0;
    if(!active()){
      cancelAnimationFrame(frame);frame=0;
      return;
    }
    if(card.motion!=='still'&&!atlas)pigmentsReady();
    invalidate(true);
  }
  function controls(){
    const sealed=$('print-sheet').classList.contains('sealed');
    $('projection').hidden=book||!card||!$('editor').hidden||sealed&&card?.motion==='still'&&!card?.tune;
    pause.hidden=card?.motion==='still';
    art.dataset.live=String(!paused&&card?.motion!=='still');
    pause.title=paused?'播放动效':'暂停动效';
    pause.textContent=paused?'▶':'❙❙';
    pause.dataset.paused=String(paused);
    pause.setAttribute('aria-label',pause.title);
    replay.hidden=book||!card||card.motion==='still'||paused||$('print-sheet').classList.contains('sealed');
  }
  function play(next,inBook=false,frames=[]){
    photos=frames;
    const editing=!$('editor').hidden;
    const same=card?.id===next.id&&inBook===book&&editing===writing;
    writing=editing;
    card=next;book=inBook;
    if(!same){
      time=0;opened=-1;paused=reduce.matches;lastTrail=-1;now=0;
      observer.disconnect();sizing.disconnect();
      overlay=book?spread:inside;
      outside.hidden=sky.hidden=book;
      if(book)document.body.removeAttribute('data-view');
      else sizing.observe(outside);
      seen=true;
      observer.observe(overlay);sizing.observe(overlay);
    }
    events=[];ripples=[];
    if(!book){
      const view=background(card);
      if(document.body.dataset.view!==view){
        document.body.dataset.view=view;
        sky.style.backgroundImage='url("'+backdrop(view)+'")';
      }
    }
    controls();
    if(!same){
      fit(overlay);
      if(!book)fit(outside);
    }
    resume();
  }
  function stop(){
    observer.disconnect();sizing.disconnect();cancelAnimationFrame(frame);frame=0;
    render(overlay,null);card=null;photos=[];
    resetView();
  }
  function resetView(){
    $('projection').hidden=true;outside.hidden=sky.hidden=true;
    document.body.removeAttribute('data-view');
  }
  function bloom(){
    opened=time;controls();resume();
  }
  function touch(x,y,hand=false){
    if(!card||card.motion==='still'||paused||book)return;
    if(hand&&time-lastTrail<.041)return;
    if(hand)lastTrail=time;
    // Bound simultaneous fireworks separately from the short trail.
    if(!hand){
      const discrete=events.filter(e=>!e.hand);
      if(discrete.length>=3)events.splice(events.indexOf(discrete[0]),1);
    }
    events=events.slice(hand?-14:-9);
    events.push({x,y,time,hand,life:hand?.71:2.13});
  }
  function position(e){
    const rect=art.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
  }
  art.addEventListener('pointermove',e=>{
    if(!e.isPrimary||book||!card||paused||card.motion==='still'||time-lastTrail<.041)return;
    if(e.buttons&&!$('gallery-window').hidden||art.classList.contains('searching'))return;
    touch(...position(e),true);
  },{passive:true});
  art.addEventListener('click',e=>{
    if(e.target===art)touch(...position(e));
  });
  document.addEventListener('click',e=>{
    if(book||!card||paused||writing||!visible||!$('gallery-window').hidden||card.motion==='still'||!e.isTrusted)return;
    if(e.target.closest('#print-sheet,#projection,#reader-tools,button,a,dialog'))return;
    const r=outside.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    ripples=ripples.filter(e=>Math.hypot((e.x-x)*r.width,(e.y-y)*r.height)>52).slice(-2);
    ripples.push({time,life:3.7,x,y});
  });
  pause.onclick=()=>{paused=!paused;controls();resume();};
  replay.onclick=()=>{time=0;events=[];ripples=[];lastTrail=-1;bloom();};
  reduce.addEventListener('change',()=>{
    paused=reduce.matches;
    controls();resume();
  });
  document.addEventListener('visibilitychange',resume);
  document.addEventListener('toggle',()=>{
    const ready=!document.querySelector('dialog[open]');
    if(visible!==ready){visible=ready;resume();}
  },true);
  function showFrame(){
    if(card&&!book)invalidate();
  }
  return {play,stop,bloom,touch,showFrame,controls,resume,
    get time(){return time;},get paused(){return paused;},
    snapshot(){return {time,beat:opened<0?-1:time-opened,events:[...events]};}};

}
