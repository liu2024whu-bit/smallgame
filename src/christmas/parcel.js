// Encrypted letters use a separate fragment, never query strings, for the
// read key. Only the public envelope ID is sent to the temporary mailbox.
import { letterCode,readLetter } from './letter-code.js';
import { postBoth,receiveBoth } from './routes.js';
import { postDirect,receiveDirect } from './direct.js';
import { maxLockets } from './lockets.js';
import { publish,receiveDelivery,withdraw,PostError,PACKET_LIMIT as ceiling } from './delivery.js';
export { PostError };
const POST='https://snowfall-post-w7k9.liu2024whu.chatgpt.site';
const utf8=new TextEncoder();
const MAGIC=utf8.encode('SWP1');
const maxEdge=1440;
const validId=/^[a-z0-9]{6}[a-f0-9]{32}$/;
const expired='这封信已经到期或被收回了。';
const network='暂时连不上七日信箱。可以换个网络，或在浏览器里打开。';
const check=ok=>{if(!ok)throw new PostError('这封信没收全，试试原来的链接或二维码。');};
function available(){
  if(!globalThis.crypto?.subtle)throw new PostError('这里打不开加密照片，可以换个浏览器再试。');
}
const toKey=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function fromKey(key){
  check(/^[A-Za-z0-9_-]{43}$/.test(key));
  return Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
}

// Redraw only the chosen crop. New pixels discard source metadata, filenames,
// transparent edges and the corners outside the circular photo mount.
export async function printPhoto({photo,x,y,side},{limit=750000}={}){
  const c=document.createElement('canvas');
  const context=c.getContext('2d',{alpha:false});
  for(const [edge,quality] of [[maxEdge,.92],[maxEdge,.86],[1280,.84],[1080,.81],[900,.8],[768,.78],[640,.74]]){
    const n=c.width=c.height=Math.max(1,Math.min(edge,Math.round(side)));
    context.fillStyle='#fff3d9';
    context.fillRect(0,0,n,n);
    context.save();
    context.beginPath();context.arc(n/2,n/2,n*.366/.74,0,Math.PI*2);context.clip();
    context.imageSmoothingQuality='high';
    context.drawImage(photo,x,y,side,side,0,0,n,n);
    context.restore();
    const file=await new Promise(ready=>c.toBlob(ready,'image/jpeg',quality));
    if(file?.type==='image/jpeg'&&file.size<limit){
      c.width=c.height=1;
      return new Uint8Array(await file.arrayBuffer());
    }
  }
  throw new PostError('这张照片没能装进信里。可以换张照片，或存离线来信。');
}

// Check dimensions before asking a decoder to allocate a surface. An envelope
// can be composed by any sender. Accept a single standard square JPEG frame.
export function imageSize(data){
  check(data.length>20&&data.length<750000&&data[0]===255&&data[1]===216);
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  let edge=0;
  for(let at=2;at+4<=data.length;){
    check(data[at]===255);
    const kind=data[at+1],length=view.getUint16(at+2);
    check(length>=2&&at+length+2<=data.length);
    if(kind===218){check(edge>0);return edge;}
    if(kind>=192&&kind<=207&&kind!==196){
      check(!edge&&(kind===192||kind===194)&&length>=11);
      edge=view.getUint16(at+5);
      check(edge===view.getUint16(at+7)&&edge>0&&edge<=maxEdge);
    }
    at+=length+2;
  }
  check(false);
}

