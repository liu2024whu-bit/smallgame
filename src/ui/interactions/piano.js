import {pointerSession,dragGhost} from './pointer.js';
import {motionAllowed} from '../../services/motion.js';
import {bindPianoSong} from '../../services/piano-playback.js';
import {PIANO_KEY_CODES,PIANO_SIZE} from '../../data/piano.js';

function bindKeyTouches(model,sound,options){
 const touches=new Map();
 model.addEventListener('pointerdown',e=>{
  const key=e.target.closest('[data-piano-note]');
  if(!key||e.button!==0||(!e.isPrimary&&e.pointerType!=='touch'))return;
  e.preventDefault();
  key.focus({preventScroll:true});
  key.setPointerCapture(e.pointerId);
  const scale=model.getBoundingClientRect().width/PIANO_SIZE[0];
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,key,step:Math.max(1,10*scale),sliding:false});
  sound(Number(key.dataset.pianoNote));
 },options);
 function sweep(e){
  const finger=touches.get(e.pointerId);
  if(!finger)return;
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y,distance=Math.hypot(dx,dy);
  if(!finger.sliding&&distance<5)return;
  finger.sliding=true;
  // Hit-test the painted, clipped keys in order, even between sparse touch events.
  // Collect the whole stroke before updating the score to avoid forced layout.
  const steps=Math.ceil(distance/finger.step),notes=[];
  for(let i=1;i<=steps;i++){
   const key=document.elementFromPoint(finger.x+dx*i/steps,finger.y+dy*i/steps)?.closest('[data-piano-note]');
   if(!key||key===finger.key||!model.contains(key))continue;
   finger.key=key;
   notes.push(Number(key.dataset.pianoNote));
  }
  finger.x=e.clientX;
  finger.y=e.clientY;
  notes.forEach(sound);
 }
 model.addEventListener('pointermove',sweep,options);
 model.addEventListener('pointerup',e=>{sweep(e);touches.delete(e.pointerId);},options);
 for(const type of ['pointercancel','lostpointercapture'])model.addEventListener(type,e=>touches.delete(e.pointerId),options);
 for(const type of ['blur','resize'])window.addEventListener(type,()=>touches.clear(),options);
}

export function bindPiano(root,{move,solved,play=()=>{},feedback=()=>{},activity,changeView,view={}}){
 const model=root.querySelector('[data-piano-model]');if(!model)return ()=>{};
 const abort=new AbortController(),options={signal:abort.signal};
 const illuminate=note=>{const key=root.querySelector(`[data-piano-note="${note}"] .piano-key-paint`);if(key&&motionAllowed())key.animate([{transform:'scaleY(.98)',filter:'brightness(.9)'},{transform:'scaleY(1)',filter:'none'}],{duration:190,easing:'ease-out'});};
 const sound=note=>{
  // The ninth identical note leaves the eight-note buffer unchanged, but still sounds.
  if(solved||!move({type:'play',note})){
   play(note);
   const message=root.querySelector('[data-piano-feedback]');
   if(message)message.textContent='';
  }
  illuminate(note);
 };
 const song=bindPianoSong(root,play,illuminate);
 const stop=pointerSession(root,{
  pick(e){const source=e.target.closest('[data-piano-fragment]');return source&&!source.disabled?{source,from:Number(source.dataset.pianoSlot)}:null;},
  start(g){const b=g.source.getBoundingClientRect();g.scale=b.width/164;g.ghost=dragGhost(g.source,'piano-leaf-ghost');g.source.classList.add('piano-leaf-held');},
  move(g,e){Object.assign(g.ghost.style,{left:e.clientX+'px',top:e.clientY+'px',transform:`translate(-50%,-50%) scale(${g.scale})`});},
  end(g,e,cancelled){if(cancelled||!e)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-piano-fragment]');if(target)move({type:'reorder',from:g.from,to:Number(target.dataset.pianoSlot)});else g.returnToSource=true;},
  clear(){root.querySelectorAll('.piano-leaf-held').forEach(el=>el.classList.remove('piano-leaf-held'));},
 });
 bindKeyTouches(model,sound,options);
 root.addEventListener('click',e=>{
  if(Date.now()<Number(root.dataset.suppressUntil||0))return;
  const camera=e.target.closest('[data-piano-camera]');if(camera){changeView({pianoCamera:camera.dataset.pianoCamera});return;}
  const fragment=e.target.closest('[data-piano-fragment]');if(fragment&&!fragment.disabled){move({type:'flip',index:Number(fragment.dataset.pianoFragment)});return;}
  if(e.target.closest('[data-piano-pedal]'))move({type:'submit'});
  if(e.target.closest('[data-piano-clear]'))move({type:'clear'});
  const key=e.target.closest('[data-piano-note]');if(key&&e.detail===0)sound(Number(key.dataset.pianoNote));
  if(e.target.closest('[data-piano-letter]')){changeView({pianoLetter:!view.pianoLetter},'piano:letter');feedback('turn');}
 },options);
 root.addEventListener('keydown',e=>{
  const note=PIANO_KEY_CODES.indexOf(e.code);
  if(note>=0&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable=true]')){e.preventDefault();if(!e.repeat){song.stop();sound(note);}return;}
  const fragment=e.target.closest('[data-piano-fragment]'),key=e.target.closest('[data-piano-note]');
  if(fragment&&!fragment.disabled&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const from=Number(fragment.dataset.pianoSlot),to=e.key==='Home'?0:e.key==='End'?3:Math.max(0,Math.min(3,from+(e.key==='ArrowRight'?1:-1)));move({type:'reorder',from,to});return;}
  if(key&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const n=Number(key.dataset.pianoNote),to=e.key==='Home'?0:e.key==='End'?24:Math.max(0,Math.min(24,n+(e.key==='ArrowRight'?1:-1)));root.querySelector(`[data-piano-note="${to}"]`)?.focus();}
 },options);
 return ()=>{song.dispose();stop();abort.abort();};
}
