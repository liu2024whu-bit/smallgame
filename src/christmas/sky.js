import { swatch, LANTERN_SKY, winterArt, createLanterns, skyWash } from './sky-paper.js';
import { createFireworks } from './fireworks.js';
import { starRiver } from './galaxy.js';
import { midnightLight, midnightFrame, countdown as seconds } from './midnight.js';

const {sin,cos}=Math;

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
  const lanterns=createLanterns(glow),show=createFireworks(swatch);
  const countdown=midnightLight();
  let wishPaper=null,wishUntil=-1,wishId=0;
  function clearWish(leaving=false){
    if(leaving){show.clear();chorus=-1;}
    wishId++;wishUntil=-1;wishPaper=null;lanterns.clear();
    draw();
  }
  async function wish(x){
    const id=++wishId;
    const [,paper]=await winterArt(LANTERN_SKY);
    if(id!==wishId)return;
    wishPaper=paper;wishUntil=time+10;
    const tall=height>width;
    for(const sign of [-1,1]){
      const edge=x+sign*(tall?.37:.218);
      const delay=moving&&sign===1?.14:0;
      lanterns.release(Math.min(.925,Math.max(.075,edge)),tall?.61:.485,time-started+delay,moving,x);
    }
    draw();queue();
  }
  let clock=null;
  let width,height,span,mode=-1,moving=false,frame=0,last=0,time=0;
  let breeze=0,wind=0,started=0,art=[],ready=Promise.resolve();

  function dot(color,x,y,size,alpha){
    ctx.globalAlpha=alpha;
    ctx.drawImage(color,x-size/2,y-size/2,size,size);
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
  let inscription=0,chorus=-1,movieTime=-1,ownDisplay=false;
  function draw(writing=inscription){
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    skyWash(ctx,art[0],width,height,mode);
    const t=manual?movieTime:chorus<0?-1:time-chorus;
    const bloom=manual?writing:Math.max(0,Math.min(1,(t-.48)/1.04,(5-t)/1.25));
    if(mode===LANTERN_SKY){
      const age=time-wishUntil+10;
      const wish=wishUntil>time?(moving?Math.max(0,Math.min(1,age/.65,(4.6-age)/1.15)):1):0;
      lanterns.draw(ctx,art[1],width,height,time-started,dot,wind,moving,manual,Math.max(bloom,wish));
    }else if(mode===1){
      loom.clearRect(0,0,fabric.width,fabric.height);
      curtain(loom,silk,time,1);
      curtain(loom,veil,time,0);
      ctx.save();
      ctx.transform(width/640,0,-width/4000,height/400,0,0);
      ctx.drawImage(fabric,0,0);
      ctx.restore();
    }else if(mode===2)meteors();
    else if(mode===4)milkyWay(ctx,width,height,time,dot);
    if(wishUntil>time&&mode!==LANTERN_SKY){
      lanterns.draw(ctx,wishPaper,width,height,time-started,dot,wind,moving,manual,bloom,false);
    }
    const year=clock?.elapsed??-1;
    if(!ownDisplay&&(mode===3||show.active||year>=0))show.draw(width,height,time-started,dot,wind,manual,bloom,mode===3,t,year);
    if(year>=0&&(!manual||year<seconds))countdown(ctx,width,height,year,dot,glow,manual);
    ctx.globalAlpha=1;
  }
  function queue(){
    if(!manual&&!paused&&!frame && !document.hidden && moving && (mode||show.active||clock||wishUntil>time))
      frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(last && now-last<30){queue();return;}
    const diff=last?(now-last)/1000:0;
    const dt=Math.min(.08,diff);
    last=now;
    if(clock){
      clock.elapsed+=Math.min(diff,.35);
      chime();
    }
    advance(dt);
    queue();
  }
  function chime(){
    clock.sync?.(clock.elapsed);
    const {number}=midnightFrame(clock.elapsed);
    if(number===clock.last)return;
    clock.last=number;
    clock.onChange(number);
  }
  function advance(dt,writing=0,elapsed=-1,year=-1,custom=false){
    ownDisplay=custom;
    if(manual)clock=year<0?null:{elapsed:year};
    movieTime=elapsed;
    inscription=writing;
    time+=dt;
    wind+=(breeze-wind)*(1-Math.exp(-dt*2));
    draw();
  }
  function set(value,animate,direction=0,pictures){
    breeze=[0,-.64,.64][direction]??0;
    if(!manual&&clock&&!animate&&clock.elapsed<seconds){
      clock.elapsed=seconds+1.5;chime();
    }
    if(!animate||mode!==value)wind=breeze;
    if(value===mode&&animate===moving&&(mode||moving||!show.active)){
      if(!moving)draw();
      return;
    }
    cancelAnimationFrame(frame);
    frame=last=0;
    if(!animate||mode!==value)chorus=-1;
    if(!animate&&mode===value)show.clear();
    if(mode!==value){
      art=pictures||[];
      started=time;
      lanterns.clear();show.clear();
      if(!pictures)ready=winterArt(value).then(pictures=>{
        if(mode!==value)return;
        art=pictures;
        draw();
      });
    }
    mode=value;moving=animate;
    draw();queue();
  }
  function burst(x,y){
    let tone;
    if(mode===LANTERN_SKY)lanterns.release(x/width,y/height,time-started,moving);
    else tone=show.release(x/width,y/height,time-started,moving);
    draw();queue();
    return tone;
  }
  function resize(){
    const dpr=Math.min(devicePixelRatio||1,innerWidth<960?2:1.65);
    const w=innerWidth,h=innerHeight;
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
  return {set,burst,print,wish,clearWish,get ready(){return ready;},
    midnight(onChange,sync){
      clock?.sync?.(-1);
      clock=onChange?{elapsed:moving?0:seconds+1.5,onChange,sync}:null;
      if(clock)chime();
      last=0;draw();queue();
    },
    celebrate(){if(moving)chorus=time;},
    pause(value){
      paused=value;
      cancelAnimationFrame(frame);
      last=frame=0;
      if(!value)queue();
    },
  };
}
