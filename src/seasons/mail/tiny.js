import {glass,maxLockets,photoSpan} from '../../christmas/lockets.js';
import {imageSize} from '../../christmas/parcel.js';

// Bound the entire address, including the public path and version, so a dense
// QR still has room for error correction. A short letter leaves more pixels.
export const tinyLimit=1800;
const check=ok=>{if(!ok)throw Error('随信小图没收全。');};
const base64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const letterPattern=/^#s[123]\.[A-Za-z0-9_-]{20,2000}$/;

// Rebuild a plain lossy WebP from the encoder's single frame. In particular,
// never copy EXIF, XMP, colour profile chunks or the original file's name.
export function webpFrame(buffer){
  const view=new DataView(buffer);
  check(view.byteLength>=30&&view.getUint32(0)===0x52494646&&view.getUint32(8)===0x57454250&&
    view.getUint32(4,true)+8===view.byteLength);
  for(let pos=12;pos+8<=view.byteLength;){
    const length=view.getUint32(pos+4,true),end=pos+8+length+(length&1);
    check(end<=view.byteLength);
    if(view.getUint32(pos)===0x56503820){
      const out=new Uint8Array(12+end-pos);
      out.set(new Uint8Array(buffer,0,12));
      out.set(new Uint8Array(buffer,pos,8+length),12);
      new DataView(out.buffer).setUint32(4,out.length-8,true);
      return out;
    }
    pos=end;
  }
  throw Error('没有找到取景图。');
}
function validate(bytes){
  check(bytes instanceof Uint8Array&&bytes.length>=30&&bytes.length<=1350);
  if(bytes[0]===255){
    check(imageSize(bytes)<=96&&bytes.at(-2)===255&&bytes.at(-1)===217);
    return;
  }
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),edge=view.getUint16(26,true);
  check(view.getUint32(0)===0x52494646&&view.getUint32(4,true)+8===bytes.length&&
    view.getUint32(8)===0x57454250&&view.getUint32(12)===0x56503820&&
    Math.ceil(view.getUint32(16,true)/2)*2+20===bytes.length&&
    bytes[23]===157&&bytes[24]===1&&bytes[25]===42&&edge>0&&edge<=96&&view.getUint16(28,true)===edge);
}
function header(letter,count){
  check(letterPattern.test(letter)&&count>=1&&count<=maxLockets);
  return '#s4.'+letter.slice(2)+'.'+count+'.';
}
export function encodeTiny(letter,prints){
  const hash=header(letter,prints.length)+prints.map(bytes=>{validate(bytes);return base64(bytes);}).join('.');
  check(hash.length<=tinyLimit);
  return hash;
}
export function decodeTiny(hash,decodeLetter){
  check(typeof hash==='string'&&hash.length<=tinyLimit&&hash.startsWith('#s4.'));
  const [version,body,count,...frames]=hash.slice(4).split('.');
  // Validate the inner version BEFORE dispatching. Never recurse into #s4.
  const letter='#s'+version+'.'+body;
  check(count===String(frames.length)&&hash.startsWith(header(letter,frames.length)));
  const card=decodeLetter(letter);
  check(!card.prints.length&&[card.mounts,card.pins].every(p=>!p||p.length===frames.length));
  const prints=frames.map(encoded=>{
    check(/^[A-Za-z0-9_-]+$/.test(encoded));
    const bytes=Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    validate(bytes);
    check(base64(bytes)===encoded);
    return bytes;
  });
  return {...card,prints,tiny:true};
}

// The confirmation strip and the outgoing thumbnails share one aperture.
export function drawCrop(canvas,{photo,x,y,side},edge){
  canvas.width=canvas.height=edge;
  const pen=canvas.getContext('2d',{alpha:false});
  pen.fillStyle='#fff3d9';pen.fillRect(0,0,edge,edge);
  pen.beginPath();pen.arc(edge/2,edge/2,edge*glass/photoSpan,0,Math.PI*2);pen.clip();
  pen.imageSmoothingQuality='high';
  pen.drawImage(photo,x,y,side,side,0,0,edge,edge);
  return canvas;
}
async function shrink(crop,limit,signal){
  const canvas=document.createElement('canvas');
  const render=(type,q)=>new Promise(done=>canvas.toBlob(done,type,q));
  let jpeg=false;
  for(const [edge,q] of [[96,.63],[80,.54],[64,.43],[48,.36],[40,.29],[32,.21],[24,.16],[20,.11],[16,.08],[12,.06]]){
    signal.throwIfAborted();
    drawCrop(canvas,crop,edge);
    let blob=jpeg?null:await render('image/webp',q);
    // Some mobile browsers can display WebP but only export PNG or JPEG.
    if(blob?.type!=='image/webp'){
      jpeg=true;blob=await render('image/jpeg',q);
      if(blob?.type!=='image/jpeg')break;
    }
    const buffer=await blob.arrayBuffer();
    const bytes=jpeg?new Uint8Array(buffer):webpFrame(buffer);
    if(bytes.length<=limit)return bytes;
  }
  throw Error('照片装不进链接。');
}
export async function tinyLetter(base,letter,photos,signal){
  signal.throwIfAborted();
  const room=tinyLimit-base.length-header(letter,photos.length).length-(photos.length-1);
  // Each unpadded base64 string rounds up separately.
  const limit=Math.floor(Math.floor(room/photos.length)*.75);
  check(limit>=72);
  const prints=await Promise.all(photos.map(photo=>shrink(photo,limit,signal)));
  const hash=encodeTiny(letter,prints);
  check(base.length+hash.length<=tinyLimit);
  return hash;
}
