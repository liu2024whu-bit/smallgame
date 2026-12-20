import {pianoScaleNumber} from '../data/piano.js';

// The familiar tune has a light pickup, then a longer breath at each cadence.
export const BIRTHDAY_TUNE=Object.freeze([
 [7,.61],[7,.39],[9,1],[7,1],[12,1],[11,2],
 [7,.61],[7,.39],[9,1],[7,1],[14,1],[12,2],
 [7,.61],[7,.39],[19,1],[16,1],[12,1],[11,1],[9,1],
 [17,.61],[17,.39],[16,1],[12,1],[14,1.08],[12,2.35],
]);
function birthday(){
 let at=0;
 return BIRTHDAY_TUNE.map(([note,beats])=>{
  const length=beats*420,event={note,at,duration:length*(beats<1?.72:.9)};
  at+=length;
  return event;
 });
}
const song=birthday();

// A take is local to the open instrument, never part of a puzzle or a save.
export function rememberNote(take,note,at){
 const previous=take.at(-1);
 if(previous&&at-previous.at-previous.duration>4200)take.length=0;
 const event={note,at,duration:0};
 take.push(event);
 if(take.length>64)take.shift();
 return now=>{event.duration=Math.max(85,Math.min(3300,now-at));};
}

export function replayNotes(take){
 const start=Math.min(...take.map(e=>e.at));
 return take.map(({note,at,duration})=>({note,at:at-start,duration:duration||220}));
}

export function bindPianoSong(root,strike,view,showWhole){
 const button=root.querySelector('[data-piano-song]');
 if(!button)return {remember(){},stop(){},dispose(){}};
 const echo=root.querySelector('[data-piano-echo]'),caption=root.querySelector('[data-piano-song-caption]');
 const take=view.pianoTake??=[];
 const timers=new Set(),held=new Set();
 let current=null;
 echo.disabled=!take.length;
 function label(control,text,playing){
  control.ariaLabel=control.title=text;
  control.setAttribute('aria-pressed',playing);
  control.querySelector('.view-control-label').textContent=text;
 }
 function stop(){
  if(!current)return;
  for(const timer of timers)clearTimeout(timer);
  for(const release of held)release();
  timers.clear();held.clear();
  label(current,current===button?'生日快乐':'听听刚才',false);
  current=null;
  caption.textContent=take.length?'刚才那一段，还在呢。':'想弹点什么呢？';
 }
 function later(delay,fn){
  const id=setTimeout(()=>{timers.delete(id);fn();},delay);
  timers.add(id);
 }
 function play(control,sequence){
  const playing=current===control;
  stop();
  if(playing||!sequence.length)return;
  if(view.pianoCamera&&view.pianoCamera!=='whole'&&sequence.some(e=>!root.querySelector(`[data-piano-note="${e.note}"]`))){
   showWhole(control===button?'song':'echo');
   return;
  }
  current=control;
  label(control,'停一停',true);
  // Each onset is relative to the same origin. Chords and the rests between
  // notes stay intact, even if an earlier animation ran a frame late.
  for(const {note,at,duration} of sequence)later(at,()=>{
   if(document.hidden||!root.isConnected){stop();return;}
   const release=strike(note);
   held.add(release);
   caption.textContent=`${control===button?'生日快乐':'刚才的旋律'} · ${pianoScaleNumber(note)}${note>=12?'（高）':''}`;
   later(duration,()=>{release();held.delete(release);});
  });
  later(Math.max(...sequence.map(e=>e.at+e.duration))+50,stop);
 }
 const tune=()=>play(button,song),replay=()=>play(echo,replayNotes(take));
 const visibility=()=>{if(document.hidden)stop();};
 button.addEventListener('click',tune);
 echo.addEventListener('click',replay);
 document.addEventListener('visibilitychange',visibility);
 if(view.pianoEncore){
  const begin=view.pianoEncore==='song'?tune:replay;
  delete view.pianoEncore;
  begin();
 }
 return {
  stop,
  remember(note,at){
   echo.disabled=false;
   caption.textContent=pianoScaleNumber(note)+(note>=24?'（更高）':note>=12?'（高）':'');
   return rememberNote(take,note,at);
  },
  dispose(){
   stop();
   button.removeEventListener('click',tune);
   echo.removeEventListener('click',replay);
   document.removeEventListener('visibilitychange',visibility);
  }
 };
}
