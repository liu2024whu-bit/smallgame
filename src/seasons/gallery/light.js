import {cycle,fade,limit,seed,tau,motif as m} from './pigment.js';
import {drift,snow,skyLamps} from './paintings.js';
import {strokes} from '../studio/signature.js';
import {inkTargets} from '../../christmas/hand-light.js';
import {inPicture} from '../studio/design.js';
import {pendantPins} from '../photos/pendants.js';
import {chimeLights} from '../../christmas/sound.js';

const {sin,cos,PI}=Math;
const colors=[0,4,3,2,6,5];
const petals=[null,[m.blush,m.rose,m.blush],null,[m.gold],[m.ginkgo],[m.maple],[m.bamboo],[m.star]];

function northern(p,t){
  for(let i=0;i<130;i++){
    const u=i/130;
    const x=u+.018*sin(i*.04+t*.35);
    const y=.12+.081*sin(6*u+t*.44)+.06*sin(12*u-t*.26);
    p.point(5,x,y,38,.105*sin(PI*u),6.8,1);
    p.point(3,x,y+.069,24,.11*sin(PI*u),5.8,1);
  }
}
function meteors(p,t){
  for(let i=0;i<4;i++){
    const phase=cycle(t*.24+.24*i);
    if(phase>.39)continue;
    for(let j=0;j<22;j++){
      const q=phase-.0025*j;
      const x=seed(i+7)+.211-.69*q,y=.04+.12*seed(i)+q*.9;
      p.point(i%2?4:2,x,y,12-j*.36,fade(phase/.39)*(1-j/22));
      if(!j)p.star(2,x,y,32,fade(phase/.39));
    }
  }
}
export function scenery(p,t,outside){
  const {sky,fall,density,flow,flies,wind}=p.look;
  const shift=[0,-1,1][wind];
  if(sky===1)p.trail(q=>[q,.22+.16*sin(q*5+t*.29)],t,outside?520:205,colors,.89,2.19);
  if(sky===2)meteors(p,t);
  if(sky===3)northern(p,t);
  if(sky===4){
    p.burst(outside?.17:.23,.23,cycle(t*.314),outside?109:93,[0,1,4],41);
    p.burst(outside?.83:.75,.18,cycle(t*.287+.52),92,[5,2,3,6],39);
  }
  if(sky===5)skyLamps(p,t,outside?9:6,outside);
  if(sky===6){
    for(let i=0;i<5;i++)p.point(i%2?1:0,.2+.16*i,.13+.054*sin(.78*t+i),384,.16,1,1);
  }
  if(fall===2)snow(p,t,density*(outside?116:62));
  if(petals[fall])drift(p,t,petals[fall],density*(outside?20:9));
  if(flow===1){
    for(let j=0;j<2;j++)p.trail(q=>[q,.22+.094*sin(q*9+t*.77+j*PI)],t,135,j?[5,0,2]:[0,3,4],.85,.65);
  }else if(flow===2){
    p.trail(q=>[q,.77+.07*cos(q*6-t*1.2)+.034*sin(q*3+t*.26)],t,203,[0,2,4],.87,1.32);
  }else if(flow===3){
    p.trail(q=>[q,.5-.38*sin(q*PI)+.03*sin(5*q+t*.53)],t,238,[0,4],.89,.93);
  }
  for(let i=0;i<flies*(outside?24:13);i++){
    const v=cycle(seed(2*i)+t*.054);
    const x=cycle(seed(121+i)+.047*sin(t*.73+i)+v*shift*.23),y=.87-.5*v+.055*sin(t*1.6+i);
    const a=fade(v)*(.62+.31*cos(t*2+i));
    p.point(i%3?0:5,x,y,20,a);
    p.point(0,x,y,58,a*.4,1,1);
  }
}
export function tint(p){
  const washes=[null,['#b4e1ec3f','#ffb6a12e'],['#ffb74f4d','#ffda8630'],['#43243c66','#f587493c'],['#0e27548b','#1e37584a']];
  const wash=washes[p.look.vignette];
  if(!wash)return;
  const ctx=p.ctx,shade=ctx.createLinearGradient(0,0,p.w,600);
  shade.addColorStop(0,wash[0]);shade.addColorStop(1,wash[1]);
  ctx.globalAlpha=1;ctx.fillStyle=shade;ctx.fillRect(0,0,p.w,600);
}

