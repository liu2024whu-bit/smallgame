import {arrangePhotos,drawPhotoMount} from './photos/layout.js';
import {printedPhotos} from './studio/design.js';
import {lightVerse} from './sky/verses.js';
import {occasion} from './catalog.js';
import {papers} from './letter.js';

export const faces=['SeasonNote, KaiTi, STKaiti, serif','STSong, SimSun, "Songti SC", serif','"PingFang SC", "Microsoft Yahei", sans-serif'];
export const fonts={body:'SeasonNote, KaiTi, STKaiti, serif',title:'PostTitle, KaiTi, STKaiti, serif'};
const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
const pieces=text=>graphemes?[...graphemes.segment(text)].map(p=>p.segment):[...text];
const close=/^[。，、？！；：…）】》」’”.,!?]/u,open=/[（【《「‘“]$/u;
export function linesFor(note,measure,limit){
  const result=[];
  for(const raw of note.split('\n')){
    const first=result.length;
    const glyphs=pieces(raw);
    let start=0,last=0;
    while(start<glyphs.length){
      // A single measurement handles most handwritten lines. Longer lines
      // keep a whole grapheme together and only measure potential breaks.
      const end=Math.min(glyphs.length,start+24);
      let lo=start+1,hi=end;
      if(measure(glyphs.slice(start,end).join(''))<=limit){
        if(end===glyphs.length||measure(glyphs.slice(start).join(''))<=limit)break;
        lo=end;hi=glyphs.length;
      }
      while(hi-lo>1){
        const middle=(lo+hi)>>1;
        if(measure(glyphs.slice(start,middle).join(''))<=limit)lo=middle;
        else hi=middle;
      }
      if(lo-start>1&&(close.test(glyphs[lo]||'')||open.test(glyphs[lo-1])))lo--;
      result.push(glyphs.slice(start,lo).join(''));
      last=start;start=lo;
    }
    if(start===glyphs.length&&start)continue;
    let row=glyphs.slice(start).join('');
    // Leave a few characters for the last line, without crossing a paragraph.
    if(result.length>first&&glyphs.length-start<=2&&start-last>6){
      let split=start-3;
      while(split>last&&close.test(glyphs[split]))split--;
      const tail=glyphs.slice(split).join('');
      if(measure(tail)<=limit){
        result[result.length-1]=glyphs.slice(last,split).join('');
        row=tail;
      }
    }
    result.push(row);
  }
  return result;
}
const fit=(ctx,text,font,size,max)=>{
  do{ctx.font=size+'px '+font;size--;}while(size>16&&ctx.measureText(text).width>max);
};
const width=720;
const variants={
  vellum:{x:34,y:38,margin:58,head:58},
  indigo:{x:44,y:163,margin:63,head:56},
  blossom:{x:72,y:166,margin:74,head:53},
};
export function compose(card,inside,count,measure){
  const {x,y,margin,head}=variants[card.paper],artW=width-2*x;
  const artH=Math.round(artW*2/3),top=y+artH;
  const lower=card.paper==='vellum';
  const titleY=lower?top+70:91;
  let cursor=top+(lower?134:54);
  const rows=[];
  if(inside){
    if(card.to){rows.push([card.to,margin,cursor,33,'left',true]);cursor+=67;}
    const text=card.note.trim().replace(/\n{3,}/g,'\n\n');
    if(text)for(const line of linesFor(text,measure,width-margin*2)){
      rows.push([line,margin,cursor,33,'left',false]);cursor+=line?57:28;
    }
    if(card.from){cursor+=15;rows.push([card.from,width-margin,cursor,34,'right',true]);cursor+=53;}
  }
  // A clue sits on the same paper as the print. Reserve room for two short lines,
  // also when a salutation is printed above them or the card has floral corners.
  const clueY=!inside&&card.play?cursor+(card.to.trim()||card.cover?39:-15):null;
  if(clueY!==null)cursor=clueY+75;
  const pictures=[];
  if(inside&&count){
    const radius=count<4?72:59;
    const cols=count<4?count:Math.ceil(count/2);
    for(let i=0;i<count;i++){
      const n=Math.min(count-Math.floor(i/cols)*cols,cols);
      pictures.push({x:width/2+(i%cols-(n-1)/2)*(2*radius+37),
        y:cursor+radius+Math.floor(i/cols)*(radius*2+27),radius});
    }
    cursor+=Math.ceil(count/cols)*(radius*2+27);
  }
  return {width,height:Math.ceil(cursor+(card.paper==='blossom'?110:53)),margin,head,titleY,rows,pictures,clueY,
    art:{x,y,w:artW,h:artH}};
}
function textLine(ctx,text,x,y,size,align,max,font){
  fit(ctx,text,font,size,max);
  ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillText(text,x,y,max);
}
// The corners depend only on the stock. Keep them through text and photo edits.
const corners=new WeakMap();
function sprig(stock,sh,bottom){
  if(!corners.has(stock))corners.set(stock,[]);
  const pair=corners.get(stock);
  if(pair[+bottom])return pair[+bottom];
  const patch=document.createElement('canvas');
  patch.width=stock.width;patch.height=sh;
  const pen=patch.getContext('2d');
  if(bottom){pen.translate(patch.width,patch.height);pen.rotate(Math.PI);}
  pen.drawImage(stock,0,bottom?2*sh:0,stock.width,sh,0,0,stock.width,sh);
  pen.resetTransform();
  const mask=pen.createRadialGradient(0,0,sh*.65,0,0,sh);
  mask.addColorStop(0,'#fff');mask.addColorStop(1,'transparent');
  pen.globalCompositeOperation='destination-in';
  pen.fillStyle=mask;pen.fillRect(0,0,stock.width,sh);
  pair[+bottom]=patch;
  return patch;
}
export function drawCard(canvas,layout,card,photos,painting,stock,px,inside){
  const {width,height,margin,rows,pictures,head,titleY,art}=layout;
  const paper=papers.find(p=>p.id===card.paper);
  const scale=px/width;
  if(canvas.width!==Math.ceil(px))canvas.width=Math.ceil(px);
  if(canvas.height!==Math.ceil(height*scale))canvas.height=Math.ceil(height*scale);
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.imageSmoothingQuality='high';
  ctx.fillStyle=paper.page;ctx.fillRect(0,0,width+1,height+1);
  if(stock?.naturalWidth){
    // Preserve the flowers at both ends even on a long sheet.
    const h=card.paper==='blossom'?169:Math.min(height*.4,465),sh=stock.height/3;
    // A quiet strip behind the writing. The corner sprigs keep their original aspect.
    if(card.paper==='blossom'){
      ctx.drawImage(stock,0,sh,stock.width,sh,0,0,width,height);
      const w=h*stock.width/sh;
      for(const bottom of [false,true]){
        ctx.save();
        ctx.translate(bottom?width:0,bottom?height:0);
        if(bottom)ctx.rotate(Math.PI);
        const patch=sprig(stock,sh,bottom);
        ctx.drawImage(patch,0,0,w,h);
        ctx.restore();
      }
    }else{
      ctx.drawImage(stock,0,0,stock.width,sh,0,0,width,h);
      ctx.drawImage(stock,0,sh,stock.width,sh,0,h-1,width,height-2*h+2);
      ctx.drawImage(stock,0,sh*2,stock.width,sh,0,height-h,width,h+1);
    }
  }
  if(painting?.naturalWidth){
    ctx.save();
    if(card.paper!=='vellum'){
      ctx.shadowColor='#33201940';ctx.shadowBlur=9*scale;ctx.shadowOffsetY=3*scale;
      ctx.fillStyle=card.paper==='indigo'?'#deb678':'#fffbee';
      const rim=card.paper==='indigo'?2:10;
      ctx.fillRect(art.x-rim,art.y-rim,art.w+2*rim,art.h+2*rim);
    }
    ctx.restore();
    ctx.drawImage(painting,art.x,art.y,art.w,art.h);
  }
  const title=card.title.trim()||occasion(card.id).name;
  ctx.fillStyle=paper.ink;
  const item=occasion(card.id);
  const face=title===item.title||title===lightVerse(item).title?fonts.title:faces[card.face||0];
  textLine(ctx,title,layout.titleX??width/2,titleY,head,'center',layout.titleMax??(width-margin*2-(card.paper==='blossom'?112:0)),face);
  for(const [line,x,y,size,align,accent] of rows){
    ctx.fillStyle=accent?paper.accent:paper.ink;
    textLine(ctx,line,x,y,size,align,width-2*margin,faces[card.face||0]);
  }
  if(!inside&&(layout.clueY===null||card.to.trim()||card.cover)){
    ctx.fillStyle=paper.accent;
    textLine(ctx,card.cover||(card.to.trim()?'写给 '+card.to:occasion(card.id).name+' · 四季来信'),width/2,layout.clueY===null?height-(card.paper==='blossom'?89:57):layout.clueY-45,26,'center',width-2*margin,fonts.body);
  }
  pictures.forEach((pose,i)=>drawPhotoMount(ctx,pose,photos[i],card));
}
let ruler;
export function composeFor(card,inside,count){
  if(!printedPhotos(card))count=0;
  const ctx=ruler??=document.createElement('canvas').getContext('2d');
  ctx.font='33px '+faces[card.face||0];
  return arrangePhotos(compose(card,inside,count,text=>ctx.measureText(text).width),card,count);
}
export const fontsReady=()=>Promise.all([
  document.fonts.load('33px SeasonNote'),document.fonts.load('46px PostTitle'),
]).catch(()=>{});
