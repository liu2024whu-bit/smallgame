import { rise } from './growth.js';

const {sin,cos,PI,abs,max,min}=Math;
const TAU=PI*2;
const fract=n=>n-Math.floor(n);

// Neighbouring sprigs share a stem. Their tips turn up at slightly
// different heights, leaving some sky between the branches.
export function lightBough(tier,branch,reach,seed){
  const level=tier/9;
  const bunches=5+tier;
  const stem=TAU*Math.floor(branch/2)/bunches+tier*2.4;
  const fork=branch%2;
  const curl=cos(stem*2+tier);
  const drift=sin(seed*2+stem)**5;
  const width=(.044+.0348*tier)*(.96+.09*curl-.10*fork);
  const rake=reach*(.67+.19*cos(stem*3+tier));
  const spread=reach*(.003+.016*level)*drift;
  const angle=stem+rake+reach*(fork*.135+.069*drift);
  const radius=width*reach+spread;
  const drop=reach*(1.8-.58*reach-.40*reach**4);
  const y=.083+.071*tier+(.08+.082*level)*drop+spread+
    (.008+.018*level)*reach*(sin(stem*3+tier*1.63)-fork*.78);
  return {x:cos(angle)*radius,y,z:sin(angle)*radius};
}

// Project a loose coil just outside the crown. Split it at the trunk so
// the far side is painted into the sky and the near side crosses the needles.
export function orbit(u,angle,narrow,round,point={}){
  const a=TAU*(2.35*u-.18)+angle+.19*sin(TAU*u);
  const radius=(.467-.429*u-.03*rise((u-.76)/.24))*(1-.29*narrow+.36*round*u);
  const z=sin(a)*radius;
  point.x=cos(a)*radius*(1+.29*z);
  point.y=.889-.839*u+z*.154;
  point.z=z;
  return point;
}

// A second stream shares the same pool of grains. Both ends meet at
// the tip even if the tree changes shape or the user reverses its spin.
function pathOffset(u,mode,strand,time){
  if(mode===1)return (strand?PI:0)+.24*sin(u*12+time*.86)-u*PI*.91;
  if(mode===2)return .46*sin(5.8*u+time*.65)+.27*sin(12*u-time*.51)-u*PI*1.21;
  return 0;
}

