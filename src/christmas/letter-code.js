import {maxLockets,sizes,validPin} from './lockets.js';
import {OPTIONS,restoreLook} from './looks.js';
import {maxShots,validScore} from '../seasons/gallery/score.js';
import {HEADINGS,ALBUMS,TINTS,SIGNS,yearCard} from './stationery.js';

// The fragment is the portable copy. Only fixed fields and palette indexes travel.
// An explicit opt-in can append reduced, freshly rendered WebP crops.
const parts=['shape','palette','ornament','topper','scene','sky','snow','speed',
  'glow','rhythm','fireflies','wind'];
const details=['trail','spark','garland','fall'];
const limits={recipient:12,signature:12,wish:48,lamp:4,cover:16};
const turn=2*Math.PI;
const utf8=new TextEncoder(),text=new TextDecoder('utf-8',{fatal:true});
function ensure(ok){if(!ok)throw Error('这封信没收全，试试再扫一次，或打开完整链接。');}
function index(n,length){ensure(Number.isInteger(n)&&n>=0&&n<length);return n;}

// Keep corners, endpoints and separate pen lifts. Quantize only the portable
// copy, never the full strokes used in the editor and offline file.
function simplify(points,epsilon){
  if(points.length<3)return points;
  const ends=[0,points.length-1],stack=[ends];
  while(stack.length){
    const [lo,hi]=stack.pop(),[x,y]=points[lo];
    const dx=points[hi][0]-x,dy=points[hi][1]-y;
    let max=epsilon*epsilon,split=-1;
    for(let i=lo+1;i<hi;i++){
      const a=points[i][0]-x,b=points[i][1]-y;
      const t=Math.max(0,Math.min(1,(a*dx+b*dy)/(dx*dx+dy*dy||1)));
      const d=(a-t*dx)**2+(b-t*dy)**2;
      if(d>max){max=d;split=i;}
    }
    if(split!==-1){
      ends.push(split);
      stack.push([lo,split],[split,hi]);
    }
  }
  return ends.sort((a,b)=>a-b).map(i=>points[i]);
}
function sketch(strokes){
  if(!strokes?.length)return [];
  ensure(strokes.length<=160);
  let bytes;
  for(let step=.003;step<2;step*=1.6){
    bytes=[];
    for(const stroke of strokes){
      const path=simplify(stroke,step);
      if(path.length>255){bytes=null;break;}
      if(path.length)bytes.push(path.length);
      for(const p of path)for(const n of p)bytes.push(index(Math.round(n*255),256));
    }
    if(bytes&&bytes.length<=Math.max(390,5*strokes.length))return bytes;
  }
  throw Error('笔迹有些密，试试少画几笔。');
}

