import { rise } from './growth.js';
import { CLOCK,LAMP } from './looks.js';
import {springEdition} from './spring-edition.js';
import { countdown } from './midnight.js';

// One face-on illustration per occasion. Pins describe an illuminated
// garland around the rim, never a position on the dial or the painted lamb.
const turn=Math.PI*2;
export const isFestival=shape=>shape===CLOCK||shape===LAMP;
let loading,sheet,printing,lambs;
export function festivalArt(shape){
  if(!loading){
    const art=new Image();
    art.src='assets/illustrations/festival-lights.webp';
    loading=art.decode().then(()=>{sheet=art;},()=>{loading=null;});
  }
  if(shape!==LAMP)return loading;
  if(!printing){
    const print=new Image();
    print.src=springEdition.print;
    printing=print.decode().then(()=>{lambs=print;},()=>{printing=null;});
  }
  return Promise.all([loading,printing]);
}

// The same space is reserved on the lamp, in the reader and in exported frames.
// Scale once when sampling, so the light trails also end on the lifted lettering.
export function placeLambs(targets,shape,words){
  if(!targets||shape!==LAMP||words!==springEdition.wishes[0])return false;
  for(let i=0;i<targets.length;i+=3){
    targets[i]*=.72;
    targets[i+1]=targets[i+1]*.72-.279;
  }
  return true;
}
export function illuminateLambs(ctx,x,y,span,writing,shine){
  const lit=rise((writing-.39)/.6);
  if(!lambs||!lit)return;
  const w=span*.66,h=w*lambs.naturalHeight/lambs.naturalWidth;
  const top=y+span*.192-h/2;
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=lit*.94;
  ctx.drawImage(lambs,x-w/2,top,w,h);
  ctx.globalCompositeOperation='lighter';
  const a=rise((writing-.54)/.45);
  // Three little glints follow the curls stamped into the gold paper.
  shine(x-w*.25,top+h*.39,w*.145,rise(a*2.2)*.21);
  shine(x+w*.085,top+h*.276,w*.175,rise(a*2.2-.6)*.3);
  shine(x+w*.312,top+h*.329,w*.14,rise(a*2.2-1.2)*.22);
  ctx.restore();
}
export function clockTime(elapsed){
  // The clock waits at 23:52. Wind it to the final three seconds, then
  // make a precise stop at midnight, independent of the device time.
  const remaining=elapsed<0?480:Math.max(0,countdown-elapsed);
  return {minute:-turn*remaining/3600,hour:-turn*remaining/43200,
    second:elapsed<0?null:-turn*remaining/60};
}
export function festivalPin(along){
  const arc=turn*((along-.1)/.775*.926+.037);
  return {x:Math.sin(arc),y:-Math.cos(arc)};
}
// Share pins across the card and the scene. Preserve chosen positions,
// then fill the widest free arcs as the user hangs more pictures.
export function festivalMounts(slots,level){
  const out=slots.slice();
  const places=slots.length;
  const occupied=[];
  const gap=(a,b)=>Math.min(Math.abs(a-b),837-Math.abs(a-b));
  for(const [i,m] of slots.entries()){
    if(!m||occupied.some(p=>gap(p,m.pin)<48)){out[i]=null;continue;}
    occupied.push(m.pin);
  }
  for(let i=0;i<places;i++){
    if(out[i])continue;
    const start=places===1?.16:.5/places;
    let pin=Math.round(69+837*(start+i/places));
    if(pin>875||pin<100||occupied.some(p=>gap(p,pin)<97)){
      let best=-1;
      for(let n=100;n<=875;n++){
        const score=Math.min(...occupied.map(p=>gap(p,n)));
        if(score>best){best=score;pin=n;}
      }
    }
    out[i]={pin,level:slots[i]?.level??level};
    occupied.push(pin);
  }
  return out;
}
export function festivalHit(shape,x,y,pad){
  if(shape===CLOCK)return Math.hypot(x,y-.466)<.33+pad;
  return Math.hypot(x,(y-.43)*1.17)<.303+pad||
    (Math.abs(x)<.062+pad&&y>=.05-pad&&y<=.868+pad);
}

