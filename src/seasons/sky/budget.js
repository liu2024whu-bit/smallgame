import {casting} from './press.js';
import {keepGrain} from './pigments.js';

// Stable, nested sets of grains. Keep landmarks from small groups intact.
// Sample the dense background and any very large groups separately so a
// full moon or turning page cannot use up the entire budget on its own.
const plans=new WeakMap();
function tier(points,id){
  const pointsByLayer=[[],[]];
  for(let i=0;i<points.length;i++){
    const p=points[i],persistent=p.part===17||keepGrain(id,p);
    // The hue, radius, arrival and height may all depend on p.s.
    const anchor=i%83===0||i%91===0||p.part===7||p.part===10||p.part===30||p.part===38;
    const priority=anchor?0:((i+1)*.61803398875)%1;
    const item={index:i,p,persistent,priority,delay:casting(id,p)};
    pointsByLayer[0].push(item);
    if(persistent)pointsByLayer[1].push(item);
  }
  return {pointsByLayer,variants:new Map()};
}
export function sampling(points,id,compact,print,painted,slow=false){
  if(!plans.has(points))plans.set(points,tier(points,id));
  const {pointsByLayer,variants}=plans.get(points);
  const limit=print?Infinity:slow?compact?786:1090:compact?1150:1720;
  const key=String(limit)+painted;
  if(!variants.has(key)){
    const persistent=pointsByLayer[1],layer=pointsByLayer[painted?1:0];
    const stars=persistent.filter(q=>!q.priority).length;
    // Do not spend half of a frame on one pencil-thin branch or the
    // overlapping faces of two tickets. Prints keep the complete sample.
    const share=id==='start-spring'?.248:id==='meeting'?.36:.55;
    const keep=Math.min(1,Math.max(.25,(limit*share-stars)/Math.max(1,persistent.length-stars)));
    const fixed=stars+keep*(persistent.length-stars);
    const n=layer.filter(q=>!q.persistent&&!q.priority).length;
    const fraction=Math.min(1,Math.max(.115,(limit-n-fixed)/Math.max(1,layer.length-persistent.length-n)));
    const samples=keep===1&&fraction===1?layer:layer.filter(q=>q.priority<(q.persistent?keep:fraction));
    variants.set(key,{samples,boost:fraction**-.33,detail:keep**-.36});
  }
  return variants.get(key);
}

// A sustained slow run, not a single decode or a tab switch, changes the
// extra dust. Return to the richer setting only after a smooth interval.
export function cadence(){
  let last=0,debt=0,easy=0,slow=false;
  return time=>{
    const dt=time-last;
    last=time;
    if(dt<=0||dt>.095){debt=easy=0;return slow;}
    if(slow){
      easy=dt<.024?easy+dt:0;
      if(easy>4){slow=false;easy=0;}
    }else{
      debt=Math.max(0,debt+(dt>.037?dt:-.054));
      if(debt>.38){slow=true;debt=0;}
    }
    return slow;
  };
}
