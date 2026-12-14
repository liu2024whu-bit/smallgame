import { artwork, ready } from './ornaments.js';
import { createFir } from './fir.js';
import { brushFont } from './lettering.js';
import { INKS } from './looks.js';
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

// Sampling the area avoids a bright seam where both lobes meet.
function heartPoint(edge) {
  let x,y;
  if(edge){
    const t=Math.random()*TAU;
    x=16*Math.sin(t)**3;
    y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
    const jitter=(Math.random()-.5)*1.15;
    return [(x+jitter)*.024,.44-(y+jitter)*.024];
  }
  // Sweep between the two outline heights at the chosen x.
  const height=c=>13*c-5*(2*c*c-1)-2*(4*c**3-3*c)-(8*c**4-8*c*c+1);
  for(let attempt=0;attempt<16;attempt++){
    x=Math.random()*2-1;
    y=30*Math.random()-17;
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
];
const RAINBOW=['#ff596a','#f8913d','#ffe063','#57ff9b','#44deed','#648dff','#bc6cff','#ff82de'];

function palette(index){
  const colors=COLORS[index];
  const warmCore=index!==4&&index!==2;
  const lights=colors.map((color,i)=>glow(color,i===4||(i===3&&warmCore)));
  const spectrum=index===6?RAINBOW.map(color=>glow(color)):null;
  return {
    sparkle:lights[3],
    paint:p=>spectrum?spectrum[p.band]:lights[p.ink],
  };
}

// A common set of branch samples keeps every fairy light and decoration on
// its original strand when a different silhouette is selected.
function branch(p,shape){
  let angle=p.a, radius=p.radius, y=p.base;
  const f=clamp((y-.08)/.81);
  if(shape===1){
    radius*=.51+.24*f*f;
    y+=Math.sin(7*f*TAU)*.011;
  }else if(shape===2){
    radius*=1+2.18*(1-f)**2;
    radius*=1-.35*clamp((f-.7)/.3)**2;
    y+=.04*Math.sin(f*Math.PI);
  }else if(shape===3){
    if(!p.strand){
      // A broad, translucent ribbon with a rolled, densely lit upper edge.
      const coil=clamp((y-.09)/.795);
      angle=TAU*(4.8*coil+.16);
      radius=(.024+.337*coil)*(.945+.061*Math.cos(p.seed));
      y=.103+.79*coil+(.012+.021*coil)*Math.sin(angle*4)+Math.sin(p.seed)*(.009+coil*.012);
    }
  }
  p.x=Math.cos(angle)*radius;
  p.z=Math.sin(angle)*radius;
  p.y=y;
}

function treeModel(small){
  const points=[],pendants=[];
  const random=Math.random;
  function add(a,radius,base,ink,size,strand=false){
    const seed=random()*TAU, orbit=.36+random()*.42, light=ink>=3;
    const [hx,hy]=heartPoint(light);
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
        add(a+(random()-.5)*TAU*1.28/n,length*f,y,
          frost?2:random()<.54?0:1, .004+random()*.009).bud=budAt(tier,f,random());
      }
    }
  }
  // Drooping strands wrap all the way around the tree. No connecting lines.
  const count=small?520:950;
  for(let i=0;i<count;i++){
    const f=i/count, a=TAU*(4.8*f+.16);
    const r=.021+.306*f+random()*.007;
    const y=.103+.764*f+(.009+.019*f)*Math.sin(a*4.0)+(random()-.5)*.007;
    const p=add(a,r,y,random()<.75?3:4,.006+random()*.009,true);
    p.bulb=i%Math.round(count/125)===0;
    p.bud=.205+.55*(1-f);
    // Place a pendant at each low point; skip the tip and the snow line.
    if(f>.09&&f<.96&&Math.cos(a*4)<=0&&Math.cos(a*4-TAU*19.2/count)>0){
      p.hook={size:.035+.026*y};
      pendants.push(p.hook);
    }
  }
  for(let i=0;i<(small?78:135);i++){
    const f=Math.sqrt(random()),a=random()*TAU;
    add(a,.021+.33*f,.08+.807*f,i%4===0?5:i%3===0?4:3,.014+random()*.023).bud=.106+.53*(1-f)+random()*.04;
  }
  return {points,pendants};
}

