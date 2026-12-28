// A layer uses normalised positions and a 600 unit vertical span, independent
// of the device pixel ratio. All distribution and flight paths are repeatable.
import {swatch} from '../../christmas/sky-paper.js';
const {PI,cos,sin,min,max}=Math;
export const tau=2*PI;
export const limit=x=>min(1,max(0,x));
export const cycle=n=>n-Math.floor(n);
const random=i=>cycle(sin(i*73.173+13.761)*19334.37);
const seeds=Float64Array.from({length:1536},(_,i)=>random(i));
export const seed=i=>seeds[i]??random(i);
const ease=u=>u*u*(3-2*u);
export const fade=u=>ease(limit(u*6))*ease(limit((1-u)*5));
const palette=['#ffbc55','#ff7668','#93dfff','#c8a3ff','#fffbe6','#7bffc8','#fa88c9'];
const sets=new Map();
const accents=[palette,
 ['#d2f5ff','#91d9ec','#7dbeff','#b6c8ff','#fffbf2','#84e5da','#c6d2ff'],
 ['#ffd69b','#fb8299','#f7bba6','#f8accb','#fff2eb','#ffc0d4','#f085ad'],
 ['#f3c9ff','#c296f1','#b4dbff','#b091ff','#fff9fa','#a1e3ec','#e796ee'],
 ['#fde9a2','#e0e777','#b7ebee','#98dca4','#fff8d5','#79f6c7','#96f4aa'],
 ['#ffd068','#ebb278','#f5dfa8','#efbf73','#fffbde','#fcce8a','#f5c882'],
 ['#ffe271','#ff717a','#67cfff','#b98bff','#fff2d4','#62feba','#fe84c4'],
 ['#ffbf6b','#ff6750','#ffaf88','#ee855a','#fffacd','#ffcc77','#f5697c'],
 ['#ffd67b','#fc8542','#ffe7a1','#ffb85a','#ffeec8','#ffbd6c','#ffab78']];
function pigments(number){
  if(sets.has(number))return sets.get(number);
  const lamps=accents[number].map(tint=>[
    swatch([[0,'#fffde9'],[.08,'#fff4d8'],[.18,tint+'dd'],[.38,tint+'61'],[.7,tint+'17'],[1,tint+'00']]),
    swatch([[0,tint+'db'],[.25,tint+'81'],[.65,tint+'2d'],[1,tint+'00']]),
    // A tiny centre of light with a rim of pigment. On pale paper a plain
    // white glint disappears, particularly when scaled to a phone screen.
    swatch([[0,'#fffef3'],[.127,'#fffdea'],[.232,tint],[.36,tint+'a1'],[.49,'#99582735'],[.72,tint+'12'],[1,tint+'00']]),
  ]);
  sets.set(number,lamps);
  return lamps;
}
export const atlasPath='assets/seasons/keepsakes.webp';
export const motif={blush:0,rose:1,plum:2,gold:3,leaf:4,ginkgo:5,maple:6,bamboo:7,
  sky:8,lantern:9,lotus:10,plane:11,up:12,down:13,blue:14,star:15};
