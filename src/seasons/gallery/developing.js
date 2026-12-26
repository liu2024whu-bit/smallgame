import {seed,limit,tau} from './pigment.js';

// Read only the public watercolour. Keep no canvas or pixels from the sender's photos.
// A quiet margin near the subject opens first. Light travels out to the paper edge.
const {sin,cos,hypot}=Math;
const smooth=t=>t*t*(3-2*t);
let plate,source;
function sample(image){
  const canvas=document.createElement('canvas');
  const w=78,h=52;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0,w,h);
  const ink=ctx.getImageData(0,0,w,h).data;
  const points=[];
  for(let i=0;i<w*h;i++){
    const x=(i%w+seed(i+4))/w,y=(Math.floor(i/w)+seed(i+7))/h;
    const k=4*i,r=ink[k],g=ink[k+1],b=ink[k+2];
    const warmth=(r+g+b)/765;
    const tone='rgb('+[r,g,b].map(n=>Math.min(255,Math.round(34+n*1.04))).join(',')+')';
    const angle=seed(i+678)*tau,d=seed(i+128);
    points.push({x,y,tone,luma:warmth,dx:cos(angle)*d,dy:sin(angle)*d,
      size:1.15+2.8*d*d,delay:.29*hypot(1.36*x-.68,y-.5)+.21*seed(i+37)});
  }
  source=image.currentSrc||image.src;
  return plate=points;
}

export function gather(p,image,beat){
  if(!image?.naturalWidth||beat<0||beat>=2.7)return;
  const points=plate&&source===(image.currentSrc||image.src)?plate:sample(image);
  const {ctx,w}=p;
  const t=beat/2.7;
  const veil=smooth(limit((1-t)*1.73));
  ctx.save();
  ctx.fillStyle='#101e37';ctx.globalAlpha=.91*veil;ctx.fillRect(0,0,w,600);
  const stride=p.small?3:1;
  for(let i=0;i<points.length;i+=stride){
    const {x,y,dx,dy,tone,luma,size,delay}=points[i];
    const u=1-smooth(limit((t-delay*.78)/.52));
    const a=veil*(.83+.17*cos(i+beat*6))*(.52+.48*luma);
    const px=x*w+(dx*202+43*sin(y*10+beat*2))*u;
    const py=y*600+(dy*132+68+36*sin(x*8+beat*2))*u;
    const r=size*(1.21-.58*u)*(p.small?1.52:1);
    if(px< -r||px>w+r||py< -r||py>600+r||a<.018)continue;
    if(i%17===0)p.point(i%3?0:2,px/w,py/600,28+32*u,a*.92);
    if(i%121===0)p.star(4,px/w,py/600,32,a*.96);
    ctx.fillStyle=tone;ctx.globalAlpha=a;
    ctx.beginPath();ctx.arc(px,py,r,0,tau);ctx.fill();
  }
  ctx.restore();
}
