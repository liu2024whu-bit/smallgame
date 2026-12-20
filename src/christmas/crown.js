import { rise } from './growth.js';

const cache=new WeakMap();
const count=316;
const empty=[];

// Keep a little more light at the edge of the painted shape. Matching the
// samples by bearing lets the old lights drift into their new places.
export function constellation({data,width,height}){
  const alpha=(x,y)=>x<0||y<0||x>=width||y>=height?0:data[4*(x+y*width)+3];
  const candidates=[];
  let total=0;
  const step=Math.max(1,Math.round(width*.021));
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(alpha(x,y)<151)continue;
    const rim=Math.min(alpha(x-step,y),alpha(x+step,y),alpha(x,y-step),alpha(x,y+step))<110;
    total+=rim?5:1;
    candidates.push({x:(x+.5)/width-.5,y:(y+.5)/height-.5,rim,total});
  }
  if(!total)return [];
  // Evenly cover the paper without leaving regular rows in the sky.
  const lights=[];
  for(let i=0;i<count;i++){
    const target=total*((i+.5)*.61803399%1);
    let lo=0,hi=candidates.length-1;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(candidates[mid].total<target)lo=mid+1;
      else hi=mid;
    }
    const {x,y,rim}=candidates[lo];
    lights.push({x,y,rim,bearing:Math.atan2(y,x)});
  }
  return lights.sort((a,b)=>a.bearing-b.bearing);
}

function sample(sprite){
  if(!cache.has(sprite)){
    try{
      const pixels=sprite.getContext('2d').getImageData(0,0,sprite.width,sprite.height);
      cache.set(sprite,constellation(pixels));
    }catch(error){
      if(error.name!=='SecurityError')throw error;
      cache.set(sprite,empty);
    }
  }
  return cache.get(sprite);
}

// The garland and the crown use the same ink, even on the exported card.
export function createCrown(ctx,stamp){
  let previous=empty,lights=empty,changed=-1;
  const fraction=time=>changed<0?1:rise((time-changed)/.56);
  function select(sprite,time,animate){
    const next=sprite?sample(sprite):empty;
    if(lights===next)return;
    const t=fraction(time);
    // A second selection during the dissolve starts where the grains are now.
    if(!animate||!lights.length||!next.length)previous=next;
    else if(t===1)previous=lights;
    else previous=lights.map((p,i)=>({
      x:previous[i].x*(1-t)+p.x*t,
      y:previous[i].y*(1-t)+p.y*t,
    }));
    lights=next;
    changed=previous===lights?-1:time;
  }
  function settle(){changed=-1;previous=lights;}
  function draw({cx,top,scale,angle,sway,time,glint,sparkle,fade,pulse,lit,formed}){
    if(!fade)return;
    const shift=fraction(time);
    const arc=shift*(1-shift);
    const y=top+scale*.086;
    const size=scale*(lit?.105:.094);
    const gleam=.5+.5*Math.sin(time*2.05);
    ctx.save();
    ctx.translate(cx,y);
    ctx.rotate(.042*Math.sin(angle*2+time*.58)-.036*sway);
    const cy=-scale*.032;
    stamp(glint,0,cy,scale*.27,fade*(.29+.09*gleam+.43*pulse));
    stamp(sparkle,0,0,scale*.068,fade*(.36+.18*gleam));
    // The brightest light travels through the crown, casting a warm pool
    // into the topmost needles. A shower of tiny embers falls back down.
    const power=fade*(.53+.19*gleam+.34*pulse);
    stamp(glint,0,cy,size*.89,power);
    stamp(sparkle,0,cy,size*.32,power*.64);
    for(let i=0;i<28;i++){
      const f=(time*.38+i*.61803399)%1;
      const dx=Math.sin(i*27.3+f*2.3)*(.11+.54*f);
      const dy=f*.84+Math.sin(i*4.8)*.035;
      const light=Math.sin(Math.PI*f)*power;
      stamp(i%3?glint:sparkle,dx*size,cy+size*dy,size*(.027+.046*(i%5)/4),light*.94);
    }
    const sweep=Math.cos(angle*2+time*1.49)*.46;
    for(let i=0;i<lights.length;i++){
      const p=lights[i],from=previous[i];
      const seed=i*17.83;
      const fly=formed===1?0:1-rise(1.65*formed-.64*(i*.75488%1));
      const flicker=.5+.5*Math.cos(seed+time*2.53);
      const x=from.x+(p.x-from.x)*shift;
      const dx=fly||arc?x*(1-fly)+Math.sin(seed+time*4)*(.33*fly+.27*arc):x;
      const dy=from.y+(p.y-from.y)*shift;
      const px=dx*size;
      const py=(cy+size*dy)*(1-fly)+size*(fly*(.31+.64*(i*.38197%1))+(arc?arc*Math.cos(seed)*.29:0));
      const flash=Math.max(0,1-6*Math.abs(x+.36*dy-sweep));
      const d=size*(.059+.031*flicker+.032*flash);
      const alpha=fade*(1-.8*fly)*(p.rim?.82:.55)*(.67+.33*flicker+.26*flash);
      stamp(i%3?glint:sparkle,px,py,d,alpha);
      if(p.rim&&i%9===0)stamp(sparkle,px,py,d*2,alpha*flicker*.47);
    }
    if(!lights.length)stamp(sparkle,0,cy,scale*.094,fade);
    ctx.restore();
  }
  return {select,draw,settle};
}

// A sparse miniature of the painted bauble, bell, bow or snowflake.
export function pendantLights(sprite,stamp,size,opacity,glint,sparkle){
  const lights=sample(sprite);
  for(let i=0;i<lights.length;i+=4){
    const p=lights[i];
    stamp(i%8?glint:sparkle,p.x*size,(p.y+.374)*size,size*(p.rim?.18:.135),opacity*(p.rim?.82:.44));
  }
}
