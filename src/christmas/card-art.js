import { HEADINGS, TINTS, ALBUMS, yearCard } from './stationery.js';
import { printScene } from './print.js';
import { isFestival,festivalArt } from './festival.js';
import { loadOrnaments } from './ornaments.js';
import { createTree } from './tree.js';
import { pose, hitPhoto, closeup, glass, photoSpan, rimRadius, unturn } from './lockets.js';
import { CAROL_BEAT } from './sound.js';
import {paintSparks} from './spark-score.js';
import { countdown } from './midnight.js';
import { winterArt } from './sky-paper.js';
import { createSky } from './sky.js';
import { INKS, landscapeFor } from './looks.js';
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

export async function albumPhotos(id,ids=ALBUMS[id].map((_,i)=>(id-1)*3+i+1)){
  return Promise.all(ids.map(async artId=>{
    const name=ALBUMS.flat()[artId-1];
    const scene=ALBUMS[4].includes(name)?'christmas-river':name;
    const photo=await image('assets/scenes/'+scene+'.webp');
    // Compose for the circular locket. Each crop follows the painted subject,
    // from the sleeping puppy to the snowman at the very edge of the lake.
    const [u,v,zoom]={
      entry:[.40,.72,.45],desk:[.74,.50,.53],window:[.51,.49,.52],
      'christmas-shore':[.114,.831,.27],'christmas-birch':[.126,.782,.38],
      'christmas-cottage':[.134,.758,.46],
      lamb:[.114,.837,.30],plum:[.056,.693,.194],bridge:[.923,.825,.218],
      'birthday-chocolate-table':[.695,.613,.28],
      'party-preparation-table':[.54,.148,.29],birthday:[.492,.596,.32],
    }[name]||[.5,.5,1];
    const side=Math.min(photo.width,photo.height)*zoom;
    return {artId,photo,side,x:clamp(u*photo.width-side/2,photo.width-side),y:clamp(v*photo.height-side/2,photo.height-side)};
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

const unitsOf=text=>segmenter?Array.from(segmenter.segment(text),s=>s.segment):Array.from(text);
function wrap(ctx,message,width){
  const lines=[];
  for(const paragraph of message.split(/\n+/)){
    const start=lines.length,units=unitsOf(paragraph);
    let line='';
    for(const c of units){
      if(line&&ctx.measureText(line+c).width>width&&!/^[，。！？、,.!?”」]$/.test(c)){
        lines.push(line);
        line='';
      }
      line+=c;
    }
    if(line.trim()){
      // Avoid an isolated syllable at the end of a wrapped line. Keep
      // explicit line breaks, paired punctuation and emoji together.
      if(lines.length>start&&Array.from(line.replace(/[，。！？、,.!?”」\s]/g,'')).length<=2){
        const last=lines.pop();
        const both=last+line;
        const balanced=unitsOf(both);
        let best=Infinity,cut=0;
        for(let i=1;i<balanced.length;i++){
          if(/^[，。！？、,.!?”」：；）\s]/.test(balanced[i])||/[「“（]$/.test(balanced[i-1]))continue;
          const a=balanced.slice(0,i).join(''),b=balanced.slice(i).join('');
          const wa=ctx.measureText(a).width,wb=ctx.measureText(b).width;
          if(Math.max(wa,wb)>width+22)continue;
          const score=Math.abs(wa-wb)+(/[，、。！？,.!?\s]$/.test(a)?0:width*.38);
          if(score<best){best=score;cut=i;}
        }
        lines.push(cut?balanced.slice(0,cut).join('').trim():last);
        if(cut)line=balanced.slice(cut).join('');
      }
      lines.push(line.trim());
    }
  }
  return lines;
}

function lettering(ctx,{recipient,wish,signature,tint=0,heading:style=0,face=0},vertical,look,reveal=1){
  const [title,script]=HEADINGS[style];
  const accent=TINTS[tint]||INKS[look.palette];
  const familyNote=[pen,serif,'"PingFang SC","Microsoft YaHei",sans-serif'][face];
  // Keep the greeting clear of the tallest birches and the snowman.
  const framed=look.scene!==0&&!vertical;
  const x=vertical?540:isFestival(look.shape)?617:framed?697:605,y=vertical?210:153;
  const width=vertical?890:isFestival(look.shape)?620:framed?500:715;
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
  ctx.font=(vertical?54:42)+'px WinterPen,KaiTi,serif';
  ctx.fillText(script,x,y,titleWidth*.8);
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

function orientGlass(ctx,hook){
  ctx.rotate(hook.angle??0);
  ctx.transform(hook.flat??1,hook.tilt??0,0,1,0,0);
}

function framePhoto(ctx,{photo,x,y,side},rim,hook,opening=0){
  const {left,top,size}=hook;
  const alpha=hook.opacity??1;
  if(!alpha)return;
  ctx.save();
  ctx.globalAlpha*=alpha;
  ctx.translate(left,top);
  ctx.scale(size,size);
  orientGlass(ctx,hook);
  // The ribbon recedes as the pendant opens. Keep the original circular crop.
  if(opening){
    ctx.beginPath();
    ctx.arc(0,.576,.59-(.59-rimRadius)*opening,0,Math.PI*2);
    ctx.clip();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(0,.576,glass,0,2*Math.PI);
  ctx.clip();
  ctx.fillStyle='#fff3d9';
  const dx=-photoSpan/2,dy=.576+dx;
  ctx.fillRect(dx,dy,photoSpan,photoSpan);
  ctx.drawImage(photo,x,y,side,side,dx,dy,photoSpan,photoSpan);
  ctx.restore();
  if(rim)ctx.drawImage(rim,-.492,0,1,1);
  ctx.restore();
}

// Cache the glass and rim as one piece. Only a small, shared tile needs
// a mask, never the whole stage. The open viewer uses the original crop.
function hangingPictures(photos,rim){
  const stamps=[];
  let tile;
  function hang(ctx,at,plate){
    ctx.save();
    orientGlass(ctx,at);
    ctx.drawImage(plate,-.5,0,1,1);
    // A little shade falls across the far edge of the glass. Keep the
    // centre clear when a picture faces the viewer.
    const side=at.side;
    if(Math.abs(side)>.08){
      ctx.beginPath();
      ctx.arc(0,.576,glass,0,2*Math.PI);
      const shade=ctx.createLinearGradient(-.366*Math.sign(side),0,.366*Math.sign(side),0);
      shade.addColorStop(0,'#fff3cb30');
      shade.addColorStop(.4,'#112c4820');
      shade.addColorStop(1,'#12234798');
      ctx.globalAlpha*=side*side*.82;
      ctx.fillStyle=shade;
      ctx.fill();
    }
    ctx.restore();
  }
  return (ctx,hooks,skip=-1,fade=()=>1,marked=-1)=>{
    const order=hooks.map((_,i)=>i).sort((a,b)=>hooks[a].depth-hooks[b].depth);
    for(const i of order){
      const at=hooks[i];
      if(i===skip||!at.opacity)continue;
      const {x,y,side}=photos[i];
      let stamp=stamps[i];
      const n=at.size*ctx.getTransform().a>190?384:192;
      if(!stamp||stamp.x!==x||stamp.y!==y||stamp.side!==side||stamp.plate.width<n){
        const plate=document.createElement('canvas');
        plate.width=plate.height=n;
        framePhoto(plate.getContext('2d'),photos[i],rim,{left:n/2,top:0,size:n});
        stamp=stamps[i]={x,y,side,plate};
      }
      ctx.save();
      ctx.globalAlpha*=at.opacity*fade(i);
      ctx.translate(at.left,at.top);
      ctx.scale(at.size,at.size);
      if(marked===i){
        const light=ctx.createRadialGradient(0,.57,.33,0,.57,1);
        light.addColorStop(0,'#ffe090c9');light.addColorStop(.47,'#ffcb765e');light.addColorStop(1,'#ffc96400');
        ctx.fillStyle=light;
        ctx.fillRect(-1,-.43,2,2);
      }
      if(!at.fringe||marked===i)hang(ctx,at,stamp.plate);
      else{
        tile??=document.createElement('canvas').getContext('2d');
        if(tile.canvas.width<1.5*n||tile.canvas.height<1.25*n){
          tile.canvas.width=1.5*n;tile.canvas.height=1.25*n;
        }
        tile.save();
        tile.clearRect(0,0,1.5*n,1.25*n);
        tile.setTransform(n,0,0,n,.75*n,.125*n);
        hang(tile,at,stamp.plate);
        at.fringe(tile);
        tile.restore();
        ctx.drawImage(tile.canvas,0,0,1.5*n,1.25*n,-.75,-.125,1.5,1.25);
      }
      ctx.restore();
    }
  };
}

// Coordinates stay in a 1920 × 1080 design space. All painters, including
// the light particles and the ink, render at the chosen backing resolution.
// Only the tree, sky and pendants change each frame.
export async function cardArt(canvas,look,angle,{reader=false,animateEditor=false}={}){
  let landscape,rim,skyPaper=[];
  const layers=Array.from({length:4},()=>document.createElement('canvas'));
  const [back,lights,sky,text]=layers;
  const tree=createTree(lights,null,{manual:true,moving:true});
  const night=createSky(sky,{manual:true});
  const ctx=canvas.getContext('2d',{alpha:false});
  const paper=back.getContext('2d'),ink=text.getContext('2d');
  let vertical,center,hanging,photos=[],marked=-1,spot=-1,lightsOnly=false,inscription;
  let chosen=-1,front=-1,previous=-1,focus=0,blend=1,lens=null,poses=[],large;
  function arrange(){
    hanging=hangingPictures(photos,rim);
    tree.decorate(photos.length,writing?.locketSize??2,null,undefined,writing?.mounts);
  }
  function select(index){
    if(index===spot)return;
    spot=index;
    controls.crop?.(index);
  }
  let letteringProgress=0,tint=-1,ratio=1,writing;
  let reveal=1,opening=true,midnight=-1,trial=null;
  function fireworks(context,fields,seconds=null,film=false){
    if(fields?.salvo)paintSparks(context,canvas.width/ratio,canvas.height/ratio,fields.salvo,seconds,film);
  }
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
    if(center)angle=tree.angle;
    vertical=portrait;
    const w=vertical?1080:1920,h=vertical?1920:1080;
    ratio=edge/1920;
    for(const layer of [canvas,...layers]){
      layer.width=w*ratio;layer.height=h*ratio;
      if(layer!==canvas)layer.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    const span=vertical?1008:925;
    const cx=w*(vertical?(isFestival(look.shape)?.54:.60):.71),top=h*(vertical?.969:.931)-.925*span;
    center={left:cx,top:top+.085*span,size:.76*span};
    large=closeup(w,h);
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
  function shade(amount){
    ctx.save();
    ctx.globalAlpha=amount*.59;
    ctx.fillStyle='#06142a';
    ctx.fillRect(0,0,canvas.width/ratio,canvas.height/ratio);
    ctx.restore();
  }
  function drawPendants(delta,words){
    focus=clamp(focus+(chosen<0?-1:1)*delta/.36,1);
    blend=clamp(blend+delta/.19,1);
    if(!focus&&chosen<0)front=-1;
    if(!focus||blend===1)previous=-1;
    const open=ease(focus);
    ctx.globalAlpha=1-ease(words*2);
    if(ctx.globalAlpha)hanging(ctx,poses,front);
    ctx.globalAlpha=1;
    if(front<0)return;
    shade(open);
    const hook=poses[front];
    const at={
      left:hook.left+(large.left-hook.left)*open,
      top:hook.top+(large.top-hook.top)*open,
      size:hook.size+(large.size-hook.size)*open,
      angle:hook.angle*(1-open),opacity:hook.opacity+(1-hook.opacity)*open,
      ...unturn(hook,open),
    };
    // Crossfade inside one mount when paging through photos. Only the
    // first and last tap should take the frame to and from the branch.
    if(previous>=0){
      framePhoto(ctx,photos[previous],rim,at,open);
      ctx.globalAlpha=ease(blend);
    }
    let source=photos[front];
    if(lens&&front===chosen){
      const {x,y,side,photo}=source;
      const half=(side-side/lens.zoom)/2,scale=side*glass/photoSpan;
      source={photo,side:side/lens.zoom,x:x+half+scale*lens.x,y:y+half+scale*lens.y};
    }
    framePhoto(ctx,source,rim,at,open);
  }
  function studioPendants(elapsed,formed,words,from,to){
    const duration=(to-from)/Math.max(1,photos.length);
    const phase=(elapsed-from)/duration;
    const index=elapsed<0?spot:Math.floor(phase);
    const zoom=index<0||index>=photos.length?0:elapsed<0?1:ease((phase-index)*3.9)*ease((1-phase+index)*3.9);
    ctx.globalAlpha=(1-ease(words*2))*(1-zoom);
    if(ctx.globalAlpha)hanging(ctx,poses,zoom?index:-1,i=>ease((formed-.77+i*.12)/.23),elapsed<0?(tree.lifted>=0?tree.lifted:marked):-1);
    ctx.globalAlpha=1;
    if(zoom){
      const hook=poses[index];
      const where=elapsed<0?large:pose(hook,center,zoom,hook.angle);
      if(elapsed<0)shade(1);
      else where.opacity=hook.opacity+(1-hook.opacity)*zoom;
      ctx.save();
      ctx.shadowColor='rgba(2,14,27,'+zoom*.75+')';
      ctx.shadowBlur=26*zoom*ratio;
      framePhoto(ctx,photos[index],rim,where,elapsed<0?1:0);
      ctx.restore();
    }
  }
  // Six beats to light the tree, then fourteen for the pictures or heart.
  const grown=6*CAROL_BEAT;
  function paint(delta,elapsed=-1){
    if(reveal!==Number(opening)){
      reveal=clamp(reveal+delta*(opening?1:-1)/.93,1);
      typeset();
    }
    if(elapsed<0)letteringProgress=clamp(letteringProgress+delta*(lightsOnly?1:-1)/1.12,1);
    const formed=elapsed<0?1:clamp(elapsed/grown,1);
    const newYear=writing&&yearCard(writing);
    const greeting=(newYear&&photos.length?24:20)*CAROL_BEAT;
    const words=elapsed<0?ease(letteringProgress):ease((elapsed-greeting)/1.14)*ease((9.52-elapsed)/1.14);
    const pulse=!newYear&&!photos.length&&elapsed>=grown&&elapsed<greeting
      ?(elapsed-grown)*4.6/(greeting-grown):-1;
    // The first three bars are the countdown. A photo gets the full
    // foreground only after the numbers have dissolved.
    const firstPhoto=newYear?countdown*4*CAROL_BEAT:grown;
    if(midnight>=countdown)midnight+=delta;
    const clock=elapsed>=0&&newYear?elapsed/(4*CAROL_BEAT):midnight;
    tree.paint(delta,words,pulse,formed,elapsed,clock);
    poses=tree.mounts;
    const counting=clock>=0&&clock<countdown;
    const custom=!!(newYear&&writing.salvo);
    if(look.sky||newYear||clock>=0)night.paint(delta,words,elapsed,clock,custom);
    if(custom&&(!reader||clock>=countdown)){
      const film=elapsed>=0;
      if(!reader&&!film&&trial!==null)trial+=delta;
      const seconds=film?elapsed-firstPhoto:reader?(readingStill?null:clock-countdown):trial;
      fireworks(sky.getContext('2d'),writing,seconds,film);
    }
    ctx.drawImage(back,0,0);
    ctx.drawImage(sky,0,0);
    ctx.drawImage(lights,0,0);
    const overlay=reader||spot>=0&&elapsed<0;
    if(overlay){
      ctx.save();
      ctx.globalAlpha=reader&&!counting?1-ease(focus*1.65)*(vertical?.48:1):0;
      ctx.drawImage(text,0,0);
      ctx.restore();
    }
    ctx.save();
    ctx.scale(ratio,ratio);
    if(reader)drawPendants(delta,words);
    else studioPendants(elapsed,formed,words,firstPhoto,greeting);
    ctx.restore();
    if(!overlay&&!counting)ctx.drawImage(text,0,0);
  }
  function prepareLights(words){
    if(inscription!==words){tree.inscription(words);inscription=words;}
  }
  let readingStill=false;
  const controls={
    midnight(value,still=false){midnight=value;readingStill=still;},
    fireworks(time){trial=time;paint(0);},
    layout,paint,fill:tree.fill,
    mark(index,bring=false){
      if(index===marked&&!bring)return;
      marked=index;
      tree.editingTree(index>=0);
      // Work a little closer on a small screen. The canvas remains the only
      // hit surface and uses its transformed bounds for every pointer.
      canvas.classList.toggle('placing',index>=0&&vertical);
      if(bring)tree.face(index,animateEditor);
      if(center&&marked>=0)paint(0);
    },
    view(index,animate){
      const turn=animate&&index>=0&&front>=0&&index!==front&&focus>.8;
      previous=turn?front:-1;
      blend=turn?0:1;
      chosen=index;
      if(reader){
        tree.editingTree(index>=0);
        if(index>=0)tree.face(index,animate);
      }
      if(index>=0)front=index;
      lens=null;
      if(!animate)focus=Number(index>=0);
      paint(0);
    },
    pick(x,y,padding){
      if(chosen>=0)return chosen;
      return hitPhoto(poses,-1,x/ratio,y/ratio,padding/ratio);
    },
    magnify(view,queued=false){
      lens=view.zoom>1?view:null;
      if(!queued)paint(0);
    },
    get angle(){return tree.angle;},
    attach(stage){
      const stamps=hanging;
      const paint=(ctx,hooks,lifted)=>stamps(ctx,hooks,-1,undefined,lifted);
      stage.decorate(photos.length,writing?.locketSize??1,photos.length?paint:null,tree.angle,writing?.mounts);
    },
    turn(dx,animate){
      tree.turn(-5*dx/((vertical?1008:925)*ratio),animate);
      // The preview clock already draws the next frame during animation.
      if(!animate)paint(0);
    },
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
      return printScene(w,h,edge,p=>landscapeOn(p,w,h),[layer=>{night.print(layer,Number(glowing));fireworks(layer,fields);},lights],p=>{
        if(!glowing)hanging(p,poses);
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
      hanging(brush,poses);
      return sprig;
    },
    // One continuous portrait, including when the editor is landscape.
    // Reproject the lit tree at the same angle without resizing the editor.
    photoLetter(fields,compact=false){
      const w=1080,h=1920,span=1176,cx=600,top=766;
      const factor=span/(vertical?1008:925);
      const mounts=poses.map(at=>({
        ...at,
        left:cx+factor*(at.left-center.left),top:top+.085*span+factor*(at.top-center.top),
        size:at.size*factor,
      }));
      const skyLayer=p=>{
        if(!vertical){
          p.translate(w*.5,0);
          p.scale(h/w,h/w);
          p.translate(-h*.5,0);
        }
        night.print(p,0);
        fireworks(p,fields);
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
        hanging(p,mounts);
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
      if(marked>=0)controls.crop?.(-1);
      select(-1);
      tree.compose();
      // Saving during a transition should always give the selected, fully settled frame.
      letteringProgress=Number(lightsOnly);
      paint(0);
    },
    write(fields,selected){
      // Imports decode one by one while the last composition keeps playing.
      // Publish the photo list and its attachment points together.
      const changed=photos.length!==selected.length||photos.some((p,i)=>p!==selected[i])||
        fields.locketSize!==writing?.locketSize||
        JSON.stringify(fields.mounts)!==JSON.stringify(writing?.mounts);
      photos=selected.slice();writing=fields;select(-1);
      if(changed)arrange();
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
    grab(x,y){
      x/=ratio;y/=ratio;
      if(lightsOnly||letteringProgress>0)return;
      const padding=20*canvas.width/(Math.max(1,canvas.getBoundingClientRect().width)*ratio);
      if(spot>=0&&hitPhoto([large],0,x,y,0)<0){select(-1);paint(0);return;}
      const index=spot!==-1?spot:hitPhoto(poses,-1,x,y,padding);
      const target=photos[index];
      if(!target)return;
      const hold=spot===-1?tree.gripPhoto(index):null;
      return {
        index,
        get hanging(){return !!hold;},
        release(cancel){return hold?.end(cancel);},
        tap(){select(spot===index?-1:index);paint(0);},
        move(dx,dy){hold.move(dx/ratio,dy/ratio);paint(0);},
      };
    },
    dispose(){select(-1);canvas.classList.remove('placing');for(const layer of layers)layer.width=layer.height=1;},
  };
  // A decrypted letter is already playable with the particle tree. Let the
  // local paper, branches and ink arrive independently on a slow connection.
  function update(task,redraw){
    return task.then(()=>{
      if(!reader||!center)return;
      arrange();
      redraw?.(vertical?1080:1920,vertical?1920:1080);
      paint(0);
    });
  }
  const art=[
    update(image(landscapeFor(look)).then(img=>{landscape=img;}),(w,h)=>landscapeOn(paper,w,h)),
    update(image('assets/illustrations/christmas-locket.webp').then(img=>{rim=mountOnNight(img);})),
    update(winterArt(look.sky).then(images=>{skyPaper=images;}),(w,h)=>night.layout(look.sky,w,h,look.wind,skyPaper)),
    update(prepareInk(),typeset),update(isFestival(look.shape)?festivalArt(look.shape):loadOrnaments()),
  ];
  if(reader){
    let timer;
    const ready=Promise.allSettled(art);
    await Promise.race([ready,new Promise(resolve=>{timer=setTimeout(resolve,280);})]);
    clearTimeout(timer);
  }else await Promise.all(art);
  return controls;
}
