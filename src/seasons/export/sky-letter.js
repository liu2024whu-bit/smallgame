import {filmBearing} from '../sky/turn.js';
import {daylight} from '../sky/daylight.js';
import {brushFor} from '../sky/title.js';
import {eveningTone,frameFor} from '../sky/view.js';
import {renderSky} from '../sky/draw.js';
import {materials,landscape} from '../sky/print.js';
import {pigmentsReady} from '../gallery/atmosphere.js';
import {faces,fonts,linesFor,composeFor,fontsReady} from '../printing.js';
import {occasion} from '../catalog.js';
import {lightVerse} from '../sky/verses.js';
import {drawPhotoMount} from '../photos/layout.js';

const {min,max,round,ceil}=Math;
const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});

// Layout is in typographic units, independent of pixel ratio or export size.
// For a very long message the night sky can grow above the low horizon.
// There is no hard line limit, including explicit breaks and blank lines.
export function inscription(card,wide,measure,pictures=[],scroll=false){
  const item=occasion(card.id),title=card.title.trim()||item.name;
  const heading=title===lightVerse(item).title||title===item.name;
  const maxWidth=wide?734:852;
  const photos=pictures.length?(pictures.length>3?286:184):0;
  const limit=wide?856:816;
  const text=card.note.trim().replace(/\n{3,}/g,'\n\n');
  const upper=wide?108:132;
  const head=max(54,min(upper,maxWidth/max(1,[...title].length)*.98));
  let size=wide?45:51,rows,height;
  for(;;size-=2){
    let y=head*1.42;
    rows=[];
    const write=(line,align,step)=>{
      rows.push({line,align,y:y+size/2});
      y+=size*step;
    };
    if(card.to.trim())write(card.to.trim(),'left',1.93);
    if(text){
      const lines=linesFor(text,s=>measure(s,size),maxWidth);
      for(const line of lines)write(line,'body',line?1.69:.72);
    }
    if(card.from.trim()){
      y+=size*.29;
      write(card.from.trim(),'right',1.41);
    }
    height=y+photos;
    if(height<=limit||size<=33)break;
  }
  if(wide&&!scroll&&height>943)return {...inscription(card,false,measure,pictures),extended:true};
  const overflow=wide?0:max(0,ceil(height-limit));
  const cx=wide?485:540,top=wide?(1080-height)/2:92+(limit+overflow-height)*.51;
  const longest=max(0,...rows.map(row=>measure(row.line,size)));
  const half=min(maxWidth,max(longest,rows.some(row=>row.align!=='body')?maxWidth*.73:0))/2;
  for(const row of rows){
    row.x=cx+(row.align==='right'?half:-half);
    row.y+=top;
  }
  const mounts=pictures.map(({x,y,radius})=>({x:cx+(x-360)*.72,y:top+height-photos+(y+6)*.69,radius:radius*.69}));
  return {wide,width:wide?1920:1080,height:wide?1080:1920+overflow,cx,top,title,heading,head,
    size,rows,maxWidth,mounts,extra:overflow,extent:height};
}

function viewFor(plan){
  const {height,width,wide,extra}=plan;
  if(wide)return {x:width*.728,y:height*.513,size:height*.875,tall:false};
  return {x:width/2,y:extra+1402,size:984,tall:true};
}

function pen(ctx,card,plan,ink,photos){
  const {top,head,title,maxWidth,heading,cx,size,mounts,rows}=plan;
  ctx.save();
  const day=daylight(card);
  ctx.shadowColor=day?'#fff9eac9':'#090d28b3';ctx.shadowBlur=9*ctx.getTransform().a;
  ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.fillStyle=day?.ink??'#fff5d9';
  const y=top+head*.52;
  if(ink?.img&&!day){
    const width=min(head*5.13,maxWidth),h=width*ink.crop[3]/ink.crop[2];
    ctx.drawImage(ink.img,...ink.crop,cx-width/2,y-h/2,width,h);
  }else{
    ctx.font=head+'px '+(heading?fonts.title:faces[card.face||0]);
    ctx.fillText(title,cx,y,maxWidth);
  }
  ctx.font=size+'px '+faces[card.face||0];
  for(const row of rows){
    ctx.textAlign=row.align==='right'?'right':'left';
    ctx.fillStyle=row.align==='body'?(day?.ink??'#fff9ea'):(day?.seal??'#ffdda9');
    ctx.fillText(row.line,row.x,row.y,maxWidth);
  }
  ctx.restore();
  for(const [i,p] of mounts.entries())drawPhotoMount(ctx,p,photos[i],card);
}

