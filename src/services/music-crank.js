import {motionAllowed} from './motion/shared.js';

const runs=new WeakMap(),winding=new WeakMap();
const poses=crank=>[...crank.querySelectorAll('[data-music-crank-pose]')];
const weight=(degrees,index,count)=>{const phase=((degrees/360%1)+1)%1*count,distance=Math.abs(phase-index);return Math.max(0,1-Math.min(distance,count-distance));};

// Every painted socket is registered on the same horizontal axle.
// Adjacent views blend; no part is flattened into the plane of the picture.
export function setMusicCrank(crank,degrees=0){
 if(!crank)return;
 runs.get(crank)?.cancel();
 winding.set(crank,degrees%360);
 const frames=poses(crank);frames.forEach((el,i)=>{el.style.opacity=weight(degrees,i,frames.length);});
}
// Begin on the exact release pose, then visit each painted frame on the
// way to a whole number of turns. Reverse winding keeps its direction.
export function crankPath(start,count){
 const sign=start<0?-1:1,from=Math.abs(start)%360;
 const end=from<=180?720:1080;
 const path=[{degrees:from*sign,offset:0}];
 for(let i=Math.floor(from*count/360)+1;i<=end*count/360;i++){
  const at=i*360/count;
  path.push({degrees:at*sign,offset:(at-from)/(end-from)});
 }
 return path;
}

export function animateMusicCrank(crank,duration=2880){
 if(!crank)return null;
 const start=winding.get(crank)??0;
 setMusicCrank(crank);
 if(!motionAllowed())return null;
 const frames=poses(crank),path=crankPath(start,frames.length);
 const animations=frames.map((el,i)=>el.animate(path.map(({degrees,offset})=>({offset,opacity:weight(degrees,i,frames.length)})),{duration,easing:'linear'}));
 const run={cancel(){if(runs.get(crank)!==run)return;runs.delete(crank);animations.forEach(a=>a.cancel());frames.forEach((el,i)=>{el.style.opacity=i===0?1:0;});}};
 runs.set(crank,run);
 Promise.allSettled(animations.map(a=>a.finished)).then(()=>run.cancel());
 return run;
}
