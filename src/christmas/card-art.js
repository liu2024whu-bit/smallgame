import { createTree } from './tree.js';
import { createSky } from './sky.js';
import { SCENES } from './looks.js';

const serif='"Songti SC", SimSun, "Noto Serif SC", serif';
const pen='KaiTi, STKaiti, FangSong, "Noto Serif SC", serif';
const clamp=(n,max)=>Math.max(0,Math.min(n,max));
const segmenter=globalThis.Intl?.Segmenter && new Intl.Segmenter('zh',{granularity:'grapheme'});

async function image(src){
  const img=new Image();
  img.src=src;
  await img.decode();
  return img;
}

// Decode locally, retaining only the cropped-down bitmap, never the source or its metadata.
export async function readPhoto(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16*1024*1024)
    throw Error('可以换一张 16 MB 以内的 JPG、PNG 或 WebP 图片。');
  const url=URL.createObjectURL(file);
  try {
    const img=await image(url);
    const factor=Math.min(1,720/Math.min(img.naturalWidth,img.naturalHeight),2800/Math.max(img.naturalWidth,img.naturalHeight));
    const photo=document.createElement('canvas');
    photo.width=Math.max(1,Math.round(img.naturalWidth*factor));
    photo.height=Math.max(1,Math.round(img.naturalHeight*factor));
    photo.getContext('2d').drawImage(img,0,0,photo.width,photo.height);
    const side=Math.min(photo.width,photo.height);
    return {photo,side,x:(photo.width-side)/2,y:(photo.height-side)/2};
  } finally { URL.revokeObjectURL(url); }
}

function wrap(ctx,message,width){
  const lines=[];
  for(const paragraph of message.split(/\n+/)){
    const units=segmenter?Array.from(segmenter.segment(paragraph),s=>s.segment):Array.from(paragraph);
    let line='';
    for(const c of units){
      if(line&&ctx.measureText(line+c).width>width&&!/^[，。！？、,.!?”」]$/.test(c)){
        lines.push(line);
        line='';
      }
      line+=c;
    }
    if(line.trim())lines.push(line.trim());
  }
  return lines;
}

function lettering(ctx,{recipient,wish,signature},vertical){
  const x=vertical?540:605, y=vertical?204:144;
  const width=vertical?890:715;
  ctx.save();
  ctx.textAlign='center';
  ctx.shadowColor='#04132c';ctx.shadowBlur=14;
  ctx.fillStyle='#ffe3a9';
  ctx.font='27px Georgia,serif';
  ctx.fillText('M E R R Y    C H R I S T M A S',x,y);
  const heading=recipient?'给 '+recipient:'圣诞快乐';
  ctx.font='86px '+serif;
  ctx.font=Math.min(86,Math.floor(86*width/ctx.measureText(heading).width))+'px '+serif;
  ctx.fillStyle='#fff6e1';
  ctx.fillText(heading,x,y+124,width);
  let size=vertical?48:43,lines;
  const height=vertical?245:198;
  do {
    ctx.font=size+'px '+pen;
    lines=wrap(ctx,wish,width);
    if(size<=26||lines.length*size*1.48<=height)break;
    size-=1;
  } while(true);
  let baseline=y+161;
  for(const line of lines){
    baseline+=size*1.48;
    ctx.fillText(line,x,baseline,width+22);
  }
  if(signature){
    ctx.fillStyle='#ffdead';
    ctx.font='37px '+pen;
    ctx.fillText('—  '+signature,x,baseline+75,width);
  }
  ctx.restore();
}

// The pale edge glow of the mount belongs on paper. Feather it before
// compositing on a dark sky so the bow has no rectangular highlight.
function mountOnNight(img){
  const mount=document.createElement('canvas');
  mount.width=mount.height=850;
  const ctx=mount.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0,850,850);
  const pixels=ctx.getImageData(0,0,850,850);
  for(let i=3;i<pixels.data.length;i+=4){
    pixels.data[i]=255*clamp((pixels.data[i]-112)/125,1);
  }
  ctx.putImageData(pixels,0,0);
  return mount;
}

function framePhoto(ctx,{photo,x,y,side},rim,hook,angle){
  const {left,top,size}=hook;
  ctx.save();
  ctx.translate(left,top);
  ctx.rotate(angle);
  ctx.scale(size,size);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0,.576,.366,0,2*Math.PI);
  ctx.clip();
  ctx.fillStyle='#fff3d9';
  ctx.fillRect(-.37,.206,.74,.74);
  ctx.drawImage(photo,x,y,side,side,-.37,.206,.74,.74);
  ctx.restore();
  ctx.drawImage(rim,-.492,0,1,1);
  ctx.restore();
}

