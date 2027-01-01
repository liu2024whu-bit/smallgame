import {flare} from '../../christmas/branch-light.js';
import {rise} from '../../christmas/growth.js';
import {cycle,fade,seed} from '../gallery/pigment.js';
import {sculpture} from './subjects.js';
import {TAU} from './grains.js';
import {glide,rebound} from './movement.js';
import {suspension} from './marionette.js';
import {meetingAt} from './cues.js';

const {abs,cos,sin,min,max}=Math;
const across=new Set(['qixi','newyear','labour','journey','dragon-boat','reading',
  'graduation','ordinary','hello','fathers-day','meeting','dragon-head']);
const contours=new Map();
const sections=18;

// Measure the actual sculpture once. Across the bridge these sections rise
// with the stone arch. Up a bouquet they widen from stalk to open petals.
// A paper wing still needs air on both sides when seen edge-on.
function contour(id){
  if(contours.has(id))return contours.get(id);
  const horizontal=across.has(id),points=sculpture(id);
  const bins=Array.from({length:sections+1},()=>({lo:1,hi:-1,depth:0}));
  const colours=Array(8).fill(0);
  let start=1,end=-1,accent=3,thickness=0;
  for(const p of points){
    if(p.part===30||p.part===7)continue; // detached stars and steam
    const axis=horizontal?p.x:-p.y;
    start=min(start,axis);end=max(end,axis);
    thickness=max(thickness,abs(p.z));
    colours[p.ink]++;
    if(p.ink>1&&colours[p.ink]>colours[accent])accent=p.ink;
  }
  for(const p of points){
    if(p.part===30||p.part===7)continue;
    const axis=horizontal?p.x:-p.y,side=horizontal?p.y:p.x;
    const bin=bins[Math.round(sections*(axis-start)/(end-start))];
    bin.lo=min(side,bin.lo);bin.hi=max(side,bin.hi);
    bin.depth=max(abs(p.z),bin.depth);
  }
  const bands=bins.map((_,i)=>{
    let centre=0,radius=0,depth=0,weight=0;
    for(let j=max(0,i-2);j<=min(sections,i+2);j++){
      const {lo,hi,depth:z}=bins[j];
      if(lo>hi)continue;
      const k=3-abs(i-j);
      centre+=k*(lo+hi)*.5;
      radius+=k*(hi-lo)*.5;
      depth+=k*z;
      weight+=k;
    }
    const r=radius/max(1,weight);
    return {centre:centre/max(1,weight),r:r+.048,z:max(.177+.43*r,depth/max(1,weight)+.029)};
  });
  const thin=1-rise((thickness-.134)/.18);
  const profile={bands,horizontal,start,span:end-start,phase:points[0].angle,accent,thin};
  contours.set(id,profile);
  return profile;
}

