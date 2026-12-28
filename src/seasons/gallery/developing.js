import {seed,limit,tau,cycle} from './pigment.js';

// Sample the public illustration once, never the sender's photographs.
// Group similar pigments together. The soft stars keep their own colour,
// but thousands of small, round grains only need one fill per tone.
const {sin,cos,hypot,min,max,round}=Math;
const smooth=t=>t*t*(3-2*t);
let plate,source;
function sample(image,scene){
  const canvas=document.createElement('canvas');
  const cols=96,rows=64;
  canvas.width=cols;canvas.height=rows;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0,cols,rows);
  const ink=ctx.getImageData(0,0,cols,rows).data;
  const cx=scene.x,cy=scene.y;
  const radius=hypot(max(cx,1-cx)*1.5,max(cy,1-cy));
  const paint=new Map();
  const channel=value=>min(255,33+round(value/29)*32);
  for(let i=0;i<cols*rows;i++){
    const ix=i%cols,iy=Math.floor(i/cols);
    const x=(ix+seed(i+4))/cols,y=(iy+seed(i+7))/rows;
    const k=4*i,r=channel(ink[k]),g=channel(ink[k+1]),b=channel(ink[k+2]);
    const key=(r<<16)+(g<<8)+b;
    if(!paint.has(key))paint.set(key,{tone:'rgb('+r+','+g+','+b+')',shade:.24+.7*(r+2*g+b)/1020,grains:[]});
    const a=seed(i+678)*tau,z=seed(i+128);
    const span=hypot(1.5*(x-cx),y-cy)/radius;
    paint.get(key).grains.push({x,y,i,dx:cos(a)*z,dy:sin(a)*z,
      size:1+1.84*z*z+.72*(r+2*g+b)/1020,delay:.43*span+.135*seed(i+37),
      skip:(ix+iy)%2!==0});
  }
  source=image.currentSrc||image.src;
  return plate=Array.from(paint.values());
}

export function gather(p,image,beat,scene){
  if(!image?.naturalWidth||beat<0||beat>=3.05)return;
  const batches=plate&&source===(image.currentSrc||image.src)?plate:sample(image,scene);
  const {ctx,w,small}=p,t=beat/3.05;
  // Fade into the film from the watercolour, then uncover the sharp original.
  const veil=smooth(limit(t*8))*smooth(limit((1-t)*2.13));
  if(veil<.002)return;
  ctx.save();
  const wash=ctx.createRadialGradient(scene.x*w,scene.y*600,0,scene.x*w,scene.y*600,760);
  wash.addColorStop(0,'#282749');wash.addColorStop(.53,'#102340');wash.addColorStop(1,'#191830');
  ctx.fillStyle=wash;ctx.globalAlpha=.94*veil;ctx.fillRect(0,0,w,600);
  const wind=p.look.wind===1?-1:1;
  for(const {tone,shade,grains} of batches){
    ctx.beginPath();
    for(const {x,y,i,dx,dy,size,delay,skip} of grains){
      if(small&&skip)continue;
      const u=1-smooth(limit((t-delay*.77)/.51));
      const swirl=sin((x-scene.x)*6+sin(y*4)+t*5);
      const px=x*w+(dx*132+wind*(85*swirl+63*cos(y*9-t*4)))*u;
      const py=y*600+(dy*82+.52*(.55-y)*600+102*swirl+38*cos(x*14+t*2))*u;
      const r=size*(1.24-.64*u)*(small?1.33:1)*(.87+.18*cos(i+beat*5));
      if(px< -r||px>w+r||py< -r||py>600+r)continue;
      if(i%23===0)p.point(i%3?0:2,px/w,py/600,14+30*u,veil*shade);
      if(i%139===0)p.star(4,px/w,py/600,30,veil*shade);
      ctx.moveTo(px+r,py);ctx.arc(px,py,r,0,tau);
    }
    ctx.fillStyle=tone;ctx.globalAlpha=veil*shade;
    ctx.fill();
  }
  // Follow the expanding wave front in the print's own aspect ratio.
  for(let i=0;i<(small?85:158);i++){
    const a=cycle(i*.618+wind*t*.14)*tau;
    const dist=(t-.07)*775+84*(seed(i)-.5);
    if(dist<0)continue;
    const x=scene.x+dist*cos(a)/w,y=scene.y+dist*sin(a)/600;
    const power=veil*min(1,dist/112);
    if(i%17===1)p.star(0,x,y,28+21*seed(i+25),power);
    else p.point(i%3?4:2,x,y,6+14*seed(i+82),power);
  }
  ctx.restore();
}