export const noteLimit=180;
export function letterCode({look,angle=0,bells=false,moving=true,fields,lamp='',drawing=null,album=0,sign=0,prints=[],layout,photoFirst=false,note}){
  const {heading=0,tint=0,face=0}=fields;
  const style=restoreLook(look);
  ensure(prints.length<=maxLockets&&(!prints.length||!album));
  // In a mixed arrangement, zero reserves a place for a local crop.
  // Only the explicit thumbnail/HD paths supply pixels for those slots.
  const slots=layout??Array(prints.length).fill(0);
  const custom=slots.length>0;
  const mounts=custom&&fields.mounts;
  if(mounts)ensure(Array.isArray(mounts)&&slots.length===mounts.length);
  ensure(Array.isArray(slots)&&slots.length<=maxLockets&&(!custom||!album));
  if(prints.length)ensure(slots.filter(v=>!v).length===prints.length);
  const extra=details.reduce((packed,k,i)=>packed+(style[k]<<(2*i)),0);
  const bytes=[Number(bells)+2*Number(moving)+16*index(fields.tune??0,4)+(photoFirst?64:0),Math.round(angle/turn*256)&255,
    ...parts.map(key=>style[key]),...(extra||custom?[extra]:[]),index(heading,HEADINGS.length),index(tint,TINTS.length),
    index(face,3),index(sign,SIGNS.length),index(album,ALBUMS.length)];
  if(custom){
    bytes.push(index(fields.locketSize??1,sizes.length),slots.length,prints.length);
    for(const id of slots)bytes.push(index(id,ALBUMS.flat().length+1));
    // Two bytes per attachment. Store a point on the spiral, never screen pixels.
    if(mounts)for(const {pin,level} of mounts){
      ensure(validPin(pin));
      bytes.push(index(level,sizes.length)*4+(pin>>8),pin&255);
    }
  }
  for(const [name,max] of Object.entries(limits)){
    const value=name==='lamp'?lamp:fields[name]??'';
    ensure(typeof value==='string'&&value.length<=max);
    const b=utf8.encode(value);
    bytes.push(b.length,...b);
  }
  // Only a puzzle letter carries this insert. The high flag keeps every
  // older unsealed card byte-for-byte unchanged, including its photograph.
  if(note!==undefined){
    ensure(typeof note==='string'&&note.length<=noteLimit);
    const text=utf8.encode(note);
    bytes[0]|=128;
    bytes.push(text.length>>8,text.length&255,...text);
  }
  for(const b of prints){
    checkPrint(b);
    bytes.push(b.length>>8,b.length&255,...b);
  }
  // Zero was never a valid pen stroke. Only the clock may add this block.
  // Cards without fireworks retain their original bytes and version.
  if(fields.salvo!==undefined){
    ensure(yearCard(fields)&&validScore(fields.salvo));
    bytes.push(0,fields.salvo.length,...fields.salvo.flat());
  }
  bytes.push(...sketch(drawing));
  // A trailing length detects partial copies even at a pen lift.
  bytes.push(bytes.length>>8,bytes.length&255);
  ensure(bytes.length<=1512);
  return (mounts?'#5':custom?'#4':extra?'#3':'#2')+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function readLetter(hash){
  ensure(/^#[2345][A-Za-z0-9_-]{34,2016}$/.test(hash));
  const bytes=Uint8Array.from(atob(hash.slice(2).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const length=bytes.length-2;
  ensure(bytes[length]*256+bytes[length+1]===length);
  let pos=0;
  const take=(max=256)=>index(bytes[pos++],max);
  const flags=take(),angle=take()*turn/256;
  const look=Object.fromEntries(parts.map(k=>[k,take(OPTIONS[k].length-1)]));
  const extra=hash[1]!=='2'?take():0;
  details.forEach((key,i)=>{look[key]=index(extra>>(2*i)&3,OPTIONS[key].length-1);});
  const fields={heading:take(HEADINGS.length),tint:take(TINTS.length),face:take(3),tune:(flags>>4)&3};
  const sign=take(SIGNS.length),album=take(ALBUMS.length);
  let count=(flags>>2)&3,layout;
  if(hash[1]==='4'||hash[1]==='5'){
    ensure(!album&&!count);
    fields.locketSize=take(sizes.length);
    const n=take(maxLockets+1);
    count=take(n+1);
    layout=Array.from({length:n},()=>take(ALBUMS.flat().length+1));
    ensure(n&&(!count||layout.filter(id=>!id).length===count));
    if(hash[1]==='5')fields.mounts=layout.map(()=>{
      const packed=take(4*sizes.length);
      const pin=(packed&3)*256+take();
      ensure(validPin(pin));
      return {pin,level:packed>>2};
    });
  }
  let lamp='';
  for(const [name,max] of Object.entries(limits)){
    const size=take(),value=text.decode(bytes.subarray(pos,pos+size));
    pos+=size;
    ensure(pos<=length&&value.length<=max);
    if(name==='lamp')lamp=value;else fields[name]=value;
  }
  let note;
  if(flags&128){
    const n=take()*256+take();
    ensure(pos+n<=length&&n<=noteLimit*3);
    note=text.decode(bytes.subarray(pos,pos+n));
    ensure(note.length<=noteLimit);
    pos+=n;
  }
  const prints=[];
  for(let n=count;n;n--){
    const size=take()*256+take();
    ensure(!album&&pos+size<=length);
    const print=bytes.slice(pos,pos+size);
    checkPrint(print);
    prints.push(print);
    pos+=size;
  }
  const strokes=[];
  ensure(pos<=length);
  if(pos<length&&bytes[pos]===0){
    ensure(yearCard(fields));pos++;
    const n=take(maxShots+1);
    ensure(n>0&&pos+4*n<=length);
    fields.salvo=Array.from({length:n},()=>[take(),take(),take(),take()]);
    ensure(validScore(fields.salvo));
  }
  while(pos<length){
    const n=take();
    ensure(n>0&&pos+n*2<=length&&strokes.length<160);
    strokes.push(Array.from({length:n},()=>[take()/255,take()/255]));
  }
  return {look,angle,fields,sign,album,layout,prints,lamp,note,drawing:strokes.length?strokes:null,
    bells:!!(flags&1),moving:!!(flags&2),photoFirst:!!(flags&64)};
}

// A single lossy frame, no container metadata, animation or large decode surfaces.
function checkPrint(bytes){
  ensure(bytes instanceof Uint8Array&&bytes.length>=30&&bytes.length<=1300);
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const width=view.getUint16(26,true),height=view.getUint16(28,true);
  ensure(view.getUint32(0)===0x52494646&&view.getUint32(4,true)+8===bytes.length&&
    view.getUint32(8)===0x57454250&&view.getUint32(12)===0x56503820&&
    Math.ceil(view.getUint32(16,true)/2)*2+20===bytes.length&&
    bytes[23]===157&&bytes[24]===1&&bytes[25]===42&&
    width===height&&width>0&&width<=112);
}
