import {lightFestival} from './firefly.js';
import {loadTrims} from './ornaments.js';
import {flurry} from './flurries.js';
import {gilt} from './lantern-light.js';
import {glimmer,haloPoint,chimeWave,sidelight} from './lustre.js';
import {village,strokeOfTwelve} from './dial.js';
import {shore} from './winter-shore.js';
import {silkBack,lambPrint,lettering} from './silk.js';
import { rise } from './growth.js';
import { CLOCK,LAMP } from './looks.js';
import {springEdition} from './spring-edition.js';
import { countdown } from './midnight.js';

// One face-on illustration per occasion. Pins describe an illuminated
// garland around the rim, never a position on the dial or the painted lamb.
const turn=Math.PI*2;
export const isFestival=shape=>shape===CLOCK||shape===LAMP;
let loading,sheet,printing,lambs,silk;
export function festivalArt(shape){
  if(!loading){
    const art=new Image();
    art.src='assets/illustrations/festival-lights.webp';
    loading=art.decode().then(()=>{sheet=art;},()=>{loading=null;});
  }
  // The clock and lamp use the ice-crystal brush too, but need no fir textures.
  if(shape!==LAMP)return Promise.all([loading,loadTrims()]);
  if(!printing){
    const print=new Image();
    print.src=springEdition.print;
    printing=print.decode().then(()=>{lambs=print;},()=>{printing=null;});
  }
  return Promise.all([loading,printing,loadTrims()]).then(()=>{
    if(sheet&&!silk)silk=silkBack(sheet);
  });
}

