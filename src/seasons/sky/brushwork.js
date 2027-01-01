import {rise} from '../../christmas/growth.js';
import {swatch} from '../../christmas/sky-paper.js';
import {layer,motif,seed} from '../gallery/pigment.js';

const {cos,sin}=Math;

// The three-dimensional grains still carry the pose. Once the paint has
// developed, a willow-green or umber dab replaces the bright core of a
// stem. In star-only mode and during a long press the original light returns.
const colours=['#673f2d','#95704d','#597143','#7f903f','#75564a','#be9353'];
let stains;
export function stainsFor(id,fill){
  if(!fill)return;
  const branch=id==='start-spring';
  const stand=id==='minor-heat'||id==='childrens-day';
  const stems=branch||['mothers-day','valentine','teachers-day','womens-day','chongyang','equinox','exam'].includes(id);
  if(!(stems||stand))return;
  stains??=colours.map(c=>swatch([[0,c],[.33,c+'eb'],[.71,c+'6c'],[1,c+'00']]));
  const index=branch?0:stems?2:4;
  return {dark:stains[index],light:stains[index+1],stand};
}

// The sheet has a cake without candles, a fan without a pedestal and a
// loose ginkgo leaf. Lay a small, tinted wash under their existing grains.
// One texture per colour, independent of screen size and elapsed time.
const dabs=new Map();
function dab(kind,rgb){
  if(dabs.has(kind))return dabs.get(kind);
  const paper=kind==='rose'||kind==='sage',base=kind==='base';
  const canvas=document.createElement('canvas');
  const w=canvas.width=paper?312:base?176:35,h=canvas.height=paper?135:base?49:205;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h),data=pixels.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,a=2*u-1,b=2*v-1;
    const i=y*w+x,grain=seed(i%1503)-.5;
    let edge,weight;
    if(paper){
      const punch=Math.hypot((1-Math.abs(a))*2.31,b);
      edge=Math.min((1-Math.abs(a))*2.31,1-Math.abs(b),punch-.23);
      weight=1.093-.151*v+.046*sin(5*u+v*2)+.04*grain;
      // Two rows of perforations line up with the moving lights in tickets().
      const slot=Math.hypot((Math.abs(a)-.77)*2.31,(b-Math.round(b/.15)*.15)*.55);
      if(Math.abs(b)<.81)edge=Math.min(edge,(slot-.017)*2.2);
      if(Math.abs(a)<.755){
        // A faded two-colour mountain print, with a round station stamp.
        const far=.46+.149*sin(a*5.3)+.033*cos(a*26)+.013*sin(a*78);
        const near=.68+.093*cos(a*7.6)+.024*sin(a*39);
        weight-=.133*rise((v-far)*12)+.12*rise((v-near)*18);
        const ring=Math.hypot((a-.416)*2.31,b+.237);
        weight-=.21*rise((.046-Math.abs(ring-.325))*32)*(.8+.55*grain);
        weight-=.128*rise((.039-Math.abs(ring-.24))*31);
        weight+=.041*cos(u*392+sin(v*22))+.024*sin(v*161);
      }else weight-=.127;
    }else if(base){
      edge=1-a*a-b*b;
      weight=.7+.47*edge+.17*cos(3.1*b+1.8)-.19*a;
    }else{
      edge=Math.min(1-Math.abs(a),7*(1-Math.abs(b))-.37*a*a);
      weight=.76+.36*cos(1.69*a+.46)+.09*cos(4*a+2.03)-.09*v;
    }
    for(let k=0;k<3;k++)data[4*i+k]=rgb[k]*weight+13*grain;
    data[4*i+3]=255*rise(edge*(paper?19:base?7:3.7)+grain*.37);
  }
  ctx.putImageData(pixels,0,0);
  dabs.set(kind,canvas);
  return canvas;
}