// Sample inside each cell to avoid pigment from its neighbour during rotation.
const cells=Array.from({length:16},(_,i)=>[(i%4)*208+1,Math.floor(i/4)*208+1]);
export function layer(ctx,width,height,atlas,gain=1,look={},t=0,small=false){
  const lamps=pigments(look.palette||0);
  const w=600*width/height;
  ctx.scale(height/600,height/600);
  function point(ink,x,y,d,a,aspect=1,haze=0){
    const r=d/2,px=x*w,py=y*600;
    if(a*gain<(small?.028:.009)||d<.2||px< -r||px>w+r||py< -r*aspect||py>600+r*aspect)return;
    if(look.pulse===1)a*=.81+.19*cos(t*1.48+1.7*x+y);
    else if(look.pulse===2)a*=.5+.5*(.5+.5*cos(x*8-y*3-t*2.1))**2;
    else if(look.pulse===3)a*=1.08-.08*a;
    else if(look.pulse===4)a*=.76+.24*cos(Math.hypot(x-.5,y-.5)*17-2.6*t);
    ctx.globalAlpha=min(1,a*gain);
    ctx.drawImage(lamps[ink][haze],px-r,py-r*aspect,d,d*aspect);
  }
  function star(ink,x,y,d,a){
    point(ink,x,y,d*3.1,a*.36,1,1);
    point(ink,x,y,d,a);
    point(4,x,y,d*1.48,a*.59,.053);
    point(4,x,y,d*.084,a*.6,12);
  }
  function object(index,x,y,d,angle=0,a=1,spread=1){
    if(!atlas?.naturalWidth||a<.01)return;
    const [u,v]=cells[index];
    ctx.save();
    ctx.translate(x*w,y*600);ctx.rotate(angle);
    ctx.globalAlpha=min(1,a*min(1,gain*1.6));
    ctx.scale(spread,1);
    ctx.drawImage(atlas,u,v,206,206,-d/2,-d/2,d,d);
    ctx.restore();
  }
  // A ribbon of separate grains. The brightest grains travel ahead of the rest.
  function trail(path,t,n,colors,weight=1,soft=1){
    if(look.flow===4)return;
    if(small&&n>=55){
      n=Math.round(n*.61);
      weight*=1.28;
    }
    for(let i=0;i<n;i++){
      const q=seed(i),z=seed(i+224),p=cycle(i/n+t*.074*(.7+z*.5));
      const [x,y]=path(p);
      const scatter=(z+seed(i+117)-1)*soft;
      const a=.56+.34*cos(14*p-t*1.9+q*21);
      point(colors[i%colors.length],x+scatter*5/w,y+scatter*.026,2+q*q*9,a*fade(p)*weight);
      if(i%31===0)star(colors[0],x,y,19,fade(p)*weight*a);
    }
  }
  function wave(x,y,r,u,ink,a=1){
    if(u<=0||u>=1)return;
    const glow=a*fade(u)*(1-u)*(small?1.36:1);
    for(let j=0;j<(small?35:62);j++){
      const theta=j*2.4;
      point(ink,x+cos(theta)*r*u/w,y+sin(theta)*r*u/2750,7+seed(j)*14,glow*(.6+.32*sin(5*theta+9*u)),.19);
    }
  }
  // Ballistic stars travel different distances before their sparks drift down.
  function burst(x,y,u,r,colors,n=55){
    if(u<=0||u>=1)return;
    // Distant trails occupy just a few device pixels. Keep the tips and
    // endpoints while coalescing overlapping glints on the small live canvas.
    const stride=small?(r<100?4:2):1;
    const power=fade(u);
    if(small&&n>32)n=Math.round(n*.74);
    point(colors[0],x,y,r*1.75,power*(1-u)**4*.66,.96,1);
    for(let i=0;i<n;i++){
      const theta=i*2.39996+x*19+y*7;
      const size=r*(.62+seed(i)*.46)*(i%4===3?.53:1);
      const hue=colors[i%colors.length];
      const a=power*(1-.63*u)*(.83+.17*sin(u*19+i));
      const dx=cos(theta)*size/w,dy=sin(theta)*size/600;
      for(let j=0;j<9;j+=stride){
        const at=u-j*(.009+.013*u);
        if(at<0)break;
        const s=1-Math.exp(-at*4.3);
        const px=x+dx*s,py=y+dy*s+at*at*r*.0013;
        point(hue,px,py,j?(small?7.6:5.8)-j*.4:10,a*(1-j/9)*(small?1.24:1));
        if(!j&&i%11===0)star(4,px,py,19,a*.68);
      }
    }
  }
  return {ctx,w,look,small,point,star,object,trail,wave,burst};
}