// The same space is reserved on the lamp, in the reader and in exported frames.
// Scale once when sampling, so the light trails also end on the lifted lettering.
export function placeLambs(targets,shape,words){
  if(!targets||shape!==LAMP||words!==springEdition.wishes[0])return false;
  lettering(targets,true);
  return true;
}
export function illuminateLambs(ctx,x,top,size,tilt,writing,shine){
  lambPrint(ctx,lambs,x,top,size,tilt,writing,shine);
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
const foil=[[1127,520],[1124,380],[1185,279],[1203,326],[1236,368],[1503,270],[1444,462]];
function subject(ctx,stamp,spring,size,time,tilt,phase,gold,light,hot,opacity,reverse){
  if(spring){
    ctx.translate(0,-.415*size);
    ctx.rotate(tilt);
    const k=size*.835/887;
    stamp(hot,0,.388*size,.99*size,.19+.07*reverse);
    if(sheet){
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=opacity;
      // The silk below the brass bead lags a turn at its own suspension
      // point. Both crops meet in the narrow red neck under the bead.
      ctx.drawImage(sheet,910,0,864,719,(910-1328)*k,0,864*k,719*k);
      ctx.save();
      ctx.translate(0,718*k);
      ctx.rotate(.044*Math.sin(time*1.27-.94)-.72*tilt+.092*Math.sin(reverse*Math.PI));
      ctx.drawImage(sheet,1210,718,234,169,(1210-1328)*k,0,234*k,169*k);
      ctx.restore();
      if(silk&&reverse>0){
        ctx.globalAlpha=opacity*reverse;
        ctx.drawImage(silk,(1014-1328)*k,188*k,620*k,426*k);
      }
      ctx.globalCompositeOperation='lighter';
    }
    // Candlelight through the paper, centred behind the cut-out.
    stamp(gold,0,size*.364,size*.57,(.127+.028*Math.sin(time*2.7)+.012*Math.sin(time*5.3))*(1-.69*reverse));
    const passing=Math.sin(Math.PI*reverse);
    if(passing>.001)stamp(gold,(reverse-.5)*size*.4,size*.396,size*.45,.35*passing);
    stamp(light,0,size*.65,size*.086,.35+.22*Math.sin(time*1.4));
    // The centres are measured on the original print, relative to the knot.
    // Moving lights follow the blossoms and the two gold cloud curls, never
    // the sheep's face. Glints are intentionally scarce on the warm paper.
    for(let i=0;i<foil.length;i++){
      const [x,y]=foil[i];
      const pulse=.5+.5*Math.cos(time*1.44-i*1.19);
      const strength=(.07+.39*pulse**4)*(1-reverse);
      stamp(gold,(x-1328)*k,y*k,size*.067,strength*.52);
      stamp(glimmer(),(x-1328)*k,y*k,size*.043,strength);
    }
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
    const a=i*turn/12;
    const f=rise(Math.cos(a+time*.72)*3-1.9);
    const wave=chimeWave(phase,Math.cos(a));
    const radius=size*(i===0?.233:.256);
    const px=radius*Math.sin(a),py=-radius*Math.cos(a);
    stamp(gold,px,py,size*(.055+.052*wave),.17+f*.53+.51*wave);
    stamp(glimmer(),px,py,size*(.039+.045*wave),.17+f*.64+.65*wave);
  }
  village(stamp,gold,light,size,time,phase);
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
  const sample={};
  const cold=glow('#9de7ff'),pink=glow('#ff95b2'),mist=glow('#bc9cff'),jade=glow('#75ffdf');
  const air=[cold,jade,pink,gold,mist,hot];
  const spectrum=[gold,cold,pink,mist,hot,light,null,jade,glow('#ff9540')];
  function draw(ctx,{sound=0,style,cx,top,scale,land,bottom,windowX,windowY,time,phase,angle,progress,writing,onSilk,brush,sway,glint,wire,points,flashAge,brushX,brushY,touch=0}){
    const spring=style.shape===LAMP;
    const growth=rise(progress/.43),fade=1-rise(writing/.83);
    const cy=top+scale*(spring?.429:.466);
    const reverse=onSilk&&silk?rise((writing-.025)/.45):0;
    const tilt=spring?.023*Math.sin(time*1.27)+.032*sway-.047*Math.sin(reverse*Math.PI):0;
    // A rightward drag decreases the fir bearing. At twelve o'clock
    // the same gesture moves the festive rim to the right.
    const shift=-angle;
    const lamp=spectrum[style.palette]??glint;
    const speed=Math.min(1,Math.abs(sway)/2.7);
    const shine=[1,.63,1.22][style.glow],spark=style.rhythm===3?0:time;
    const beat=(style.rhythm===1?.82+.17*Math.cos(time*2.6):1)+.24*sound;
    // Match both reflected light and the moving flecks to the selected
    // glass. Keep the painted clock and the gold details of the lamp clear.
    ctx.globalCompositeOperation='lighter';
    stamp(lamp,cx,cy,scale*1.21,growth*fade*shine*(.21+.095*speed));
    if(style.trail!==3&&style.scene===(spring?3:2)){
      shore(ctx,stamp,gold,light,spring?hot:cold,land,bottom,cx,spark,spring,phase,writing,shine);
    }
    // A soft reflection on the river travels with the lantern.
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.translate(cx,top+scale*.889);
    ctx.scale(1,.078);
    const reflection=-tilt*scale*.66;
    stamp(spring?hot:gold,reflection,0,scale*.73,(.32+.36*sound)*growth*fade);
    // Break the reflection into short ripples directly under the tassel
    // or the clock. A birch clearing only gets the broad pool of light.
    if(style.scene>=2&&style.trail!==3&&growth*fade>.01){
      for(let i=0;i<21;i++){
        const depth=i/21;
        const shimmer=.5+.5*Math.sin(spark*1.8+i*2.41);
        const dx=Math.sin(i*13.8+spark*.31)*(.048+.16*depth);
        const lightness=growth*fade*shine*beat*shimmer**2*(1-depth);
        stamp(i%3?gold:light,reflection+scale*dx,scale*(depth*.81-.21),
          scale*(.058+.084*shimmer),.52*lightness);
      }
    }
    ctx.restore();
    // Work in the painter's coordinate space: both sides of the lantern
    // swing on the knot, while a turning halo leaves the clock face upright.
    const outer=scale*(.84+.16*growth);
    const cosine=Math.cos(tilt),sine=Math.sin(tilt);
    const spread=rise(progress*5)*fade*beat*shine*(spring?.84:phase<0?.91:1)*(1+.46*speed);
    const active=touch>0&&scale>0;
    // Coloured light comes from behind the moving rim, leaving the lamp
    // print and the hour marks clear. The album prints this very pass.
    if(spread>.01)for(let i=0;i<6;i++){
      const a=shift+i*turn/6;
      const water=style.palette===6?spectrum[i]:lamp;
      const span=outer*(spring?.348:.373);
      stamp(water,cx+Math.sin(a)*span,cy-Math.cos(a)*span,
        outer*(i%2?.51:.37),spread*(.17+.05*Math.cos(2*a+spark)));
    }
    const stride=style.trail===1?9:style.trail===2?11:13;
    for(let i=0;i<points.length;i++){
      const visible=style.trail!==3&&spread>0&&i%stride===0;
      // Every 31st grain is sampled by the folded card.
      if(!visible&&i%31&&!(writing>0&&writing<1))continue;
      const p=points[i],seed=p.seed;
      const point=haloPoint(sample,i,seed,spring,style.trail,spark,shift,progress,phase);
      const x=point.x*cosine-(point.y+.415)*sine;
      const y=point.x*sine+(point.y+.415)*cosine-.415;
      const px=p.screenX=cx+outer*x;
      const py=p.screenY=cy+outer*y;
      if(!visible)continue;
      const flicker=.5+.5*Math.sin(spark*(1+seed*.25)+i*1.37);
      const proximity=active?touch*rise(1-Math.hypot(px-brushX,py-brushY)/(scale*.19)):0;
      const alpha=(.19+.66*flicker+.48*proximity)*spread*point.light;
      const size=.007+.008*flicker**3+.007*proximity;
      stamp(i%4?brush:light,px,py,Math.max(2.8,outer*size),alpha);
      if(i%7===0||proximity>.28){
        stamp(glint,px,py,.043*outer,.27*alpha);
        if(flicker>.8)stamp(glimmer(),px,py,.04*outer,alpha*rise((flicker-.8)*5));
      }
    }
    if(style.trail!==3&&spread>.01){
      // More distant flecks follow the season. Leave a quiet area in front of
      // the knots and the clock face, even when the colour is set to bright.
      const pigment=air[style.sky];
      const wind=style.wind===1?-1:style.wind===2?1:0;
      const count=spring?(scale<370?85:142):scale<370?125:193;
      const hue=style.garland===1?light:glint;
      for(let i=0;i<count;i++){
        const p=sidelight(sample,i,spring,style.sky,style.trail,spark,shift,wind);
        const span=scale*(.75+.25*growth);
        const x=cx+span*(cosine*p.x-sine*(p.y+.415));
        const y=cy+span*(sine*p.x+cosine*(p.y+.415)-.415);
        const flicker=.5+.5*Math.cos(i*1.745+spark*2.7);
        const alpha=p.light*spread*(.35+.65*flicker);
        const ink=style.palette===6?spectrum[i%6]:i%4===1?hue:i%3===0?pigment:lamp;
        const d=Math.max(3,scale*(.0065+.012*flicker**3)*p.size);
        stamp(ink,x,y,d,alpha);
        if(style.spark&&i%11===0&&flicker>.27)
          flurry(ctx,style.spark,x,y,scale*(.019+.013*flicker),alpha*.81,shift+spark*.93+i);
        if(i%9===1)stamp(ink,x,y,d*5.4,alpha*.27);
        if(i%21===0&&flicker>.55)stamp(glimmer(),x,y,d*3.6,alpha*rise((flicker-.55)*2.3));
      }
    }
    // A handful of star tips travel with the mount. Fade the ones
    // passing behind the silk so the eye can follow a complete turn.
    if(style.trail!==3&&spread>.01){
      for(let i=0;i<7;i++){
        const a=shift+i*turn/7+.021*Math.sin(i+spark);
        const peak=(.5+.5*Math.cos(spark*1.53+i*2.3))**4;
        const power=spread*(.48+.41*peak);
        const span=outer*(spring?.398:.386);
        const px=cx+span*Math.sin(a),py=cy-span*Math.cos(a);
        const colour=style.palette===6?spectrum[i%6]:i%2?light:lamp;
        stamp(colour,px,py,outer*.096,power*.41);
        stamp(glimmer(),px,py,outer*(.034+.036*peak),power);
        for(let j=1;j<17;j++){
          const b=a+(sway<0?-1:1)*j*(.012+.009*speed);
          const f=1-j/17;
          const x=cx+(span+.008*outer*Math.sin(j+i))*Math.sin(b);
          const y=cy-span*Math.cos(b);
          stamp(colour,x,y,outer*(.005+.012*f),power*f*f);
        }
      }
    }
    const r=rise((progress-.035)/.44);
    const opacity=r*(onSilk&&silk?1:fade);
    if(opacity>.001){
      ctx.save();
      ctx.translate(cx,cy);
      const s=scale*(.85+r*.15);
      if(opacity<.999){
        // Use the growing pool of light as a transition behind the picture.
        stamp(brush,0,0,s*.86,fade*r);
      }
      subject(ctx,(img,x,y,d,a)=>stamp(img,x,y,d,a*opacity),spring,s,spark,tilt,phase,gold,light,hot,opacity,reverse);
      if(spring&&style.trail!==3&&opacity>.01){
        gilt((sprite,x,y,d,a)=>stamp(sprite,x,y,d,a*opacity*(1-reverse)),gold,light,s*.835/887,spark);
      }else if(!spring&&style.trail!==3&&phase>=0&&opacity>.01){
        strokeOfTwelve((sprite,x,y,d,a)=>stamp(sprite,x,y,d,a*opacity),gold,light,cold,s,phase);
      }
      ctx.restore();
    }
    if(style.trail!==3&&style.rhythm!==3&&fade>0&&style.scene===(spring?3:2)){
      lightFestival(stamp,spring,windowX,windowY,cx,cy,scale,tilt,progress,phase,
        gold,light,spring?hot:cold,fade*shine);
    }
    // The pins run on a single front-facing plane, so the very same arc
    // supports dragging, magnifying, printing and returning to the scene.
    ctx.globalCompositeOperation='lighter';
    const cos=Math.cos(shift),sin=Math.sin(shift);
    for(let i=0;i<wire.length;i++){
      const pin=wire[i],f=pin.along;
      if(!pin.festival||pin.festival.shape!==style.shape)pin.festival={shape:style.shape,...festivalPin(f)};
      const local=pin.festival;
      const x=(local.x*cos-local.y*sin)*(spring?.358:.382);
      const y=(local.x*sin+local.y*cos)*(spring?.346:.382)-.036;
      // A pin and its glow swing together about the knot. The glass itself
      // keeps hanging vertically, just as on the rotating fir.
      pin.screenX=cx+(x*cosine-(y+.415)*sine)*scale;
      pin.screenY=cy+(x*sine+(y+.415)*cosine-.415)*scale;
      pin.depth=pin.distance=.041;
      pin.side=0;pin.height=y+.5;pin.hung=rise((progress-.24)*2.3);
      if(f<.1||f>.875||i%2||!fade)continue;
      const formed=rise((progress-.2-.42*f)*4);
      const shineAt=style.rhythm===2?Math.cos((f*turn)*2-spark*3.8):style.rhythm===4?Math.sin((f*turn)*4-spark*3):Math.cos((f*turn)-spark*1.3);
      const a=fade*formed*shine*beat*(.25+.51*rise(shineAt*2-1))*(spring?.33:phase<0?.62:.81);
      const x0=pin.screenX,y0=pin.screenY;
      const bead=i%(style.garland===1?8:16)===0;
      stamp(trims[style.garland]||(bead?light:brush),x0,y0,scale*(bead?.014:.005),a);
      if(bead){
        const nearby=active?touch*rise(1-Math.hypot(x0-brushX,y0-brushY)/(scale*.23)):0;
        const struck=spring?0:chimeWave(phase,-(local.x*sin+local.y*cos));
        const lift=Math.max(nearby,struck);
        stamp(glint,x0,y0,scale*(.036+.04*lift),a*(.42+.47*lift));
        if(lift>.01)stamp(glimmer(),x0,y0,scale*.065,lift*fade*formed);
      }
    }
    if(flashAge<1.5)stamp(light,cx,cy,scale*.89,.27*rise(1-flashAge)*fade);
    return tilt;
  }
  return draw;
}
