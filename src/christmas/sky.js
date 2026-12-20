import { LANTERN_SKY, winterArt, createLanterns, skyWash } from './sky-paper.js';
import { starRiver } from './galaxy.js';

const TAU=Math.PI*2;
const {sin,cos,random}=Math;

// One soft swatch per colour. The curtains and pinpricks use the same
// textures at every scale, without a blur pass over the entire scene.
function swatch(colors,vertical=false){
  const tile=document.createElement('canvas');
  tile.width=vertical?2:64;
  tile.height=vertical?256:64;
  const ctx=tile.getContext('2d');
  const gradient=vertical ? ctx.createLinearGradient(0,0,0,256)
    : ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [offset,color] of colors)gradient.addColorStop(offset,color);
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,tile.width,tile.height);
  return tile;
}

// Draw on whole pixels before shearing the veil, so adjacent columns
// don't create stripes when the screen scales to fractional CSS pixels.
function curtain(ctx,brush,t,layer){
  for(let i=0;i<704;i++){
    const u=i/640;
    const fold=u*11+t*.24+layer*3+.45*sin(19*u-t*.11);
    const wave=.065*sin(fold)+.029*sin(fold*1.74+t*.32);
    const hem=400*(.235+.17*u+.09*layer+wave);
    const length=400*(.38+.07*sin(fold*1.5)+.06*sin(33*u+t*.24));
    const threads=.68+.17*sin(99*u+t*.26)+.1*sin(345*u)+.05*sin(857*u);
    ctx.globalAlpha=threads*(.44+.17*cos(fold*1.4))*(1-.34*layer);
    ctx.drawImage(brush,i,hem-.84*length,1,length);
  }
}

function flare(x,y,color,age=0,accent=color){
  const sparks=Array.from({length:68},(_,i)=>{
    const angle=TAU*(i+random()*.5)/68;
    const speed=.85+.19*random()-(i%2?0:random()*.66);
    return {dx:cos(angle)*speed,dy:sin(angle)*speed,seed:random(),inner:speed<.79};
  });
  return {x,y,color,accent,age,sparks};
}

