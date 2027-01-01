import { defaultMounts, hangPhotos, hitPhoto, glassCenter, pinNear, wirePoint, fillMounts, pictureAngle } from './lockets.js';
import { createFestival,festivalArt,festivalHit,festivalMounts,isFestival,placeLambs,illuminateLambs } from './festival.js';
import {garlandLight,glimmer} from './lustre.js';
import {lettering,onLamp,paperCentre,printScale,goldType,imprint} from './silk.js';
import {wake,flare,tipLight,coast,homecoming} from './branch-light.js';
import { TINTS } from './stationery.js';
import { chimeLights } from './sound.js';
import { makeStarfield } from './starfield.js';
import { inkTargets } from './hand-light.js';
import { artwork, loadOrnaments } from './ornaments.js';
import { createCrown, pendantLights } from './crown.js';
import { flurry } from './flurries.js';
import { createDust, lightBough } from './stardust.js';
import { createFir, trunkHeight } from './fir.js';
import { brushFont } from './lettering.js';
import { rotation,frontAngle,fullTurn,filmTurn } from './turn-control.js';
import { INKS, CLOCK, LAMP } from './looks.js';
import { budAt, CROWN_AT, crownAt, GROW_SECONDS, rise, touchesTree, unfurl as bloom } from './growth.js';

const TAU = Math.PI * 2;
const clamp = n => Math.max(0, Math.min(1, n));

// Paint each glow just once. A soft fringe and a bright, much smaller core
// keep the distant needles distinct from the lights on the nearest branches.
function glow(color, bright=false) {
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=64;
  const brush=sprite.getContext('2d');
  const g=brush.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,bright?'#fffdeb':color);
  g.addColorStop(.19,bright?'#fff7c9':color+'ee');
  g.addColorStop(.28,color+'bb');
  g.addColorStop(.46,color+'45');
  g.addColorStop(1,color+'00');
  brush.fillStyle=g;
  brush.fillRect(0,0,64,64);
  return sprite;
}

// Even spacing along the arc keeps the bright edge from burning out at
// the cleft and point, where equal increments of angle barely move.
const heartEdge=(()=>{
  const edge=[];
  for(let i=0;i<=192;i++){
    const t=i*Math.PI/192;
    const x=16*Math.sin(t)**3;
    const y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
    const last=edge[i-1];
    edge.push({x,y,length:last?last.length+Math.hypot(x-last.x,y-last.y):0});
  }
  return edge;
})();

function heartPoint(edge,random) {
  let x,y;
  if(edge){
    const side=random()-.5;
    const d=Math.abs(side)*2*heartEdge[heartEdge.length-1].length;
    const index=heartEdge.findIndex(point=>point.length>=d);
    const a=heartEdge[Math.max(0,index-1)],b=heartEdge[index];
    const t=index?(d-a.length)/(b.length-a.length):0;
    const jitter=(random()-.5)*1.16;
    x=(a.x+(b.x-a.x)*t+jitter)*Math.sign(side);
    y=a.y+(b.y-a.y)*t+jitter;
    return [x*.024,.44-y*.024];
  }
  // Sweep between the two outline heights at the chosen x.
  const height=c=>13*c-5*(2*c*c-1)-2*(4*c**3-3*c)-(8*c**4-8*c*c+1);
  for(let attempt=0;attempt<16;attempt++){
    x=random()*2-1;
    y=30*random()-17;
    const c=Math.sqrt(1-Math.cbrt(x)**2);
    if(y<=height(c)&&y>=height(-c))return [x*.384,.44-y*.024];
  }
  return [0,.44];
}

// Needles, frost, two shades of fairy light and a jewel accent.
const COLORS=[
  ['#98c69d','#61876e','#d2dfcf','#ffc56d','#ffe5ab','#ec7863'],
  ['#78b9fc','#3277de','#baf8ff','#9edbff','#ebfcff','#6c91ff'],
  ['#ff91ab','#c44473','#ffd4dc','#ff89ad','#fff4ce','#fd506d'],
  ['#bb94ff','#6946da','#e6ccff','#e7a3ff','#ffddf3','#62d7ff'],
  ['#ff6d59','#ca2e3d','#ffac8e','#ff5647','#ffe9ab','#ee3228'],
  ['#ffcd82','#da7b2d','#fff3bd','#ffc564','#fff5d8','#ff875b'],
  ['#70e7bd','#34ae94','#c8ffed','#ffd76a','#ffe6cd','#fc668c'],
  ['#81f7d9','#208ba1','#c1fff6','#77f8e5','#f2ffff','#91e6ff'],
  ['#48969b','#246078','#a2edf3','#ff9c4a','#ffe3a5','#ff693e'],
];
const RAINBOW=['#ff596a','#f8913d','#ffe063','#57ff9b','#44deed','#648dff','#bc6cff','#ff82de'];

function palette(index){
  const colors=COLORS[index];
  const warmCore=index!==4&&index!==2;
  const lights=colors.map((color,i)=>glow(color,i===4||(i===3&&warmCore)));
  const spectrum=index===6?RAINBOW.map(color=>glow(color)):null;
  return {
    sparkle:lights[3],
    reflected:glow(colors[3]),
    paint:p=>spectrum?spectrum[p.band]:lights[p.ink],
  };
}

// A common set of branch samples keeps every fairy light and decoration on
// its original strand when a different silhouette is selected.
function branch(p,shape){
  let angle=p.a, radius=p.radius, y=p.base;
  const f=clamp((y-.08)/.81);
  // Tuck the wire just inside the branch tips, especially at the narrow top.
  if(p.strand&&shape!==3)radius*=.84+.15*f;
  if(shape===1){
    radius*=.51+.24*f*f;
    y+=Math.sin(7*f*TAU)*.011;
  }else if(shape===2){
    radius*=1+2.18*(1-f)**2;
    radius*=1-.35*clamp((f-.7)/.3)**2;
    y+=.04*Math.sin(f*Math.PI);
  }else if(shape===4&&p.plume){
    p.x=p.plume.x;p.y=p.plume.y;p.z=p.plume.z;
    return;
  }else if(shape===3){
    // The wire and the ribbon now share their rolled edge.
    const coil=p.strand?p.along:clamp((y-.09)/.795);
    angle=TAU*(4.8*coil+.16);
    radius=(.024+.337*coil)*(p.strand?.991:.945+.061*Math.cos(p.seed));
    y=.103+.79*coil+(.012+.021*coil)*Math.sin(angle*4);
    if(!p.strand)y+=Math.sin(p.seed)*(.009+coil*.012);
  }
  if(p.strand)p.orbit=radius;
  p.x=Math.cos(angle)*radius;
  p.z=Math.sin(angle)*radius;
  p.y=y;
}

