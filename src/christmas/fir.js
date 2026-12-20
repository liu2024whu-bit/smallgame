import { budAt, rise } from './growth.js';
import { artwork } from './ornaments.js';

const goldenAngle=Math.PI*(3-Math.sqrt(5));
const height=.855;
// Dye the shadows of the printed needles with reflected light. Keep the
// brightest colours in the lamps, leaving the texture of the snow visible.
const washes=['#0e38578c','#17468599','#67397470','#64438588','#123d5370','#65544254','#23486064','#0d676e91','#143b517d'];

// Every branch has a fixed joint on the trunk. Project its tip using the
// same yaw and foreshortening as the lights; paint the near side last.
function makeBranches(){
  const branches=[];
  let n=0;
  for(let tier=9;tier>=0;tier--){
    // Stagger the joints along one continuous spiral. A few smaller shoots
    // inside the canopy bridge the gaps between the longer, snow-laden tips.
    const count=9+Math.floor(tier*.56);
    for(let i=0;i<count;i++){
      const level=tier+(count-i-.5)/count;
      const shoot=n%5===1;
      const side=.028+.034*level;
      branches.push({
        angle:n*goldenAngle+.115*Math.sin(n*17), level,
        width:side*(shoot?.56:1+.09*Math.cos(n*3.83)),
        base:.084+level*.067+.004*Math.sin(n*2),
        drop:.073+.005*level+.021*Math.cos(n*13)+(shoot?.012:0),
        bud:budAt(Math.min(9,Math.max(0,level-.5)),.07,(1+Math.sin(n*7))*.5),
        frost:[1,0,2,1,2,1,2,0,2][n%9],
      });
      n++;
    }
  }
  return branches;
}

export function trunkHeight(progress){
  const growth=Math.min(1,progress/.76);
  return height*growth+.11*rise(progress/.12)*(1-growth);
}

const branches=makeBranches();
export function createFir(){
  const layer=document.createElement('canvas');
  const ctx=layer.getContext('2d');
  const tips=branches.map(b=>({b}));
  let narrow=0,round=0;
  let initial=[0,0];
  let wash=washes[0];
  function reshape(){initial=[narrow,round];}
  function paint(out,{printing=false,scale,cx,top,angle,shape,shift,progress,visibility,palette,retint,time=0}){
    narrow=initial[0]*(1-shift)+(shape===1?shift:0);
    round=initial[1]*(1-shift)+(shape===2?shift:0);
    const opacity=visibility;
    if(!scale||!artwork.fir.length||opacity<.005)return 0;
    const span=Math.min(printing?2560:1250,Math.ceil(scale*out.getTransform().a));
    if(layer.width!==span)layer.width=layer.height=span;
    ctx.clearRect(0,0,span,span);
    const h=trunkHeight(progress);
    const growth=h/height;
    const breeze=Math.sin(time*1.35)+.36*Math.sin(time*2.8);
    for(const part of tips){
      const {b}=part;
      const opened=progress===1?1:rise((progress-b.bud)/.245);
      part.opened=opened;
      if(!opened)continue;
      const y=b.base+b.drop,f=(y-.08)/.81;
      const a=angle+b.angle+.4*(1-opened);
      const taper=rise(b.level/2.6);
      const radius=(b.width+.009+round*.016*taper)*(1-narrow*(.49-.24*f*f)
        +round*((1+2.18*(1-f)**2)*(1-.35*Math.max(0,(f-.7)/.3)**2)-1));
      const facing=Math.sin(a),depth=facing*radius;
      const wind=breeze+.65*Math.sin(time*1.9+b.base*6+b.angle);
      part.front=rise(.5+facing*1.9);
      part.x=radius*(Math.cos(a)*(1+depth*.37)+.018*wind);
      part.y=b.drop+depth*(.17-y*.075)+round*.026*Math.sin(Math.PI*f)+.004*wind;
      part.thickness=(.035+.029*taper+.004*b.level+.014*round*taper)*(1-.16*narrow)*(.89+depth*.5);
      part.opacity=Math.min(1,opened*2)*(.66+.18*facing);
    }
    // Keep the tiers in a stable order. A branch crosses the side of the tree
    // by fading between the far and near layers, never popping over a neighbour.
    ctx.save();
    for(let near=0;near<=1;near++)for(const {b,opened,front,x,y,thickness,opacity} of tips){
      if(!opened)continue;
      const alpha=opacity*(near?front:1-front);
      if(!alpha)continue;
      const joint=Math.max(.945-h,b.base+(1-opened)*.062);
      const length=Math.hypot(x,y);
      const unit=span*opened;
      // The snow sits on the upper face. Blend both sides as the tip turns
      // towards the viewer, keeping the stem anchored to the same joint.
      const right=rise(.5+x/(thickness*1.28));
      for(let side=-1;side<=1;side+=2){
        const weight=side>0?right:1-right;
        if(!weight)continue;
        const across=unit*side*thickness/length;
        const dx=-y*across,dy=x*across;
        ctx.setTransform(unit*x-.3*dx,unit*y-.3*dy,dx,dy,span*.5,span*joint);
        ctx.globalAlpha=alpha*weight;
        ctx.drawImage(artwork.fir[b.frost],-.027,-.42,1.065,1);
      }
    }
    ctx.restore();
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
      ctx.globalAlpha=rise(progress/.085)*.86;
      // The drift at the foot keeps its own proportions as the trunk rises.
      const trunk=artwork.trunk;
      const mound=.039*growth;
      // Hide the upper trunk as the shoots close around it. Keep the bark
      // at the foot the same size throughout, including on the narrow fir.
      const leafy=.73*rise((progress-.52)/.31);
      ctx.drawImage(trunk,0,trunk.height*.855*leafy,trunk.width,trunk.height*.855*(1-leafy),
        span*.4,span*(.94-h+(h-mound)*leafy),span*.2,span*(h-mound)*(1-leafy));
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