// Build the dots from the actual handwriting. Retain only the current card.
let previous,dots;
function inscription(text){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=560;canvas.height=106;
  ctx.font='84px SeasonNote,serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,280,53,542);
  const data=ctx.getImageData(0,0,560,106).data;
  const points=[];
  for(let x=0;x<560;x+=3)for(let y=0;y<106;y+=3)
    if(data[(y*560+x)*4+3]>81)points.push((x-280)/700,(y-53)/466,x/560);
  return points;
}
// Preserve a full line of light when a photo is moved over the middle.
// Use resting pins so the letters do not chase the swinging clasps.
let room;
export function spaceForInk(card,photos){
  const center=[.5,card.sketch?.48:.51,1];
  if(!photos.length||!inPicture(card))return center;
  const pins=pendantPins(card,photos);
  const key=[card.lights||'',!!card.sketch,...pins.flat(),...(card.mounts||[]).map(p=>p[2])].join('|');
  if(room?.key===key)return room.place;
  const w=card.sketch?322:Math.min(366,[...card.lights].length*56+13);
  const h=card.sketch?180:63;
  let best=center,least=Infinity;
  for(const scale of [1,.87,.72,.6]){
    const rw=w*scale,rh=h*scale;
    for(const y of [center[1],.36,.66,.24,.76,.16,.84,.43,.58]){
      if(600*Math.min(y,1-y)<rh+15)continue;
      for(const x of [.5,.38,.62,.27,.73]){
        if(900*Math.min(x,1-x)<rw+12)continue;
        const shift=Math.hypot(x-.5,y-center[1]);
        let cost=shift+1.1*(1-scale);
        for(const [i,[u,v]] of pins.entries()){
          const size=card.mounts?.[i]?.[2]??1;
          const gap=(pins.length<4?[54,68,82]:[45,56,66])[size]+7;
          const dx=Math.max(0,900*Math.abs(x-u/1000)-rw);
          const dy=Math.max(0,600*Math.abs(y-v/1000)-rh);
          cost+=Math.max(0,gap-Math.hypot(dx,dy));
        }
        if(cost<least){least=cost;best=[x,y,scale];}
        if(!cost){room={key,place:best};return best;}
      }
    }
  }
  room={key,place:best};
  return best;
}
export function writing(p,card,t,beat,photos){
  if(card.tune&&beat>0)
    for(const {height,power} of chimeLights(beat,card.tune))p.star(0,.15+.67*height,.87-.18*power,48,power);
  if(!card.lights&&!card.sketch)return;
  const key=card.sketch?'p'+card.sketch:'w'+card.lights;
  if(previous!==key){
    dots=card.sketch?inkTargets(strokes(card.sketch),465):inscription(card.lights);
    previous=key;
  }
  const phase=beat<0?t:beat;
  // Let the picture breathe between two appearances.
  const fixed=card.motion==='still',at=cycle(phase/9);
  const a=fixed?1:fade(at)*limit((.74-at)*9);
  if(!dots||!a)return;
  const [cx,cy,scale]=spaceForInk(card,photos);
  const power=fixed?1:limit(at*5.1);
  p.ctx.save();p.ctx.globalAlpha=.54*a;
  const field=p.ctx.createRadialGradient(cx*p.w,cy*600,12,cx*p.w,cy*600,caseRadius(card)*scale);
  field.addColorStop(0,'#22182a');field.addColorStop(.58,'#241d38c0');field.addColorStop(1,'#19132900');
  p.ctx.fillStyle=field;p.ctx.fillRect(0,0,p.w,600);p.ctx.restore();
  for(let i=0;i<dots.length;i+=3){
    const u=limit(power*1.46-dots[i+2]*.46);
    const scatter=(1-u)**2;
    const x=cx+dots[i]*scale+scatter*.21*sin(t+i);
    const y=cy+dots[i+1]*scale+scatter*.17*cos(t*.7+i);
    p.point(i%4?0:4,x,y,scale*(12+2.8*sin(t*2.1+i)),a*(.38+.6*u));
    if(i%57===0)p.star(4,x,y,21,a*(.56+.4*sin(t*2+i)));
  }
}
function caseRadius(card){return card.sketch?313:468;}
