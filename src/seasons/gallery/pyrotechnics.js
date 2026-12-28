import {seed,fade,cycle} from './pigment.js';
import {blossom} from './blossoms.js';

const colours=[[0,4,0],[6,1,0],[2,4,2],[3,6,4],[5,5,2]];
const {sin,cos,max,min}=Math;

// A launch and its reflection have one clock. The fragments break up at
// the waterline instead of duplicating a second firework upside down.
export function shell(p,x,y,age,hue,radius,shore=.64,weight=1){
  if(age<0||age>2.44)return;
  const tones=colours[hue],head=tones[0],water=shore+.009;
  const span=min(shore-.02,max(.04,shore-y));
  const dx=(.5-x)*.23+.019*sin(18*x);
  const q=age/.51;
  if(q<1.62){
    for(let i=0;i<(p.small?17:28);i++){
      const v=q-i*(p.small?.035:.021);
      if(v<0||v>1)continue;
      const d=1-v;
      const xx=x+dx*d*d+.004*sin(v*9)*d+.003*(seed(i)-.5);
      const yy=y+span*d*(.56+.44*d);
      const a=(1-(q-v)/.63)*weight;
      if(!i)p.star(0,xx,yy,21,a);
      else p.point(i%3?0:4,xx,yy,4+seed(170+i)*6,a);
    }
  }
  const u=(age-.5)/1.94;
  if(u<0||u>=1)return;
  const r=min(radius,(shore-y)*600/(hue===0?1.68:1.1));
  blossom(p,x,y,u,max(radius*.37,r),tones,hue,weight);
  const dawn=fade(u)*weight;
  if(u<.35)p.star(head,x,y,radius*.48,dawn*(1-u/.35));
  const n=p.small?21:42;
  for(let j=0;j<n;j++){
    const b=seed(j+21),z=seed(j+74);
    const v=cycle(b+age*.062);
    const xx=x+(z-.5)*(.026+.104*v)+.008*cos(67*v+3*age);
    const yy=water+v*(1-water)*.86;
    const shine=dawn*(.49+.49*sin(11*age+37*b))*(1-.6*v)*(1-.45*u);
    p.point(tones[j%3],xx,yy,10+29*z,shine,.12);
  }
  p.wave(x,shore+.051,106,u,head,.6*dawn);
}
export function reflections(p,t,x0=.5,y=.655,span=.48,alpha=1){
  for(let i=0;i<(p.small?28:57);i++){
    const x=x0+span*(seed(i+13)-.5);
    const v=cycle(seed(i+29)+.03*t);
    p.point(i%6?0:4,x+.008*cos(v*37+t*1.83),y+(1-y)*v,9+30*v,
      alpha*(.43+.41*sin(v*17+t*3+11*i))*fade(v),.12);
  }
}
// A bloom carries long drooping tips. It is used only at the change of year.
export function willow(p,x,y,t,r){
  if(t<=0||t>=1)return;
  const a=fade(t),n=p.small?26:46;
  for(let i=0;i<n;i++){
    const theta=i*2.39996,velocity=1-.34*seed(i);
    const dx=r*cos(theta)*velocity/p.w,dy=r*sin(theta)*velocity/600;
    for(let j=0;j<12;j+=p.small?2:1){
      const q=t-j*.016;
      if(q<0)break;
      const z=1-Math.exp(-q*4.9);
      const xx=x+dx*z+.014*q*q;
      const yy=y+dy*z+.315*q*q;
      p.point(j?0:4,xx,yy,8-.38*j,a*(1-j/12)*(.72+.27*sin(i+t*20)));
    }
  }
}
export function harbour(p,t){
  const level=.641;
  shell(p,.29,.18,t%6.5,0,112,level);
  shell(p,.733,.15,(t+4.69)%6.5,3,69,level);
  shell(p,.548,.17,(t+2.89)%6.5,1,84,level);
  reflections(p,t,.51,level+.018,.81,.73);
}
