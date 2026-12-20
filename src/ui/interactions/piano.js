import {pointerSession,dragGhost} from './pointer.js';
import {reorderSlot} from './reorder.js';
import {bindPianoSong} from '../../services/piano-playback.js';
import {PIANO_KEY_CODES,PIANO_SIZE,PIANO_FRAGMENT_WIDTH} from '../../data/piano.js';

function bindKeyTouches(model,press,options){
 const touches=new Map();
 function release(id){
  touches.get(id)?.release?.();
  touches.delete(id);
 }
 model.addEventListener('pointerdown',e=>{
  const key=e.target.closest('[data-piano-note]');
  if(!key||e.button!==0||(!e.isPrimary&&e.pointerType!=='touch'))return;
  e.preventDefault();
  key.focus({preventScroll:true});
  key.setPointerCapture(e.pointerId);
  const scale=model.getBoundingClientRect().width/PIANO_SIZE[0];
  touches.set(e.pointerId,{
   x:e.clientX,y:e.clientY,key,step:Math.max(1,10*scale),sliding:false,
   release:press(Number(key.dataset.pianoNote)),
  });
 },options);
 function sweep(e){
  const finger=touches.get(e.pointerId);
  if(!finger)return;
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y,distance=Math.hypot(dx,dy);
  if(!finger.sliding&&distance<5)return;
  finger.sliding=true;
  // Sample the actual perspective-clipped key faces before changing the DOM.
  const steps=Math.ceil(distance/finger.step),path=[];
  for(let i=1;i<=steps;i++){
   const target=document.elementFromPoint(finger.x+dx*i/steps,finger.y+dy*i/steps)?.closest('[data-piano-note]');
   const key=target&&model.contains(target)?target:null;
   if(key===finger.key)continue;
   finger.key=key;
   path.push(key);
  }
  finger.x=e.clientX;
  finger.y=e.clientY;
  // A fast stroke can cross several notes in one frame. Give each hammer
  // its own onset while keeping latency below a tenth of a second.
  const step=.09/Math.max(8,path.length);
  path.forEach((key,i)=>{
   finger.release?.();
   finger.release=key?press(Number(key.dataset.pianoNote),i*step):null;
  });
 }
 model.addEventListener('pointermove',sweep,options);
 model.addEventListener('pointerup',e=>{sweep(e);release(e.pointerId);},options);
 for(const type of ['pointercancel','lostpointercapture'])model.addEventListener(type,e=>release(e.pointerId),options);
 return ()=>{for(const id of touches.keys())release(id);};
}

// Sound and depression share the same lifetime. Two fingers on the same
// key may lift in either order without stealing the other's key highlight.
function instrument(root,play){
 const keys=new Map([...root.querySelectorAll('[data-piano-note]')].map(k=>[Number(k.dataset.pianoNote),k]));
 const holds=new Map(),releases=new Map();
 function strike(note,delay=0){
  const key=keys.get(note),damper=play(note,delay);
  const until=performance.now()+delay*1000+85;
  if(key){
   clearTimeout(releases.get(key));
   holds.set(key,(holds.get(key)??0)+1);
   key.classList.add('is-held');
  }
  return ()=>{
   damper?.();
   if(!key)return;
   const count=holds.get(key)-1;
   if(count>0){holds.set(key,count);return;}
   holds.delete(key);
   const up=()=>{key.classList.remove('is-held');releases.delete(key);};
   const remaining=until-performance.now();
   if(remaining>0)releases.set(key,setTimeout(up,remaining));
   else up();
  };
 }
 function clear(){
  for(const [key,id] of releases){clearTimeout(id);key.classList.remove('is-held');}
  releases.clear();
 }
 return {strike,keys,clear};
}

