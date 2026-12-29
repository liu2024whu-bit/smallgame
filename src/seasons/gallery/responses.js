import {motif,fade,seed,tau} from './pigment.js';
import {seasonal} from './seasonal.js';
import {silk} from './afterglow.js';

const {min,sin,cos}=Math;
// The five explicit actions keep their public order. Only "随画" depends
// on what sits below the finger, including a separately selected backdrop.
const taps=['','firework','lantern','butterfly','flower','flight'];
const foliage={rose:motif.rose,flower:motif.blush,ginkgo:motif.ginkgo,maple:motif.maple,
  moon:motif.gold,leaf:motif.leaf,gold:motif.gold,bamboo:motif.bamboo};
const outdoors={desk:'flight',pine:'snow',orchard:'flower',lake:'bridge',canal:'lantern',
  summer:'swallow',rain:'rain',autumn:'maple',evening:'candles'};
function subject(source,x,y,outside,look){
  if(look.path)return taps[look.path];
  if(outside){
    if(!look.view){
      if(source.kind==='firework')return y>.57?'reflection':'firework';
      if(source.kind==='dawn')return y>.57?'reflection':'dawn';
      if(source.kind==='bridge'||source.kind==='moon')return y>.57?'reflection':source.kind;
      if(source.view==='canal')return y>.57?'reflection':source.id==='spring'?'flower':'wisp';
    }
    if(source.view==='lake'&&y>.57)return 'lotus';
    if(source.view==='summer'&&y>.57)return 'wake';
    if(source.view==='rain'&&y<.56)return 'drop';
    return outdoors[source.view];
  }
  if(source.kind==='firework'&&y>.55&&y<.84)return 'reflection';
  return source.kind;
}
function scatter(p,kind,x,y,u,breeze){
  const n=p.small?6:9;
  for(let i=0;i<n;i++){
    const v=(u-.23*seed(i+43))/.77;
    if(v<=0||v>=1)continue;
    const z=seed(i+31),angle=i*2.4;
    const dx=(cos(angle)*(65+61*z)*sin(2.3*v)+breeze*121*v)/p.w;
    const dy=min(.23+.15*z,1.07-y)*v*v-(.05+.052*z+Math.max(0,y-.72)*.33)*sin(v*Math.PI);
    const shape=kind==='flower'&&i%3===1?motif.plum:foliage[kind];
    p.object(shape,x+dx,y+dy,19+17*z,angle+v*3.5,fade(v),.74+.25*cos(angle+v*5));
  }
}
function takeOff(p,kind,x,y,u,breeze){
  const a=fade(u),direction=breeze||(x>.63?-1:1);
  // A tap close to the upper edge needs a shallower arc. Wind still decides
  // the direction of travel, even for a mirrored paper plane.
  const dx=direction*(direction===1?1-x:x);
  const rise=min(.42,y*.78);
  const arc=sin(Math.PI*u);
  if(kind==='lantern'){
    const px=x+dx*.16*u+(.5-x)*.072*arc,py=y-rise*u+Math.max(0,.09-y)*arc,d=85-49*u;
    p.point(0,px,py,d*2.2,.48*a,1,1);
    p.object(motif.sky,px,py,d,.084*sin(u*7),a);
    p.point(0,px,py+.0004*d,d*.46,a);
  }else if(kind==='butterfly'){
    const px=x+dx*.29*u+(.5-x)*.23*arc+.039*sin(9*u);
    p.object(motif.blue,px,y-rise*u+.046*arc,79-33*u,.32*cos(6*u),a,.68+.31*sin(29*u));
  }else{
    const bird=kind==='swallow',shape=bird?(sin(29*u)>0?motif.up:motif.down):motif.plane;
    const py=y-rise*u+(.068-min(y,.45)*.33)*arc;
    const angle=bird?.12*cos(6*u):.27-.43*cos(3*u);
    p.object(shape,x+dx*.84*u+(.5-x)*.076*arc,py,(bird?70:96)*(1-u*.52),direction*angle,a,direction);
  }
}
function tap(p,source,x,y,u,outside){
  const plate=!outside&&!p.look.path&&seasonal(source.id);
  const kind=plate?plate.touch(p,x,y,u):subject(source,x,y,outside,p.look);
  if(!kind)return;
  const breeze=p.look.wind===1?-1:p.look.wind===2?1:0;
  const a=fade(u),direction=breeze||(x>.5?-1:1);
  if(foliage[kind]!==undefined)return scatter(p,kind,x,y,u,breeze);
  switch(kind){
    case 'lantern':case 'butterfly':case 'flight':case 'swallow':
      return takeOff(p,kind,x,y,u,breeze);
    case 'dawn':
      p.point(0,x,y,158+104*u,a*.62,.69,1);
      p.point(4,x,y,45,a);
      p.star(4,x,y,44,a);
      break;
    case 'firework':
      p.burst(x,y,u,149,[1,0,2,6,4],p.small?35:52);break;
    case 'lotus':{
      const dx=x+(.5-x)*.096*u,dy=y-.062*u;
      p.point(0,dx,dy,125,a*.54,1,1);
      p.object(motif.lotus,dx,dy,69-25*u,.062*sin(u*6),a);
      p.wave(dx,dy+.029,67,u,0);break;
    }
    case 'bridge':
      for(const arm of [-1,1]){
        const d=sin(u*Math.PI);
        p.star(arm===1?0:2,x+arm*d*.085,y-.137*u-.036*arm*d,47-19*u,a);
      }
      break;
    case 'drop':{
      const v=min(1,u/.53),water=y>.55?.89:.73;
      p.point(4,x,y+(water-y)*v*v,14,fade(v),1.63);
      if(u>.53)p.wave(x,water,69,(u-.53)/.47,4);
      break;
    }
    case 'rain':case 'reflection':case 'wake':
      p.wave(x,y,kind==='rain'?96:72,u,kind==='reflection'?0:4);
      if(kind!=='rain')for(let i=0;i<10;i++){
        const r=seed(i+8),d=kind==='wake'?-u*.16:0;
        p.point(kind==='wake'?4:0,x+d+(r-.5)*u*.14,y+u*(.08*seed(i)-.036),12+14*r,.82*a,.18);
      }
      break;
    case 'steam':case 'wisp':case 'snow':{
      const steam=kind==='steam',snow=kind==='snow';
      for(let i=0;i<(p.small?11:17);i++){
        const v=(u-.37*seed(i))/.63;
        if(v<=0||v>=1)continue;
        const k=seed(i+17),sway=sin(i+v*5);
        const px=x+v*(breeze*.065+(steam?.042:.123)*sway);
        const py=y+v*(.135+.22*k)*(snow?1:-1);
        if(steam)p.point(4,px,py,29+56*v,.27*fade(v),1.56,1);
        else p.point(snow?4:0,px,py,7+14*k,.94*fade(v));
      }
      if(!steam)p.star(snow?2:0,x,y,43,a);break;
    }
    case 'radio':case 'chime':case 'projector':{
      const lens=kind==='projector',chime=kind==='chime';
      const ox=lens&&!outside?source.x:x,oy=lens&&!outside?source.y:y;
      const dx=lens?(Math.hypot(x-ox,y-oy)<.09?.43:x-ox):direction*(chime?.16:.29);
      const dy=lens?y-oy:chime?-min(.25,y*.75):-.048;
      for(let j=0;j<2;j++)for(let i=0;i<(p.small?7:11);i++){
        const v=(u-.16*j-.016*i)/.69;
        if(v<=0||v>=1)continue;
        const px=ox+v*dx,py=oy+v*dy+(lens?.068*v*(j-.5):.051*sin(9*v+j));
        if(!i)p.star(j?2:0,px,py,36,fade(v));
        else p.point(j?2:4,px,py,13-i*.8,fade(v)*(1-i/12));
      }
      break;
    }
    case 'luck':
      for(let i=0;i<4;i++){
        const angle=tau*(i+.5)/4,r=sin(u*Math.PI*.75);
        const px=x+.043*r*sin(angle),py=y+.065*r*cos(angle);
        p.point(5,px,py,72,.66*a,1,1);
        p.star(0,px,py,21,a);
      }
      break;
    case 'candles':case 'tree':
      p.point(0,x,y,137,.59*a,1,1);
      p.star(0,x,y,51,a);
      for(let i=0;i<3;i++){
        const v=(u-i*.09)/.82;
        if(v<=0||v>=1)continue;
        p.object(motif.star,x+(i-1)*.094*v,y-min(y*.74,.31)*v,31-11*v,i+v*2,fade(v));
      }
      break;
  }
}
export function responses(p,source,t,touches,outside){
  const {spark}=p.look;
  for(const event of touches){
    const u=(t-event.time)/event.life;
    if(u<0||u>=1)continue;
    const {x,y,hand}=event;
    if(hand)silk(p,event,u);
    else if(!event.contact)tap(p,source,x,y,u,outside);
    // A brief point of contact is visible immediately, even before a delayed
    // petal opens. Reserve the continuous trail for actual pointer movement.
    if(!hand&&!spark){
      if(u<.23)p.point(4,x,y,34,1-u/.23);
      continue;
    }
    if(spark===1||spark===2){
      p.object(spark===1?motif.blush:motif.gold,x+.062*u*sin(x*18),y+.068*u,26-9*u,u*5,fade(u));
    }
    const n=hand?(p.small?4:6):(p.small?7:12);
    for(let i=0;i<n;i++){
      const r=(hand?44:89)*Math.sqrt(u)*(.4+.7*seed(i));
      const a=i*tau*.618+u*.53;
      const px=x+cos(a)*r/p.w,py=y+(sin(a)*r-u*33)/600;
      if(spark===3&&i===1)p.star(2,px,py,32,1-u);
      p.point(spark===2?0:spark===3?2:[0,4,2,6][i%4],px,py,(spark===4?32:hand?13:17)*(1-u*.69),1-u,1,spark===4?1:0);
    }
  }
}