export function createSky(canvas,{manual=false}={}){
  let paused=false;
  let ctx=canvas.getContext('2d');
  const fabric=document.createElement('canvas');
  fabric.width=704;fabric.height=300;
  const loom=fabric.getContext('2d');
  loom.globalCompositeOperation='lighter';
  const veil=swatch([[0,'#8048ff00'],[.46,'#7c8dfe44'],[.75,'#55ebc690'],
    [.84,'#91ffccae'],[.89,'#6cf7d555'],[1,'#50fbde00']],true);
  const silk=swatch([[0,'#8660ff00'],[.59,'#546de66a'],[.81,'#aa9dfa99'],
    [.9,'#e0beff49'],[1,'#daa3ed00']],true);
  const glow=['#f1bf74','#e8999d','#97c5db','#c0a4d7'].map(color=>
    swatch([[0,'#ffffff'],[.13,'#fffbdd'],[.24,color+'db'],[.46,color+'44'],[1,color+'00']]));
  const milkyWay=starRiver(swatch,glow);
  const lanterns=createLanterns(glow);
  let width,height,span,mode=-1,moving=false,frame=0,last=0,time=0;
  let breeze=0,wind=0,started=0,art=[],ready=Promise.resolve();
  let shells=[],next=0,serial=0;

  function dot(color,x,y,size,alpha){
    ctx.globalAlpha=alpha;
    ctx.drawImage(color,x-size/2,y-size/2,size,size);
  }
  function fireworks({age,x,y,color,accent,sparks}){
    const f=age/2.65;
    const reach=span*(1-(1-f)**4);
    const fall=span*f*f*.6;
    const fade=(1-f)**1.4;
    dot(color,x,y,span*1.8,.26*fade);
    dot(color,x,y,span*.7,Math.max(0,1-6*f));
    for(const {dx,dy,seed,inner} of sparks){
      const size=(5+seed*8)*Math.max(.79,span/160);
      const a=.76+.23*sin(23*seed+age*12);
      const ember=inner?accent:color;
      for(let i=0;i<7;i++){
        const past=Math.max(0,f-i*(.007+.006*seed));
        const r=i?span*(1-(1-past)**4):reach;
        const px=x+r*dx+span*past*past*.09,py=y+r*dy+(i?span*past*past*.6:fall)*(.79+.42*seed);
        dot(ember,px,py,i?size*.57:size,fade*a*(i?(7-i)*.104:1));
      }
    }
  }
  function meteors(){
    for(let i=0;i<6;i++){
      const f=(time/(3.15+i*.18)+.19*i+.24)%1;
      if(f>.56)continue;
      const x=width*(.1+(.62*i+.22)%1*.83)-span*(f-.26)*3;
      const y=height*(.08+(.33*i+.18)%1*.34)+span*(f-.26)*1.5;
      const fade=sin(f*Math.PI/.56);
      const color=glow[i%3===1?0:2];
      dot(color,x,y,25,fade*.62);
      for(let j=0;j<92;j++){
        const tail=j/92;
        const distance=span*tail*(.77+.22*cos(i*2.6));
        const dust=j%3===0 ? sin(j*28+i)*tail*10 : 0;
        dot(color,x+distance,y-.5*distance+dust,7-tail*4,fade*(1-tail)**1.5);
      }
    }
  }
  let inscription=0,chorus=-10;
  function draw(writing=inscription){
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    skyWash(ctx,art[0],width,height,mode);
    if(mode===LANTERN_SKY){
      const t=time-chorus;
      const bloom=manual?writing:Math.max(0,Math.min(1,(t-.48)/1.04,(5-t)/1.25));
      lanterns.draw(ctx,art[1],width,height,time-started,dot,wind,moving,manual,bloom);
    }
    else if(mode===1){
      loom.clearRect(0,0,fabric.width,fabric.height);
      curtain(loom,silk,time,1);
      curtain(loom,veil,time,0);
      ctx.save();
      ctx.transform(width/640,0,-width/4000,height/400,0,0);
      ctx.drawImage(fabric,0,0);
      ctx.restore();
    }else if(mode===2)meteors();
    else if(mode===4)milkyWay(ctx,width,height,time,dot);
    for(const shell of shells)fireworks(shell);
    ctx.globalAlpha=1;
  }
  function queue(){
    if(!manual&&!paused&&!frame && !document.hidden && moving && (mode||shells.length))
      frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(last && now-last<30){queue();return;}
    const dt=last?Math.min(.08,(now-last)/1000):0;
    last=now;
    advance(dt);
    queue();
  }
  function advance(dt,writing=0){
    inscription=writing;
    time+=dt;
    wind+=(breeze-wind)*(1-Math.exp(-dt*2));
    for(const shell of shells)shell.age+=dt;
    shells=shells.filter(shell=>shell.age<2.65);
    if(mode===3 && time>=next){
      const u=height>width ? (serial%2===0 ? .09 : .91) : (serial%2===0 ? .51+.06*random() : .82+.10*random());
      shells.push(flare(u*width,(.15+.21*random())*height,glow[serial++%glow.length],0,glow[0]));
      next=time+1.6+random()*.55;
    }
    draw();
  }
  function set(value,animate,direction=0,pictures){
    breeze=[0,-.64,.64][direction]??0;
    if(!animate||mode!==value)wind=breeze;
    if(value===mode&&animate===moving&&(mode||moving||!shells.length)){
      if(!moving)draw();
      return;
    }
    cancelAnimationFrame(frame);
    frame=last=0;
    if(!animate||mode!==value)chorus=-10;
    if(mode!==value){
      art=pictures||[];
      started=time;
      lanterns.clear();
      if(!pictures)ready=winterArt(value).then(pictures=>{
        if(mode!==value)return;
        art=pictures;
        draw();
      });
    }
    mode=value;moving=animate;
    shells=mode===3 ? [flare(width*.84,height*.26,glow[0],.59),
      flare(width*.41,height*.22,glow[2],.95)] : [];
    next=time+1.25;
    draw();queue();
  }
  function burst(x,y){
    if(mode===LANTERN_SKY){
      lanterns.release(x/width,y/height,time-started,moving);
      draw();queue();return;
    }
    shells=moving?shells.slice(-4):[];
    shells.push(flare(x,y,glow[serial++%glow.length],moving?.08:.63,glow[2]));
    draw();queue();
  }
  function resize(){
    const dpr=Math.min(devicePixelRatio||1,innerWidth<960?2:1.65);
    const w=innerWidth,h=innerHeight;
    for(const shell of shells){shell.x*=w/width;shell.y*=h/height;}
    width=w;height=h;
    span=Math.min(190,width*.185,height*.205);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function print(layer,writing=inscription){
    const preview=ctx;
    try {ctx=layer;draw(writing);}
    finally {ctx=preview;}
  }
  if(manual)return {
    print,
    layout(value,w=canvas.width,h=canvas.height,direction=0,pictures){
      width=w;height=h;
      span=Math.min(width,height)*.19;
      mode=-1;
      set(value,true,direction,pictures);
    },
    paint:advance,
  };
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=last=0;}
    else queue();
  });
  resize();
  return {set,burst,print,get ready(){return ready;},
    celebrate(){if(moving)chorus=time;},
    pause(value){
    paused=value;
    cancelAnimationFrame(frame);
    last=frame=0;
    if(!value)queue();
  }};
}
