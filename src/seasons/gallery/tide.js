import {seed,limit,fade} from './pigment.js';

const {sin,cos,pow,PI,min,max}=Math;
export const leapDuration=3.68;
// A back, throat pleats, narrow tail stock and two flukes. Sample them once
// in body space. Flukes, belly and pectoral fins follow different phases.
let cloud;
function grain(x,y,tint,size,weight,joint=0){
  const n=cloud.length;
  cloud.push({x,y,tint,size,weight,joint,r:seed(n),s:seed(n+731)});
}
function body(q){
  const height=.144*pow(sin(PI*pow(q,.77)),.58)*pow(1.12-q,1.1)+.012;
  const spine=.004-.087*q*q-.018*sin(q*PI*2);
  return [spine,height];
}
function prepare(){
  cloud=[];
  for(let i=0;i<1470;i++){
    const q=seed(i),x=.48-.89*q;
    const [cy,r]=body(q);
    const top=i%2===0;
    const rim=i%3!==1;
    const y=cy+(top?-1:1)*r*(rim?1-seed(i+132)*.135:seed(i+42));
    grain(x,y,top?2:rim?0:4,rim?4.3:3.3,rim?.87:.43);
  }
  for(let i=0;i<230;i++){
    const q=seed(188+i),f=i%2?1:-1;
    const d=f*(.16*q+.015*sin(PI*q));
    grain(-.384-.144*q+(.036+seed(i)*.072)*sin(q*PI),-.081+d*.81,2,4.9,.88,1);
  }
  for(let i=0;i<196;i++){
    const q=seed(87+i),v=seed(i+184);
    grain(.183-.27*q,.04+.16*q+.047*sin(PI*q)*v,4,4.4,.8,2);
    const [cy,h]=body(q*.29);
    grain(.48-.256*q,cy+h*(.4+(i%3)*.21),0,3,.72);
  }
  for(let i=0;i<70;i++){
    const q=i/70;
    grain(-.07-.102*q,-.083-.069*sin(PI*q)*(.65+.35*seed(i)),2,3.5,.7);
  }
  grain(.335,.017,4,15,1,3);
}
export function tide(p,water,t,portrait,x=.26){
  if(t<=0||t>=leapDuration)return;
  if(!cloud)prepare();
  const u=t/leapDuration,side=x>.5?-1:1;
  const start=min(.82,max(.18,x));
  const end=side>0?.81:.19;
  const cx=start+(end-start)*u;
  const size=min(p.w*(portrait?.595:.382),portrait?282:338);
  const peak=portrait?.198:.253;
  const arc=sin(PI*u);
  const cy=water+.023-peak*arc;
  const angle=-.52*cos(PI*u),sn=sin(angle),cs=cos(angle);
  const glow=fade(u),free=(1-glow)**2,beat=t*4;
  p.wave(start,water+.061,124,u*2.7,2);
  p.wave(end,water+.03,132,(u-.76)*3.55,0);
  const ctx=p.ctx;
  ctx.save();
  ctx.translate(cx*p.w,cy*600);
  ctx.rotate(angle*side);ctx.scale(size*.96,size*.46);
  const shade=ctx.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#041131');shade.addColorStop(.55,'#081438d6');shade.addColorStop(1,'#08143800');
  ctx.fillStyle=shade;ctx.globalAlpha=glow*.93;ctx.fillRect(-1,-1,2,2);
  ctx.restore();
  p.point(2,cx,cy,size*1.46,.35*glow,.4,1);
  p.point(2,cx,water+.04,size*.89,.45*glow,.21,1);
  // Sample the upper and lower edges evenly, including on a small screen.
  for(let i=0;i<cloud.length;i++){
    const b=cloud[i];
    if(p.small&&b.r>.68&&b.joint!==3)continue;
    const flick=.039*sin(beat+b.x*6);
    const aft=max(0,.16-b.x);
    const ax=b.x+(b.joint===1?flick*.5:b.joint===2?-.32*flick:0);
    const tip=b.joint===1?limit((-.383-b.x)*7):0;
    const ay=b.y+aft*aft*.19*sin(beat+5*b.x)+(b.joint===1?flick*tip:b.joint===2?-flick:0);
    const xx=cx+side*size*(ax*cs-ay*sn)/p.w+free*(b.r-.5)*.39;
    const yy=cy+size*(ay*cs+ax*sn)/600+free*(b.s-.5)*.16;
    const power=glow*b.weight*(.76+.24*sin(25*b.r+beat));
    if(b.joint===3)p.star(4,xx,yy,15,glow);
    else if(yy<water+.009){
      p.point(b.tint,xx,yy,b.size*min(1.61,size/146)*(p.small?1.3:1),power*1.16);
      if(!(i%67))p.star(2,xx,yy,13,power);
    }else p.point(2,xx,water+.018+b.r*.045,12,power,.17);
  }
  for(let i=0;i<86;i++){
    const v=seed(i+44),s=seed(i),r=limit(u-v*.21);
    const xx=start+(end-start)*r-.18*side*v;
    const yy=water+.01+s*.07-peak*sin(PI*r)*(1-v*.48);
    p.point(i%3?2:0,xx,yy,3+9*s,(1-v)*glow*.84);
  }
}
