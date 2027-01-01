// A common piece of painted sky for the tree, its photographs and the film.
// Keep the original borders of the wash outside the frame. The paper is
// cached separately so the high-resolution print can sample it again.
import {rise} from './growth.js';

export const LANTERN_SKY=5;
// One soft swatch per colour. The curtains and pinpricks use the same
// textures at every scale, without a blur pass over the entire scene.
export function swatch(colors,vertical=false){
  const tile=document.createElement('canvas');
  tile.width=vertical?2:64;
  tile.height=vertical?256:64;
  const ctx=tile.getContext('2d');
  const gradient=vertical ? ctx.createLinearGradient(0,0,0,256)
    : ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [offset,color] of colors)gradient.addColorStop(offset,color);
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,tile.width,tile.height);
  return tile;
}

const drawings=new Map();
function illustration(file){
  if(!drawings.has(file)){
    const image=new Image();
    image.src=file;
    drawings.set(file,image.decode().then(()=>image,()=>{
      drawings.delete(file);
      return null;
    }));
  }
  return drawings.get(file);
}

export function winterArt(mode){
  return Promise.all([
    [0,2,3,4,LANTERN_SKY].includes(mode)?illustration('assets/illustrations/winter-mist.webp'):null,
    mode===LANTERN_SKY?illustration('assets/illustrations/winter-lanterns.webp'):null,
  ]);
}

export function skyWash(ctx,image,w,h,mode){
  if(!image)return;
  const tall=h>w;
  const span=tall?Math.max(w*1.58,h*.91):w*1.18;
  const depth=span*image.naturalHeight/image.naturalWidth;
  const x=tall?-span*.38:-w*.04;
  const y=h*(tall?.52:mode===4?.285:.287);
  ctx.save();
  ctx.translate(x+span*.5,y);
  ctx.rotate(tall?-.31:mode===4?-.085:-.106);
  ctx.globalAlpha=mode===4?.32:mode===0?.184:mode===LANTERN_SKY?.164:.11;
  ctx.drawImage(image,-span*.5,-depth*.5,span,depth);
  ctx.restore();
}

// Position in scene fractions, size in units of the shorter side. The
// released paper first catches warm air, then recedes with the wind.
export function flight(seed,t,wind){
  const u=Math.max(0,Math.min(1,t));
  const lift=u*(.54+.46*u);
  const lean=Math.sin(seed.phase+u*8);
  const air=wind+(seed.x>.5?.11:-.11);
  const far=seed.near?1:.57;
  return {
    x:seed.x+air*lift*.32+(lean-Math.sin(seed.phase))*.031*far,
    y:seed.y-lift*seed.travel,
    size:seed.size*(1-.58*u),
    opacity:rise(u/.065)*rise((1-u)/.27)*(.95-.19*u),
    tilt:lean*.084+.039*air,
  };
}

// A wish starts inside the paper. Its two lights catch the air one after
// the other, open out beside the inscription, then join the ordinary wind.
export function wishFlight(seed,t,wind,tall){
  const p=flight(seed,t,wind);
  const age=t*seed.duration;
  const open=rise(age/.9);
  const side=seed.x<seed.origin?-1:1;
  p.x=seed.origin+(p.x-seed.origin)*open+side*.037*Math.sin(open*Math.PI);
  p.y+=(tall?.147:.122)*(1-rise(age/1.22));
  p.size*=.37+.63*rise(age/.71);
  p.tilt+=side*.18*Math.sin(Math.PI*open);
  return p;
}

// Let the paper recede softly near the greeting and behind the light
// painting. Both the printed and the animated card use these coordinates.
export function visibility({x,y},tall,card,writing){
  const edge=Math.min(x,1-x);
  let amount=tall?1-rise((.59-y)/.15)*rise((edge-(card ? .045 : .135))/.17):1;
  if(!card){
    const centre=tall?rise((y-.47)/.14)*rise((.49-Math.abs(x-.575))/.12)
      :rise((.254-Math.abs(x-.682))/.091);
    return amount*(1-centre*writing);
  }
  if(!tall){
    const inText=rise((.224-Math.abs(x-.326))/.061)*rise((.69-y)/.13);
    amount*=1-inText;
  }
  const inInk=tall?rise((y-.38)/.1)*rise((edge-.028)/.11)
    :rise((.239-Math.abs(x-.71))/.065);
  return amount*(1-inInk*writing);
}