export function treeModel(small,shape=0){
  const points=[],pendants=[],wire=[];
  // Rebuild the same arrangement on the card and in the movie.
  let n=43923;
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  function add(a,radius,base,ink,size,strand=false){
    const seed=random()*TAU, orbit=.36+random()*.42, light=ink>=3;
    const [hx,hy]=heartPoint(light,random);
    const p={
      a,radius,base,ink,size,light,strand,
      bud:0,screenX:0,screenY:Infinity,
      seed,ex:Math.cos(seed)*orbit,ey:.5+Math.sin(seed)*orbit*.78,hx,hy,
      band:Math.floor(clamp((base-.06)*1.05)*7.99),
    };
    branch(p,0);
    points.push(p);
    return p;
  }
  // Each bough fans out and dips at the tip, with a dusting of frost.
  for(let tier=0;tier<10;tier++){
    const n=10+tier*2, width=.058+tier*.033;
    for(let b=0;b<n;b++){
      const a=TAU*(b+random()*.3)/n+tier*2.4;
      const length=width*(.86+random()*.21);
      const base=.072+tier*.071+random()*.015;
      for(let k=0;k<(small?10:19)+tier*(small?1:2);k++){
        const f=Math.sqrt(random()), drift=random()-.5;
        const frost=random()<.13;
        const y=base+f*(.12+.008*tier)-f*f*f*.025+drift*.074*(1.1-.65*f)-(frost?.017:0);
        const p=add(a+(random()-.5)*TAU*1.28/n,length*f,y,
          frost?2:random()<.54?0:1,.004+random()*.009);
        p.bud=budAt(tier,f,random());
        p.plume=lightBough(tier,b,f,p.seed);
        p.reach=f;
      }
    }
  }
  // Drooping strands wrap all the way around the tree. No connecting lines.
  const count=small?520:950;
  // A loose garland: vary the drop and spacing between hooks on every turn.
  let previous;
  for(let i=0;i<count;i++){
    const f=i/count, a=TAU*(4.8*f+.16);
    const r=.021+.306*f+random()*.007;
    const loop=a*3.77+.43*Math.sin(a*1.53);
    const y=.11+.733*f+(.01+.016*f)*Math.sin(loop)+.012*Math.cos(1.31*a)+(random()-.5)*.006;
    const p=add(a,r,y,random()<.75?3:4,.006+random()*.009,true);
    p.along=f;
    wire.push(p);
    p.bulb=i%Math.round(count/125)===0;
    p.bud=.205+.55*(1-f);
    // Place a pendant at each low point; skip the tip and the snow line.
    if(f>.09&&f<.97&&Math.cos(loop)<=0&&previous>0){
      p.hook={ornament:[0,3,2,0,1,3,0][pendants.length%7],size:(.035+.025*y)*(.91+.14*Math.sin(a*3.3)),phase:a*1.3};
      pendants.push(p.hook);
    }
    previous=Math.cos(loop);
  }
  for(let i=0;i<(small?78:135);i++){
    const f=Math.sqrt(random()),a=random()*TAU;
    add(a,.021+.33*f,.08+.807*f,i%4===0?5:i%3===0?4:3,.014+random()*.023).bud=.106+.53*(1-f)+random()*.04;
  }
  if(shape)for(const p of points)branch(p,shape);
  return {points,pendants,wire};
}

// Sample the ink once. The same lights that form the branches settle onto the strokes.
function sampleLetters(words,count,retain){
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=480;
  const ink=sheet.getContext('2d');
  const family=brushFont(words);
  ink.font=(family.startsWith('WinterBrush')?'400':'600')+' 195px '+family;
  ink.textAlign='center';
  const chars=globalThis.Intl?.Segmenter
    ? Array.from(new Intl.Segmenter().segment(words),part=>part.segment)
    : Array.from(words);
  const lines=chars.length<=2||/^[\x20-\x7e]+$/.test(words)
    ? [words] : [chars.slice(0,2).join('').trim(),chars.slice(2).join('').trim()].filter(Boolean);
  // Centre the ink itself. Brush strokes, Latin capitals and emoji have very different baselines.
  const metrics=lines.map(line=>ink.measureText(line));
  const widths=metrics.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width);
  const heights=metrics.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||195);
  const single=lines.length===1;
  const fit=Math.min(single?1.55:1.12,396/Math.max(...widths),(single?298:178)/Math.max(...heights));
  metrics.forEach((m,index)=>{
    const dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2||0;
    const dy=((m.actualBoundingBoxAscent??132)-(m.actualBoundingBoxDescent??0))/2;
    ink.setTransform(fit,0,0,fit,240,single?240:133+214*index);
    ink.fillText(lines[index],dx,dy);
  });
  const data=ink.getImageData(0,0,480,480).data;
  const samples=[];
  for(let i=3;i<data.length;i+=4)if(data[i]>135)samples.push(i>>2);
  if(!samples.length)return null;
  retain?.(sheet);
  // Store reading order alongside each target so the sweep also runs backwards on the return.
  const targets=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const p=samples[Math.floor(samples.length*((i*.61803398875)%1))];
    const x=p%480-240,y=Math.floor(p/480)-240;
    const row=single||y<0?0:1;
    targets[i*3]=x/543;
    targets[i*3+1]=y/543;
    targets[i*3+2]=(row+clamp(.5+x/(widths[row]*fit)))/lines.length;
  }
  return targets;
}

