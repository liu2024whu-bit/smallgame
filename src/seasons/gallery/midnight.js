import {leapDuration,tide} from './tide.js';
import {layer,cycle,seed,fade,limit,tau} from './pigment.js';
import {shell,willow,reflections} from './pyrotechnics.js';
import {inscription} from './lettering.js';
import {zero,sequence,crossing} from './score.js';
import {inkTargets} from '../../christmas/hand-light.js';
import {strokes} from '../studio/signature.js';
import {defaults} from '../studio/design.js';

const {sin,cos,min,max}=Math;
const ease=u=>.5-.5*cos(Math.PI*limit(u));
export function frameFor(aspect){
  const h=max(.59,min(1.3,aspect/1.5)),w=h*1.5/aspect;
  const y=h>=1?(1-h)*.42:.99-h;
  const water=y+h*.644,portrait=aspect<1.02;
  const textY=portrait?max(.195,min(.29,y+.025)):y+h*.39;
  return {x:(1-w)*.5,y,w,h,water,textY,portrait};
}
// The two paintings are clipped at their original aspect ratio. Only open sky
// is extended above a portrait crop. Keep the waterline stable on rotation.
function page(ctx,img,width,height,box,clock,alpha){
  if(!img||alpha<=0)return;
  const {x,y,w,h}=box;
  const l=clock&&x<0?x*.64:x;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.drawImage(img,l*width,y*height,w*width,h*height);
  const ink='#091631';
  if(y>0){
    const haze=ctx.createLinearGradient(0,y*height,0,(y+.13*h)*height);
    haze.addColorStop(0,ink);haze.addColorStop(1,ink+'00');
    ctx.fillStyle=haze;ctx.fillRect(0,0,width,(y+.13*h)*height);
  }
  if(x>0){
    const edge=ctx.createLinearGradient(0,0,width,0);
    for(const [pos,a] of [[0,1],[x,1],[x+.12*w,0],[1-x-.12*w,0],[1-x,1],[1,1]])
      edge.addColorStop(pos,ink+(a?'':'00'));
    ctx.fillStyle=edge;ctx.fillRect(0,0,width,height);
  }
  ctx.restore();
}
function comet(p,t,center,cy,r){
  const progress=cycle(t/(zero/3));
  for(let i=0;i<(p.small?34:60);i++){
    const v=i?seed(i):0,k=progress-v*.24;
    const angle=k*tau-1.57;
    const size=r*(1+.17*(seed(i+151)-.5)*v);
    const x=center+size*cos(angle)/p.w,y=cy+size*sin(angle)/600;
    if(!i)p.star(0,x,y,20,1);
    else p.point(i%2?0:4,x,y,3+seed(i+87)*6,1-v);
  }
}
// Hand-drawn wishes can arrive by the same path as a typeset line.
let drawing;
function signature(p,sketch,cy,t,amount){
  if(drawing?.key!==sketch)drawing={key:sketch,dots:inkTargets(strokes(sketch),510)};
  const {dots}=drawing;
  const scale=min(1,p.w/400);
  const unit=min(p.w,424)*.87;
  for(let i=0;i<dots.length;i+=3){
    const a=limit(amount*1.33-dots[i+2]*.33);
    const x=.5+dots[i]*unit/p.w+(1-a)*.11*cos(i);
    const y=cy+dots[i+1]*unit/600+(1-a)**2*.18;
    p.point(i%2?0:4,x,y,scale*(8+2*sin(i+t*3)),a);
  }
}
export function paintNight(ctx,width,height,plates,card,t,added=[],small=false,automatic=true){
  const box=frameFor(width/height),{water,portrait,textY}=box;
  const mix=ease((t-zero+.35)/.83);
  ctx.save();ctx.globalAlpha=1;
  ctx.fillStyle='#091631';ctx.fillRect(0,0,width,height);
  if(mix<1)page(ctx,plates.clock,width,height,box,true,1);
  page(ctx,plates.river,width,height,box,false,mix);
  const v=ctx.createLinearGradient(0,0,0,height);
  v.addColorStop(0,'#050e23a6');v.addColorStop(.14,'#07172e0a');
  v.addColorStop(.76,'#0b193100');v.addColorStop(.985,'#071229f2');
  ctx.fillStyle=v;ctx.fillRect(0,0,width,height);
  const p=layer(ctx,width,height,null,1,defaults(card),t,small);
  for(let i=0;i<(small?74:128);i++){
    const z=seed(i+27),a=.5+.49*cos(5*seed(i+19)+t*1.32);
    const y=cycle(seed(i+96)-t*.005)*water;
    const x=seed(i)+.009*cos(2*i+t*.31);
    if(i%19===0)p.star(0,x,y,8+z*9,a*.68);
    else p.point(i%3?4:2,x,y,1.5+z*z*5,a*.76);
  }
  if(t<zero){
    const n=t/(zero/3);
    const x=portrait?.5:.722,y=portrait?textY:box.y+.37*box.h;
    const r=portrait?min(p.w*.16,57):min(p.w*.091,77);
    comet(p,t,x,y,r);
    inscription(p,String(max(1,3-Math.floor(n))),{x,y,width:.32,height:r/413},t,1,.95*limit((1-cycle(n))*6));
    reflections(p,t,portrait?.81:.696,box.y+.53*box.h,portrait?.24:.32,.66);
  }
  const after=t-zero;
  if(Math.abs(after)<.67)p.point(0,.5,water-.07,720,.38*(1-Math.abs(after)/.67)**3,1,1);
  if(after>-.54){
    const rose=box.y+(portrait?.16:.185)*box.h;
    const r=portrait?p.w*.255:101;
    if(!card.salvo){
      shell(p,.28,rose,after+.49,0,r,water);
      shell(p,.738,rose-.041,after+.22,3,r*.8,water);
      shell(p,.546,rose-.014,after-.32,1,r*.76,water);
    }
    willow(p,.5,rose+.005,(after-.05)/2.48,r*1.18);
    reflections(p,t,.5,water,.9,max(0,mix));
    const arrival=added.find(s=>s.water);
    const leap=t-(arrival?.at??(automatic?crossing(card.salvo):Infinity));
    const veil=portrait?0:fade(leap/leapDuration);
    tide(p,water,leap,portrait,arrival?.x);
    const builtIn=sequence(card.salvo);
    for(const event of [...builtIn,...added]){
      if(event.water)continue;
      const {x,y,hue,at}=event;
      const age=t-at;
      if(age>=0&&age<2.44)shell(p,x,.072+y*(water-.139),age,hue,r*(.7+.38*seed(hue+12)),water);
    }
    const rise=ease((after-.22)/1.66);
    if(rise&&veil<1){
      if(card.sketch)signature(p,card.sketch,textY,t,rise*(1-veil));
      else inscription(p,card.lights?.trim()||'新年快乐',{x:.5,y:textY,width:portrait?.84:min(.66,620/p.w),height:portrait?.116:.148},t,rise,limit(rise*1.68)*(1-veil),veil);
    }
  }
  ctx.restore();
}