export function fittings(ctx,pose,project){
  const {id,fill,yaw,tilt,X,Y,S}=pose;
  if(fill<.006)return;
  const point=(x,y,z)=>project(x,y,z,yaw,tilt);
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=fill;
  ctx.translate(X,Y);ctx.scale(S,S);
  if(id==='meeting'){
    // The centre and angle are shared with the two perforated stubs in
    // garden.js. Project the local axes, including their foreshortening.
    for(const [x,y,z,a,cell] of [[-.068,.234,-.138,.076,dab('sage',[166,197,173])],
      [-.127,.066,-.094,-.296,dab('rose',[236,184,162])]]){
      const [u,v]=point(x,y,z);
      const [r,s]=point(x+.2155*cos(a),y+.2155*sin(a),z),[l,m]=point(x-.2155*cos(a),y-.2155*sin(a),z);
      const [p,q]=point(x-.093*sin(a),y+.093*cos(a),z),[b,c]=point(x+.093*sin(a),y-.093*cos(a),z);
      ctx.save();ctx.transform(r-l,s-m,p-b,q-c,u,v);
      const lift=S*(.008+.013*Math.abs(yaw));
      ctx.shadowColor='#652e2166';ctx.shadowBlur=lift;ctx.shadowOffsetX=-lift*.32;ctx.shadowOffsetY=lift*.79;
      ctx.drawImage(cell,-.5,-.5,1,1);
      ctx.restore();
    }
  }else if(id==='birthday'){
    for(let k=-1;k<=1;k++){
      const y=.016*k*k,[u,v]=point(k*.105,y-.274,0),[x,b]=point(k*.105,y-.03,0);
      const wax=k?dab('peach',[237,151,133]):dab('blue',[118,184,195]);
      ctx.save();ctx.translate(u,v);ctx.rotate(Math.atan2(u-x,b-v));
      ctx.drawImage(wax,-.015,0,.03,Math.hypot(x-u,b-v));
      ctx.restore();
    }
  }else if(id==='minor-heat'){
    const [x,y]=point(-.006,.327,-.069),[tx,ty]=point(-.006,-.063,-.063);
    ctx.drawImage(dab('base',[104,144,131]),x-.157,y-.043,.314,.073);
    ctx.translate(tx,ty);ctx.rotate(Math.atan2(tx-x,y-ty));
    ctx.drawImage(dab('brass',[156,123,78]),-.011,0,.022,Math.hypot(tx-x,y-ty));
  }
  ctx.restore();
}

export function pageFlower(t,open){
  const fall=rise((t-.94)/1.17)*(1-rise((t-2.53)/1.17));
  return {x:-.047*fall,y:.151*fall-.042*open,z:.046*fall,fall};
}

// Use details already painted on the stationery. The pressed flower and
// the light under it are projected from the same point on the page.
let shadow;
export function inlaid(ctx,pose,atlas,project,page){
  const {X,Y,S,id,fill,yaw,tilt,open,clock,look}=pose;
  if(!atlas?.naturalWidth||fill<.012)return;
  ctx.save();
  ctx.translate(X-S*.5,Y-S*.5);
  ctx.globalCompositeOperation='source-over';
  const p=layer(ctx,S,S,atlas,1,look,clock);
  function paint(cell,x,y,z,d,turn,a=1,flat=1){
    const [u,v,depth]=project(x,y,z,yaw,tilt);
    const size=d/(1-depth*.61);
    const px=.5+u,py=.5+v;
    if(page){
      shadow??=swatch([[0,'#45242cc4'],[.65,'#562f3941'],[1,'#562f3900']]);
      ctx.globalAlpha=fill*(.26+.45*page.fall);
      ctx.drawImage(shadow,600*px-size*.46,600*py-size*(.119+.23*page.fall),size,.873*size);
    }
    p.object(cell,px,py,size,turn,fill*a,flat);
  }
  if(page){
    paint(motif.leaf,.151+page.x,-.092+page.y,.046+page.z,64,1.81+.31*page.fall,.93);
    paint(motif.plum,.116+page.x,-.156+page.y,.021+page.z,128,-.21+.32*page.fall);
  }else if(id==='equinox'){
    paint(motif.blue,.058,-.188-.033*open,.064,144,.14*sin(clock*1.51),.94,.78+.19*cos(clock*7.73));
  }else if(id==='mid-autumn'){
    for(let i=0;i<3;i++){
      const a=.53+i*.42,x=.22+.094*cos(a*4),y=.167-.12*i;
      paint(motif.leaf,x+.034,y+.026,.13,68-4*i,1.61+.51*i,.79-.42*open,.67);
      paint(motif.gold,x,y,.15,58-i*7,a+.096*sin(clock+i),1-.92*open);
    }
  }
  ctx.restore();
}
