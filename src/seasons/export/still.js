import {composeFor,drawCard} from '../printing.js';
import {develop} from '../gallery/atmosphere.js';

export const edges=[1920,2560,3840];
export const sizes=(edge,wide)=>wide?{width:edge,height:edge*9/16}:{width:edge*9/16,height:edge};
const pixels=(w,h)=>Math.floor(Math.min(12000*w/h,Math.sqrt(14300000*w/h)));
export const atRest={time:1.85,beat:1.85,events:[]};
export function lightOn(ctx,art,card,photos,at=atRest,painting){
  develop(ctx,art,card,at.time,at.beat,at.events,false,photos,false,at===atRest?null:painting);
}

// Landscape paper opens as a two-page spread. The right leaf can grow with
// a long letter. Neither text nor the last photograph is cut off by a preset.
export function spread(layout){
  const first=layout.rows[0]?.[2]??layout.pictures[0]?.y-layout.pictures[0]?.radius;
  const contentTop=Number.isFinite(first)?first:layout.art.y+layout.art.h+95;
  const contentEnd=layout.pictures.length?Math.max(...layout.pictures.map(p=>p.y+p.radius)):layout.rows.at(-1)?.[2]??contentTop;
  const height=Math.ceil(Math.max(766,contentEnd-contentTop+230));
  const offset=(contentTop+contentEnd-height)/2;
  const width=1440;
  const empty=!layout.rows.length&&!layout.pictures.length;
  const cx=empty?width/2:371,cy=Math.min(474,height/2+54);
  if(empty)return {...layout,width,height:866,titleX:cx,titleY:88,titleMax:1130,
    art:{x:210,y:146,w:1020,h:680}};
  return {...layout,width,height,margin:layout.margin,art:{x:55,y:cy-210,w:630,h:420},
    rows:layout.rows.map(([line,x,y,...rest])=>[line,x+701,y-offset,...rest]),
    titleY:cy-309,titleX:cx,titleMax:512,
    pictures:layout.pictures.map(p=>({...p,x:p.x+701,y:p.y-offset}))};
}
export function keepsake(card,photos,painting,stock,edge=0,wide=false,at=atRest){
  const base=composeFor(card,true,photos.length),layout=wide?spread(base):base;
  const canvas=document.createElement('canvas');
  const {width,height}=layout;
  const requested=edge?edge*width/Math.max(width,height):2160;
  const w=Math.max(1,Math.min(Math.round(requested),pixels(width,height)));
  drawCard(canvas,layout,card,photos,painting,stock,w,true);
  lightOn(canvas.getContext('2d'),layout.art,card,photos,at,painting);
  return canvas;
}

export function fullPrint(card,photos,image,edge,at=atRest){
  const out=document.createElement('canvas');
  const w=out.width=edge,h=out.height=Math.round(edge*2/3);
  const ctx=out.getContext('2d',{alpha:false});
  ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,w,h);
  lightOn(ctx,{x:0,y:0,w,h},card,photos,at,image);
  return out;
}
