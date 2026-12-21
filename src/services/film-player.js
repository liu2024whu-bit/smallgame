const clamp=value=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
// The prologue stays at zero. Each strip occupies one third of the scrubber,
// regardless of the marked end from which the film is fed.
export function reelPosition(order,id,phase){
 const slot=order.indexOf(id);
 return slot<0?0:(slot+clamp(phase))/order.length;
}
const same=(a,b)=>a.length===b.length&&a.every((id,index)=>id===b[index]);

// Playback owns time only. It never reorders clips, changes paper faces, opens
// a mechanism or writes a save. Callers provide painted poses and material cues.
export function createFilmPlayer({now=()=>performance.now(),request=fn=>requestAnimationFrame(fn),cancel=id=>cancelAnimationFrame(id),duration=id=>id<0?700:1700,frame=()=>{},state=()=>{},initial}={}){
 let frames=[],index=0,phase=0,playing=false,finished=false,disposed=false,handle=0,began=0;
 if(Array.isArray(initial?.frames)&&initial.frames.length>0&&initial.frames.length<=8&&initial.frames.every(Number.isInteger)&&Number.isInteger(initial.index)&&initial.index>=0&&initial.index<initial.frames.length){frames=[...initial.frames];index=initial.index;phase=clamp(initial.phase);finished=initial.finished===true&&phase===1&&index===frames.length-1;}
 const period=()=>{const value=duration(frames[index]);return Number.isFinite(value)?Math.max(1,value):1;};
 const snapshot=()=>({frames:[...frames],index,id:frames[index]??-1,phase,playing,finished});
 const report=()=>state(snapshot());
 const paint=()=>{if(frames.length)frame(frames[index],phase);};
 function pause(){
  if(disposed)return snapshot();
  if(playing){phase=clamp((now()-began)/period());playing=false;if(handle)cancel(handle);handle=0;paint();}
  report();
  return snapshot();
 }
 function tick(time){
  if(disposed||!playing)return;
  phase=clamp((time-began)/period());paint();
  if(phase===1){
   if(index===frames.length-1){playing=false;finished=true;handle=0;report();return;}
   index++;phase=0;began=time;paint();
  }
  handle=request(tick);
 }
 function play(next=frames,{resume=false}={}){
  if(disposed||!Array.isArray(next)||!next.length)return false;
  pause();
  if(!resume||!same(next,frames)||finished){frames=[...next];index=0;phase=0;finished=false;}
  playing=true;began=now()-phase*period();paint();report();handle=request(tick);return true;
 }
 function select(id,position=0,order=[id]){
  if(disposed||!order.includes(id))return false;
  if(playing)pause();
  frames=[...order];index=order.indexOf(id);phase=clamp(position);
  finished=phase===1&&index===frames.length-1;paint();report();return true;
 }
 function seek(position){
  if(disposed||!frames.length)return false;
  pause();phase=clamp(position);finished=phase===1&&index===frames.length-1;paint();report();return true;
 }
 function seekReel(order,position){
  if(disposed||!order.length)return false;
  const offset=clamp(position)*order.length,slot=Math.min(order.length-1,Math.floor(offset));
  return select(order[slot],offset-slot,order);
 }
 function stepStrip(order,delta){
  if(!order.length)return false;
  const slot=order.indexOf(frames[index]);
  const next=Math.max(0,Math.min(order.length-1,slot+delta));
  return select(order[next],slot<0?0:phase,order);
 }
 function dispose(){if(disposed)return;pause();disposed=true;if(handle)cancel(handle);handle=0;}
 return {play,pause,select,seek,seekReel,stepStrip,dispose,snapshot};
}
