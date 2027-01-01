import {rise} from './growth.js';

// Local measurements on the painted lantern. The paper spans the space
// between the embroidered bands. The same knot carries the print and type.
export const knot=.014;
export const paperCentre=.435;
export const printScale=.72;
export const sheepWidth=.302;
export const hoof=.574;
const typeSize=sheep=>sheep?.339:.456;
const typeLift=sheep=>sheep?.145:.056;

export function lettering(samples,sheep){
  // Keep the order of the brush samples intact for both directions.
  const size=typeSize(sheep),lift=typeLift(sheep);
  for(let i=0;i<samples.length;i+=3){
    samples[i]*=size;
    samples[i+1]=samples[i+1]*size-lift;
  }
}

export function onLamp(out,x,top,size,c,s,u,v){
  const dx=size*printScale*u,dy=size*(paperCentre-knot+printScale*v);
  out.x=x+dx*c-dy*s;
  out.y=top+size*knot+dx*s+dy*c;
  return out;
}

// Once the grains arrive, the original brush strokes take over. Tint the
// exact mask sampled by the particles so the strokes retain their fine tips.
export function goldType(canvas){
  const pen=canvas.getContext('2d');
  pen.resetTransform();
  pen.globalCompositeOperation='source-in';
  const wash=pen.createLinearGradient(68,0,302,480);
  for(const [t,ink] of [[0,'#ffc360'],[.27,'#fff0bc'],[.51,'#ffd779'],[.78,'#fff1ca'],[1,'#ffbb53']]){
    wash.addColorStop(t,ink);
  }
  pen.fillStyle=wash;
  pen.fillRect(0,0,480,480);
  return canvas;
}

export function imprint(ctx,ink,x,top,size,angle,sheep,lit){
  if(!ink||lit<=0)return;
  const span=size*printScale;
  const side=span*typeSize(sheep)*480/543;
  const y=size*(paperCentre-knot)-span*typeLift(sheep);
  ctx.save();
  ctx.translate(x,top+size*knot);
  ctx.rotate(angle);
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=lit;
  ctx.drawImage(ink,-side/2,y-side/2,side,side);
  ctx.restore();
}

// Prepare the unprinted side once. Keep the actual silhouette, gold
// collars and embroidered edges. The grain comes from an unpainted fold
// on the same red paper, with the ribs converging at the two collars.
export function silkBack(sheet){
  const paper=document.createElement('canvas');
  paper.width=620;paper.height=426;
  const ctx=paper.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(sheet,1014,188,620,426,0,0,620,426);
  let image;
  try {image=ctx.getImageData(0,0,620,426);}
  catch(error){
    // Local readers may display the art while denying pixel access.
    if(error.name==='SecurityError')return null;
    throw error;
  }
  const pixels=image.data;
  const grain=new Float32Array(48*56);
  for(let i=0;i<grain.length;i++){
    const at=4*((124+Math.floor(i/48))*620+527+i%48);
    grain[i]=(2*pixels[at]-pixels[at-4]-pixels[at+4])*.37;
  }
  for(let row=0;row<426;row++){
    const y=row+188;
    const v=(y-402)/212;
    const edge=rise((y-194)/31)*rise((609-y)/32);
    const interval=78-33*v*v;
    const left=1160-146*rise((y-339)/140);
    const blossom=1187-50*rise((y-339)/56);
    const cloud=rise((330-y)/24)*rise((y-207)/33);
    for(let col=0;col<620;col++){
      const x=col+1014,u=(x-1327)/295;
      const k=(row*620+col)*4;
      const plum=(1-rise((x-blossom)/45))*rise((465-y)/49);
      const motif=Math.max(plum,cloud*rise((x-1417)/21));
      const gold=motif*rise((pixels[k+1]-69)/63);
      const paper=rise((x-left+32)/79)*rise((1612-x)/57);
      const cloth=edge*(paper+(1-paper)*.68*motif)*(1-gold);
      if(!cloth||!pixels[k+3])continue;
      const fold=Math.abs(((x-1327)/interval+8.52)%1-.5);
      const rib=rise(1-fold*22)*37+rise(1-fold*5)*13;
      const lamp=Math.max(0,1-u*u-.85*v*v);
      const tooth=grain[(row%56)*48+col%48];
      const red=153+85*lamp+tooth-rib;
      const green=14+32*lamp+tooth*.72-rib*.29;
      const blue=23+tooth*.52-rib*.12;
      pixels[k]+=(red-pixels[k])*cloth;
      pixels[k+1]+=(green-pixels[k+1])*cloth;
      pixels[k+2]+=(blue-pixels[k+2])*cloth;
    }
  }
  ctx.putImageData(image,0,0);
  return paper;
}

// The gilded paper rests just above the lower collar. The lambs are
// revealed by a single light passing across them, without moving their feet.
export function lambPrint(ctx,print,x,top,size,tilt,writing,shine){
  const lit=rise((writing-.4)/.52);
  if(!print||!lit)return;
  const w=size*sheepWidth,h=w*print.naturalHeight/print.naturalWidth;
  const foot=size*(hoof-knot),y=foot-h*790/1024;
  ctx.save();
  ctx.translate(x,top+size*knot);
  ctx.rotate(tilt);
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=lit;
  ctx.drawImage(print,-w/2,y,w,h);
  ctx.globalCompositeOperation='lighter';
  const pass=rise((writing-.47)/.53);
  for(let i=0;i<3;i++){
    const flash=rise(1-Math.abs(pass*3.7-i-.71)*1.25);
    if(flash)shine(w*(i-1)*.32,y+h*(i?.36:.48),w*.49,flash*.46);
  }
  ctx.restore();
}
