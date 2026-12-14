import { budAt, rise } from './growth.js';
import { artwork } from './ornaments.js';

const TAU=Math.PI*2;
// Dye the shadows of the printed needles with reflected light. Keep the
// brightest colours in the lamps, leaving the texture of the snow visible.
const washes=['#183e4964','#17468599','#b05e8d84','#64438588','#1a414e75','#9d581745','#294d665e','#0d676e91'];

// Every branch has a fixed joint on the trunk. Project its tip using the
// same yaw and foreshortening as the lights; paint the near side last.
function makeBranches(){
  const branches=[];
  for(let tier=9;tier>=0;tier--){
    const count=7+Math.floor(tier*.56);
    for(let i=0;i<count;i++){
      const n=tier*17+i;
      const a=(i+.15*Math.sin(n*17))/count*TAU+tier*2.4;
      const side=.049+.034*tier;
      branches.push({
        angle:a, tier, width:side*(1+.074*Math.cos(n*3.83)),
        base:.079+tier*.073+.008*Math.sin(n*2),
        drop:.099+.005*tier+.016*Math.cos(n*13),
        bud:budAt(tier,.07,(1+Math.sin(n*7))*.5),
        frost:[1,0,2,1,0,1,2,0,2][n%9],
      });
    }
  }
  return branches;
}

const branches=makeBranches();
export function createFir(){
  const layer=document.createElement('canvas');
  const ctx=layer.getContext('2d');
  const depthOrder=branches.map(b=>({b,depth:0,x:0,y:0}));
  let narrow=0,round=0,ribbon=0;
  let initial=[0,0,0];
  let wash=washes[0];
  function reshape(){initial=[narrow,round,ribbon];}
  function paint(out,{scale,cx,top,angle,shape,shift,progress,visibility,palette,retint}){
    narrow=initial[0]*(1-shift)+(shape===1?shift:0);
    round=initial[1]*(1-shift)+(shape===2?shift:0);
    ribbon=initial[2]*(1-shift)+(shape===3?shift:0);
    const opacity=(1-ribbon)*visibility;
    if(!scale||!artwork.fir.length||opacity<.005)return 0;
    const span=Math.min(1250,Math.ceil(scale*out.getTransform().a));
    if(layer.width!==span)layer.width=layer.height=span;
    ctx.clearRect(0,0,span,span);
    for(const part of depthOrder){
      const {b}=part;
      const y=b.base+b.drop,f=(y-.08)/.81;
      const a=angle+b.angle;
      const radius=(b.width+.009+round*.016)*(1-narrow*(.49-.24*f*f)
        +round*((1+2.18*(1-f)**2)*(1-.35*Math.max(0,(f-.7)/.3)**2)-1));
      part.depth=Math.sin(a)*radius;
      part.x=Math.cos(a)*radius*(1+part.depth*.37);
      part.y=b.drop+part.depth*(.17-y*.075)+round*.026*Math.sin(Math.PI*f);
    }
    depthOrder.sort((p,q)=>(p.depth-q.depth)*1.1+(q.b.tier-p.b.tier)*.085);
    for(const {b,depth,x,y} of depthOrder){
      const opened=progress===1?1:rise((progress-b.bud)/.245);
      if(!opened)continue;
      const width=Math.abs(x)*opened;
      const height=y*opened;
      const length=Math.hypot(width,height);
      const thickness=(.061+.047*b.tier/9+.016*round)*(1-.16*narrow)*(.86+depth*.5)*opened;
      const direction=x<0?-1:1;
      // Account for the 6 degree droop already in the watercolour.
      const tilt=Math.atan2(height,width)-Math.atan(.30*thickness/length);
      const c=Math.cos(tilt),s=Math.sin(tilt);
      const joint=b.base+(1-opened)*(.096+.003*b.tier);
      ctx.save();
      ctx.setTransform(direction*c*span,s*span,-direction*s*span,c*span,span*.5,span*joint);
      ctx.globalAlpha=Math.min(1,opened*2)*(.87+Math.min(.13,depth*.7));
      ctx.drawImage(artwork.fir[b.frost],-.027*length,-.42*thickness,length*1.065,thickness);
      ctx.restore();
    }
    // Cool shade on the needles; the cream of the paper still shows through.
    ctx.globalCompositeOperation='source-atop';
    const tint=washes[palette];
    if(retint>=1||tint===wash)ctx.fillStyle=wash=tint;
    else{
      const glaze=ctx.createLinearGradient(0,0,0,span);
      glaze.addColorStop(Math.max(0,retint-.09),tint);
      glaze.addColorStop(Math.min(1,retint+.09),wash);
      ctx.fillStyle=glaze;
    }
    ctx.fillRect(0,0,span,span);
    if(artwork.trunk){
      ctx.globalCompositeOperation='destination-over';
      const growth=rise(progress/.81);
      const h=.86*growth;
      ctx.globalAlpha=rise(progress/.16);
      // The drift at the foot keeps its own proportions as the trunk rises.
      const trunk=artwork.trunk;
      const mound=.039*growth;
      ctx.drawImage(trunk,0,0,trunk.width,trunk.height*.855,
        span*.4,span*(.94-h),span*.2,span*(h-mound));
      ctx.drawImage(trunk,0,trunk.height*.854,trunk.width,trunk.height*.146,
        span*.4,span*(.94-mound)-.4,span*.2,span*mound+.4);
      ctx.globalAlpha=1;
    }
    ctx.globalCompositeOperation='source-over';
    out.save();
    out.globalCompositeOperation='source-over';
    out.globalAlpha=opacity;
    out.drawImage(layer,cx-scale/2,top,scale,scale);
    out.restore();
    return opacity;
  }
  return {reshape,paint};
}