// Both the still and the recording come from this canvas at export resolution.
// Only the tree, sky and pendants change each frame.
export async function cardArt(canvas,look,angle){
  const [landscape,frame]=await Promise.all([
    image(SCENES[look.scene]),image('assets/illustrations/christmas-locket.webp'),
  ]);
  const rim=mountOnNight(frame);
  const layers=Array.from({length:4},()=>document.createElement('canvas'));
  const [back,lights,sky,text]=layers;
  const tree=createTree(lights,null,{manual:true,moving:true});
  const night=createSky(sky,{manual:true});
  const ctx=canvas.getContext('2d',{alpha:false});
  const paper=back.getContext('2d'),ink=text.getContext('2d');
  let vertical,hooks,center,time=0,photos=[],spot=-1,lightsOnly=false,inscription;
  const ease=n=>.5-.5*Math.cos(Math.PI*clamp(n,1));
  function layout(portrait){
    vertical=portrait;
    const w=vertical?1080:1920,h=vertical?1920:1080;
    for(const layer of [canvas,...layers]){layer.width=w;layer.height=h;}
    const span=vertical?1070:886;
    const cx=w*(vertical?.553:.71),top=h*(vertical?.942:.87)-.93*span;
    center={left:cx,top:top+.085*span,size:.76*span};
    tree.layout({left:cx-span/2,top,width:span,height:span},look,angle);
    night.layout(look.sky);
    const narrow=look.shape===1?.76:1;
    hooks=[[-.05,.232],[.138,.432],[-.138,.613]].map(([dx,dy])=>({
      left:cx+dx*narrow*span,top:top+dy*span,size:span*(vertical?.247:.23),
    }));
    const width=w*(vertical?1.17:1),height=width*landscape.naturalHeight/landscape.naturalWidth;
    paper.fillStyle='#06162c';
    paper.fillRect(0,0,w,h);
    paper.drawImage(landscape,0,h-height,width,height);
    const fade=paper.createLinearGradient(0,h-height,0,h-height*.75);
    fade.addColorStop(0,'#06162c');fade.addColorStop(1,'#06162c00');
    paper.fillStyle=fade;
    paper.fillRect(0,h-height-1,w,height*.26);
    const wash=paper.createRadialGradient(vertical?540:600,350,10,vertical?540:600,350,vertical?610:490);
    wash.addColorStop(0,'#02162f92');wash.addColorStop(1,'#011a3000');
    paper.fillStyle=wash;paper.fillRect(0,0,w,h);
  }
  function paint(delta,elapsed=-1){
    time+=delta;
    const words=lightsOnly&&elapsed<0?1:ease((elapsed-5.22)/1.34)*ease((9.52-elapsed)/1.25);
    const pulse=!photos.length&&elapsed<5?elapsed:-1;
    tree.paint(delta,words,pulse);
    if(look.sky)night.paint(delta);
    ctx.drawImage(back,0,0);
    if(look.sky)ctx.drawImage(sky,0,0);
    ctx.drawImage(lights,0,0);
    const duration=4.8/Math.max(1,photos.length);
    const phase=(elapsed-.36)/duration;
    const index=elapsed<0?spot:Math.floor(phase);
    const zoom=index<0||index>=photos.length?0:elapsed<0?1:ease((phase-index)*3.9)*ease((1-phase+index)*3.9);
    photos.forEach((photo,i)=>{
      if(i===index&&zoom)return;
      ctx.globalAlpha=(1-ease(words*2))*(1-zoom);
      if(ctx.globalAlpha)framePhoto(ctx,photo,rim,hooks[i],.042*Math.sin(time*1.65+i*2));
      ctx.globalAlpha=1;
    });
    if(zoom){
      const hook=hooks[index];
      const where={
        left:hook.left+(center.left-hook.left)*zoom,
        top:hook.top+(center.top-hook.top)*zoom,
        size:hook.size+(center.size-hook.size)*zoom,
      };
      ctx.save();
      ctx.shadowColor='rgba(2,14,27,'+zoom*.75+')';
      ctx.shadowBlur=26*zoom;
      framePhoto(ctx,photos[index],rim,where,.042*Math.sin(time*1.65+index*2)*(1-zoom));
      ctx.restore();
    }
    ctx.drawImage(text,0,0);
  }
  return {
    layout,paint,
    inscription(words,show=false){
      spot=-1;lightsOnly=show;
      if(inscription!==words){tree.inscription(words);inscription=words;}
      paint(0);
    },
    collapse(){spot=-1;paint(0);},
    write(fields,selected){
      photos=selected;spot=-1;
      ink.clearRect(0,0,canvas.width,canvas.height);
      lettering(ink,fields,vertical);
      paint(0);
    },
    grab(x,y){
      if(lightsOnly)return;
      const near=hook=>Math.hypot(hook.left-x,hook.top+.576*hook.size-y)<.48*hook.size;
      if(spot!==-1&&!near(center)){spot=-1;paint(0);return;}
      const index=spot!==-1?spot:photos.findIndex((_,i)=>near(hooks[i]));
      const target=photos[index];
      if(!target)return;
      const {x:startX,y:startY,side,photo}=target;
      const ratio=side/(.74*(spot===index?center:hooks[index]).size);
      return {
        tap(){spot=spot===index?-1:index;paint(0);},
        move(dx,dy){
          target.x=clamp(startX-dx*ratio,photo.width-side);
          target.y=clamp(startY-dy*ratio,photo.height-side);
          paint(0);
        },
      };
    },
    dispose(){for(const layer of layers)layer.width=layer.height=1;},
  };
}
