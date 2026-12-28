import {limit,seed} from './pigment.js';

const family='PostTitle,SeasonNote,KaiTi,"Kaiti SC",serif';
const {min,max,cos}=Math;
// Only the travelling embers use a sample. Set the final strokes directly
// in the destination context, including when writing a 3840 px print.
let mask;
function ink(text){
  const key=text+'|'+document.fonts?.status;
  if(mask?.key===key)return mask;
  const c=document.createElement('canvas');
  c.width=800;c.height=140;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.font='100px '+family;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,400,70,788);
  const alpha=ctx.getImageData(0,0,800,140).data;
  const points=[];
  for(let y=0;y<140;y+=4)for(let x=1;x<800;x+=4){
    if(alpha[(y*800+x)*4+3]>98)points.push((x-400)/100,(y-70)/100);
  }
  return mask={key,points,units:max(1,min(7.88,ctx.measureText(text).width/100))};
}
export function inscription(p,text,box,t,rise,alpha=1,drift=0){
  if(!text||alpha<=0||typeof document==='undefined')return;
  const {ctx,w}=p,{x,y,width,height}=box;
  const {points,units}=ink(text),size=min(w*width/units,600*height);
  const px=x*w,py=y*600,span=units*size;
  ctx.save();
  const core=limit((rise-.37)*1.9)*alpha;
  if(core>0){
    ctx.save();
    ctx.translate(px,py);
    ctx.scale(span*.69+size*.42,size*1.2);
    const veil=ctx.createRadialGradient(0,0,0,0,0,1);
    veil.addColorStop(0,'#140e2b');veil.addColorStop(.5,'#191530bc');veil.addColorStop(1,'#100e2600');
    ctx.globalAlpha=.63*core;ctx.fillStyle=veil;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    ctx.font=size+'px '+family;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineJoin='round';ctx.lineWidth=size*.045;
    ctx.globalAlpha=.85*core;ctx.strokeStyle='#473244';
    ctx.strokeText(text,px,py,span);
    ctx.globalAlpha=core;
    const gold=ctx.createLinearGradient(0,py-size*.5,0,py+size*.5);
    gold.addColorStop(0,'#ffe594');gold.addColorStop(.47,'#ffffea');gold.addColorStop(1,'#ffcb74');
    ctx.fillStyle=gold;ctx.fillText(text,px,py,span);
  }
  const moving=rise<1||drift>0;
  for(let i=0;i<points.length;i+=moving?(p.small?6:4):18){
    const n=seed(i),r=seed(i+13);
    const u=limit(1.44*rise-.36*n-.08*r),a=1-u;
    const ox=points[i],oy=points[i+1];
    const x0=px+size*ox+a*a*(w*(.5-x)+size*(n-.5)*2.8-size*ox);
    const y0=py+size*oy+a*a*size*(1.7+r)-a*u*size*2.4;
    const dx=(x0+size*drift*(n-.5)*2.4)/w,dy=(y0-size*drift*(.18+1.13*r))/600;
    const glint=.46+.42*cos(i*1.47+t*2.3);
    const light=alpha*(.16+.84*glint);
    p.point(i%3?0:4,dx,dy,size*(moving?.12:.086),light*(moving?1:.43));
    if(i%90===0)p.star(0,dx,dy,size*.25,light*.69);
  }
  ctx.restore();
}
