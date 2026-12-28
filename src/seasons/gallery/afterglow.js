import {cycle,fade,seed,tau} from './pigment.js';
import {nightView} from './palette.js';

const {sin,cos,min,max,PI}=Math;
const warm=[0,4,4,0,0,1,4],moonlit=[2,4,3,0,4,2,4],petal=[0,4,6,4,1,0,4];
const gardens=new Set(['rose','flower','butterfly','leaf','maple','ginkgo']);
const coolAir=new Set(['snow','rain','moon','bridge','chime','wake','sail','swallow','flight']);

// A loose ribbon of suspended pigment, with a pair of brighter moving crests.
// The first samples span the whole curve even on a low-density display.
const grains=Array.from({length:396},(_,i)=>{
  const size=seed(i+872);
  return {at:cycle(.61803398875*(i+1)),z:size,rate:.018+.033*seed(i+424),
    offset:seed(i)+seed(i+538)-1,phase:seed(i+261)*tau};
});

export function afterglow(p,scene,t,beat){
  const {look,air,small}=p;
  if(p.miniature||!look.dust||look.flow||air.rain||scene.personal)return;
  const {left,right,horizon}=air,w=right-left;
  const {kind}=scene,night=nightView(scene.view);
  const garden=gardens.has(kind),cool=coolAir.has(kind);
  const ink=cool?moonlit:garden?petal:warm;
  const brightness=night?.98:1.13;
  const sign=(look.wind||air.wind)===1?-1:1;
  const dense=look.dust===2;
  const amount=((look.sky||look.flies)?.56:1)*(air.window?.69:1);
  const n=Math.round((small?128:247)*(dense?1.6:1)*amount);
  const played=beat>0&&beat<3.9?1-.63*fade(beat/3.9):1;
  const center=max(.25,min(.75,(scene.x-left)/w));
  const height=horizon*(air.window?.55:garden?.7:.56);
  const bend=min(.128,horizon*.32),speed=.11*t;
  for(let i=0;i<n;i++){
    const {at,z,rate,offset,phase}=grains[i];
    const q=cycle(at+sign*rate*t);
    const edge=sin(PI*q),branch=i%4===1?-1:1;
    const breath=sin(phase+t*(1.7+z));
    const arc=sin((q-center)*5.36+.45*sin(speed))*edge;
    const fold=cos(q*8.2-speed*2.3)*edge;
    const x=left+w*q;
    const y=height+bend*(.81*arc+.34*fold*branch+offset*(.44+.53*z)+.06*breath);
    const crest=.5+.5*cos((q-sign*t*.075)*tau*1.68+offset*.38);
    const a=played*brightness*fade(q)*(.53+.32*breath+.13*z)*(.42+.79*crest*crest);
    const d=(small?1.43:1)*(5+z*z*(night?11:14));
    if(i%47===0)p.star(ink[i%7],x,y,d+16,a);
    else p.point(ink[i%7],x,y,d,a);
    if(i%19===4)p.point(ink[i%7],x,y,d*5,.26*a,.76,1);
  }
}

// On the door page, let the light travel just past the painted edge.
// These are the same pigments as the print, not a second copy of its sky.
export function fringe(p,scene,t,night){
  if(!p.look.dust||p.look.flow===4||p.air.rain)return;
  const tall=p.w<665,kind=scene.kind;
  const ink=coolAir.has(kind)?moonlit:gardens.has(kind)?petal:warm;
  const n=(p.small?93:148)*p.look.dust;
  const z0=tall?.345:.138;
  for(let i=0;i<n;i++){
    const {at,z,phase,offset,rate}=grains[i];
    const u=cycle(at+t*rate*.89);
    const v=i%3===1?1-u:u;
    const bright=.42+.58*(.5+.5*cos(v*9-t*1.76))**3;
    const a=(night?1:1.19)*fade(u)*bright*(.66+.32*cos(phase+t*2.1));
    const fold=.063*sin(v*5.8+t*.32)+.018*sin(v*12-t*.66);
    const x=v+.038*offset;
    const y=(i%2===0?z0:.753)+fold*(tall?.73:1)+offset*(tall?.054:.112);
    const d=(tall?.69:1)*(4.1+z*z*9.6);
    if(i%29===0)p.star(ink[i%7],x,y,d*2.06,a);
    else p.point(ink[i%7],x,y,d,a);
    if(i%12===2)p.point(ink[i%7],x,y,d*5.4,a*.28,1,1);
  }
}

// Interpolate a moving fingertip, never two separate taps. The brighter
// grains stop with the hand while the lighter ones continue to fall.
export function silk(p,event,u){
  const {x,y,dx,dy}=event;
  if(!dx&&!dy)return;
  const {spark}=p.look;
  const n=min(p.small?7:11,Math.ceil(Math.hypot(dx*p.w,dy*600)/6));
  const ink=spark===3?2:spark===1?6:0;
  const age=1-u;
  for(let j=0;j<n;j++){
    const q=(j+.3)/n,a=seed(j+67),v=u+q*.046;
    const tx=x-dx*q+(a-.5)*v*.043;
    const ty=y-dy*q+v*v*.093-v*(.018+.036*seed(j+81));
    p.point(j%3?ink:4,tx,ty,(8+11*a)*age,.93*age);
    if(!j)p.point(ink,tx,ty,49,.38*age*age,1,1);
  }
}