function hand(dot,gold,light,size,angle,length,weight){
  // Soft flecks of light on a spindle, with a counterweight at its heel.
  const x=Math.sin(angle),y=-Math.cos(angle);
  const steps=weight<.011?112:68;
  for(let i=-Math.floor(steps*.153);i<=steps;i++){
    const t=i/steps;
    const r=size*length*t;
    const width=weight*(.51+.37*(1-t)+.72*rise(1-Math.abs(t-.8)*6));
    dot(gold,r*x,r*y,size*width,.84);
  }
  dot(light,size*length*x,size*length*y,size*weight*1.2,.94);
}

// The two source coordinates are the painted axle and the top knot.
// Every pass (including the offscreen 4K card) pivots on those points.
function subject(ctx,stamp,spring,size,time,tilt,phase,gold,light,hot,opacity){
  if(spring){
    ctx.translate(0,-.415*size);
    ctx.rotate(tilt);
    const k=size*.835/887;
    stamp(hot,0,.388*size,.99*size,.33);
    if(sheet){
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=opacity;
      ctx.drawImage(sheet,910,0,864,887,(910-1328)*k,0,864*k,887*k);
      ctx.globalCompositeOperation='lighter';
    }
    // Candlelight through the paper, centred behind the cut-out.
    stamp(gold,0,size*.364,size*.57,.21+.054*Math.sin(time*2.7)+.033*Math.sin(time*5.3));
    stamp(light,0,size*.65,size*.086,.35+.22*Math.sin(time*1.4));
    return;
  }
  const k=size*.613/785;
  stamp(gold,0,0,.91*size,.29);
  if(sheet){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=opacity;
    ctx.drawImage(sheet,0,0,880,887,-456*k,-432*k,880*k,887*k);
    ctx.globalCompositeOperation='lighter';
  }
  for(let i=0;i<12;i++){
    const a=i*turn/12,x=size*.256*Math.sin(a),y=-size*.256*Math.cos(a);
    const f=rise(Math.cos(a+time*.72)*3-1.9);
    stamp(gold,x,y,size*.051,.15+f*.63);
  }
  const clock=clockTime(phase);
  if(phase>=0&&phase<.62){
    const from=clockTime(-1),sweep=rise(phase/.62);
    for(const hand of ['minute','hour'])clock[hand]=from[hand]+(clock[hand]-from[hand])*sweep;
  }
  hand(stamp,gold,light,size,clock.hour,.158,.015);
  hand(stamp,gold,light,size,clock.minute,.234,.009);
  if(clock.second!==null)hand(stamp,hot,light,size,clock.second,.258,.006);
  stamp(gold,0,0,size*.069,.75);stamp(light,0,0,size*.028,.89);
  stamp(light,0,-.235*size,size*.083,.22+.16*Math.sin(time*2.1));
}

