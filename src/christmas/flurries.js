// Keep the detailed grains on their own light budget. Most of the cloud
// stays fine enough to see the pine needles and the watercolour underneath.
import { artwork } from './ornaments.js';
const {cos,sin,abs}=Math;
let grains;
function softGrain(petal){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=72;
  const ctx=canvas.getContext('2d');
  ctx.translate(36,36);
  // Overlapping washes form a notched petal. The edge goes transparent
  // so a near fragment rolling towards the viewer never has a hard rim.
  if(petal){
    for(const direction of [-1,1]){
      ctx.save();
      ctx.translate(8*direction,0);
      ctx.rotate(direction*.33);ctx.scale(.59,1);
      const wash=ctx.createRadialGradient(0,-7,2,0,0,30);
      wash.addColorStop(0,'#fff2e2');wash.addColorStop(.47,'#ffcccd');
      wash.addColorStop(.81,'#ffa8bcc7');wash.addColorStop(1,'#f283aa00');
      ctx.fillStyle=wash;ctx.fillRect(-30,-30,60,60);ctx.restore();
    }
  }else{
    const wash=ctx.createRadialGradient(0,0,0,0,0,35);
    for(const [at,c] of [[0,'#fff5d630'],[.51,'#fff5da57'],[.69,'#ffe5c778'],[.83,'#ffe4ca32'],[1,'#ffe6ce00']])wash.addColorStop(at,c);
    ctx.fillStyle=wash;ctx.fillRect(-36,-36,72,72);
  }
  return canvas;
}
export function flurry(ctx,mode,x,y,size,alpha,t){
  if(!mode||alpha<.013)return;
  grains??=[null,null,softGrain(true),softGrain(false)];
  const sprite=mode===1?artwork.trims[2]:grains[mode];
  if(!sprite)return;
  const petal=mode===2,halo=mode===3;
  const w=size*(halo?1.85:petal?.26+.74*abs(cos(t)):1);
  const h=size*(halo?1.85:petal?.8+.28*sin(t*1.13):1);
  ctx.save();
  ctx.translate(x,y);
  if(!halo)ctx.rotate(.43*sin(t)+t*(petal?.91:.42));
  if(petal)ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=Math.min(1,alpha*(halo?.42:petal?.97:.71));
  ctx.drawImage(sprite,-.5*w,-.5*h,w,h);
  ctx.restore();
}