// The two drawing passes share a small scratch buffer. Keep the first
// grains in the same positions when the live renderer drops to half detail.
const motes=Array.from({length:316},(_,i)=>({
  offset:cycle(i*.61803398875),phase:seed(i+373)*TAU,f:seed(i+732),
  a:seed(i+1079)-.5,b:seed(i+121)-.5,
}));
let pending,count;
function project(cues,amount){
  const {id,S,X,Y,yaw,tilt,look,clock,small,wind,open=0,grows=1,showAt=-1,day,sound=0}=cues;
  const {bands,horizontal,start,span,phase,accent,thin}=contour(id);
  const {flow,pulse,dust,palette}=look;
  const twin=flow===1,tide=flow===2,arc=flow===3;
  const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt);
  const direction=wind??(look.wind===1?-1:1);
  const time=clock*direction;
  const turns=arc?1.21:tide?1.42:twin?1.67:horizontal?1.84:2.13;
  // Keep a paper-thin sculpture legible side-on without changing its spin.
  const edge=thin*sa*sa*sa*sa;
  const power=amount*grows*(look.glow===0?.69:look.glow===2?1.23:1)*(day?.87:1)*(1.12+.95*edge);
  const size=S*(small?1.21:1)*(1+.26*edge);
  const wave={start:0,origin:1,climb:id==='qixi'?meetingAt:1.21};
  const flight=id==='graduation'&&open?glide(showAt):null;
  const lift=id==='youth'?rebound(showAt):0;
  const swing=suspension(id,clock,open);
  const c=swing?cos(swing.angle):1,s=swing?sin(swing.angle):0;
  const rich=dust===2;
  count=small?(rich?156:128):(rich?316:242);
  for(let i=0;i<count;i++){
    const p=motes[i],lane=i%2;
    p.alpha=0;
    const loose=i%4===3;
    if(loose&&dust===0)continue;
    const u=cycle(p.offset+time*(.017+.013*p.f));
    const h=sections*u,j=Math.floor(h),f=h-j,b=bands[j],next=bands[j+1];
    const mid=b.centre+f*(next.centre-b.centre);
    const radius=b.r+f*(next.r-b.r),thick=b.z+f*(next.z-b.z);
    const swell=sin(13*u-time*.93);
    const curl=twin?lane*Math.PI+.26*swell:tide?.69*swell:arc?.28*sin(8*u):.22*swell;
    const angle=phase+TAU*turns*u+curl+time*.28;
    const scatter=loose?.103+.069*p.f:.01+.037*p.f*p.f;
    const axis=start+u*span+p.a*scatter;
    const side=mid+cos(angle)*radius+p.b*scatter+(tide?.055*swell:0);
    let x=horizontal?axis:side,y=horizontal?side:-axis;
    let z=sin(angle)*thick+scatter*(p.f-.5);
    if(swing){
      const d=y-swing.pin;
      y=swing.pin+d*c+x*s;x=x*c-d*s;
    }else if(flight){
      const a=x*flight.c-y*flight.s;
      y=flight.y+flight.scale*(x*flight.s+y*flight.c);
      x=flight.x+flight.scale*a;z=flight.z+flight.scale*z;
    }else y-=lift;
    // Use the subject camera, including pitch, for both depth sorting and
    // perspective. Dim the far strand even behind a translucent sculpture.
    const v=z*ca-x*sa,d=v*ct+y*st,k=1/(1-.61*d);
    const along=id==='qixi'?abs(2*u-1):1-u;
    const echo=pulse===3||showAt<0?0:flare(wave,showAt,along);
    const trail=cycle(time*.162-u+(twin&&lane?.42:0));
    const head=pulse===3?0:rise(trail/.033)*(1-rise(trail/.211));
    const twinkle=pulse===3?.64:pulse===1?.58+.33*cos(clock*1.5+u*2):
      .5+.5*cos(p.phase+clock*(1.44+p.f)+(pulse===4?17*radius:0));
    const flash=twinkle*twinkle*twinkle;
    const bright=.22+.58*flash+head*(pulse===2?1.03:.61)+.84*echo;
    const screenX=x*ca+z*sa;
    const behind=rise(-d*6)*rise((.34-abs(screenX))*6);
    const alpha=power*fade(u)*bright*(loose?.58:1)*(.77+.23*p.f)*(.78+.68*d+.14*sound)*(1-.52*behind);
    if(alpha<.046)continue;
    p.x=X+S*screenX*k;p.y=Y+S*(y*ct-v*st)*k;
    p.front=d>=0;
    p.alpha=min(1,alpha);
    p.size=size*k*(.005+.006*p.f+.006*flash+.005*(head+echo));
    p.ink=palette?(palette===6?i%8:0):twin?lane?accent:0:i%4===0?accent:i%3?0:1;
    p.glow=rise((bright-.59)*2.14);
  }
}

export function orbit(cues,depth,amount){
  if(!(amount>0)||cues.look.flow===4)return;
  const front=depth==='front';
  if(!front||pending!==cues)project(cues,amount);
  pending=front?null:cues;
  const {inks,light,star}=cues;
  for(let i=0;i<count;i++){
    const p=motes[i];
    if(!p.alpha||p.front!==front)continue;
    const brush=inks[p.ink];
    light(brush[0],p.x,p.y,p.size,p.alpha);
    if(p.glow>.08){
      if(i%13===0)star(p.x,p.y,p.size*3.18,p.alpha*p.glow,p.ink);
      else if(i%3===0)light(brush[1],p.x,p.y,p.size*4.7,p.alpha*p.glow*.32);
    }
  }
}