export function createFestival(stamp,glow){
  const gold=glow('#ffbc59'),light=glow('#ffedbc',true),hot=glow('#ff643a');
  const trims=[null,light,gold,glow('#9cdfff',true)];
  function draw(ctx,{style,cx,top,scale,time,phase,angle,progress,writing,brush,sway,glint,wire,points,flashAge}){
    const spring=style.shape===LAMP;
    const growth=rise(progress/.43),fade=1-rise(writing/.83);
    const cy=top+scale*(spring?.429:.466);
    const tilt=spring?.034*Math.sin(time*1.27)+.032*sway:0;
    const shift=angle;
    const shine=[1,.63,1.22][style.glow],spark=style.rhythm===3?0:time;
    const beat=style.rhythm===1?.82+.17*Math.cos(time*2.6):1;
    // A soft reflection on the river travels with the lantern.
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.translate(cx,top+scale*.889);
    ctx.scale(1,.078);
    stamp(spring?hot:gold,tilt*scale*.66,0,scale*.73,.32*growth*fade);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.translate(cx,cy+scale*(1-growth)*.066);
    ctx.scale(.84+.16*growth,.84+.16*growth);
    // A brief swirl, then one open halo with small travelling lights.
    const width=[.058,.082,.073,0][style.trail];
    const pace=style.trail===2?.28:style.trail===1?.08:0;
    const stride=style.trail===1?9:style.trail===2?12:18;
    for(let i=0;i<points.length;i++){
      // The offline animation samples every 31st point. Full coordinates
      // are only needed while the lights are gathering into an inscription.
      if(!writing&&i%stride&&i%31)continue;
      const p=points[i],seed=p.seed,a=seed+shift+spark*pace;
      const radius=.371+width*(style.trail===1?Math.sin(seed*3.5+spark*.32+i%2*Math.PI)*.62:
        style.trail===2?Math.cos(seed*5-spark*.93)*.54:Math.sin(seed*5+i))+.026*Math.cos(i*48);
      const drift=1-rise((progress-.041*(i%9))/.54);
      const u=(radius+.19*drift)*Math.sin(a+drift*1.33);
      const v=(radius+.19*drift)*Math.cos(a+drift*1.33);
      p.screenX=cx+scale*u;p.screenY=cy+scale*v;
      if(i%stride||fade<=0)continue;
      const flicker=.5+.46*Math.sin(spark*(1+seed*.25)+i*1.37);
      const alpha=(.17+.53*flicker)*rise(progress*5)*fade*beat*shine;
      const x=scale*u,y=scale*(spring?v*.92:v);
      if(style.trail!==3){
        stamp(i%4?glint:brush,x,y,scale*(.005+.005*flicker),alpha);
        if(i%90===0)stamp(glint,x,y,.039*scale,.24*alpha);
      }
    }
    ctx.restore();
    const r=rise((progress-.035)/.44);
    if(r*fade>.001){
      ctx.save();
      ctx.translate(cx,cy);
      const s=scale*(.85+r*.15);
      if(fade*r<.999){
        // Use the growing pool of light as a transition behind the picture.
        stamp(brush,0,0,s*.86,fade*r);
      }
      const opacity=fade*r;
      subject(ctx,(img,x,y,d,a)=>stamp(img,x,y,d,a*opacity),spring,s,time,tilt,phase,gold,light,hot,opacity);
      ctx.restore();
    }
    // The pins run on a single front-facing plane, so the very same arc
    // supports dragging, magnifying, printing and returning to the scene.
    ctx.globalCompositeOperation='lighter';
    const z=shift+tilt,cos=Math.cos(z),sin=Math.sin(z);
    for(let i=0;i<wire.length;i++){
      const pin=wire[i],f=pin.along;
      if(!pin.festival||pin.festival.shape!==style.shape)pin.festival={shape:style.shape,...festivalPin(f)};
      const local=pin.festival;
      const x=(local.x*cos-local.y*sin)*(spring?.358:.382);
      const y=(local.x*sin+local.y*cos)*(spring?.346:.382)-.036;
      pin.screenX=cx+x*scale;pin.screenY=cy+y*scale;
      pin.depth=pin.distance=.041;
      pin.side=0;pin.height=y+.5;pin.hung=rise((progress-.24)*2.3);
      if(f<.1||f>.875||i%2||!fade)continue;
      const formed=rise((progress-.2-.42*f)*4);
      const shineAt=style.rhythm===2?Math.cos((f*turn)*2-spark*3.8):style.rhythm===4?Math.sin((f*turn)*4-spark*3):Math.cos((f*turn)-spark*1.3);
      const a=fade*formed*shine*beat*(.25+.51*rise(shineAt*2-1));
      const x0=pin.screenX,y0=pin.screenY;
      const bead=i%(style.garland===1?8:16)===0;
      stamp(trims[style.garland]||(bead?light:brush),x0,y0,scale*(bead?.014:.005),a);
      if(bead)stamp(glint,x0,y0,scale*.036,a*.42);
    }
    if(flashAge<1.5)stamp(light,cx,cy,scale*.89,.27*rise(1-flashAge));
  }
  return draw;
}
