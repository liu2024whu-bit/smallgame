import {cycle,fade,seed} from './pigment.js';
import {shine,chase} from './moments.js';

const {sin,cos,PI}=Math;
const windows=[[.424,.548],[.393,.552],[.37,.555],[.325,.557],[.29,.558],[.255,.558],[.228,.559]];

// The farther reach is almost still. The same shaft of light breaks into
// broader strokes as it reaches the fence at the foot of the painting.
function river(p,t,u){
  const n=p.small?24:43;
  for(let i=0;i<n;i++){
    const z=(i+.5)/n,phase=2*t+11*i;
    const x=.742+(.038+.116*z)*(seed(69+i)-.5+.085*sin(phase));
    const y=.504+z*.447+(.001+.004*z)*sin(phase*.72);
    const shimmer=.5+.5*sin(phase+i);
    const front=fade((u-.14-.49*z)/.37);
    const size=(10+28*z)*(1+.65*front);
    p.point(i%3?4:0,x,y,size,.06+.35*shimmer**2+.53*front,.13);
    if(i%8===2&&front>.12)p.star(4,x,y,13+17*z,front*shimmer);
  }
}
function crossing(p,t,a){
  // Steam follows the painted plume astern, above the red funnel.
  for(let i=0;i<6;i++){
    const v=cycle(t*.39+i/6);
    p.point(4,.336-v*(.06+.018*v),.467-.09*v+.005*sin(t*4+v*9),20+44*v,
      fade(v)*(.24+.31*a),.81,1);
  }
  for(let i=0;i<(p.small?8:14);i++){
    const v=cycle(t*.46+seed(i+30));
    p.point(4,.162-.157*v,.643+v*(.046*seed(i+3)-.01),14+25*v,fade(v)*(.33+.61*a),.16);
  }
}
// Warm breaks in the mist travel with the light from the ridge. The
// reflected glints widen as they approach the foreground, leaving a gap
// where the pier covers the left of the river.
function firstLight(p,u){
  if(p.air?.rain||u<=0||u>=1)return;
  const sky=fade(u),t=PI*u,level=.742;
  const n=p.small?76:132;
  for(let j=0;j<n;j++){
    const a=seed(341+j),z=seed(241+j),k=seed(643+j);
    const q=(u-.21*a)/.77;
    if(q<=0||q>=1)continue;
    const d=(1-cos(PI*q))*.5;
    const x=level+(.42+.7*k)*(a-.64)*(a>.64?.598:.89)*d;
    const y=.343-(.026+.155*z)*d-.016*sin(q*4+j);
    const hot=fade(q)*(.4+.6*sin(t*2.1+j)**4);
    if(j%12===0)p.star(0,x,y,22+z*22,hot);
    else p.point(j%4?0:4,x,y,7+11*z,hot,.68);
    if(j%8===0)p.point(0,x,y,125+86*z,hot*.17,.21,1);
  }
  const ray=(u-.12)/.84;
  if(ray>0&&ray<1){
    for(let j=0;j<(p.small?27:42);j++){
      const depth=ray-.31*seed(908+j);
      if(depth<=0)continue;
      const w=.038+depth*depth*.156;
      const x=level+w*(seed(1048+j)-.5);
      const y=.5+.409*depth;
      const a=fade(ray)*(.4+.6*sin(t*4+j)**2);
      p.point(j%2?0:4,x,y,16+depth*25,a,.145);
      if(j%7===0)p.star(4,x,y,17+18*depth,a);
    }
  }
  // There are three gulls over the ferry. The last wakes the bell tower.
  chase(p,[[.585,.235],[.468,.19],[.307,.176],[.161,.317]],(u-.24)/.72,4,74);
  p.point(0,.74,.344,262,.37*sky,.105,1);
}

export const dawn={
  idle(p,t,u){
    const a=sin(PI*u)**2;
    if(!p.air?.rain){
      p.point(0,.74,.34,173+184*a,.18+.035*sin(t*1.2)+.44*a,.67,1);
      river(p,t,u);
    }
    crossing(p,t,a);
  },
  play(p,u){
    chase(p,windows,(u-.19)/.81,0,49);
    if(p.air?.rain)return;
    firstLight(p,u);
    const a=fade(u);
    p.point(4,.74,.34,95,a*.69);
    p.point(0,.74,.48,302,a*.43,.24,1);
    p.point(0,.74,.5+.403*u,129,a*.68,.68,1);
  },
  touch(p,x,y,u){
    if(y<.35&&x<.61){
      chase(p,[[.305,.175],[.465,.197],[.58,.232]],u,4,88);
      return;
    }
    if(y>.433&&y<.646&&x>.132&&x<.527){
      chase(p,windows,u,0,54);
      p.wave(.144,.652,69,u,4);
      return;
    }
    if(y>.5)return x<.31?'wake':'reflection';
    // A touch in the open sky lends the sun to the water.
    shine(p,.74,.34,148,fade(u));
    const z=.505+.423*u;
    p.point(0,.742,z,136,fade(u)*.54,.54,1);
    for(let i=0;i<6;i++)p.point(4,.742+(seed(i+9)-.5)*.089,z-.068*seed(i+22),34,
      fade(u)*(.6+.35*sin(13*u+i)),.13);
  },
};
