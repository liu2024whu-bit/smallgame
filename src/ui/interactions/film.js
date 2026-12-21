import {film as rule} from '../../puzzles/film.js';
import {createFilmPlayer,reelPosition} from '../../services/film-player.js';
import {filmPose} from '../../services/film-pose.js';
import {motionAllowed} from '../../services/motion.js';
import {icon} from '../dom.js';
import {filmDetail} from '../puzzles/film.js';

const controllers=new WeakMap();
// Stop on the actual painted pose before the core replaces a configuration.
export const prepareFilmMove=(root,action,next)=>controllers.get(root)?.(action,next);
export function bindFilm(root,progress,{view={},move,changeView,feedback=()=>{}}){
 const abort=new AbortController(),on=(element,type,fn,options={})=>element.addEventListener(type,fn,{...options,signal:abort.signal});
 const field=root.querySelector('.film-workbench');
 if(!field){on(root,'click',event=>{if(event.target.closest('[data-film-unfold]')){changeView({filmOpen:true,filmView:'whole'});feedback('turn');}});return ()=>abort.abort();}
 const button=field.querySelector('[data-film-play]'),seek=field.querySelector('[data-film-seek]');
 const ticks=field.querySelectorAll('[data-film-tick]'),holder=field.querySelector('.film-selected-holder');
 const papers=field.querySelectorAll('.film-stage-papers .film-paper-turn'),petal=field.querySelector('.film-petal'),clips=field.querySelectorAll('[data-film-clip]');
 const mark=id=>{
  clips.forEach(el=>el.classList.toggle('frame-inspecting',Number(el.dataset.filmClip)===id));
  ticks.forEach(el=>el.classList.toggle('playing-strip',Number(el.dataset.filmTick)===id));
  seek.setAttribute('aria-valuetext',id<0?'片头':`第${progress.order.indexOf(id)+1}格，胶片${['Ⅰ','Ⅱ','Ⅲ'][id]}`);
  if(!holder)return;
  // A reel in its leader still has its first strip threaded through the gate.
  const sample=id<0?progress.order[0]:id;
  if(Number(holder.querySelector('[data-film-sample]')?.dataset.filmSample)===sample)return;
  const active=document.activeElement;
  const control=holder.contains(active)?active.dataset.focus:null;
  holder.innerHTML=filmDetail(sample,progress);
  if(control){
   const matching=control.startsWith('film-reverse')?'[data-film-reverse]':`[data-focus="${control}"]:enabled`;
   (holder.querySelector(matching)??holder.querySelector('[data-film-inspect]')).focus({preventScroll:true});
  }
 };
 let previousId=view.filmPlayback?.id??-1;
 mark(previousId);
 const player=createFilmPlayer({initial:view.filmPlayback,
  frame(id,phase){
   const pose=filmPose(id,progress.reverse[id],motionAllowed()?phase:phase<.5?0:1);
   papers.forEach((el,i)=>el.style.transform=`rotateY(${pose.angles[i]}deg)`);
   petal.style.top=`${7+pose.time*68}%`;petal.style.rotate=`${-30+pose.time*90}deg`;
   seek.value=reelPosition(progress.order,id,phase);
   if(id===previousId)return;
   mark(id);
   if(id>=0)feedback('detent');
   previousId=id;
  },
  state(snapshot){
   view.filmPlayback=snapshot;
   const label=snapshot.playing?'停一停':!snapshot.finished&&(snapshot.phase>0||snapshot.index>0)?'接着放':snapshot.frames.length===1?'放这段':'放一遍';
   if(button.textContent!==label)button.innerHTML=icon(snapshot.playing?'pause':'play')+label;
   button.setAttribute('aria-pressed',snapshot.playing);
  }
 });
 const stop=()=>player.pause();
 const change=patch=>{stop();changeView(patch);};
 controllers.set(root,(action,next=rule.move(progress,action))=>{
  const current=stop();
  if(!current.frames.length||action.type&&!['reverse','reorder','shift'].includes(action.type))return;
  const phase=progress.reverse[current.id]!==next.reverse[current.id]?1-current.phase:current.phase;
  const order=current.frames.length===1?[current.id]:current.frames[0]===-1?[-1,...next.order]:next.order;
  player.select(current.id,phase,order);
 });
 on(root,'click',event=>{
  if(Date.now()<Number(root.dataset.suppressUntil??0)&&event.detail!==0)return;
  const b=event.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-film-inspect')){
   const id=Number(b.dataset.filmInspect);
   stop();
   if(field.dataset.filmMode==='clips')changeView({filmView:'movie',filmFromClips:true,filmPreview:id});
   else player.play([id]);
   feedback('turn');
  }
  if(b.hasAttribute('data-film-play')){const s=player.snapshot();if(s.playing)stop();else if(s.frames.length)player.play(s.frames,{resume:!s.finished});else player.play([-1,...progress.order]);}
  if(b.hasAttribute('data-film-start'))player.play([-1,...progress.order]);
  if(b.hasAttribute('data-film-shift')&&!progress.opened){
   const id=Number(field.querySelector('[data-film-sample]')?.dataset.filmSample);
   const index=progress.order.indexOf(id);
   if(index>=0)move({type:'shift',index,direction:Number(b.dataset.filmShift)});
  }
  if(b.hasAttribute('data-film-reverse'))move({type:'reverse',index:Number(b.dataset.filmReverse)});
  if(b.hasAttribute('data-film-face'))move({type:'flip',index:Number(b.dataset.filmFace)});
  if(b.hasAttribute('data-film-submit'))move({type:'submit'});
  if(b.hasAttribute('data-film-view')){change({filmView:b.dataset.filmView,filmFromClips:false});feedback('turn');}
  if(b.hasAttribute('data-film-fold')){change({filmOpen:false});feedback('turn');}
 });
 on(root,'input',event=>{if(event.target===seek)player.seekReel(progress.order,Number(seek.value));});
 on(root,'pointerdown',event=>{if(event.target===seek||event.target.closest('[data-film-clip]'))stop();},{capture:true});
 on(root,'keydown',event=>{
  if(event.target===seek&&['PageUp','PageDown'].includes(event.key)){
   event.preventDefault();
   player.stepStrip(progress.order,event.key==='PageUp'?1:-1);
   return;
  }
  if(!event.altKey||!['ArrowLeft','ArrowRight'].includes(event.key)||progress.opened)return;
  const clip=event.target.closest('[data-film-clip]');if(!clip||clip.closest('[inert]'))return;
  event.preventDefault();const from=progress.order.indexOf(Number(clip.dataset.filmClip)),to=from+(event.key==='ArrowLeft'?-1:1);
  if(to>=0&&to<3)move({type:'reorder',from,to});
 });
 on(window,'blur',stop);on(document,'visibilitychange',()=>{if(document.hidden)stop();});
 const media=matchMedia('(prefers-reduced-motion: reduce)');on(media,'change',()=>{const s=player.snapshot();player.seek(s.phase);});
 // Consume a close-up request only once, even if a later move redraws this view.
 if(Number.isInteger(view.filmPreview)){
  const id=view.filmPreview;
  delete view.filmPreview;
  player.play([id]);
 }else player.pause();
 return ()=>{player.dispose();controllers.delete(root);abort.abort();};
}
