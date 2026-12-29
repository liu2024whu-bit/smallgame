import {rise} from './growth.js';
import {glimmer} from './lustre.js';

const {sin,cos,abs,min,max}=Math;
// A warm moving light, not a stroked path. Measure every point from the
// clock so that pauses and non-real-time recording have the same tail.
export function firefly(stamp,ink,glow,x0,y0,x1,y1,s,t,lift,bend,power,small=false){
  if(t<0||t>1.32||power<.03)return;
  const n=small?37:71;
  const side=x0<x1?1:-1;
  for(let i=n;i>=0;i--){
    const trail=i/n,u=t-.32*trail;
    if(u<0||u>1)continue;
    const f=u*(1.25-u*.25),v=sin(Math.PI*f);
    const loop=sin(f*6.283);
    const angle=i*2.4+u*10;
    const dust=trail*(.009+.013*trail)*s;
    const x=x0+(x1-x0)*f+s*side*bend*v*loop+cos(angle*3.64)*dust;
    const y=y0+(y1-y0)*f-s*v*(lift+.037*loop)+sin(angle)*dust;
    const a=rise(u*11)*rise((1-u)*9)*(1-trail)*power;
    const d=s*(.0042+.008*cos(angle*5.71)**2);
    stamp(i%4?ink:glow,x,y,d,a*(.55+.45*sin(angle)**2));
    if(!i){
      stamp(glow,x,y,s*.127,.68*a);
      stamp(ink,x,y,s*.036,a);
      stamp(glimmer(),x,y,s*.074,a);
    }else if(i%17===0)stamp(glimmer(),x,y,s*.024,.76*a);
  }
}

// The little sheep sets off a spark along the bank. The two sides of the
// lantern light up from the tassel, swinging with the knot. The clock
// answers the tower at twelve, then each pair of hour marks follows.
export function lightFestival(stamp,spring,x0,y0,cx,cy,s,tilt,progress,phase,gold,light,accent,gain){
  const launch=rise(1-abs(progress-.084)*8);
  const echo=phase>=0?rise(1-abs(phase-Math.round(phase))*4):0;
  if(launch||echo){
    stamp(gold,x0,y0,s*.19,gain*(.63*launch+.5*echo));
    stamp(glimmer(),x0,y0,s*.068,gain*max(launch,echo));
  }
  if(progress>=.96)return;
  const dx=spring?-.65*sin(tilt)*s:0;
  const dy=spring?(.65*cos(tilt)-.415)*s:-.233*s;
  firefly(stamp,light,accent,x0,y0,cx+dx,cy+dy,s,(progress-.03)/.393,
    spring?.059:.21,spring?.072:.116,gain,s<500);
  for(let step=0;step<=(spring?8:6);step++){
    const q=step/(spring?8:6),a=Math.PI*q;
    const power=gain*rise(1-abs(progress-.424-.409*q)*8);
    if(power<.02)continue;
    for(let k=-1;k<=1;k+=2){
      if(k===1&&(q===0||q===1))continue;
      const r=spring?.301:q===0?.233:.256;
      const u=k*r*sin(a),v=spring?.379+.271*cos(a):.415-r*cos(a);
      const x=cx+s*(u*cos(tilt)-v*sin(tilt)),y=cy+s*(v*cos(tilt)+u*sin(tilt)-.415);
      stamp(accent,x,y,s*.122,power*.66);
      stamp(light,x,y,s*.038,power*.9);
      stamp(glimmer(),x,y,s*.074,power);
    }
  }
}
