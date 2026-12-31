import {sequence} from '../seasons/gallery/score.js';
import {layer} from '../seasons/gallery/pigment.js';
import {shell} from '../seasons/gallery/pyrotechnics.js';

// Seconds after midnight. On a fixed-length movie, shorten the pauses
// proportionally so even the last willow has time to fall.
export function playhead(salvo,seconds,movie=false){
  const list=sequence(salvo,0);
  if(!list.length)return [];
  const pace=movie?Math.min(1,3.62/(list.at(-1).at||1)):1;
  return list.map(({x,y,hue,at})=>({x,y,hue,age:seconds==null?1.16:seconds-at*pace}))
    .filter(s=>s.age>=0&&s.age<=2.44);
}
export function paintSparks(ctx,w,h,salvo,seconds,movie=false){
  const lit=playhead(salvo,seconds,movie);
  if(!lit.length)return;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const p=layer(ctx,w,h,null,1.3,{},0,lit.length>4);
  for(const {x,y,hue,age} of lit)
    shell(p,x,Math.min(.69,y),age,hue,h>w?56:88,.8,lit.length>4?.75:.96);
  ctx.restore();
  // Fade only the transparent sky behind the greeting. A burst stays
  // anchored where it was placed, including in a full resolution print.
  const portrait=h>w;
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  ctx.translate(portrait?w*.5:w*.32,portrait?h*.218:h*.327);
  ctx.scale(portrait?w*.55:w*.26,portrait?h*.206:h*.325);
  const fade=ctx.createRadialGradient(0,0,0,0,0,1);
  fade.addColorStop(0,'rgba(0,0,0,.89)');
  fade.addColorStop(.56,'rgba(0,0,0,.76)');
  fade.addColorStop(1,'transparent');
  ctx.fillStyle=fade;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}