export function createDust(stamp,compact){
  const count=compact?400:710;
  // Phase and direction belong to the grain, not to a frame. The same grain
  // stays on its curve while the tree turns or the recording changes speed.
  const grains=Array.from({length:count},(_,i)=>{
    const f=fract(i*.61803399),theta=i*13.617;
    return {f,dx:cos(theta)*f,dy:sin(theta)*f,phase:fract(i*.29383),speed:.65+.45*f};
  });
  const drift=[];
  const path=grains.map(()=>({}));
  let narrow=0,round=0;
  let fromNarrow=0,fromRound=0;
  function reshape(){fromNarrow=narrow;fromRound=round;}
  let mode=0;
  function prepare({cx,top,scale,angle,shape,time,progress,fade,turn,shift,elapsed,trail=0,spark=0}){
    mode=spark;
    narrow=fromNarrow*(1-shift)+Number(shape===1)*shift;
    round=fromRound*(1-shift)+Number(shape===2)*shift;
    const climb=rise(progress/.91);
    const head=climb+elapsed*.139;
    const spin=angle+.17*sin(time*.64);
    const intensity=trail===3?0:fade*rise(progress/.095);
    const twin=trail===1,wave=trail===2;
    for(let i=0;i<count;i++){
      const {f,dx,dy,phase,speed}=grains[i],p=path[i];
      const strand=i%2;
      const u=fract(i/count+time*(twin?.021:wave?.012:.016)*speed);
      if(!intensity||u>climb){p.alpha=0;continue;}
      const tail=fract(head-u+(twin&&strand?.41:0));
      const hot=(1-rise(tail/.19))*rise(tail/.024);
      const twinkle=.5+.5*cos(phase*TAU+time*(1.6+speed));
      const scatter=(.014+.065*f*f)*(twin?.45:.66+.34*cos(5*u+time+phase*TAU))+.033*turn;
      const offset=pathOffset(u,trail,strand,time);
      const {x,y,z}=orbit(u,spin+offset,narrow,round,p);
      const taper=rise((1-u)*7);
      p.x=cx+scale*(x+taper*(dx*scatter+sin(21*u+time)*.011));
      p.y=top+scale*(y+taper*(dy*scatter+.012*sin(12*u+time*.85)));
      if(wave){
        const swell=scale*taper*sin(u*14-time*.95);
        p.y+=swell*(.042+.023*dy);
        p.x+=swell*x*.14;
      }
      p.cool=twin?strand:i%6===0;
      p.twist=phase*TAU+time*speed*1.63;
      p.back=z<0;
      p.size=max(2.4,scale*(.0041+.0105*twinkle**3+.004*hot)*(1+.45*z));
      p.alpha=intensity*(.045+.955*taper)*rise((climb-u)*18+.07)*rise(u*19)*(.25+.69*twinkle**2+.24*hot)*(1-.45*f);
      p.glow=hot>.15||twinkle>.992;
      p.special=mode&&i%11===0&&twinkle>.24;
      if(p.special){
        p.span=scale*(.013+.021*f)*(1+.5*z);
        p.opacity=intensity*taper*rise((climb-u)*13)*rise(u*12)*(twinkle-.24)*.92;
      }
    }
  }
  function draw(back,light,ice,grain){
    for(let i=0;i<count;i++){
      const p=path[i];
      if(!p.alpha||p.back!==back)continue;
      const brush=p.cool?ice:light;
      if(p.special)grain(mode,p.x,p.y,p.span,p.opacity,p.twist);
      stamp(brush,p.x,p.y,p.size,p.alpha);
      if(p.glow)stamp(brush,p.x,p.y,p.size*4.7,p.alpha*.067);
    }
  }
  function sweep(x,y,dx,time,scale){
    const n=min(16,Math.ceil(abs(dx)/4));
    for(let i=0;i<n&&drift.length<180;i++){
      const {f,dx:rx,dy}=grains[(drift.length*17+i*19)%count];
      drift.push({x:x-dx*i/n,y:y+dy*scale*.019,born:time,
        vx:dx*.64+rx*.088*scale,vy:(dy-.4)*scale*.09,size:scale*(.006+.021*f)});
    }
  }
  function release(time,scale,light,flake,fade,grain,spark=mode){
    for(const p of drift){
      const age=time-p.born;
      if(age>=1)continue;
      const x=p.x+p.vx*(1-(1-age)**3);
      const y=p.y+age*p.vy+age*age*scale*.125;
      const opacity=fade*(1-age)**1.4;
      if(spark&&p.size>scale*.019)grain(spark,x,y,p.size*1.48,opacity,p.vy+age*3);
      else stamp(p.vy<0?light:flake,x,y,p.size*(1-.58*age),opacity);
    }
    while(drift.length&&time-drift[0].born>=1)drift.shift();
  }
  // A low current of powder carries the window light across the snow.
  function breeze(x0,y0,x1,y1,scale,time,fade,light,ice){
    const distance=x1-x0;
    if(!fade||distance<scale*.29)return;
    const n=compact?90:188;
    for(let i=0;i<n;i++){
      const {speed,phase,dx,dy,f}=grains[i];
      const u=fract(phase+time*(.046+.034*speed));
      const lift=sin(PI*u);
      const wave=sin(u*7.8+time*.66+dx*.54);
      const x=x0+distance*u;
      const y=y0+(y1-y0)*u+scale*(dy*.067-lift*(.11+.052*wave+.036*f));
      const pulse=.5+.5*cos(phase*74+time*(1+f));
      const strength=fade*rise(u*9)*rise((1-u)*6)*(.18+.61*pulse**3);
      const size=max(2.5,scale*(.003+.011*pulse**4));
      const tint=i%4?light:ice;
      stamp(tint,x,y,size,strength);
      if(pulse>.92)stamp(tint,x,y,size*4,strength*.124);
    }
  }
  function reflections(cx,y,scale,angle,time,fade,light,ice){
    if(fade<.01)return;
    // The snow stays still. As a bulb passes, it catches the same grains.
    for(let i=0;i<(compact?37:62);i++){
      const {f,dx,dy,phase}=grains[i];
      const a=i*2.39996;
      const x=cx+scale*(cos(a)*.272+.143*dx);
      const depth=.024+.012*sin(a)+dy*.028;
      const intensity=.5+.5*cos(8*(a-angle)+time*.24);
      const glimmer=(.5+.5*cos(phase*42+time*(.91+f)))**6;
      const alpha=(.14+.86*glimmer)*(.23+.75*intensity)*fade;
      const radius=scale*(.006+.008*f+.012*glimmer);
      stamp(i%4?light:ice,x,y+depth*scale,radius,alpha);
      if(alpha>.28)stamp(light,x,y+depth*scale,radius*3.5,.095*alpha);
    }
  }
  // Gold and ice peel away from the crown in two waves, leaving the
  // centre clear while the lights gather into a heart.
  function shower(cx,y,scale,pulse,light,ice){
    if(pulse<0||pulse>3.1)return;
    for(let i=0;i<(compact?100:156);i++){
      const {f,dx,dy,phase}=grains[i];
      const t=(pulse-(i%3?.02:.54)-.26*phase)/2.28;
      if(t<0||t>=1)continue;
      const u=1-(1-t)**3,wing=i%2?1:-1;
      const x=cx+wing*scale*(u*(.28+.17*f)+dx*.04*t+.026*sin(8*t)*u);
      const h=y+scale*((.88+.32*dy)*t*t-(.053+.071*f)*sin(PI*u)+u*(.04+dy*.19));
      const bright=(.4+.6*(.5+.5*cos(phase*36-t*17))**3)*rise(t*12)*rise((1-t)*2.12);
      const r=scale*(.005+.021*phase**3)*(1-.4*t);
      stamp(i%5?light:ice,x,h,r,bright);
      if(phase>.65)stamp(light,x,h,3.6*r,.16*bright);
    }
  }
  function reset(){drift.length=0;}
  return {prepare,draw,sweep,release,reshape,breeze,reflections,shower,reset};
}
