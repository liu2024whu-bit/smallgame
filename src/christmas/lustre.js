import {rise} from './growth.js';
import {countdown} from './midnight.js';

const turn=2*Math.PI;
const {sin,cos,abs}=Math;

// One little diffraction brush. Feathered arms, short diagonals and a pinhole
// of white at the centre, sampled once, not painted as crossing rectangles.
let brush;
export function glimmer(){
  if(brush)return brush;
  brush=document.createElement('canvas');
  const n=96;
  brush.width=brush.height=n;
  const ctx=brush.getContext('2d'),pixels=ctx.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1;
    const d=Math.hypot(x,y),k=(j*n+i)*4;
    const rim=1-rise(d);
    const rays=Math.exp(-abs(x*y)*180)*.86+Math.exp(-abs(x*x-y*y)*103-d*5)*.38;
    const a=rim*(.84*Math.exp(-d*6)+rays);
    pixels.data[k]=255;pixels.data[k+1]=253;pixels.data[k+2]=238;
    pixels.data[k+3]=255*a;
  }
  ctx.putImageData(pixels,0,0);
  return brush;
}

// A travelling glint catches alternate branches of the same physical wire.
// Two leaders cross on the far side. Their echoes keep to the neighbouring
// bulbs instead of forming a second floating garland.
export function garlandLight(along,time){
  const sweep=along*2+time*.22;
  const trail=sweep-Math.floor(sweep);
  return rise(trail*18)*(1-rise((trail-.05)*5));
}

// Screen coordinates and inscription launch points are identical. Angles
// follow the pins (clockwise from twelve) and distances are in subject spans.
export function haloPoint(out,i,seed,spring,trail,t,rotation,progress,phase){
  const lift=1-rise((progress-.037*(i%9))/.58);
  const dust=sin(i*13.163);
  const lane=i%2?1:-1; // Visible samples use odd strides, alternating banks.
  const curl=trail===1?lane*.029*cos(seed*3+t*.58):trail===2?.029*sin(seed*5-t*.9):0;
  const scatter=.008*dust+.036*dust*dust*dust*dust*dust;
  let x,y,intensity;
  if(spring){
    // Twin folds of ascending gold unfurl from the bead under the red silk.
    // Each follows the raised shoulder of the lantern then narrows at the knot.
    const f=seed/turn+t*.066;
    const u=f-Math.floor(f);
    const wave=sin(Math.PI*u);
    const fold=sin(u*turn*1.25+t*.92+i%3*2.09+rotation);
    const radius=(.341+scatter+curl+.023*fold)*wave**.69;
    const v=.273-.643*u;
    // Follow a turn of the mount all the way around its brass pivot.
    const dx=lane*radius*(1-lift)+.028*lift*dust,dy=v+(.245-v)*lift+.016*fold*wave;
    x=dx*cos(rotation)-dy*sin(rotation);
    y=dy*cos(rotation)+dx*sin(rotation);
    intensity=rise(u*6)*rise((1-u)*7)*(.69+.31*fold);
  }else{
    // Twelve scallops fasten the orbit to the hour marks. At the last
    // chime a pulse runs away from twelve, in both directions.
    const bearing=seed+rotation+t*(trail===2?.23:trail===1?.09:.032)+1.56*lift;
    const scallop=.5+.5*cos(bearing*12);
    const pulse=chimeWave(phase,cos(bearing));
    const r=.35+.023*scallop+curl+scatter+.117*lift+.043*pulse;
    x=r*sin(bearing);
    y=-r*cos(bearing);
    intensity=.54+.4*scallop+.86*pulse;
  }
  out.x=x;out.y=y;out.light=intensity;
  return out;
}

// Work in units of one ornament. A current of sparks leaves the metal
// rim or the lantern's paper shoulders and follows the local weather.
// Keep the interior clear for the watercolour, hands and photo pendants.
export function sidelight(out,i,spring,sky,trail,time,rotation,wind){
  const lane=i%2?1:-1;
  const phase=i*.61803398875;
  const z=sin(phase*7.91);
  const drift=sky===5?.062:sky===2?.148:.095;
  const f=phase+time*drift*(1+.16*z);
  const u=f-Math.floor(f);
  const edge=sin(Math.PI*u);
  const group=i%5;
  const a=turn*u;
  const distance=.412+.04*z;
  let x,y,light=rise(u*6)*rise((1-u)*7),size=1;
  if(spring){
    if(sky===2||sky===3){
      // Blossom clusters on two branches: five petal tips, softer centres.
      const petal=turn*(i%13)/13+time*.17;
      const half=lane===1?.186:-.18;
      const spread=.021+.039*(.5+.5*cos(petal*5));
      const row=(i%3)-1;
      const px=.411+row*.035+.045*sin(time*.67+row*3+rotation);
      const py=half+row*.136+sin(time*.55+2*row)*.018;
      const unravel=sky===2?.11*u*u:.021*u;
      x=lane*(px+spread*cos(petal)+unravel*z);
      y=py+spread*sin(petal)+unravel;
      light*=.53+.47*sin(petal*5+time*1.44)**2;
    }else if(sky===0){
      const q=phase+time*.074,age=q-Math.floor(q);
      x=lane*(.36+.16*(.5+.5*z))+.051*sin(a+time*.4)+wind*.12*(age-.5);
      y=age*.9-.45;
      size+=.4*group;light*=.64*rise(age*6)*rise((1-age)*6);
    }else if(sky===4){
      x=lane*(.344+.22*u);
      y=.073*lane-.26*u+.062*sin(6*u+1.1*lane+time*.47)+z*.035;
    }else{
      const twist=sin(rotation+.52*time+z+a*1.25);
      const radius=trail===1?.45+.095*twist:.42+.036*twist;
      x=lane*(.035+radius*edge**.72+.026*z);
      y=.408-.884*u+(.036+.03*z)*twist*edge;
      light*=.56+.44*cos(a*.9+time*.84)**2;
    }
    const dx=x,dy=y;
    x=dx*cos(rotation)-dy*sin(rotation);
    y=dy*cos(rotation)+dx*sin(rotation);
  }else{
    const bearing=a+rotation+lane*.05;
    const hue=cos(bearing*12-time*.42),spoke=.5+.5*cos(bearing*12);
    let r;
    if(sky===1)r=distance+.092*sin(3*a-time*.52+lane*.64);
    else if(sky===2)r=distance+.089*(1-u)+.019*lane;
    else if(sky===3)r=.35+.141*spoke**4*(.56+.32*cos(time*1.7+group))+.018*z;
    else if(sky===4)r=.39+.064*sin(bearing*2+time*.36+lane*.76)+.013*z;
    else r=.37+.091*hue**4+.031*z;
    r=Math.max(.341,Math.min(.508,r));
    x=r*sin(bearing);y=-r*cos(bearing);
    light=(.47+.5*spoke)*(.72+.28*cos(time*2.7+z));
    size+=.32*spoke;
  }
  out.x=x;out.y=y;out.light=light;out.size=size;
  return out;
}

export function chimeWave(phase,cosine){
  if(phase<0||phase>countdown+1.34)return 0;
  const age=phase>=countdown?phase-countdown:phase%1;
  const distance=Math.acos(Math.min(1,Math.max(-1,cosine)))/Math.PI;
  const final=phase>=countdown;
  const delta=age-distance*(final?.95:.6);
  return rise(delta*10)*(1-rise((delta-.08)*3.6))*(final?1:.54);
}
