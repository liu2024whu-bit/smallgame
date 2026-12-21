import { HEADINGS, TINTS, ALBUMS } from './stationery.js';
import { printScene } from './print.js';
import { loadOrnaments } from './ornaments.js';
import { createTree } from './tree.js';
import { hangPhotos, pose, hitPhoto } from './lockets.js';
import { CAROL_BEAT } from './sound.js';
import { winterArt } from './sky-paper.js';
import { createSky } from './sky.js';
import { INKS, SCENES } from './looks.js';
import { brushFont, prepareInk } from './lettering.js';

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

export async function albumPhotos(id){
  return Promise.all(ALBUMS[id].map(async name=>{
    const photo=await image('assets/scenes/'+name+'.webp');
    // Compose for the circular locket. Each crop follows the painted subject,
    // from the sleeping puppy to the snowman at the very edge of the lake.
    const [u,v,zoom]={
      entry:[.40,.72,.45],desk:[.74,.50,.53],window:[.51,.49,.52],
      'christmas-shore':[.114,.831,.27],'christmas-birch':[.126,.782,.38],
      'christmas-cottage':[.134,.758,.46],
      'birthday-chocolate-table':[.695,.613,.28],
      'party-preparation-table':[.54,.148,.29],birthday:[.492,.596,.32],
    }[name]||[.5,.5,1];
    const side=Math.min(photo.width,photo.height)*zoom;
    return {photo,side,x:clamp(u*photo.width-side/2,photo.width-side),y:clamp(v*photo.height-side/2,photo.height-side)};
  }));
}

