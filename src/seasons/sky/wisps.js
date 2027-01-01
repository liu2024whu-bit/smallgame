import {seed,cycle,fade} from '../gallery/pigment.js';
import {foil} from './goldleaf.js';
import {motionOf} from '../reel/motion.js';
import {TAU} from './grains.js';

const {sin,cos,abs,max}=Math;

// The head and its fading dust follow one path. Depth selects the draw
// pass, so a stream is covered by the object when it turns away.
export function wisps(id,{S,X,Y,time,wind,open,lit,small,yaw,tilt},{light,star,inks,day,ctx}){
  const kind=motionOf(id);
  const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt);
  const count=small?96:174;
  const speed=kind==='ember'?.134:kind==='breeze'?.126:.093;
  const visit=time*speed*wind+.142*open*wind;
  const banks=id==='qixi',water=kind==='tide'&&id!=='mid-autumn';
  const colours=kind==='frost'||water?[3,1]:kind==='flower'?[6,0]:[0,1];
  const far=[],near=[];
  for(let lane=0;lane<2;lane++){
    const side=lane?1:-1;
    const now=banks?visit*1.37:visit*(lane?1.22:1)+.48*lane;
    for(let i=0;i<count;i++){
      const t=i/count,n=seed(i+317*lane),q=seed(i+821);
      const tail=t*(.28+.72*t)*(lane?.27:.39);
      const f=cycle(now-wind*tail),a=TAU*f;
      const j=(n+q-1)*(.002+.068*t*t);
      const noise=.012*t*sin(53*a)+j;
      let x,y,z,gain=1;
      if(banks){
        // Both banks converge over the keystone, well below the twin stars.
        x=side*(.49-.494*f);
        y=.128-.287*sin(1.83*f)+.036*sin(7*f)+noise;
        z=.019+.11*cos(6*f);
        gain=fade(f);
      }else if(water){
        x=side*(.49-.98*f);
        z=.025+.204*sin(a+.6);
        y=.17+.066*lane+.027*sin(8*f+side)+.53*noise;
        gain=fade(f);
      }else if(kind==='flower'){
        const r=(lane?.343:.388)+.025*sin(3*a)+noise;
        x=r*cos(a);z=.327*sin(a);
        y=side*.071-.193*sin(a)+.128*cos(a)+.036*cos(3*a)+noise;
      }else if(kind==='breeze'){
        x=side*(.49-.98*f);
        y=.216-.403*f+.085*sin(8*f)+noise;
        z=.27*cos(a+side*1.8);
        gain=fade(f);
      }else if(kind==='ember'){
        x=side*(.312+.063*sin(2*a+time*.42)+noise);
        y=.371-.793*f;z=.226*cos(a*1.6+side);
        gain=fade(f);
      }else{
        const r=.37+.044*lane+noise;
        const slope=lane?-.53:.47;
        x=r*cos(a);y=.181*sin(a)+slope*x+noise;z=.283*sin(a);
      }
      const depth=z*ca-x*sa,scale=1/(1-.36*depth);
      const px=X+S*(x*ca+z*sa)*scale,py=Y+S*(y*ct-depth*st)*scale;
      const blink=.48+.52*cos(time*2.9+n*21)**4;
      const alpha=lit*gain*(1-t)**.79*(.77+.28*open)*(lane?.79:1)*blink*(.88+depth);
      if(alpha<.045)continue;
      const bank=depth<0?far:near;
      bank.push(px,py,S*(.0038+.009*n*n)*(day?1.16:1),alpha,i%6?colours[lane]:1,i===0?1:0);
    }
  }
  return front=>{
    const bank=front?near:far;
    if(day){ctx.save();ctx.globalCompositeOperation='source-over';}
    for(let i=0;i<bank.length;i+=6){
      const x=bank[i],y=bank[i+1],r=bank[i+2],a=bank[i+3],c=bank[i+4];
      light(day?foil(c):inks[c][0],x,y,r,a);
      if(i%42===0)light(inks[c][1],x,y,r*5,a*.61);
      if(bank[i+5])star(x,y,.058*S,max(.09,a*2),c);
    }
    if(day)ctx.restore();
  };
}
