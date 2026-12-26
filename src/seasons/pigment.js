// A layer uses normalised positions and a 600 unit vertical span, independent
// of the device pixel ratio. All distribution and flight paths are repeatable.
import {swatch} from '../christmas/sky-paper.js';
const {PI,cos,sin,min,max}=Math;
export const tau=2*PI;
export const limit=x=>min(1,max(0,x));
export const cycle=n=>n-Math.floor(n);
export const seed=i=>cycle(sin(i*73.173+13.761)*19334.37);
export const fade=u=>limit(u*7)*limit((1-u)*6);
const palette=['#ffbc55','#ff7668','#93dfff','#c8a3ff','#fffbe6','#7bffc8','#fa88c9'];
let lamps;
function pigments(){
  return palette.map(tint=>[
    swatch([[0,'#fffde9'],[.095,'#fff4d8'],[.2,tint],[.38,tint+'69'],[.7,tint+'17'],[1,tint+'00']]),
    swatch([[0,tint+'db'],[.25,tint+'81'],[.65,tint+'2d'],[1,tint+'00']]),
  ]);
}
export const atlasPath='assets/seasons/keepsakes.webp';
export const motif={blush:0,rose:1,plum:2,gold:3,leaf:4,ginkgo:5,maple:6,bamboo:7,
  sky:8,lantern:9,lotus:10,plane:11,up:12,down:13,blue:14,star:15};
// Sample inside each cell to avoid pigment from its neighbour during rotation.
const cells=Array.from({length:16},(_,i)=>[(i%4)*208+1,Math.floor(i/4)*208+1]);
export function layer(ctx,width,height,atlas,gain=1){
  lamps??=pigments();
  const w=600*width/height;
  ctx.scale(height/600,height/600);
  function point(ink,x,y,d,a,aspect=1,haze=0){
    if(a*gain<.009||d<.2)return;
    ctx.globalAlpha=min(1,a*gain);
    ctx.drawImage(lamps[ink][haze],x*w-d/2,y*600-d*aspect/2,d,d*aspect);
  }
  function star(ink,x,y,d,a){
    point(ink,x,y,d*3.1,a*.36,1,1);
    point(ink,x,y,d,a);
    point(4,x,y,d*1.88,a*.8,.051);
    point(4,x,y,d*.09,a*.8,14);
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
    for(let i=0;i<n;i++){
      const q=seed(i),z=seed(i+224),p=cycle(i/n+t*.074*(.7+z*.5));
      const [x,y]=path(p);
      const scatter=(z+seed(i+117)-1)*soft;
      const a=(.49+.51*cos(18*p-t*3+q*21))*.69+.29;
      point(colors[i%colors.length],x+scatter*5/w,y+scatter*.026,2+q*q*9,a*fade(p)*weight);
      if(i%31===0)star(colors[0],x,y,19,fade(p)*weight*a);
    }
  }
  function wave(x,y,r,u,ink,a=1){
    if(u<0||u>1)return;
    for(let j=0;j<62;j++){
      const theta=j*2.4;
      point(ink,x+cos(theta)*r*u/w,y+sin(theta)*r*u/2750,7+seed(j)*14,a*fade(u)*(1-u)*(.6+.32*sin(5*theta+9*u)),.19);
    }
  }
  // Ballistic stars travel different distances before their sparks drift down.
  function burst(x,y,u,r,colors,n=55){
    if(u<=0||u>=1)return;
    const power=fade(u);
    point(colors[0],x,y,r*2,power*(1-u)**4,.96,1);
    for(let i=0;i<n;i++){
      const theta=i*2.39996;
      const size=r*(.62+seed(i)*.46)*(i%4===3?.53:1);
      const hue=colors[i%colors.length];
      const a=power*(1-.45*u)*(.8+.2*sin(u*29+i));
      const dx=cos(theta)*size/w,dy=sin(theta)*size/600;
      for(let j=0;j<13;j++){
        const at=u-j*(.006+.009*u);
        if(at<0)break;
        const s=1-Math.exp(-at*4.3);
        const px=x+dx*s,py=y+dy*s+at*at*r*.0013;
        point(hue,px,py,j?5.4-j*.29:10,a*(1-j/13));
        if(!j&&i%11===0)star(4,px,py,19,a*.68);
      }
    }
  }
  return {ctx,w,point,star,object,trail,wave,burst};
}