export function measureLetter(card,wide,count,scroll=false){
  const ctx=canvas(1,1).getContext('2d');
  const {photoArea,pictures}=composeFor(card,true,count);
  return inscription(card,wide,(text,size)=>{
    ctx.font=size+'px '+faces[card.face||0];return ctx.measureText(text).width;
  },pictures.map(p=>({...p,y:p.y-photoArea.y})),scroll);
}
function shade(ctx,w,h,view,card){
  const ink=daylight(card)?.paper??eveningTone(card)[0],wide=!view.tall;
  const wash=wide?ctx.createLinearGradient(0,0,w*.56,0):ctx.createLinearGradient(0,0,0,view.y-.19*view.size);
  wash.addColorStop(0,ink+'72');wash.addColorStop(.54,ink+'69');
  wash.addColorStop(.81,ink+'4a');wash.addColorStop(1,ink+'00');
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
}
function camera(plan,scale){
  const {x,y,size,tall}=viewFor(plan);
  return {x:x*scale,y:y*scale,size:size*scale,tall};
}
export async function skyPrint(card,photos,edge,wide=false,plain=false){
  const [stock,atlas,ink]=await Promise.all([materials(card),pigmentsReady(),brushFor(card.title.trim()),fontsReady()]);
  const plan=plain?null:measureLetter(card,wide,photos.length);
  const {width,height}=plan||(wide?{width:1920,height:1080}:{width:1080,height:1920});
  const scale=edge/max(width,height),w=round(width*scale),h=round(height*scale);
  const out=canvas(w,h),ctx=out.getContext('2d',{alpha:false});
  const view=plain?frameFor(w,h,false,true):camera(plan,scale);
  const props=landscape(ctx,w,h,card,stock,view);
  renderSky(ctx,w,h,card,3.6,{...props,photos,atlas,print:plain});
  if(plan){
    shade(ctx,w,h,view,card);
    ctx.scale(scale,scale);
    pen(ctx,card,plan,ink,photos);
  }
  return out;
}

// The film keeps the same horizon and painted subject. Only the ink moves
// when a letter is longer than the space above the desk or beside the river.
export async function letterFilm(card,photos,{edge,wide,intro,style},signal){
  const plain=style==='view';
  const [stock,atlas,ink]=await Promise.all([materials(card),pigmentsReady(),brushFor(card.title.trim()),fontsReady()]);
  if(signal?.aborted)throw signal.reason;
  const scale=edge/1920,w=wide?edge:edge*9/16,h=wide?edge*9/16:edge;
  const plan=plain?null:measureLetter(card,wide,photos.length,true);
  const film=canvas(w,h),ctx=film.getContext('2d',{alpha:false});
  const base=canvas(w,h),back=base.getContext('2d',{alpha:false});
  const view=plain?frameFor(w,h,false,true):camera({wide,width:w/scale,height:h/scale,extra:0},scale);
  const props=landscape(back,w,h,card,stock,view);
  const area=wide?944:955,margin=wide?67:56;
  const travel=plan?max(0,plan.extent-area+38):0;
  const lead=intro?2.93:.36,duration=lead+max(6.45,card.tune?9:0,travel/112+4.6);
  function draw(_,t){
    ctx.drawImage(base,0,0);
    const bearing=filmBearing(card,t,lead);
    renderSky(ctx,w,h,card,t+(intro?0:3.6),{...props,bearing,photos,atlas,print:plain,beat:t-lead+.23});
    if(!plan||t<lead-.24)return;
    const progress=min(1,max(0,(t-lead-1.9)/(duration-lead-3.8)));
    const appear=min(1,(t-lead+.24)/.96);
    ctx.save();
    ctx.globalAlpha=appear;shade(ctx,w,h,view,card);
    ctx.scale(scale,scale);
    ctx.beginPath();ctx.rect(0,margin,w/scale,area);ctx.clip();
    ctx.translate(0,margin+(area-min(area-38,plan.extent))/2-plan.top-travel*progress+(1-appear)*18);
    pen(ctx,card,plan,ink,photos);
    ctx.restore();
  }
  return {film,draw,duration,dispose(){film.width=base.width=1;}};
}