export async function sealParcel(card,images,encode=letterCode){
  available();
  const text=utf8.encode(encode(card));
  check(images.length>=1&&images.length<=maxLockets&&!card.album&&!card.prints?.length);
  if(card.layout)check(card.layout.filter(v=>!v).length===images.length);
  const header=new Uint8Array(3+images.length*4);
  const view=new DataView(header.buffer);
  view.setUint16(0,text.length);header[2]=images.length;
  images.forEach((bytes,i)=>{imageSize(bytes);view.setUint32(3+4*i,bytes.length);});
  const plain=await new Blob([header,text,...images]).arrayBuffer();
  const key=crypto.getRandomValues(new Uint8Array(32));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cipher=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt']);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:MAGIC},cipher,plain);
  const body=new Blob([MAGIC,iv,data]);
  check(body.size<=ceiling);
  return {body,secret:toKey(key)};
}
export async function openParcel(buffer,secret,decode=readLetter){
  available();
  const bytes=new Uint8Array(buffer);
  check(bytes.length<=ceiling&&bytes.length>50&&MAGIC.every((n,i)=>bytes[i]===n));
  const cipher=await crypto.subtle.importKey('raw',fromKey(secret),'AES-GCM',false,['decrypt']);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(4,16),additionalData:MAGIC},
    cipher,bytes.subarray(16)).catch(()=>{check(false);});
  const view=new DataView(data),n=view.getUint8(2),start=3+n*4;
  let pos=start+view.getUint16(0);
  check(n&&n<=maxLockets&&pos<=data.byteLength);
  const card=decode(new TextDecoder().decode(data.slice(start,pos)));
  check(!card.album&&!card.prints.length);
  if(card.layout)check(card.layout.filter(v=>!v).length===n);
  for(let i=0;i<n;i++){
    const length=view.getUint32(3+i*4);
    check(pos+length<=data.byteLength);
    const frame=new Uint8Array(data,pos,length);
    imageSize(frame);
    card.prints.push(frame);
    pos+=length;
  }
  check(pos===data.byteLength);
  return {...card,high:true};
}

async function request(path,body,signal){
  const stop=new AbortController(),cancel=()=>stop.abort();
  const timer=setTimeout(cancel,body?28000:16000);
  signal?.addEventListener('abort',cancel,{once:true});
  try{
    if(signal?.aborted)cancel();
    const response=await fetch(POST+path,{method:body?'POST':'GET',body,referrerPolicy:'no-referrer',
      credentials:'omit',cache:'no-store',redirect:'error',signal:stop.signal});
    if([410,404].includes(response.status))throw new PostError(expired);
    if(response.status===429)throw new PostError('今天的信箱满了。明天再寄，或换成随信小图。');
    if(!response.ok)throw new PostError(network);
    if(response.status===204)return;
    if(body)return await response.json();
    const expires=Number(response.headers.get('X-Expires'));
    check(Number.isSafeInteger(expires)&&expires>0);
    return {buffer:await response.arrayBuffer(),expires};
  }catch(error){
    if(error instanceof PostError)throw error;
    throw new PostError(network);
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
}
export async function sendParcel(card,photos,signal,service='window',encode=letterCode){
  available();
  const images=[];
  const limit=Math.min(750000,Math.floor((ceiling-4096)/photos.length));
  for(const photo of photos){
    if(signal.aborted)throw new DOMException('Aborted','AbortError');
    images.push(await printPhoto(photo,{limit}));
  }
  const {body,secret}=await sealParcel(card,images,encode);
  if(service==='auto')return postBoth(body,secret,signal);
  if(service==='window')return publish(body,secret,signal);
  if(service==='direct')return postDirect(body,secret,signal);
  check(service==='original');
  const {id,cancel,expires}=await request('/post',body,signal);
  check(validId.test(id)&&/^[0-9a-f]{32}$/.test(cancel)&&Number.isSafeInteger(expires));
  return {hash:'#p'+id+secret,id,cancel,expires,service:'original'};
}
export async function receiveParcel(hash,onProgress,transfer,decode=readLetter){
  const open=(buffer,key)=>openParcel(buffer,key,decode);
  available();
  if(hash.startsWith('#m'))return receiveBoth(hash,open,onProgress,transfer);
  if(hash.startsWith('#w'))return receiveDelivery(hash,open,onProgress);
  if(hash.startsWith('#d'))return receiveDirect(hash,open,onProgress,{transfer});
  const id=hash.slice(2,40);
  check(hash.startsWith('#p')&&hash.length===83&&validId.test(id));
  const {buffer,expires}=await request('/p/'+id);
  return {...await open(buffer,hash.slice(40)),expires};
}
export async function recallParcel({id,cancel,service}){
  if(service==='window')return withdraw({id,cancel});
  check(validId.test(id)&&/^[a-f0-9]{32}$/.test(cancel));
  try{await request('/p/'+id,cancel);}
  catch(error){if(error.message!==expired)throw error;}
}
