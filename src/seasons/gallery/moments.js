import {fade,seed,limit} from './pigment.js';

const {sin,cos,PI}=Math;
export function shine(p,x,y,size,a,ink=0){
  p.point(ink,x,y,size,a,1,1);
  p.star(ink,x,y,size*.32,a);
}
// The same pins can be lit in the painting, in a recording or under a finger.
export function chase(p,pins,u,ink,size){
  if(u<=0||u>=1)return;
  for(let i=0;i<pins.length;i++){
    const v=u*1.95-i*.95/(pins.length-1);
    if(v>0&&v<1)shine(p,...pins[i],size,sin(v*PI)**2,ink);
  }
}
export function glints(p,x,y,w,deep,t,ink,n=16){
  for(let i=0;i<n;i++){
    const z=seed(3*i),s=sin(t*(1+z)+i*31);
    p.point(ink,x+(seed(5+i)-.5+.075*s)*w,y+z*deep,10+23*z,.11+.61*s*s,.13);
  }
}
// Watercolour vapour rises from the liquid, bending more as it cools.
export function plume(p,x,y,u,height=.28,sway=.036){
  for(let i=0;i<(p.small?9:14);i++){
    const v=(u-.28*seed(i+53))/.72;
    if(v<=0||v>=1)continue;
    const drift=sway*(sin(6*v+i*.14)+.77*(seed(i+3)-.5))*(.24+v);
    p.point(4,x+drift,y-height*v,23+v*47,.29*fade(v)*(1-.56*v),1.46,1);
  }
}
// A single loose petal takes the breeze. Only its paper-thin edge turns.
export function petal(p,shape,u,x,y,dx,dy,size,phase=0,lift=.064){
  if(u<=0||u>=1)return;
  const gust=sin(PI*u);
  const wind=p.look.wind===1?-1:p.look.wind===2?1:0;
  const xx=x+dx*u+(.034*sin(6*u+phase)+wind*.031)*gust;
  const yy=y+dy*(.51+.49*u)*u-lift*gust;
  p.object(shape,xx,yy,size,phase+3*u,fade(u),.68+.31*cos(8*u+phase));
}
// A small wake of glints that sweeps past a real detail, without an outline.
export function gleam(p,from,to,u,ink,lift=.08,size=36){
  const [x,y]=from,[X,Y]=to;
  for(let i=0;i<(p.small?7:12);i++){
    const q=(u-.012*i)/.86;
    if(q<=0||q>=1)continue;
    const v=.5-.5*cos(q*PI),a=x+(X-x)*v,b=y+(Y-y)*v-lift*sin(PI*v);
    if(!i)p.star(ink,a,b,size,fade(q));
    else p.point(ink,a,b+.006*sin(i*2.4)*sin(PI*q),size*.42,.79*(1-i/12)*fade(q));
  }
}
// A few flakes in the open air. A window frame must never snow into the room.
export function flurry(p,u,left,right,floor){
  for(let i=0;i<(p.small?14:30);i++){
    const v=limit(u*1.47-.47*seed(i));
    if(!v||v===1)continue;
    const x=left+(right-left)*(.12+.76*seed(4*i)+.091*sin(v*7+i));
    p.point(4,x,floor*v,7+12*seed(i+6),fade(v));
  }
}