export function bindPiano(root,{move,solved,play=()=>{},feedback=()=>{},changeView,view={}}){
 const model=root.querySelector('[data-piano-model]');if(!model)return ()=>{};
 const abort=new AbortController(),options={signal:abort.signal};
 const {strike,keys,clear}=instrument(root,play);
 const song=bindPianoSong(root,strike,view,pianoEncore=>changeView({pianoCamera:'whole',pianoEncore}));
 const held=new Map();
 function press(note,delay=0){
  song.stop();
  const release=strike(note,delay);
  const finish=song.remember(note,performance.now()+delay*1000);
  if(!solved)move({type:'play',note});
  return ()=>{release();finish?.(performance.now());};
 }
 const stop=pointerSession(root,{
  pick(e){const source=e.target.closest('[data-piano-fragment]');return source&&!source.disabled?{source,from:Number(source.dataset.pianoSlot)}:null;},
  start(g){
   const rect=g.source.getBoundingClientRect();
   g.grab=[g.x-rect.left,g.y-rect.top];
   g.cards=[...model.querySelectorAll('button[data-piano-fragment]')];
   g.boxes=g.cards.map(card=>card.getBoundingClientRect());
   g.scale=rect.width/PIANO_FRAGMENT_WIDTH;
   g.ghost=dragGhost(g.source,'piano-leaf-ghost');
   g.ghost.style.width=PIANO_FRAGMENT_WIDTH+'px';
   g.source.classList.add('piano-leaf-held');
  },
  sampleRelease:true,
  move(g,e){
   Object.assign(g.ghost.style,{left:e.clientX-g.grab[0]+'px',top:e.clientY-g.grab[1]+'px',transformOrigin:'0 0',transform:'scale('+g.scale+')'});
   const i=reorderSlot(g.boxes,e.clientX,e.clientY);
   g.to=i<0?null:Number(g.cards[i].dataset.pianoSlot);
   g.cards.forEach((card,n)=>card.classList.toggle('piano-land',n===i&&g.to!==g.from));
  },
  end(g,e,cancelled){
   if(cancelled)return;
   if(g.to==null||g.to===g.from){g.returnToSource=true;return;}
   move({type:'reorder',from:g.from,to:g.to});
  },
  clear(g){g.source.classList.remove('piano-leaf-held');g.cards?.forEach(card=>card.classList.remove('piano-land'));},
 });
 const cancelTouches=bindKeyTouches(model,press,options);
 root.addEventListener('click',e=>{
  if(Date.now()<Number(root.dataset.suppressUntil||0))return;
  const camera=e.target.closest('[data-piano-camera]');
  if(camera){
   if(camera.getAttribute('aria-pressed')!=='true')changeView({pianoCamera:camera.dataset.pianoCamera,pianoBack:false});
   return;
  }
  const fragment=e.target.closest('[data-piano-fragment]');if(fragment&&!fragment.disabled){move({type:'flip',index:Number(fragment.dataset.pianoFragment)});return;}
  if(e.target.closest('[data-piano-pedal]'))move({type:'submit'});
  if(e.target.closest('[data-piano-clear]'))move({type:'clear'});
  const key=e.target.closest('[data-piano-note]');
  if(key&&e.detail===0)press(Number(key.dataset.pianoNote))();
  if(e.target.closest('[data-piano-letter]')){changeView({pianoLetter:!view.pianoLetter},'piano:letter');feedback('turn');}
 },options);
 root.addEventListener('keydown',e=>{
  const fragment=e.target.closest('[data-piano-fragment]'),key=e.target.closest('[data-piano-note]');
  const note=key&&['Enter',' '].includes(e.key)?Number(key.dataset.pianoNote):PIANO_KEY_CODES.indexOf(e.code);
  if(note>=0&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable=true]')){
   e.preventDefault();
   if(!e.repeat&&!held.has(e.code))held.set(e.code,press(note));
   return;
  }
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const next=(n,start,end)=>e.key==='Home'?start:e.key==='End'?end:Math.max(start,Math.min(end,n+(e.key==='ArrowRight'?1:-1)));
  if(fragment&&!fragment.disabled){e.preventDefault();const from=Number(fragment.dataset.pianoSlot);move({type:'reorder',from,to:next(from,0,3)});return;}
  if(key){
   e.preventDefault();
   const visible=[...keys.keys()];
   keys.get(next(Number(key.dataset.pianoNote),visible[0],visible.at(-1)))?.focus();
  }
 },options);
 window.addEventListener('keyup',e=>{held.get(e.code)?.();held.delete(e.code);},options);
 function release(){
  song.stop();
  cancelTouches();
  for(const up of held.values())up();
  held.clear();clear();
 }
 for(const type of ['blur','resize'])window.addEventListener(type,release,options);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release();},options);
 return ()=>{release();song.dispose();stop();abort.abort();};
}