// Sample the ink once. The same lights that form the branches settle onto the strokes.
function sampleLetters(words,count){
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

export function createTree(canvas,stage,{moving,manual=false}){
  let paused=false,letters=null,writing=0,arrival=null;
  let progress=1,rewinding=false,dustStart=0;
  let paper=artwork.fir.length?1:0;
  const ctx=canvas.getContext('2d');
  const compact=!manual&&matchMedia('(max-width: 900px), (pointer:coarse)').matches;
  const {points,pendants}=treeModel(compact),flake=glow('#d7f3ff');
  const style={shape:0,palette:0,ornament:0,topper:0,snow:1,speed:1};
  const rotation=[0,.11,.42];
  let paints=palette(style.palette),sparkle=paints.sparkle;
  for(const p of points)p.paint=paints.paint(p);
  const fir=createFir();
  let morph=1,retint=1,unfurl=1;
  const lightSnow=compact?50:112;
  const snowfall=[0,lightSnow,3*lightSnow];
  const shadow=glow('#263152');
  let ink=manual?glow(INKS[style.palette],true):null;
  const rose=glow('#ff6a89'), cherry=glow('#ffb497',true);
  const flakes=Array.from({length:lightSnow*3},()=>({
    x:Math.random(),y:Math.random(),speed:.014+Math.random()*.055,size:2+Math.random()**3*13,
  }));
  let width,height,scale,cx,top;
  let wordX,wordY,wordScale;
  let open=false,lit=false,spread=0,angle=0,velocity=0,drag=null;
  let time=0,last=0,burst=-10,frame=0;
  const trail=[];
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
    ctx.globalAlpha=clamp(opacity);
    ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
  }
  function completeGrowth(){
    if(progress<1)dustStart=time;
    progress=1;
    rewinding=false;
    arrival=null;
  }
  function grow(replay=false){
    if(open||!moving||paused)return;
    burst=-10;
    velocity=0;
    spread=0;
    unfurl=retint=morph=1;
    arrival=null;
    rewinding=replay;
    progress=replay?1:0;
    request();
  }
  function dress(next){
    completeGrowth();
    const updated={...style,...next};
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
      fir.reshape();
      const f=morph*morph*(3-2*morph);
      for(const p of points){
        p.startX=morph===1?p.x:p.startX+(p.x-p.startX)*f;
        p.startY=morph===1?p.y:p.startY+(p.y-p.startY)*f;
        p.startZ=morph===1?p.z:p.startZ+(p.z-p.startZ)*f;
        branch(p,updated.shape);
      }
      morph=moving&&last?0:1;
    }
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
  function draw(){
    ctx.clearRect(0,0,width,height);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const mix=rise(spread);
    const growing=progress<1;
    const root=rise(progress/.25);
    const pulse=time-burst;
    // Bloom once on the downbeat, then settle back into a rotating tree.
    const beat=moving&&!open?clamp(Math.min((pulse-.3)/1.12,(4.6-pulse)/1.26)):0;
    const heart=beat*beat*(3-2*beat);
    const throb=1+.024*Math.sin(pulse*TAU/.57);
    ctx.globalCompositeOperation='source-over';
    const snowCount=snowfall[style.snow];
    for(let i=0;i<snowCount;i++){
      const f=flakes[i];
      const x=f.x*width+Math.sin(f.x*100+time*f.speed*7)*23;
      stamp(flake,x,((f.y+time*f.speed)%1)*height,f.size,.38+f.speed*5);
    }
    ctx.save();
    ctx.translate(cx,top+scale*.925);
    ctx.scale(.3+.7*root,.098);
    stamp(shadow,0,0,scale*1.12,.44*(1-mix)*(1-heart));
    ctx.restore();
    ctx.globalCompositeOperation='lighter';
    ctx.save();
    ctx.translate(cx,top+scale*.93);
    ctx.scale(1,.14);
    stamp(sparkle,0,0,scale*(.24+.79*root),(.09+.60*(1-root))*(1-mix));
    stamp(rose,0,0,scale*1.45,.45*heart);
    ctx.restore();
    const density=compact?1.24:1.02;
    const factor=scale*density;
    const shift=rise(morph);
    const trim=letters?1-clamp(writing*4):1;
    const crest=artwork.trims[style.topper],pendant=artwork.trims[4+style.ornament];
    const foliage=fir.paint(ctx,{scale,cx,top,angle,shape:style.shape,shift,progress,
      visibility:(1-mix)*(1-heart)*trim*paper,palette:style.palette,retint});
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
      const depth=u*sin+w*cos;
      const perspective=1+depth*.37;
      const x=(u*cos-w*sin)*perspective;
      const y=v+depth*(.17-v*.075);
      const twinkle=Math.sin(p.seed*36+time*(1.4+p.seed*.32));
      const opacity=(p.light ? .69 : .51)+depth*.74+twinkle*.18;
      const fade=(i%6 ? 1-mix : 1-mix*.42)*bud;
      // Keep the paper visible through the lights. The back of the
      // garland falls into shadow as it turns behind the branches.
      const behind=rise((.018-depth)/.084);
      const occlusion=p.strand?(p.bulb?.05:.72):p.light?.15:.94;
      const veil=1-foliage*(occlusion+(1-occlusion)*behind);
      const brightness=opacity*veil;
      const size=Math.max(2.8,p.size*factor*perspective*(1+.12*twinkle))*(1+mix*.23)*(p.bulb?1+.85*foliage:1);
      const drift=spread*twinkle*.012;
      const px=cx+scale*(x+(p.ex-x)*mix+(p.hx*throb-x)*heart+drift);
      const py=top+scale*(y+(p.ey-y)*mix+(p.hy-y)*heart+drift);
      p.screenX=px;
      p.screenY=py;
      if(p.hook){
        p.hook.x=px;p.hook.y=py;p.hook.depth=depth;p.hook.fade=fade;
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
        const radius=size*(1-reach)+scale*(p.light?.017:.011)*reach;
        if(tint<1)stamp(p.paint,x,y,radius,brightness*(1-tint));
        if(tint>0)stamp(ink,x,y,radius*(1+.14*glint),(.5+.14*twinkle+.2*glint)*tint);
        continue;
      }
      if(brightness*fade<.012)continue;
      const heartTint=heart>0 && (i%37)/37<heart;
      const paint=retint<p.base?p.previousInk:p.paint;
      stamp(heartTint?(p.light?cherry:rose):paint,px,py,
        size,brightness*fade*(lit?1.08:1));
      if(p.light && size>factor*.016 && twinkle>.78 && mix===0){
        const light=(twinkle-.78)*2.2*fade*veil;
        ctx.globalAlpha=light;
        ctx.drawImage(sparkle,px-size,py-size*.07,size*2,size*.14);
        ctx.drawImage(sparkle,px-size*.07,py-size,size*.14,size*2);
      }
    }
    if(pendant&&mix<1&&heart<1&&trim){
      ctx.globalCompositeOperation='source-over';
      for(const hook of pendants){
        if(!hook.fade||hook.depth<-.014)continue;
        const size=scale*hook.size*(1+hook.depth*.37)*unfurl*hook.open;
        const opacity=clamp((hook.depth+.014)*16)*(1-mix)*(1-heart)*hook.fade*unfurl;
        stamp(pendant,hook.x,hook.y+size*.374,size,opacity*trim);
      }
      ctx.globalCompositeOperation='lighter';
    }
    // A loose helix of gold dust rises around the folded tree.
    if(!open && moving && trim&&!growing&&style.shape===3){
      const t=((time-dustStart)*.128)%1;
      for(let i=0;i<98;i++){
        const u=t-i*.0015;
        if(u<0)break;
        const a=angle+u*TAU*2.5, radius=(.46-.41*u)*scale;
        const jitter=scale*(i*.0001);
        stamp(sparkle,cx+Math.cos(a)*radius+jitter*Math.sin(17*i),
          top+scale*(.94-.9*u)+Math.sin(a)*radius*.1+jitter*Math.cos(43*i),
          scale*(i ? .012 : .046),clamp(1.4-i/72)*clamp((1-u)*16)*clamp(u*25)*(1-heart)*(1-mix)*trim);
      }
    }
    for(const dot of trail){
      const life=(time-dot.born)/.8;
      if(life<1)stamp(sparkle,dot.x,dot.y+life*39,dot.size*(1-life),1-life);
    }
    while(trail.length&&time-trail[0].born>.8)trail.shift();
    if(pulse>=0 && pulse<2.6 && moving){
      for(let i=0;i<135;i++){
        const p=points[i], f=pulse/2.6;
        const r=scale*(.22+.27*(i%9)/9)*(1-(1-f)**3);
        stamp(sparkle,cx+r*Math.cos(p.seed),top+scale*(.034+.7*f*f)+r*Math.sin(p.seed),scale*(.008+.008*(i%5)),1-f);
      }
    }
    const crown=crownAt(progress);
    if(growing&&!rewinding){
      flyingStar();
      stamp(sparkle,cx,top+scale*.055,scale*.34,crown.pulse*.65);
    }
    const crownAlpha=crown.lit*(1-mix)*(1-heart)*(1-writing);
    stamp(sparkle,cx,top+scale*.055,scale*.21,crownAlpha*(crest?.29:.9));
    ctx.globalCompositeOperation='source-over';
    if(crest)stamp(crest,cx,top+scale*.055,scale*(lit?.124:.104)*(.42+.58*crown.lit+.08*crown.pulse),crownAlpha);
    ctx.globalAlpha=1;
  }
  function request(){
    if(!manual&&!paused&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    const dt=Math.min(.08,(now-(last||now))/1000);
    if(moving && last && now-last<15 && !drag){request();return;}
    last=now;
    if(artwork.fir.length)paper=moving?clamp(paper+dt*3.6):1;
    if(rewinding){
      progress=clamp(progress-dt/.4);
      if(!progress)rewinding=false;
    }else if(progress<1){
      progress=clamp(progress+dt/GROW_SECONDS);
      if(progress===1){arrival=null;dustStart=time;}
    }
    advance(dt);
    if(moving)request();
  }
  function advance(dt){
    if(moving){
      time+=dt;
      morph=clamp(morph+dt*1.55);
      retint=clamp(retint+dt*2.25);
      unfurl=clamp(unfurl+dt*3);
      spread=clamp(spread+dt*(open?1.32:-1.32));
      if(!drag) {
        angle+=dt*(rotation[style.speed]+velocity);
        velocity*=Math.exp(-dt*3.4);
      }
    }else{
      spread=Number(open);
      morph=retint=unfurl=1;
    }
    draw();
  }

  // Cards use this same painter on a fixed canvas, with one shared animation clock.
  if(manual)return {
    layout(rect,look,startAngle){
      width=canvas.width;height=canvas.height;
      position(rect);
      // Keep portrait lettering above the deer, clear of the shoreline.
      const grove=height>width&&look.scene===1;
      wordX=grove?width*.5:cx;
      wordY=top+scale*(grove?.35:.49);
      wordScale=grove?scale*.83:scale;
      dress(look);
      angle=startAngle;
      time=1;
    },
    inscription(words){letters=sampleLetters(words,points.length);},
    paint(dt,amount=0,pulse=-10,formed=1){
      if(formed<1)dustStart=time;
      progress=formed;
      writing=amount;
      burst=pulse<0?-10:time+dt-pulse;
      advance(dt);
    },
  };
  ready.then(request);
  const observer=new ResizeObserver(place);
  observer.observe(stage);
  addEventListener('resize',resize);
  addEventListener('scroll',place,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}
    else {last=0;request();}
  });
  resize();
  return {
    style:dress,grow,ready,
    welcome(x,y){if(progress<CROWN_AT-.4)arrival={x,y};},
    finishTransitions(){
      completeGrowth();
      paper=1;
      unfurl=morph=retint=1;
      spread=Number(open);
      burst=-10;
      trail.length=0;
      draw();
    },
    contains(x,y,touch){
      const pad=Math.max(scale*.026,touch?20:11);
      if(Math.hypot(x-cx,y-top-scale*.055)<scale*.043+pad)return true;
      // The centre remains usable even on the first frame.
      if(Math.abs(x-cx)<pad+scale*.05&&y>top&&y<top+scale*.94)return true;
      return touchesTree(points,x,y,pad);
    },
    get angle(){return angle;},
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
      if(!complete||!animate)burst=-10;
      if(!animate){trail.length=0;velocity=0;}
      moving=animate;open=opened;lit=complete;
      if(open){drag=null;velocity=0;}
      place();
    },
    celebrate(){completeGrowth();if(moving)burst=time+(spread ? .6 : -.3);},
    turn(amount){completeGrowth();velocity=0;angle+=amount;request();},
    grab(x){drag={x,time:performance.now()};velocity=0;},
    slide(x,y){
      if(!drag)return;
      completeGrowth();
      if(moving&&trail.length<95)trail.push({x,y,born:time,size:11+Math.random()*16});
      // Positive rotation moves the nearest branches to the left.
      const now=performance.now(),delta=(drag.x-x)*5/scale;
      const dt=Math.max(8,now-drag.time);
      const rate=Math.max(-4,Math.min(4,1000*delta/dt));
      velocity+=(rate-velocity)*(1-Math.exp(-dt/38));
      angle+=delta;drag={x,time:now};request();
    },
    release(cancelled=false){
      if(cancelled||!style.speed||!moving||(drag&&performance.now()-drag.time>85))velocity=0;
      drag=null;
    },
  };
}