function flotilla(tall){
  // Two banks of lights flank the letter and the tree. Keep the middle
  // of the portrait card clear for the greeting and the photograph.
  const lanes=tall?[.135,.885,.19,.29,.81,.16,.093,.932]:[.135,.90,.487,.056,.851,.525,.958,.174];
  return lanes.map((x,i)=>({
    x,phase:i*2.096,near:i<4,size:[.083,.08,.047,.044,.031,.024,.026,.021][i],
    y:tall?.816:x<.25?.608:.80,travel:tall?.51:x<.25?.538:.73,start:[.33,.61,.41,.045,.24,.82,.17,.74][i],
    duration:19.4+4.5*(i%3),index:i%3,
  }));
}
const rows=[flotilla(false),flotilla(true)];
export function createLanterns(glow){
  let extra=[],serial=0;
  function release(x,y,time,moving,origin){
    if(!moving&&origin===undefined)extra=[];
    if(extra.length>=5)extra.shift();
    extra.push({x,y,hand:true,origin,phase:serial*1.62,near:true,size:.099,travel:Math.max(.25,y+.05),start:time,
      duration:6+y*4,index:serial++%3});
  }
  function draw(ctx,image,width,height,time,dot,wind,moving,card,writing,showAll=true){
    if(!image)return;
    const tall=height>width;
    const unit=Math.min(width,height)*(tall?1.23:1);
    const frame=image.naturalWidth/3;
    function lantern(seed,t,placed=false){
      const wish=seed.origin!==undefined;
      if(t<0&&!placed)return;
      const p=wish&&!placed?wishFlight(seed,t,wind,tall):flight(seed,t,wind);
      // Keep the left bank above the ridge, even on a wide landscape screen.
      if(!tall&&!seed.hand&&seed.x<.25)p.y*=Math.max(.35,Math.min(1,(.94-width/height*.194)/.608));
      const x=width*p.x,y=height*p.y,d=unit*p.size;
      const quiet=seed.hand?1:visibility(p,tall,card,writing);
      const light=seed.hand?rise((1-t)/.26)*(.98-.25*t):p.opacity;
      const reveal=wish?rise(t*seed.duration/.38):1;
      const a=(placed?1:light*reveal)*(seed.near?1:.86)*quiet;
      if(a<.002||y< -d||x< -d||x>width+d)return;
      const gleam=.84+.13*Math.cos(seed.phase+time*3.6)+.03*Math.sin(time*9);
      dot(glow[0],x,y,d*2.8,a*gleam*.31);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(p.tilt);
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=a;
      ctx.drawImage(image,seed.index*frame,0,frame,image.naturalHeight,-d*.5,-d*.5,d,d);
      ctx.globalCompositeOperation='lighter';
      dot(glow[0],0,d*.31,d*.66,a*gleam*.49);
      for(let j=0;j<7;j++){
        const v=(time*.37+seed.phase+j*.618)%1;
        const dx=d*.21*v*Math.sin(j*29.4+time*.93);
        dot(glow[j%2],dx,d*(.38+v*.92),d*(.08+.044*(j%3)),a*Math.sin(Math.PI*v)*.79);
      }
      ctx.restore();
    }
    if(showAll)for(const seed of rows[Number(tall)])lantern(seed,(seed.start+time/seed.duration)%1);
    extra=extra.filter(seed=>time-seed.start<seed.duration);
    for(const seed of extra)lantern(seed,(time-seed.start)/seed.duration,!moving);
  }
  return {release,draw,clear(){extra=[];}};
}
