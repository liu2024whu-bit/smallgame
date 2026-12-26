import {cycle,fade,limit,seed,motif as m} from './pigment.js';
import {drift,snow,skyLamps} from './paintings.js';
import {strokes} from '../studio/signature.js';
import {inkTargets} from '../../christmas/hand-light.js';
import {inPicture} from '../studio/design.js';
import {pendantPins} from '../photos/pendants.js';
import {chimeLights} from '../../christmas/sound.js';

const {sin,cos,PI}=Math;
const colors=[0,4,3,2,6,5];
const petals=[null,[m.blush,m.rose,m.blush],null,[m.gold],[m.ginkgo],[m.maple],[m.bamboo],[m.star]];

// Use the light entering the actual window. On the outer sheet this spans
// the full sky. The centre of the card stays clear for ink and keepsakes.
function northern(p,t,left,w,h){
  for(let i=0;i<72;i++){
    const u=i/72,x=left+u*w;
    const y=h*(.42+.18*sin(6*u+t*.31)+.12*sin(12*u-t*.23));
    const edge=sin(PI*u),d=p.w*w*.095;
    const length=h*600*(.79+.28*sin(7*u+t*.36));
    p.point(5,x,y,d,.172*edge,length/d,1);
    p.point(3,x,y+h*.14,d*1.3,.152*edge,length*.59/d,1);
  }
}
function meteors(p,t,left,w,h){
  for(let i=0;i<3;i++){
    const phase=cycle(t*.18+i/3);
    if(phase>.21)continue;
    const u=phase/.21;
    for(let j=0;j<16;j++){
      const q=u-.018*j;
      const x=left+w*(.36+.55*seed(i+7)-.29*q),y=h*(.08+.27*seed(i)+q*.45);
      p.point(i%2?4:2,x,y,10-j*.45,fade(u)*(1-j/16));
      if(!j)p.star(2,x,y,24,fade(u));
    }
  }
}
export function scenery(p,t,outside){
  const {sky,fall,density,flow,flies,wind}=p.look;
  const shift=[0,-1,1][wind];
  const {left,right,horizon:h}=p.air,w=right-left;
  const skyPath=(q,y)=>[left+w*q,h*y];
  if(sky===1)p.trail(q=>skyPath(q,.44+.26*sin(q*5+t*.22)),t,outside?300:135,colors,.8,1.54);
  if(sky===2)meteors(p,t,left,w,h);
  if(sky===3)northern(p,t,left,w,h);
  if(sky===4){
    const d=outside?Math.min(106,p.w*.21):Math.min(85,240*h,w*p.w*.23);
    p.burst(left+w*(outside?.17:.28),h*.5,cycle(t*.21+.04),d,[0,1,4],52);
    p.burst(left+w*(outside?.83:.72),h*.36,cycle(t*.19+.64),d*.81,[5,2,3,6],38);
  }
  if(sky===5)skyLamps(p,t,outside?8:4,outside);
  if(sky===6){
    const x=left+w*(wind===1?.64:.36);
    p.point(1,x,h*.64,425,.23+.04*sin(t*.43),.68,1);
    p.point(0,x,h*.64,244,.25+.05*cos(t*.57),.71,1);
  }
  if(fall===2)snow(p,t,density*(outside?98:50));
  if(petals[fall])drift(p,t,petals[fall],density*(outside?16:7));
  if(flow===1){
    for(let j=0;j<2;j++)p.trail(q=>skyPath(q,.54+.21*sin(q*8+t*.49+j*PI)),t,110,j?[5,0,2]:[0,3,4],.78,.76);
  }else if(flow===2){
    p.trail(q=>[q,.77+.05*cos(q*6-t*.75)+.034*sin(q*3+t*.26)],t,172,[0,2,4],.72,1.32);
  }else if(flow===3){
    p.trail(q=>skyPath(q,.94-.68*sin(q*PI)+.065*sin(5*q+t*.53)),t,164,[0,4],.8,.93);
  }
  for(let i=0;i<flies*(outside?15:8);i++){
    const v=cycle(seed(2*i)+t*(.041+seed(i)*.027));
    const x=seed(121+i)+.04*sin(t*.73+i)+(v-.5)*shift*.21;
    const y=.88-.48*v+.045*sin(t*1.4+i);
    const a=fade(v)*(.54+.39*cos(t*(1.4+seed(i))+i));
    const d=10+10*seed(93+i);
    p.point(i%3?0:5,x,y,d,a);
    p.point(0,x,y,d*3.2,a*.42,1,1);
  }
}
const washes=[null,['#9bd4e13d','#ffeede13','#ffd7ab2d'],['#ffa55c42','#ffe5a019','#a6543824'],
  ['#452c5368','#ef905b24','#431e3e44'],['#12255077','#5d83af2a','#12284454']];
export function tint(p){
  const wash=washes[p.look.vignette];
  if(!wash)return;
  const ctx=p.ctx,shade=ctx.createLinearGradient(p.w*.36,0,p.w*.64,600);
  shade.addColorStop(0,wash[0]);shade.addColorStop(.59,wash[1]);shade.addColorStop(1,wash[2]);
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