// Decode locally, retaining only the cropped-down bitmap, never the source or its metadata.
export async function readPhoto(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16*1024*1024)
    throw Error('可以换一张 16 MB 以内的 JPG、PNG 或 WebP 图片。');
  const url=URL.createObjectURL(file);
  try {
    const img=await image(url);
    const factor=Math.min(1,1440/Math.min(img.naturalWidth,img.naturalHeight),3400/Math.max(img.naturalWidth,img.naturalHeight));
    const photo=document.createElement('canvas');
    photo.width=Math.max(1,Math.round(img.naturalWidth*factor));
    photo.height=Math.max(1,Math.round(img.naturalHeight*factor));
    const context=photo.getContext('2d');
    context.imageSmoothingQuality='high';
    context.drawImage(img,0,0,photo.width,photo.height);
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

function lettering(ctx,{recipient,wish,signature,tint=0,heading:style=0,face=0},vertical,look,reveal=1){
  const [title,script]=HEADINGS[style];
  const accent=TINTS[tint]||INKS[look.palette];
  const familyNote=[pen,serif,'"PingFang SC","Microsoft YaHei",sans-serif'][face];
  // Keep the greeting clear of the tallest birches and the snowman.
  const framed=look.scene!==0&&!vertical;
  const x=vertical?540:framed?697:605,y=vertical?210:153;
  const width=vertical?890:framed?500:715;
  const titleWidth=framed?580:width;
  ctx.save();
  // Keep snow and passing lights behind the ink, not on the strokes.
  const wash=ctx.createRadialGradient(x,y+125,20,x,y+125,vertical?630:520);
  wash.addColorStop(0,'#112b4770');wash.addColorStop(.58,'#112b473b');wash.addColorStop(1,'#112b4700');
  // The backing store may be smaller than the logical card on phones.
  // Fill in design coordinates so the wash doesn't stop halfway across.
  ctx.fillStyle=wash;ctx.fillRect(0,0,vertical?1080:1920,vertical?1920:1080);
  ctx.textAlign='center';
  ctx.shadowColor='#04132c';ctx.shadowBlur=12*ctx.getTransform().a;
  ctx.fillStyle=accent;
  ctx.font=(vertical?78:66)+'px WinterScript,Georgia,serif';
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.045);
  ctx.fillText(script,0,0,titleWidth*.8);
  ctx.restore();
  const heading=recipient?'给 '+recipient:title;
  const family=face?familyNote:recipient?serif:brushFont(heading);
  const limit=recipient?88:vertical?126:114;
  ctx.font=limit+'px '+family;
  const sizeHeading=Math.min(limit,Math.floor(limit*titleWidth/ctx.measureText(heading).width));
  ctx.font=sizeHeading+'px '+family;
  ctx.fillStyle='#fff6e1';
  ctx.fillText(heading,x,y+98+sizeHeading*.33,titleWidth);
  ctx.globalAlpha*=reveal;
  let size=vertical?55:43,lines;
  const height=vertical?245:198;
  do {
    ctx.font=size+'px '+familyNote;
    lines=wrap(ctx,wish,width);
    if(size<=26||lines.length*size*1.48<=height)break;
    size-=1;
  } while(true);
  let baseline=y+(vertical?179:161);
  for(const line of lines){
    baseline+=size*1.48;
    ctx.fillText(line,x,baseline,width+22);
  }
  if(signature){
    ctx.fillStyle=accent;
    ctx.font='37px '+familyNote;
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
  if(rim)ctx.drawImage(rim,-.492,0,1,1);
  ctx.restore();
}

// Coordinates stay in a 1920 × 1080 design space. All painters, including
// the light particles and the ink, render at the chosen backing resolution.
// Only the tree, sky and pendants change each frame.
export async function cardArt(canvas,look,angle,{reader=false}={}){
  let landscape,rim,skyPaper=[];
  const layers=Array.from({length:4},()=>document.createElement('canvas'));
  const [back,lights,sky,text]=layers;
  const tree=createTree(lights,null,{manual:true,moving:true});
  const night=createSky(sky,{manual:true});
  const ctx=canvas.getContext('2d',{alpha:false});
  const paper=back.getContext('2d'),ink=text.getContext('2d');
  let vertical,hooks,center,time=0,photos=[],spot=-1,lightsOnly=false,inscription;
  const lift=[0,0,0],detail=[0,0,0];
  let chosen=-1,close=false,lens=null,poses=[];
  function arrange(){
    const span=vertical?1008:925;
    hooks=hangPhotos(photos.length,center.left,center.top-.085*span,span,look.shape===1,{vertical});
  }
  function select(index){
    if(index===spot)return;
    spot=index;
    controls.crop?.(index);
  }
  let letteringProgress=0,tint=-1,ratio=1,writing;
  let reveal=1,opening=true;
  function typeset(){
    ink.clearRect(0,0,canvas.width/ratio,canvas.height/ratio);
    if(!writing)return;
    if(tint!==writing.tint){
      tint=writing.tint;
      tree.tint(tint);
    }
    lettering(ink,writing,vertical,look,ease(reveal));
  }
  const ease=n=>.5-.5*Math.cos(Math.PI*clamp(n,1));
  function layout(portrait,edge=1920){
    vertical=portrait;
    const w=vertical?1080:1920,h=vertical?1920:1080;
    ratio=edge/1920;
    for(const layer of [canvas,...layers]){
      layer.width=w*ratio;layer.height=h*ratio;
      if(layer!==canvas)layer.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    const span=vertical?1008:925;
    const cx=w*(vertical?.60:.71),top=h*(vertical?.969:.931)-.925*span;
    center={left:cx,top:top+.085*span,size:.76*span};
    tree.layout({left:cx-span/2,top,width:span,height:span},look,angle,w,h);
    night.layout(look.sky,w,h,look.wind,skyPaper);
    arrange();
    landscapeOn(paper,w,h);
    typeset();
  }
  function landscapeOn(paper,w,h,portrait=vertical){
    paper.fillStyle='#1c3658';
    paper.fillRect(0,0,w,h);
    if(!landscape)return;
    const width=w*(portrait?1.17:1),height=width*landscape.naturalHeight/landscape.naturalWidth;
    paper.drawImage(landscape,0,h-height,width,height);
    const fade=paper.createLinearGradient(0,h-height,0,h-height*.75);
    fade.addColorStop(0,'#1c3658');fade.addColorStop(1,'#1c365800');
    paper.fillStyle=fade;
    paper.fillRect(0,h-height-1,w,height*.26);
  }
  function drawPendants(delta,words){
    const step=delta/.33;
    poses=hooks.map((hook,i)=>{
      const active=i===chosen;
      lift[i]=clamp(lift[i]+(active?step:-step),1);
      detail[i]=clamp(detail[i]+(active&&close?step:-step),1);
      return pose(hook,center,ease(lift[i]),ease(detail[i]),.042*Math.sin(time*1.65+i*2));
    });
    const focus=Math.max(...detail);
    function draw(i){
      const at=poses[i];
      ctx.globalAlpha=(1-ease(words*2))*(1-ease(focus-detail[i]));
      if(!ctx.globalAlpha)return;
      ctx.save();
      ctx.shadowColor='#02132173';
      ctx.shadowOffsetY=ratio*(4+5*lift[i]);
      ctx.shadowBlur=ratio*(8+14*lift[i]);
      let source=photos[i];
      if(lens&&i===chosen){
        const {x,y,side,photo}=source;
        // Zoom around the pressed point inside the round crop. Even near
        // the edge, the sampled circle stays inside the sender's glass.
        const zoom=Math.max(1,Math.min(3.5,side/(.74*at.size*ratio)*1.5));
        const inset=side*(1-1/zoom);
        source={photo,side:side/zoom,x:x+inset*(.5+lens.x),y:y+inset*(.5+lens.y)};
      }
      framePhoto(ctx,source,rim,at,at.angle);
      ctx.restore();
    }
    const front=chosen<0?detail.indexOf(focus):chosen;
    poses.forEach((_,i)=>{if(i!==front)draw(i);});
    if(poses[front])draw(front);
  }
  function studioPendants(elapsed,formed,words){
    const duration=(greeting-grown)/Math.max(1,photos.length);
    const phase=(elapsed-grown)/duration;
    const index=elapsed<0?spot:Math.floor(phase);
    const zoom=index<0||index>=photos.length?0:elapsed<0?1:ease((phase-index)*3.9)*ease((1-phase+index)*3.9);
    photos.forEach((photo,i)=>{
      if(i===index&&zoom)return;
      ctx.globalAlpha=ease((formed-.77+i*.12)/.23)*(1-ease(words*2))*(1-zoom);
      if(ctx.globalAlpha)framePhoto(ctx,photo,rim,hooks[i],.042*Math.sin(time*1.65+i*2));
      ctx.globalAlpha=1;
    });
    if(zoom){
      const hook=hooks[index];
      const swing=.042*Math.sin(time*1.65+index*2);
      const where=elapsed<0?center:pose(hook,center,zoom,zoom,swing);
      ctx.save();
      ctx.shadowColor='rgba(2,14,27,'+zoom*.75+')';
      ctx.shadowBlur=26*zoom*ratio;
      framePhoto(ctx,photos[index],rim,where,where.angle||0);
      ctx.restore();
    }
  }
  // Six beats to light the tree, then fourteen for the pictures or heart.
  const grown=6*CAROL_BEAT, greeting=20*CAROL_BEAT;
  function paint(delta,elapsed=-1){
    time+=delta;
    if(reveal!==Number(opening)){
      reveal=clamp(reveal+delta*(opening?1:-1)/.93,1);
      typeset();
    }
    if(elapsed<0)letteringProgress=clamp(letteringProgress+delta*(lightsOnly?1:-1)/1.12,1);
    const formed=elapsed<0?1:clamp(elapsed/grown,1);
    const words=elapsed<0?ease(letteringProgress):ease((elapsed-greeting)/1.14)*ease((9.52-elapsed)/1.14);
    const pulse=!photos.length&&elapsed>=grown&&elapsed<greeting
      ?(elapsed-grown)*4.6/(greeting-grown):-1;
    tree.paint(delta,words,pulse,formed,elapsed);
    if(look.sky)night.paint(delta,words,elapsed);
    ctx.drawImage(back,0,0);
    ctx.drawImage(sky,0,0);
    ctx.drawImage(lights,0,0);
    ctx.save();
    ctx.scale(ratio,ratio);
    if(reader)drawPendants(delta,words);
    else studioPendants(elapsed,formed,words);
    ctx.restore();
    ctx.drawImage(text,0,0);
  }
  function prepareLights(words){
    if(inscription!==words){tree.inscription(words);inscription=words;}
  }
  const controls={
    layout,paint,
    view(index,zoom,animate){
      chosen=index;close=zoom;lens=null;
      if(!animate){
        lift.fill(0);detail.fill(0);
        if(index>=0){lift[index]=1;detail[index]=Number(zoom);}
      }
      paint(0);
    },
    pick(x,y,padding){
      return hitPhoto(poses,chosen,x/ratio,y/ratio,padding/ratio);
    },
    magnify(x,y,queued=false){
      lens=null;
      if(x!=null&&detail[chosen]===1){
        const {left,top,size}=poses[chosen];
        const u=(x/ratio-left)/size,v=(y/ratio-top)/size-.576;
        const length=Math.max(.74,Math.hypot(u,v)*.74/.366);
        lens={x:u/length,y:v/length};
      }
      if(!queued)paint(0);
    },
    get angle(){return tree.angle;},
    reveal(show,animate){
      opening=show;
      if(!animate){reveal=Number(show);typeset();}
    },
    letterLights(words){
      prepareLights(words);
      return {treeX:center.left*ratio/canvas.width,treeY:center.top*ratio/canvas.height,trails:tree.trails()};
    },
    print(edge,fields,glowing=lightsOnly){
      const w=canvas.width/ratio,h=canvas.height/ratio;
      const lights=ctx=>tree.print(ctx,Number(glowing));
      return printScene(w,h,edge,p=>landscapeOn(p,w,h),[layer=>night.print(layer,Number(glowing)),lights],p=>{
        if(!glowing)photos.forEach((photo,i)=>framePhoto(p,photo,rim,hooks[i],.042*Math.sin(time*1.65+i*2)));
        lettering(p,fields,vertical,look);
      });
    },
    // A branch-to-base view for the envelope. The mail scene supplies the
    // sky, so the snow and lights have no rectangular photograph behind them.
    preview(){
      const sprig=document.createElement('canvas'),span=vertical?1008:925;
      sprig.width=sprig.height=768;
      const brush=sprig.getContext('2d');
      brush.scale(768/span,768/span);
      brush.translate(span/2-center.left,.085*span-center.top);
      brush.save();
      tree.print(brush,0);
      brush.restore();
      photos.forEach((photo,i)=>framePhoto(brush,photo,rim,hooks[i],.042*Math.sin(time*1.65+i*2)));
      return sprig;
    },
    // One continuous portrait, including when the editor is landscape.
    // Reproject the lit tree at the same angle without resizing the editor.
    photoLetter(fields,compact=false){
      const w=1080,h=1920,span=1176,cx=600,top=766;
      const factor=span/(vertical?1008:925);
      const mounts=hangPhotos(photos.length,cx,top,span,look.shape===1,{print:true});
      const skyLayer=p=>{
        if(!vertical){
          p.translate(w*.5,0);
          p.scale(h/w,h/w);
          p.translate(-h*.5,0);
        }
        night.print(p,0);
      };
      const branches=p=>{
        p.save();
        p.translate(cx,top+.085*span);
        p.scale(factor,factor);
        p.translate(-center.left,-center.top);
        tree.print(p,0);
        p.restore();
        // Feather the falling flakes at the upper edge of a landscape view.
        if(!vertical){
          const snow=p.createLinearGradient(0,480,0,top);
          snow.addColorStop(0,'transparent');snow.addColorStop(1,'black');
          p.globalCompositeOperation='destination-in';
          p.fillStyle=snow;p.fillRect(0,0,w,h);
        }
      };
      return printScene(w,h,compact?2560:3840,p=>landscapeOn(p,w,h,true),[skyLayer,branches],p=>{
        photos.forEach((photo,i)=>framePhoto(p,photo,rim,mounts[i],.024*Math.sin(time*1.65+i*2)));
        lettering(p,fields,true,look);
      });
    },
    inscription(words,show=false,animate=false){
      select(-1);
      lightsOnly=show;
      if(!animate)letteringProgress=Number(show);
      prepareLights(words);
      paint(0);
    },
    collapse(){
      select(-1);
      // Saving during a transition should always give the selected, fully settled frame.
      letteringProgress=Number(lightsOnly);
      paint(0);
    },
    write(fields,selected){
      // Imports decode one by one while the last composition keeps playing.
      // Publish the photo list and its attachment points together.
      photos=selected.slice();select(-1);arrange();
      writing=fields;
      tree.tune(fields.tune??0);
      typeset();
      paint(0);
    },
    get enlarged(){return spot!==-1;},
    focusPhoto(index){
      if(!photos[index])return;
      select(index);paint(0);
    },
    done(){select(-1);paint(0);},
    zoom(amount){
      const target=photos[spot];
      if(!target)return;
      const {photo,side,x,y}=target;
      const next=Math.min(photo.width,photo.height)/amount;
      target.x=clamp(x+(side-next)/2,photo.width-next);
      target.y=clamp(y+(side-next)/2,photo.height-next);
      target.side=next;
      paint(0);
    },
    grab(x,y){
      x/=ratio;y/=ratio;
      if(lightsOnly||letteringProgress>0)return;
      const padding=22*canvas.width/(Math.max(1,canvas.clientWidth)*ratio);
      const points=hooks.map((h,i)=>({...h,angle:.042*Math.sin(time*1.65+i*2)}));
      if(spot>=0&&hitPhoto([{...center,angle:0}],0,x,y,0)<0){select(-1);paint(0);return;}
      const index=spot!==-1?spot:hitPhoto(points,-1,x,y,padding);
      const target=photos[index];
      if(!target)return;
      const {x:startX,y:startY,side,photo}=target;
      const pixels=side/(ratio*.74*(spot===index?center:hooks[index]).size);
      return {
        index,
        tap(){select(spot===index?-1:index);paint(0);},
        move(dx,dy){
          target.x=clamp(startX-dx*pixels,photo.width-side);
          target.y=clamp(startY-dy*pixels,photo.height-side);
          paint(0);
        },
      };
    },
    dispose(){select(-1);for(const layer of layers)layer.width=layer.height=1;},
  };
  // A decrypted letter is already playable with the particle tree. Let the
  // local paper, branches and ink arrive independently on a slow connection.
  function update(task,redraw){
    return task.then(()=>{
      if(!reader||!center)return;
      redraw?.(vertical?1080:1920,vertical?1920:1080);
      paint(0);
    });
  }
  const art=[
    update(image(SCENES[look.scene]).then(img=>{landscape=img;}),(w,h)=>landscapeOn(paper,w,h)),
    update(image('assets/illustrations/christmas-locket.webp').then(img=>{rim=mountOnNight(img);})),
    update(winterArt(look.sky).then(images=>{skyPaper=images;}),(w,h)=>night.layout(look.sky,w,h,look.wind,skyPaper)),
    update(prepareInk(),typeset),update(loadOrnaments()),
  ];
  if(reader){
    let timer;
    const ready=Promise.allSettled(art);
    await Promise.race([ready,new Promise(resolve=>{timer=setTimeout(resolve,280);})]);
    clearTimeout(timer);
  }else await Promise.all(art);
  return controls;
}
