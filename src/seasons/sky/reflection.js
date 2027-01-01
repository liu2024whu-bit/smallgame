import {rowing} from './cues.js';
import {swatch} from '../../christmas/sky-paper.js';
import {seed,cycle} from '../gallery/pigment.js';

const {sin,cos}=Math;
const washes=new WeakMap();
let shade;

// Measured from the last painted row of the stonework or hull. The oars
// enter the water below that row and don't belong in the mirrored hull.
export function waterEdge(id,{x,y,w,h,l,top,flat,angle},pose){
  const bridge=id==='qixi',moon=id==='mid-autumn',race=id==='dragon-boat';
  const line=race?.867:bridge?.958:moon?.955:.963;
  const distance=top+line*h;
  const cx=x+flat*(l+.5*w-distance*sin(angle));
  const level=moon?pose.Y+pose.S*.241:y+distance*cos(angle);
  const width=w*flat*cos(angle);
  const fall=pose.S*(bridge?.19:moon?.215:race?.128:.143);
  return {cx,level,line,width,fall,bridge,moon,race};
}

// One translucent wash per source cell. Downsampling the pigment before it
// reaches the water removes hard outlines, even in a large print. Break up
// the reflected shapes locally so there are no hard joins across the river.
function wash(art,rect,line){
  if(washes.has(rect))return washes.get(rect);
  const [x,y,w,h]=rect;
  const tint=document.createElement('canvas'),image=document.createElement('canvas');
  tint.width=88;tint.height=29;
  const source=tint.getContext('2d');
  source.translate(0,tint.height);source.scale(1,-1);
  source.drawImage(art,x,y,w,line*h,0,0,tint.width,tint.height);
  image.width=304;image.height=108;
  const ctx=image.getContext('2d');
  // A soft body underneath a scatter of separate flecks. No row of the
  // texture spans the water, and the two banks never repeat each other.
  ctx.globalAlpha=.48;
  ctx.drawImage(tint,0,0,304,108);
  for(let i=0;i<265;i++){
    const u=seed(i),v=seed(i+286);
    const x=u*304+(seed(i+617)-.5)*(5+31*v);
    const y=v*101+2*sin(47*u+18*v);
    const width=8+seed(i+73)*31;
    ctx.globalAlpha=.36+.39*seed(i+16);
    ctx.drawImage(tint,u*78,v*26,10,2,x-width/2,y,width,1+3*seed(i+616));
  }
  ctx.globalCompositeOperation='destination-in';
  const depth=ctx.createLinearGradient(0,0,0,image.height);
  depth.addColorStop(0,'#fff');
  depth.addColorStop(.36,'#ffffff94');
  depth.addColorStop(.76,'#ffffff24');
  depth.addColorStop(1,'#ffffff00');
  ctx.globalAlpha=1;ctx.fillStyle=depth;ctx.fillRect(0,0,image.width,image.height);
  washes.set(rect,image);
  return image;
}

function lampPath(tools,x,y,span,fall,strength,rate,index,n){
  const {inks,light}=tools;
  light(inks[0][1],x,y+fall*.27,span*1.22,strength*.28,fall/span*.8);
  for(let i=0;i<n;i++){
    const j=i+index*29,q=(i+seed(j))/n;
    const a=rate*(.91+seed(j+27)*.62)+q*16+index;
    const width=span*(.17+.63*seed(j+72))*(.75+.47*q);
    const dx=span*(.49+q)*(.41*sin(a)+.57*(seed(j+31)-.5));
    const dy=fall*(q+.016*cos(a));
    light(inks[i%4?0:1][0],x+dx,y+dy,width,strength*(1-q)*(.38+.51*cos(j+a)**2),.09+.12*seed(j+91));
  }
}

export function reflection(ctx,art,rect,id,frame,pose,tools,lights,glow){
  const {S,small,opacity,look,time}=pose;
  const {inks,light}=tools;
  const {cx,level,line,width,fall,bridge,moon,race}=waterEdge(id,frame,pose);
  const rate=look.pulse===3?0:time;
  const drift=sin(.94*rate)*.006*S;
  ctx.globalCompositeOperation='source-over';
  if(!moon){
    shade??=swatch([[0,'#120f27e8'],[.39,'#0916359c'],[1,'#0e1b3400']]);
    if(bridge){
      for(const side of [-1,1])light(shade,cx+side*.354*width,level+.006*S,.39*width,opacity*.87,.204);
    }else{
      light(shade,cx,level+.004*S,width*.96,opacity*.84,.117);
    }
  }
  const texture=wash(art,rect,line);
  ctx.save();
  ctx.translate(cx+drift,level-.002*S);
  if(!moon)ctx.transform(1,Math.tan(frame.angle)/frame.flat,0,1,0,0);
  ctx.globalAlpha=opacity*(bridge?.51:moon?.31:.47);
  ctx.drawImage(texture,-width*.5,0,width,fall);
  ctx.restore();
  ctx.globalCompositeOperation='lighter';
  if(moon){
    lampPath(tools,cx,level+.008*S,.31*S,fall,glow*.71,rate,6,small?18:31);
    return;
  }
  if(lights)for(const [i,[u]] of lights.entries()){
    const x=cx+width*(u-.5);
    const y=level+.007*S+(u-.5)*frame.w*sin(frame.angle);
    lampPath(tools,x,y,width*(bridge?.109:.112),fall*(.7+.26*seed(i+5)),glow*(bridge?.83:.97),rate,i,small?8:13);
  }
  // Strokes taper towards the ends of the hull. Only the feet of the arch
  // catch a cold rim of light, leaving the channel between them dark.
  const count=small?24:40;
  for(let j=0;j<count;j++){
    const seedX=cycle(.61803399*j+seed(j+317)*.113)-.5;
    const u=bridge?(j%2?1:-1)*(.35+seedX*.258):seedX*.836;
    const phase=1.37*rate+j*2.399;
    const px=cx+width*(u+.007*sin(phase));
    const py=level+u*frame.w*sin(frame.angle)+S*((bridge?0:-.053*u*u)+.003+.023*seed(j+166)**2+.003*cos(phase));
    const r=S*(.016+.047*seed(j+73));
    light(inks[j%3?3:1][0],px,py,r,glow*(.15+.38*sin(phase)**4),.092+.121*seed(j+259));
  }
  if(!race)return;
  for(let j=0;j<4;j++){
    const u=-.253+.126*j;
    const px=cx+u*width;
    const py=level+u*frame.w*sin(frame.angle)+frame.h*.078;
    const f=cycle(rate*.79+.05*j+.42*pose.open);
    if(pose.age>0&&!look.path&&!pose.ambientOnly&&opacity>.5){
      const stroke=(pose.age-rowing.first)/rowing.period;
      if(stroke>0&&stroke<rowing.count){
        const q=cycle(stroke);
        for(let k=0;k<(small?6:11);k++){
          const speed=.67+.29*sin(k*4+j);
          const xx=px-S*q*(.097*speed+.023*cos(7*k));
          const yy=py-S*(.36*speed*q*(1-q)-.024*q);
          light(inks[k%4?3:1][0],xx,yy,S*(.009+.011*speed),glow*sin(Math.PI*q),1.37);
        }
      }
    }
    light(inks[1][0],px,py,S*.062,glow*.65,.149);
    for(const k of [-1,1]){
      light(inks[3][0],px+k*.037*S*f,py+f*.018*S,S*(.021+.042*f),glow*(1-f),.121);
    }
  }
}