export function createTree(canvas,stage,{moving,manual=false,pulse:listen,onTurn}){
  let occasionReady=Promise.resolve(),phase=-1;
  const festival=createFestival(stamp,glow);
  let tune=0,paused=false,handmade=false,letters=null,writing=0,arrival=null;
  let progress=1,rewinding=false,dustStart=0;
  let paper=artwork.fir.length?1:0;
  let ctx=canvas.getContext('2d');
  const compact=!manual&&matchMedia('(max-width: 900px), (pointer:coarse)').matches;
  const {points,pendants,wire}=treeModel(compact),flake=glow('#d7f3ff');
  const style={shape:0,palette:0,ornament:0,topper:0,snow:1,speed:1,scene:0};
  let paints=palette(style.palette),sparkle=paints.sparkle;
  for(const p of points)p.paint=paints.paint(p);
  const fir=createFir();
  let morph=1,retint=1,unfurl=1;
  let startStars=0,starBlend=0,startBare=0,bare=0;
  const lightSnow=compact?94:223;
  const snowfall=[0,lightSnow,3*lightSnow];
  const shadow=glow('#263152');
  let ink=manual?glow(INKS[style.palette],true):null;
  const rose=glow('#ff6a89'), cherry=glow('#ffb497',true);
  const flakes=Array.from({length:lightSnow*3},()=>({
    x:Math.random(),y:Math.random(),speed:.011+Math.random()*.049,size:2.7+Math.random()**3*12,
  }));
  let width,height,scale,cx,top;
  let wordX,wordY,wordScale,wishAt=null,withLambs=false,foil=null;
  const keepType=sheet=>{foil=goldType(sheet);};
  const target={};
  let open=false,lit=false,spread=0,angle=0,velocity=0,drag=null;
  const distant=makeStarfield(stamp,compact);
  const star=glimmer();
  let time=0,last=0,lastGrowth=0,burst=-10,frame=0,song=-10;
  const dust=createDust(stamp,compact);
  // One shared set of warm and cool highlights for all the light strings.
  const strands=[null,glow('#ffe7c8',true),glow('#ffaf56'),glow('#9edfff')];
  const grain=(mode,x,y,span,opacity,t)=>flurry(ctx,mode,x,y,span,opacity,t);
  const crownLight=createCrown(stamp);
  let sway=0,swingRate=0,stroke=0,brushX=0,brushY=0,brushed=-1;
  function rest(){sway=swingRate=stroke=0;}
  let echo=null,flash=null,lightWave=null,homeAt=-10;
  function brushLights(height){
    if(!moving||open||isFestival(style.shape)||style.rhythm===3||style.trail===3)return;
    if(!lightWave||time-lightWave.start>lightWave.climb+.36){
      lightWave=wake(time,height);
      homeAt=time+lightWave.climb;
    }
  }
  function trace(x,y){
    brushX=x;brushY=y;brushed=time;
    if(style.rhythm!==4||!scale)return;
    if(echo&&time-echo.at<.66)return;
    const u=(x-cx)/scale,v=(y-top)/scale;
    if(v>=0&&v<.97&&Math.abs(u)<.08+.4*v)echo={u,v,at:time};
  }
  function resize(){
    arrival=null;
    width=innerWidth;height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,compact?2:1.65);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    place();
  }
  function place(){
    const rect=stage.getBoundingClientRect();
    position(rect);
    if(!open)top=rect.bottom-scale*.939;
    request();
  }
  function position(rect){
    scale=Math.min(rect.height,rect.width*1.22);
    cx=rect.left+rect.width/2;top=rect.top+(rect.height-scale)/2;
  }
  function stamp(sprite,x,y,size,opacity){
    if(opacity<.003||size<=0)return;
    ctx.globalAlpha=clamp(opacity);
    ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
  }
  function lightFoil(x,y,d,a){stamp(paints.reflected,x,y,d,a);}
  function completeGrowth(){
    if(progress<1)dustStart=time;
    progress=1;
    rewinding=false;
    arrival=null;
  }
  function grow(replay=false){
    if(open||!moving||paused)return;
    burst=-10;
    lightWave=null;
    homeAt=-10;
    velocity=0;
    spread=0;
    unfurl=retint=morph=1;
    arrival=null;
    lastGrowth=performance.now();
    rewinding=replay;
    progress=replay?1:0;
    request();
  }
  function dress(next){
    completeGrowth();
    const updated={...style,...next};
    if(!manual&&!isFestival(updated.shape)&&(!artwork.fir.length||isFestival(style.shape)))prepareBoughs();
    if(isFestival(updated.shape)&&updated.shape!==style.shape)occasionReady=festivalArt(updated.shape).then(request);
    const changed=updated.palette!==style.palette;
    if(changed){
      paints=palette(updated.palette);sparkle=paints.sparkle;
      if(manual)ink=glow(INKS[updated.palette],true);
      for(const p of points){
        if(retint>=p.base)p.previousInk=p.paint;
        p.paint=paints.paint(p);
      }
      retint=moving&&last?0:1;
    }
    if(updated.shape!==style.shape){
      aimed=false;seek=null;velocity=0;
      fir.reshape();dust.reshape();lightWave=null;
      startStars=starBlend;startBare=bare;
      const f=morph*morph*(3-2*morph);
      for(const p of points){
        p.startX=morph===1?p.x:p.startX+(p.x-p.startX)*f;
        p.startY=morph===1?p.y:p.startY+(p.y-p.startY)*f;
        p.startZ=morph===1?p.z:p.startZ+(p.z-p.startZ)*f;
        branch(p,updated.shape);
      }
      morph=moving&&last&&!isFestival(style.shape)&&!isFestival(updated.shape)?0:1;
    }
    if(updated.rhythm!==style.rhythm||updated.trail!==style.trail)lightWave=null;
    if(updated.scene!==style.scene||updated.shape!==style.shape||updated.rhythm===3||updated.trail===3)homeAt=-10;
    if(updated.ornament!==style.ornament)unfurl=moving&&last?0:1;
    if(!updated.speed)velocity=0;
    Object.assign(style,updated);
    request();
  }
  // Follow the last stroke into the crown. On a narrow screen go round
  // the outside of the invitation, leaving its text and actions clear.
  function flyingStar(){
    if(!arrival)return;
    const {x,y}=arrival;
    const t=(progress-CROWN_AT)*GROW_SECONDS+1.16;
    if(t<0||t>1.46)return;
    const portrait=height>=width;
    const bend=portrait ? (width*.95-(x+cx)/2) : scale*.06;
    const lift=portrait ? 0 : -scale*.116;
    const end=top+scale*.055;
    for(let i=0;i<31;i++){
      const u=(t-i*.009)/1.16;
      if(u<0||u>1)continue;
      const along=u*u*(3-2*u),arc=Math.sin(Math.PI*u);
      const dust=i/31;
      const ox=arc*bend+Math.sin(i*23)*dust*6;
      const oy=arc*lift+Math.cos(i*13)*dust*6;
      stamp(sparkle,x+(cx-x)*along+ox,y+(end-y)*along+oy,
        i?scale*(.018-.01*dust):scale*.076,(1-dust)*clamp(u*14));
    }
  }
  // Drift wraps past the window edge rather than crossing the glass on a
  // setting change. Both sides of the card use the same particle coordinates.
  let wind=0,drift=0;
  function fireflies(opacity){
    const count=[0,21,57][style.fireflies||0];
    for(let i=0;i<count;i++){
      const dot=flakes[i];
      const phase=i*2.39;
      const swing=Math.sin(time*.61+phase);
      const glimmer=.45+.5*Math.sin(time*(1.15+.72*dot.x)+phase);
      if(glimmer<=0)continue;
      const d=scale*(.11+.53*dot.x);
      const x=cx+(i%2?-1:1)*d+scale*.046*swing;
      const y=top+scale*(.92-.52*dot.y+.046*Math.sin(phase+time*.52));
      const strength=glimmer*opacity*(.65+.28*swing);
      stamp(glintBug,x,y,scale*(.03+.018*dot.y),strength*.48);
      stamp(sparkle,x,y,scale*(.007+.006*dot.x),strength);
    }
  }
  const glintBug=glow('#ffe8a3');
  function snow(front,count,windowX,windowY){
    for(let i=front?0:1;i<count;i+=front?7:1){
      if(!front&&i%7===0)continue;
      const f=flakes[i],speed=f.speed*(front?1.72:1);
      const phase=f.x+drift*speed;
      const x=(phase-Math.floor(phase))*width+Math.sin(f.x*100+time*speed*8)*(front?42:25);
      const y=((f.y+time*speed)%1)*height;
      const warm=Math.abs(x-windowX)<width*.072&&Math.abs(y-windowY)<width*.066;
      const twinkle=.66+.34*Math.sin(f.y*205+time*(.8+8*speed));
      const dim=front?.39:.58;
      const faint=(1-.76*spread)*(1-.62*writing);
      if(style.fall&&i%5===0){
        const tilt=f.y*114+time*(.72+.91*f.x);
        const dx=scale*.024*Math.sin(tilt);
        const span=scale*(.009+.019*f.x)*(front?1.68:1);
        const edge=rise(y/30)*rise((height-y)/30);
        grain(style.fall,x+dx,y,Math.max(6,span),edge*faint*(front?.89:.54)*(.5+.5*twinkle),tilt);
      }else stamp(warm?sparkle:flake,x,y,f.size*(front?1.66:.83),dim*twinkle*faint);
    }
  }
  let mounts=[],pinsOnWire=[],plan=[],levels=[],paintPhotos=null;
  let held=null,pauseUntil=-1,editing=false,aimed=false,seek;
  function decorate(count,level,painter,turn,slots){
    if(turn!==undefined){angle=turn;velocity=0;seek=null;aimed=false;pauseUntil=count?time+.65:-1;}
    plan=slots?.length===count?slots.slice():defaultMounts(count,level);
    pinsOnWire=plan.map(m=>wirePoint(wire,m.pin));
    levels=plan.map(m=>m.level);
    paintPhotos=painter;
    held=null;
    mounts=[];
    request();
  }
  function fill(slots,level){
    return isFestival(style.shape)?festivalMounts(slots,level):fillMounts(wire,slots,level,cx,top,scale,time,sway);
  }
  // Both the scene and the card use the same gesture. The draft changes
  // only on release. An interrupted drag restores the exact former light.
  function gripPhoto(index){
    if(!mounts[index]||held)return;
    seek=null;
    const start=glassCenter(mounts[index]),origin=plan[index];
    let pending=null;
    const grip={
      index,moving:false,
      move(dx,dy){
        if(held!==grip)return;
        grip.moving=true;
        const pin=pinNear(wire,plan,index,start.x+dx,start.y+dy,scale,time,sway);
        pending=pin===null?null:{...origin,pin};
        pinsOnWire[index]=wirePoint(wire,pending?.pin??origin.pin);
        request();
      },
      end(cancelled){
        if(held!==grip)return;
        held=null;
        const mount=!cancelled&&pending;
        plan[index]=mount||origin;
        pinsOnWire[index]=wirePoint(wire,plan[index].pin);
        if(mount)pauseUntil=time+1.1;
        request();
        return mount;
      },
    };
    held=grip;
    velocity=0;
    return grip;
  }
  function editingTree(on){
    if(!on){seek=null;aimed=false;}
    if(editing&&!on)pauseUntil=time+.85;
    editing=on;
  }
  function compose(){
    seek=null;
    if(isFestival(style.shape))return;
    const target=pictureAngle(pinsOnWire,levels,angle,time,sway);
    if(target!==angle){angle=target;velocity=0;pauseUntil=time+1.5;}
  }
  function face(index,animate=false){
    seek=null;
    if(isFestival(style.shape))return;
    const p=pinsOnWire[index];
    if(!p||mounts[index]?.opacity>.92&&mounts[index]?.flat>.76)return;
    const delta=Math.PI/2-Math.atan2(p.z,p.x)-angle;
    const arc=Math.atan2(Math.sin(delta),Math.cos(delta));
    velocity=0;
    if(animate)seek={from:angle,arc,start:time,duration:.23+.18*Math.abs(arc)};
    else{angle+=arc;rest();}
    pauseUntil=time+1.5;
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const mix=rise(spread);
    const growing=progress<1;
    const root=rise(progress/.25);
    if(lightWave&&time-lightWave.start>lightWave.climb+.36)lightWave=null;
    const pulse=time-burst;
    const notes=chimeLights(manual?song:time-song,tune);
    const sound=moving&&!manual&&ctx.canvas===canvas&&style.rhythm!==3&&listen?listen():0;
    let accent=0;
    for(const note of notes)accent+=note.power*(note.accent?1:.32);
    // Bloom once on the downbeat, then settle back into a rotating tree.
    const beat=moving&&!open?clamp(Math.min((pulse-.3)/1.12,(4.6-pulse)/1.26)):0;
    const heart=beat*beat*(3-2*beat);
    const throb=1+.024*Math.sin(pulse*TAU/.57);
    const shift=rise(morph);
    starBlend=startStars*(1-shift)+Number(style.shape===4)*shift;
    bare=startBare*(1-shift)+Number(style.shape>=3)*shift;
    const trim=letters?1-clamp(writing*4):1;
    const clear=(1-mix)*(1-heart)*trim;
    const pines=clear*paper*(1-bare);
    const spin=moving?clamp(Math.abs(sway)/2.8):0;
    const touch=clear*(1-rise((time-brushed)/.7));
    const brushRadius=Math.max(scale*.091,32);
    const ring=style.rhythm===4&&clear>.01;
    const live=ring&&echo&&time-echo.at<2.28;
    const waveX=live?cx+scale*echo.u:cx,waveY=top+scale*(live?echo.v:.06);
    const ripple=(live?time-echo.at:time%3.2)*(live?.59:.44);
    // A spark catches the glass on the nearer edge of the fir first.
    const flashAge=flash&&moving?time-flash.at:2;
    const snowCount=snowfall[style.snow];
    const glint=paints.reflected;
    ctx.globalCompositeOperation='lighter';
    // Light from the cottage window or the lantern warms the passing flakes.
    if(!style.sky)distant(width,height,time,sparkle,flake,(1-.7*mix)*(1-.8*writing));
    const land=width*(height>=width?(manual?1.17:1.08):1);
    const tower=style.shape===CLOCK&&style.scene===2;
    const sheep=style.shape===LAMP&&style.scene===3;
    const windowX=land*(tower?.117:sheep?.097:[.131,.132,.159,.108][style.scene]);
    const windowY=height-land*(tower?.182:sheep?.102:[.096,.06,.06,.09][style.scene]);
    stamp(sparkle,windowX,windowY,land*.148,(.20+.032*Math.sin(time*2.2)+.23*sound)*(1-mix));
    stamp(cherry,windowX,windowY,land*.073,.22*(1-mix));
    if(isFestival(style.shape)){
      snow(0,snowCount,windowX,windowY);
      const onSilk=style.shape===LAMP&&(withLambs||wishAt!==null);
      const tilt=festival(ctx,{sound,style,cx,top,scale,land,bottom:height,windowX,windowY,time,phase,angle,progress,writing,onSilk,brush:sparkle,sway,glint,wire,points,flashAge,brushX,brushY,touch});
      const c=Math.cos(tilt),s=Math.sin(tilt);
      const settled=onSilk&&foil?rise((writing-.57)/.41):0;
      const lift=onSilk?rise((writing-.17)/.51)*(1-settled):1;
      if(letters&&writing>0&&lift>0)for(let i=0;i<points.length;i++){
        const p=points[i],k=i*3;
        const reach=rise(writing*1.72-.67*letters[k+2]-.05*p.seed/TAU);
        if(!reach)continue;
        if(onSilk)onLamp(target,cx,top,scale,c,s,letters[k],letters[k+1]);
        const endX=onSilk?target.x:wordX+wordScale*letters[k];
        const endY=onSilk?target.y:wordY+wordScale*letters[k+1];
        // A slight curl carries the grain onto the next stroke. Resting
        // letters can be printed directly, even before the strand has lit.
        const bend=reach*(1-reach)*.33*scale;
        const x=reach===1?endX:p.screenX+(endX-p.screenX)*reach+bend*Math.cos(p.seed);
        const y=reach===1?endY:p.screenY+(endY-p.screenY)*reach+bend*Math.sin(p.seed);
        const nib=handmade?(p.light?.0125:.008):(p.light?.015:.01);
        stamp(ink,x,y,scale*nib*(onSilk?.47:1),(.45+.16*Math.cos(time+p.seed))*reach*lift);
        if(!onSilk&&i%31===0&&bend>0)stamp(ink,x,y,scale*.041,.25*rise(1-Math.abs(reach-.8)*6));
      }
      if(settled)imprint(ctx,foil,cx,top,scale,tilt,withLambs,settled);
      if(withLambs&&writing>0)illuminateLambs(ctx,cx,top,scale,tilt,writing,lightFoil);
      if(pinsOnWire.length)mounts=hangPhotos(pinsOnWire,scale,levels,time,sway);
      if(moving)dust.release(time,scale,sparkle,flake,1-writing,grain,style.spark);
      fireflies(1-writing);snow(1,snowCount,windowX,windowY);
      if(paintPhotos&&writing<1){
        ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-writing;
        paintPhotos(ctx,mounts,held?.moving?held.index:-1);
        ctx.restore();
      }
      ctx.globalAlpha=1;
      return;
    }
    dust.breeze(windowX,windowY,cx,top+scale*.905,scale,time,clear,sparkle,flake);
    stamp(glint,cx,top+scale*.54,scale*1.35,clear*root*.14);
    snow(0,snowCount,windowX,windowY);
    dust.prepare({cx,top,scale,angle,shape:style.shape,time,progress,fade:clear,
      turn:spin,shift,trail:style.trail,spark:style.spark,elapsed:progress<1?0:time-dustStart});
    dust.draw(true,sparkle,flake,grain);
    ctx.globalCompositeOperation='source-over';
    ctx.save();
    ctx.translate(cx,top+scale*.925);
    ctx.scale(.3+.7*root,.098);
    stamp(shadow,0,0,scale*1.12,(.44-.3*bare)*clear);
    ctx.restore();
    ctx.globalCompositeOperation='lighter';
    ctx.save();
    ctx.translate(cx,top+scale*.93);
    ctx.scale(1,.14);
    stamp(glint,0,0,scale*(.24+.85*root),(.24+.48*(1-root))*(1-mix)*(1-writing*.73));
    // Small patches of reflected light follow the bottom strand across the snow.
    for(let i=0;i<8;i++){
      const a=angle+TAU*i/8;
      stamp(sparkle,scale*.286*Math.cos(a),scale*(Math.sin(a)*.109-.034),
        scale*.24,clear*root*(.125+.078*Math.sin(a+time*1.3)));
    }
    stamp(rose,0,0,scale*1.23,.34*heart);
    if(bare)stamp(sparkle,0,0,scale*.81,clear*root*.36*bare);
    ctx.restore();
    if(heart)stamp(rose,cx,top+scale*.43,scale*1.04,.155*heart);
    dust.reflections(cx,top+scale*.925,scale,angle,time,clear*root,sparkle,flake);
    const density=compact?1.24:1.02;
    const bulb=strands[style.garland];
    const lamp=style.glow===1?.72:style.glow===2?1.26:1;
    const breath=style.rhythm===1?.55+.44*Math.sin(time*1.73):1;
    const factor=scale*density;
    const crest=artwork.trims[style.topper];
    const stars=starBlend*clear;
    const wave=1-((time-dustStart)*.139%1);
    crownLight.select(crest,time,moving&&!manual&&progress===1);
    const foliage=fir.paint(ctx,{printing:ctx.canvas!==canvas||manual&&ctx.getTransform().a>1.1,scale,cx,top,angle,shape:style.shape,shift,progress,
      visibility:pines,palette:style.palette,retint,time});
    if(growing&&progress<.8){
      const tip=.94-trunkHeight(progress);
      stamp(sparkle,cx,top+scale*tip,scale*.118,clear*rise(progress/.12)*(1-rise((progress-.55)/.22))*.91);
    }
    if(growing&&progress<.34){
      const first=1-rise((progress-.08)/.26);
      stamp(sparkle,cx,top+scale*(.92-.24*progress),scale*.102,first);
    }
    for(let i=0;i<points.length;i++){
      const p=points[i];
      if(spread===1 && i%6) continue;
      let u=morph===1?p.x:p.startX+(p.x-p.startX)*shift;
      let v=morph===1?p.y:p.startY+(p.y-p.startY)*shift;
      let w=morph===1?p.z:p.startZ+(p.z-p.startZ)*shift;
      const bud=growing?bloom(p,progress):1;
      if(!bud){
        if(p.hook)p.hook.fade=0;
        p.screenY=Infinity;
        continue;
      }
      if(bud<1){
        // Open each bough around the trunk. The light strand winds onto
        // the tips in order instead of stretching across the centre.
        const fold=1-bud;
        const turn=fold*(p.strand?.1:.72),radius=1-fold*(p.strand?.07:.86);
        const a=Math.cos(turn)*radius,b=Math.sin(turn)*radius;
        const nextX=u*a-w*b;
        w=w*a+u*b;
        u=nextX;
        v+=fold*Math.min(.925-v,p.strand?.035:.17);
      }
      if(stars&&p.plume){
        v+=stars*.007*p.reach*Math.sin(p.a*2+time*1.3+p.reach*3);
      }
      const depth=u*sin+w*cos;
      const perspective=1+depth*.37;
      const x=(u*cos-w*sin)*perspective;
      const y=v+depth*(.17-v*.075);
      const twinkle=style.rhythm===3?.18:Math.sin(p.seed*36+time*(1.4+p.seed*.32));
      const opacity=(p.light ? .69 : .51)+depth*.74+twinkle*.18;
      const fade=(i%6 ? 1-mix : 1-mix*.42)*bud;
      // Keep the paper visible through the lights. The back of the
      // garland falls into shadow as it turns behind the branches.
      const behind=rise((.018-depth)/.084);
      const occlusion=p.strand?(p.bulb?.05:.64):p.light?.14:.885;
      const veil=1-foliage*(occlusion+(1-occlusion)*behind);
      const glowLevel=style.rhythm===2&&p.strand
        ? .43+.77*Math.pow(.5+.5*Math.cos(time*3.3-p.along*TAU*2),5) : breath;
      const brightness=opacity*veil*(p.strand&&!p.bulb?.83-.27*bare:1)*(1-(.26*foliage+(p.strand?.28:0))*rise((.28-v)*6))*
        (p.light?lamp*glowLevel:.78+lamp*.22);
      const size=Math.max(2.8,p.size*factor*perspective*(1+.17*twinkle))*(1+mix*.23)*(p.bulb?1+.77*foliage:1);
      const drift=spread*twinkle*.012;
      const px=cx+scale*(x+(p.ex-x)*mix+(p.hx*throb-x)*heart+drift);
      const py=top+scale*(y+(p.ey-y)*mix+(p.hy-y)*heart+drift);
      if(p.strand&&(manual||plan.length)){
        p.hung=growing?rise((bud-.12)/.88):1;
        p.depth=depth;
        p.distance=morph===1&&bud===1?p.orbit:Math.hypot(u,w);
        p.side=(u*cos-w*sin)/Math.max(.001,p.distance);
        p.height=v;
      }
      p.screenX=px;
      p.screenY=py;
      if(p.hook){
        p.hook.x=px;p.hook.y=py;p.hook.depth=depth;p.hook.fade=fade;
        p.hook.facing=depth/Math.max(.001,p.orbit);
        p.hook.open=growing?rise((progress-p.bud-.032)/.092):1;
      }
      if(growing&&!rewinding&&p.strand&&bud<1){
        const flash=4*bud*(1-bud);
        stamp(sparkle,px,py,size*2.3,flash*.32*(1-.8*behind*foliage));
      }
      if(writing>0&&letters){
        const k=i*3;
        const f=clamp(writing*1.72-.67*letters[k+2]-.05*p.seed/TAU);
        const reach=f*f*(3-2*f);
        const arc=scale*.42*reach*(1-reach);
        const x=px+(wordX+wordScale*letters[k]-px)*reach+arc*Math.cos(p.seed);
        const y=py+(wordY+wordScale*letters[k+1]-py)*reach+arc*Math.sin(p.seed);
        const tint=clamp((reach-.35)*2.5);
        const glint=clamp(1-Math.abs(f-.87)/.13);
        const nib=handmade?(p.light?.0125:.008):(p.light?.017:.011);
        const radius=size*(1-reach)+scale*nib*reach;
        if(tint<1)stamp(p.paint,x,y,radius,brightness*(1-tint));
        if(tint>0){
          stamp(ink,x,y,radius*(1+.14*glint),(.5+.14*twinkle+.2*glint)*tint*(handmade?.76:1));
          if(handmade&&i%31===0)stamp(ink,x,y,scale*.057,tint*(.19+.11*twinkle));
        }
        continue;
      }
      if(brightness*fade<.012)continue;
      if(touch&&depth>=0&&(p.bulb||p.ink===2)&&Math.abs(px-brushX)<brushRadius){
        const radius=Math.hypot(px-brushX,py-brushY)/brushRadius;
        if(radius<1)stamp(sparkle,px,py,size*2.8,touch*(1-rise(radius))*.85);
      }
      const heartTint=heart>0 && (i%37)/37<heart;
      const paint=bulb&&p.strand?bulb:retint<p.base?p.previousInk:p.paint;
      // A slow shimmer travels up the branches with the orbiting dust.
      if(stars&&p.plume){
        const shine=rise(1-Math.abs(wave-v+.09*p.reach)/.086);
        const intensity=(.74+.47*p.reach**2+.59*shine)*(1-.63*behind);
        const d=size*(1+.19*twinkle+.25*shine);
        stamp(p.ink===1?paint:p.ink===2?sparkle:glint,px,py,d,stars*brightness*fade*intensity);
        if(p.reach>.95&&twinkle>.48)
          stamp(sparkle,px,py,d*2.9,stars*intensity*fade*(twinkle-.48)*.46);
        if(stars===1)continue;
      }
      if(p.bulb&&brightness>.045&&clear){
        // A reflection climbs the spiral and follows the struck note.
        let sweep=style.rhythm===3?0:garlandLight(p.along,time);
        if(ring){
          const offset=ripple-Math.hypot(px-waveX,py-waveY)/scale;
          const crest=rise(1-Math.abs(offset)*8);
          const after=rise(1-Math.abs(offset-.19)*11);
          sweep=(crest+.48*after)*(live?2.45:1.7);
        }
        let music=0;
        for(const note of notes)music+=note.power*rise(1-Math.abs(v-note.height)*7);
        if(flashAge<1.45){
          const distance=Math.hypot(px/width-flash.x,(py/height-flash.y)*height/width);
          sweep+=rise(1-Math.abs(flashAge-distance*.87-.09)*3.7)*2.4;
        }
        const glintPass=lightWave?flare(lightWave,time,p.along):0;
        const lift=sweep*.52+music+.41*sound*(1-.78*behind)+glintPass*(.62+.62*rise(p.along*5))*(1-.82*behind);
        if(glintPass>.1&&depth>0){
          stamp(bulb||sparkle,px,py,size*2.8,clear*brightness*fade*glintPass*.36);
        }
        // Warm paper needles still show between the lights. A struck
        // bulb may briefly catch the full reflection when the tree turns.
        const soft=foliage&&style.glow===0?.76+.24*rise(lift-.15):1;
        const specular=clear*brightness*fade*(ring?.76:1)*soft;
        if(bulb){
          const pearl=factor*(.011+.007*p.along)*perspective;
          stamp(bulb,px,py,pearl*2.18,specular*(.69-.18*bare));
          stamp(flake,px-pearl*.09,py-pearl*.13,pearl*.78,specular*.57);
        }
        stamp(bulb||glint,px,py,size*(4.6+lift*2),specular*(.117+.32*lift));
        if(lift>.02)stamp(sparkle,px,py,size*(1.45+lift),specular*lift*.8);
        if(depth>0&&lift>.12){
          const edge=rise(depth/.06)*rise((lift-.12)*2.6);
          stamp(star,px,py,scale*(.042+.025*p.along+.019*spin),specular*edge*.91);
        }
      }
      // The brightest frost catches the colour of the bulbs as they pass.
      const frost=!p.light&&p.ink===2&&twinkle>.22;
      if(frost&&foliage){
        const frostLight=foliage*twinkle**3*fade*(1-behind);
        stamp(sparkle,px,py,size*1.42,.77*frostLight);
        // A brief glint travels up the snow on the outermost needles.
        // It shares the branch projection, including the roll during a turn.
        if(p.reach>.81&&style.rhythm!==3){
          const lift=rise(1-Math.abs(wave-v)*8)+spin*.58;
          if(lift>.1)stamp(star,px,py,scale*(.025+.02*lift),lift*frostLight*clear*lamp);
        }
      }
      stamp(heartTint?(p.light?cherry:rose):paint,px,py,
        size,brightness*fade*(lit?1.08:1)*(1-stars*(p.plume?1:p.strand?.55:.33)));
      if(p.light && size>factor*.016 && twinkle>.78 && mix===0){
        const light=(twinkle-.78)*2.2*fade*veil;
        stamp(star,px,py,size*2.88,light*(1-.76*behind));
      }
    }
    if(pinsOnWire.length){
      mounts=hangPhotos(pinsOnWire,scale,levels,time,sway);
      for(const at of mounts)at.fringe=fir.fringe(at,cx,top,scale,foliage);
    }
    if(style.ornament!==4&&mix<1&&heart<1&&trim){
      ctx.globalCompositeOperation='source-over';
      for(const hook of pendants){
        if(!hook.fade||hook.facing<=-.07)continue;
        const size=scale*hook.size*(1+hook.depth*.37)*rise(unfurl)*hook.open;
        if(!size)continue;
        let cover=1;
        for(const at of mounts){
          const c=glassCenter(at);
          const gap=Math.hypot(hook.x-c.x,hook.y+size*.374-c.y)-at.size*.42-size*.47;
          cover=Math.min(cover,1-at.opacity*(1-rise(gap/(scale*.035))));
        }
        if(!cover)continue;
        const kind=style.ornament===5?hook.ornament:style.ornament;
        const pendant=artwork.trims[4+kind];
        if(!pendant)continue;
        const front=clamp(hook.facing);
        const opacity=rise((hook.facing+.07)/.46)*clear*hook.fade*cover;
        if(!opacity)continue;
        const swing=(.055*Math.sin(time*1.7+hook.phase)-sway*.083)*(.25+.75*front);
        ctx.save();
        ctx.translate(hook.x,hook.y);
        ctx.rotate(swing);
        if(kind===1||kind===2)ctx.scale(.32+.68*front,1);
        if(bare<1){
          stamp(shadow,0,size*.54,size*1.43,opacity*.42*(1-bare));
          stamp(pendant,0,size*.374,size,opacity*.96*(1-bare));
        }
        ctx.globalCompositeOperation='lighter';
        if(bare)pendantLights(pendant,stamp,size,opacity*bare,glint,sparkle);
        stamp(glint,-size*.12,size*.24,size*1.3,opacity*.22);
        stamp(sparkle,-size*.115,size*.2,size*.45,opacity*(.31+.26*Math.sin(time*1.6+hook.phase)));
        ctx.restore();
      }
      ctx.globalCompositeOperation='lighter';
    }
    // The complete garland sits behind the glass, even on a frame where
    // the user lifts a photo out of the turning tree.
    dust.draw(false,sparkle,flake,grain);
    dust.release(time,scale,sparkle,flake,moving?clear:0,grain);
    if(moving)dust.shower(cx,top+scale*.055,scale,pulse,sparkle,flake);
    const crown=crownAt(progress);
    if(growing&&!rewinding)flyingStar();
    if(moving&&style.scene===0&&style.trail!==3&&style.rhythm!==3&&time-homeAt<2.38){
      homecoming(stamp,star,glint,sparkle,cx,top+scale*.055,scale,land,height,time-homeAt,clear);
    }
    crownLight.draw(ctx,{cx,top,scale,angle,sway,time,glint,sparkle,lit,
      fade:crown.lit*(1-mix)*(1-heart)*(1-writing),pulse:crown.pulse+accent+.31*sound+(lightWave?tipLight(lightWave,time)*.62:0),
      formed:rise((progress-CROWN_AT+.072)/.185)});
    fireflies(clear);
    snow(1,snowCount,windowX,windowY);
    if(paintPhotos&&clear){
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=clear;
      paintPhotos(ctx,mounts,held?.moving?held.index:-1);
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  let frozen=false;
  function request(){
    if(!manual&&!paused&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(frozen){draw();return;}
    const dt=Math.min(.08,(now-(last||now))/1000);
    if(moving && last && now-last<15 && !drag){request();return;}
    last=now;
    if(artwork.fir.length)paper=moving?clamp(paper+dt*3.6):1;
    // Use elapsed foreground time for the unfurling even when a large art
    // decode delayed a frame. Keep the physics step short for a smooth turn.
    const growDt=lastGrowth?Math.max(0,Math.min(.52,(now-lastGrowth)/1000)):0;
    lastGrowth=now;
    if(rewinding){
      progress=clamp(progress-growDt/.4);
      if(!progress)rewinding=false;
    }else if(progress<1){
      const before=progress;
      progress=clamp(progress+growDt/GROW_SECONDS);
      if(before<CROWN_AT&&progress>=CROWN_AT)homeAt=time+dt;
      if(progress===1){arrival=null;dustStart=time;}
    }
    advance(dt);
    if(moving)request();
  }
  function advance(dt,filmingTurn=false){
    if(wishAt!==null){
      const t=time-wishAt;
      wordX=cx;wordY=top+scale*paperCentre;wordScale=scale*printScale;
      writing=moving?Math.min(rise(t/1.14),rise((4.6-t)/1.24)):1;
      if(moving&&t>=4.6){wishAt=null;letters=foil=null;withLambs=false;}
    }
    if(moving){
      time+=dt;
      const breeze=style.wind===1?-.8:style.wind===2?.8:0;
      wind+=(breeze-wind)*(1-Math.exp(-dt*2));
      drift+=wind*dt*height/width;
      // Turning a hidden picture towards the reader follows the shortest
      // arc. A touch can take over at the currently visible position.
      if(seek){
        const step=(time-seek.start)/seek.duration;
        const next=seek.from+seek.arc*rise(step);
        stroke+=next-angle;
        angle=next;
        if(step>=1)seek=null;
      }
      // React to motion in tree space. Several touch events in one frame
      // add up to the same impulse as a single mouse move. A damped
      // pendulum coasts briefly past vertical when the branch stops.
      if(dt>0){
        const speed=Math.max(-4,Math.min(4,stroke/dt+(drag?0:velocity)));
        stroke=0;
        const u=sway-speed,b=(swingRate+8*u)/11;
        const cos=Math.cos(dt*11),sin=Math.sin(dt*11),decay=Math.exp(-8*dt);
        sway=speed+decay*(u*cos+b*sin);
        swingRate=decay*(swingRate*cos-(11*u+8*b)*sin);
      }
      morph=clamp(morph+dt*1.55);
      retint=clamp(retint+dt*2.25);
      unfurl=clamp(unfurl+dt*3);
      spread=clamp(spread+dt*(open?1.32:-1.32));
      if(!drag&&!held&&!editing&&!seek&&!filmingTurn){
        const resume=rise((time-pauseUntil)/.75);
        if(time>pauseUntil+3&&style.speed)aimed=false;
        angle+=dt*resume*rotation[style.speed]+velocity*coast(dt);
        velocity*=Math.exp(-dt*3.4);
      }
    }else{
      spread=Number(open);
      morph=retint=unfurl=1;
    }
    onTurn?.(aimed?angle:0,seek,!moving);
    draw();
  }

  function print(layer,amount=writing){
    const preview=ctx,stored=writing;
    try {ctx=layer;writing=amount;draw();}
    finally {ctx=preview;writing=stored;}
  }

  // Sample a few lights on the lit tree, paired with their destinations.
  // The folded card needs no fonts, original paths or rendering engine.
  function trails(){
    if(!letters)return [];
    const shots=[];
    const u=x=>Math.round(1000*x/width),v=y=>Math.round(1000*y/height);
    for(let i=0;i<points.length;i+=31){
      const p=points[i];
      if(!Number.isFinite(p.screenY))continue;
      shots.push([u(p.screenX),v(p.screenY),
        u(wordX+wordScale*letters[i*3]),v(wordY+wordScale*letters[i*3+1]),
        Math.round(letters[i*3+2]*1000)]);
    }
    return shots;
  }
  let filmOrigin;
  if(manual)return {
    print,trails,decorate,fill,gripPhoto,face,editingTree,compose,
    get mounts(){return mounts;},
    get lifted(){return held?.moving?held.index:-1;},
    turn(delta,animate){
      seek=null;
      angle+=delta;
      pauseUntil=time+.38;
      if(animate)stroke+=delta;else rest();
    },
    layout(rect,look,startAngle,w=canvas.width,h=canvas.height){
      width=w;height=h;
      position(rect);
      // Keep portrait lettering above the deer, clear of the shoreline.
      const grove=height>width&&look.scene===1;
      wordX=grove?width*.5:cx;
      wordY=top+scale*(grove?.35:isFestival(look.shape)?.437:.49);
      wordScale=scale*(isFestival(look.shape)?.79:grove?.83:1);
      dress(look);
      angle=startAngle;filmOrigin=undefined;
      time=1;pauseUntil=-1;seek=null;rest();
    },
    tune(id){tune=id;},
    tint(id){ink=glow(TINTS[id]||INKS[style.palette],true);},
    get angle(){return angle;},
    inscription(words){
      handmade=Array.isArray(words);
      foil=null;
      letters=handmade?inkTargets(words,points.length):sampleLetters(words,points.length,style.shape===LAMP?keepType:null);
      withLambs=placeLambs(letters,style.shape,words);
    },
    paint(dt,amount=0,pulse=-10,formed=1,elapsed=-1,clock=-1){
      phase=clock;
      if(artwork.fir.length)paper=1;
      song=elapsed;
      if(formed<1)dustStart=time;
      progress=formed;
      writing=amount;
      burst=pulse<0?-10:time+dt-pulse;
      const filming=elapsed>=0&&style.speed===2;
      if(filming){
        if(filmOrigin===undefined){filmOrigin=angle;seek=null;velocity=0;}
        angle=filmOrigin-filmTurn(elapsed,1.9);
      }else if(filmOrigin!==undefined){
        angle=filmOrigin;filmOrigin=undefined;
      }
      advance(dt,filming);
    },
  };
  let ready=Promise.resolve();
  function prepareBoughs(){
    ready=loadOrnaments();
    ready.then(request);
  }
  const observer=new ResizeObserver(place);
  observer.observe(stage);
  addEventListener('resize',resize);
  addEventListener('scroll',place,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}
    else {last=lastGrowth=0;request();}
  });
  resize();
  return {
    style:dress,grow,print,decorate,gripPhoto,
    get ready(){return Promise.all([ready,occasionReady]);},
    clock(value){phase=value;if(!moving)request();},
    wish(words){
      const active=!!words;
      wishAt=active?time:null;
      foil=null;
      letters=active?sampleLetters(words,points.length,keepType):null;
      withLambs=placeLambs(letters,style.shape,words);
      if(letters&&style.shape===LAMP&&!withLambs)lettering(letters,false);
      if(active){ink=glow('#ffe19a',true);completeGrowth();}
      writing=0;request();
    },
    arrangement(){
      const slots=plan.slice(),paint=paintPhotos,turn=angle;
      return ()=>decorate(slots.length,1,paint,turn,slots);
    },
    photoAt(x,y,pad){return open?-1:hitPhoto(mounts,-1,x,y,pad);},
    welcome(x,y){if(progress<CROWN_AT-.4)arrival={x,y};},
    freeze(value){
      frozen=value;
      cancelAnimationFrame(frame);
      last=lastGrowth=frame=0;
      if(!value)request();
    },
    contains(x,y,touch){
      const pad=Math.max(scale*.026,touch?20:11);
      if(isFestival(style.shape))return festivalHit(style.shape,(x-cx)/scale,(y-top)/scale,pad/scale);
      if(Math.hypot(x-cx,y-top-scale*.055)<scale*.043+pad)return true;
      // The centre remains usable even on the first frame.
      if(Math.abs(x-cx)<pad+scale*.05&&y>top&&y<top+scale*.94)return true;
      return touchesTree(points,x,y,pad);
    },
    get angle(){return angle;},
    get crown(){return {x:cx,y:top+scale*.055};},
    pause(value){
      paused=value;
      if(paused)completeGrowth();
      cancelAnimationFrame(frame);
      last=frame=0;
      if(!value)request();
    },
    set({opened,complete,animate,editing}){
      if(opened||!animate||editing)completeGrowth();
      if(!last)spread=Number(opened);
      if(!complete||!animate){burst=-10;song=-10;}
      if(!animate||opened){
        velocity=0;rest();brushed=-1;echo=null;flash=null;lightWave=null;homeAt=-10;
        dust.reset();
      }
      moving=animate;open=opened;lit=complete;
      if(!moving){seek=null;crownLight.settle();}
      if(open){drag=null;velocity=0;}
      place();
    },
    celebrate(id=0){completeGrowth();tune=id;if(moving){song=time;burst=time+(spread ? .6 : -.3);}},
    revolve(home){
      if(held||drag)return;
      completeGrowth();velocity=0;
      aimed=false;
      const arc=home?-frontAngle(angle):moving?-TAU:-Math.PI/8;
      const duration=home?.22+.39*Math.abs(arc)/Math.PI:fullTurn;
      seek=moving?{from:angle,arc,start:time,duration}:null;
      if(!moving)angle+=arc;
      pauseUntil=time+duration+(home?3.6:1.35);
      request();
    },
    turn(amount){
      completeGrowth();velocity=0;aimed=true;
      if(moving){
        brushLights(.72);
        const arc=amount+(seek?.key?seek.from+seek.arc-angle:0);
        seek={from:angle,arc,start:time,duration:.26,key:true};
        pauseUntil=time+.6;
      }else angle+=amount;
      request();
    },
    reflect(x,y){
      if(moving&&!open)flash={at:time,x:x/width,y:y/height};
    },
    brush(x,y){
      if(!moving||open||drag)return;
      trace(x,y);
    },
    grab(x){seek=null;drag={x,time:performance.now()};velocity=0;},
    slide(x,y){
      if(!drag)return;
      completeGrowth();
      if(moving){
        trace(x,y);
        const travel=(drag.travel||0)+Math.abs(x-drag.x);
        if(travel>Math.max(13,scale*.051)&&!drag.lit){
          brushLights((y-top)/scale);
          drag.lit=true;
        }
        drag.travel=travel;
        dust.sweep(x,y,x-drag.x,time,scale);
      }
      // Positive rotation moves the nearest branches to the left.
      const now=performance.now(),delta=(drag.x-x)*5/scale;
      const dt=Math.max(8,now-drag.time);
      const rate=Math.max(-4,Math.min(4,1000*delta/dt));
      velocity+=(rate-velocity)*(1-Math.exp(-dt/38));
      if(moving)stroke+=delta;
      aimed=true;angle+=delta;drag.x=x;drag.time=now;request();
    },
    release(cancelled=false){
      if(cancelled||!moving||(drag&&performance.now()-drag.time>85))velocity=0;
      if(drag?.travel||aimed)pauseUntil=time+1.36;
      drag=null;
    },
  };
}
