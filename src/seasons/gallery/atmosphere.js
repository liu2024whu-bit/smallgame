import {createCover} from '../sky/cover.js';
import {hasStage} from '../sky/view.js';
import {createStage} from '../sky/stage.js';
import {intervals,surfacePixels} from './frames.js';
import {atlasPath,layer} from './pigment.js';
import {sceneOf,strength,backdrop} from '../scenes.js';
import {picture,surrounds} from './paintings.js';
import {seasonal} from './seasonal.js';
import {defaults,background,inPicture,timeRate} from '../studio/design.js';
import {drawPendants} from '../photos/pendants.js';
import {tint} from './wash.js';
import {scenery,writing as lettering} from './light.js';
import {sequence} from './score.js';
import {shell} from './pyrotechnics.js';
import {gather} from './developing.js';
import {afterglow} from './afterglow.js';
import {procession} from './procession.js';
import {imageAt} from '../photos.js';

import {responses} from './responses.js';
export {responses};
const {min}=Math;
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
  p.margin=!!rect.margin;
  tint(ctx,p.w,600,look.vignette);
  if(motion){
    const render=outside?surrounds:picture;
    const cue=beat<0?-1:beat*rate;
    const full=!outside&&!sealed&&!p.miniature&&card.motion!=='soft';
    if(full&&card.motion==='ink')gather(p,image,beat,scene);
    const shots=card.id==='year-end'&&card.salvo&&!outside&&!sealed&&beat>=0?sequence(card.salvo,0):null;
    const personal=shots&&beat<shots.at(-1).at+2.5;
    render(p,personal?{...scene,personal}:scene,speed,card.motion!=='soft',cue);
    if(full&&!personal){
      afterglow(p,scene,speed,cue);
      if(cue>0&&cue<3.9)procession(p,scene,speed,cue);
    }
    scenery(p,speed,outside);
    if(personal){
      for(const {x,y,at,hue} of shots)shell(p,.045+x*.91,.053+y*.408,beat-at,hue,87,.641);
    }
    if(touches.length)responses(p,scene,t,touches,outside);
  }
  if(!outside&&!sealed){
    lettering(p,card,t,beat,photos);
    if(photos.length&&inPicture(card))drawPendants(p,card,photos,t);
  }
  ctx.restore();
}
function render(surface,card,time,beat,events,outer,photos,sealed,image,small){
  const ctx=surface.getContext('2d'),{width:w,height:h}=surface;
  if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  if(card)develop(ctx,{w,h,margin:outer&&document.body.classList.contains('at-window')},card,time,beat,events,outer,photos,sealed,image,small);
}
// Only one animation clock is alive. Reflow, preview, navigation and visibility
// changes don't allocate an extra loop, and motion preferences also apply on arrival.
export function createTheatre($,radio){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const spread=$('book-light'),inside=$('ink-light'),outside=$('air');
  let card,book=false,frame=0,visible=true,time=0,now=0,opened=-1,paused=false,lastTrail=0;
  let photos=[],tip;
  let onStage=false,overlay=inside,events=[],ripples=[],seen=true,writing=false;
  const replay=$('replay');
  replay.textContent='↻';replay.title='重放画里的动效';
  replay.setAttribute('aria-label',replay.title);
  const sky=$('landscape');
  const pause=$('pause');
  const stage=createStage($,()=>invalidate(true),radio);
  let passage,reverse;
  const cover=createCover($('book'),$('book-paper'),invalidate);
  const touchScreen=matchMedia('(pointer:coarse), (max-width:850px)');
  const art=$('art'),plate=$('illustration'),sheet=$('print-sheet');
  let previousAir=0,dirty=false,airDirty=false,zoom=1;
  function setZoom(value){
    zoom=value;fit(inside);
  }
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
      surface===outside&&!stage.active(),touchScreen.matches,surface===inside?zoom:1);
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
    const lights=!book&&stage.active();
    const [every,ambient]=intervals(book,card.motion==='soft',small,writing,seen||lights,ripples.length);
    if(!dirty&&ms-now<every){queue();return;}
    if(now&&moving)time+=min(.1,(ms-now)/1000);
    now=ms;
    const beat=opened<0?-1:time-opened;
    if(events.length)events=events.filter(e=>time<e.time+e.life);
    const copy=paused&&reduce.matches?{...card,motion:'still'}:card;
    if(lights){
      if(moving)radio.advance(beat);
      stage.draw(card,time,beat,photos,atlas,small,!moving,paused&&reduce.matches);
    }else if(seen&&book&&hasStage(card.id)){
      cover.draw(overlay,card,time,atlas,small,!moving);
    }else if(seen){
      if(book)cover.festive(overlay,card);
      render(overlay,copy,time,beat,events,book,photos,!book&&sheet.classList.contains('sealed'),plate,small);
    }
    if(!lights&&!book&&!gallery&&(airDirty||moving&&ms-previousAir>=ambient)){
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
    if((stage.active()||card.motion!=='still')&&!atlas)pigmentsReady().then(()=>invalidate(true));
    invalidate(true);
  }
  function controls(){
    const sealed=$('print-sheet').classList.contains('sealed');
    $('projection').hidden=book||!card||stage.active()||!$('editor').hidden||sealed&&card?.motion==='still'&&!card?.tune;
    pause.hidden=card?.motion==='still';
    art.dataset.live=String(!paused&&card?.motion!=='still');
    pause.title=paused?'播放动效':'暂停动效';
    pause.textContent=paused?'▶':'❙❙';
    pause.dataset.paused=String(paused);
    pause.setAttribute('aria-label',pause.title);
    replay.hidden=book||!card||card.motion==='still'||paused||$('print-sheet').classList.contains('sealed');
  }
  function enter(id){
    passage=book&&cover.take(id,time,$('book').clientHeight);
  }
  function play(next,inBook=false,frames=[]){
    photos=frames;
    const editing=!$('editor').hidden;
    const same=card?.id===next.id&&inBook===book&&onStage===stage.active()&&
      (onStage||editing===writing);
    onStage=stage.active();
    writing=editing;
    card=next;book=inBook;
    if(!same){
      const carry=onStage&&passage?.id===next.id&&!next.design?.view?passage:null;
      passage=null;
      const back=book&&reverse?.id===next.id&&!reduce.matches?reverse:null;
      reverse=null;
      if(carry)stage.continueFrom(carry);
      time=carry?.time??back?.at??0;opened=-1;paused=reduce.matches;lastTrail=-1;now=0;
      observer.disconnect();sizing.disconnect();
      overlay=book?spread:inside;
      outside.hidden=sky.hidden=book;
      if(book){cover.open(card,back);document.body.removeAttribute('data-view');}
      else sizing.observe(outside);
      seen=true;
      observer.observe(overlay);sizing.observe(overlay);
    }
    events=[];ripples=[];tip=null;
    if(!book){
      const view=background(card);
      document.body.dataset.view=view;
      const src=backdrop(view);
      if(!onStage&&sky.dataset.src!==src){
        sky.dataset.src=src;
        sky.style.backgroundImage='url("'+src+'")';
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
    reverse=onStage&&card?stage.leave():null;
    if(book)cover.clear();
    render(overlay,null);card=null;photos=[];
    resetView();
  }
  function resetView(){
    $('projection').hidden=true;outside.hidden=sky.hidden=true;
    document.body.removeAttribute('data-view');
  }
  function bloom(){
    // The full scene takes over the object animation. Retain the fingertip
    // flash, moving trail and any path chosen in the editor.
    if(card&&seasonal(card.id)&&!defaults(card).path){
      for(const event of events)if(!event.hand)event.contact=true;
    }
    opened=time;controls();resume();
  }
  function touch(x,y,hand=false){
    if(!card||card.motion==='still'||paused||book)return;
    let dx=0,dy=0;
    if(hand){
      if(time-lastTrail<.031)return;
      if(tip&&time-lastTrail<.158){
        const distance=Math.hypot(x-tip.x,y-tip.y);
        if(distance<.003)return;
        if(distance<.24){dx=x-tip.x;dy=y-tip.y;}
      }
      lastTrail=time;tip={x,y};
    }
    // Bound simultaneous fireworks separately from the short trail.
    if(!hand){
      const discrete=events.filter(e=>!e.hand);
      if(discrete.length>=3)events.splice(events.indexOf(discrete[0]),1);
    }
    // Long strokes must not cancel a recent launch.
    if(hand&&events.length>=19){
      const old=events.findIndex(e=>e.hand);
      if(old!==-1)events.splice(old,1);
    }
    events.push({x,y,time,hand,dx,dy,life:hand?.57:2.13});
  }
  function position(e){
    const rect=art.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
  }
  art.addEventListener('pointermove',e=>{
    if(!e.isPrimary||book||!card||paused||card.motion==='still'||time-lastTrail<.031)return;
    if(e.buttons&&!$('gallery-window').hidden||art.classList.contains('searching')||art.classList.contains('arranging'))return;
    touch(...position(e),true);
  },{passive:true});
  art.addEventListener('pointerleave',()=>{tip=null;});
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
  pause.onclick=()=>{paused=!paused;if(paused)radio.silence();controls();resume();};
  replay.onclick=()=>{time=0;events=[];ripples=[];lastTrail=-1;tip=null;bloom();};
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
  return {play,enter,stop,bloom,touch,showFrame,controls,resume,setZoom,stage,
    get time(){return time;},get paused(){return paused;},
    snapshot(){return {time,beat:opened<0?-1:time-opened,events:[...events]};}};

}
