// An opt-in, non-revocable route for browsers that block the framed mailbox.
// The fixed URL only ever receives encrypted bytes or a server-issued ID.
import { PostError,PACKET_LIMIT } from './delivery.js';

const base='https://transfr.one';
const week=7*86400000;
const offline='暂时没连上手机直取信箱。';
const expired='这封信已经到期了。';
const invalid='这封信没收全，试试原来的链接或二维码。';
const requireValid=ok=>{if(!ok)throw new PostError(invalid);};

export function parseDirect(hash,now=Date.now()){
  const [,date,id,key]=/^#d([a-z0-9]{7})\.([0-9a-f]{8}-[0-9a-f]{2})\.([a-zA-Z0-9_-]{43})d$/.exec(hash)||[];
  requireValid(id);
  const expires=parseInt(date,36)*1000;
  if(expires<=now)throw new PostError(expired);
  return {expires,id,key};
}

async function request(path,options,read,ms,signal){
  const controller=new AbortController();
  const abort=()=>controller.abort();
  const timer=setTimeout(abort,ms);
  signal?.addEventListener('abort',abort,{once:true});
  try{
    if(signal?.aborted)throw new PostError(offline);
    const r=await fetch(base+path,{...options,referrerPolicy:'no-referrer',credentials:'omit',
      redirect:'error',cache:'no-store',signal:controller.signal});
    if(!options.body&&(r.status===404||r.status===410))throw new PostError(expired);
    if(!r.ok)throw new PostError(offline);
    return await read(r);
  }catch(error){
    if(error instanceof PostError)throw error;
    throw new PostError(offline);
  }finally{
    clearTimeout(timer);
    signal?.removeEventListener('abort',abort);
  }
}

export async function postDirect(body,secret,signal){
  requireValid(body.size>50&&body.size<=PACKET_LIMIT&&!body.type);
  const result=await request('/snow.bin',{method:'PUT',headers:{Accept:'application/json'},body},r=>r.json(),45000,signal);
  const id=/^https:\/\/transfr\.one\/([0-9a-f]{8}-[0-9a-f]{2})\/snow\.bin$/.exec(result?.url)?.[1];
  const expires=Math.floor(Math.min(Date.parse(result?.expires_at),Date.now()+week)/1000)*1000;
  requireValid(id&&result.size===body.size&&expires>Date.now()&&result.expires_in_seconds<=week/1000);
  return {service:'direct',expires,hash:'#d'+(expires/1000).toString(36).padStart(7,'0')+'.'+id+'.'+secret+'d'};
}

async function packet(response){
  const size=Number(response.headers.get('content-length'));
  requireValid(size<=PACKET_LIMIT);
  if(!response.body?.getReader){
    const buffer=await response.arrayBuffer();
    requireValid(buffer.byteLength<=PACKET_LIMIT);
    return buffer;
  }
  const reader=response.body.getReader(),chunks=[];
  let length=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    length+=value.byteLength;
    if(length>PACKET_LIMIT){reader.cancel().catch(()=>{});throw new PostError(invalid);}
    chunks.push(value);
  }
  requireValid(length>50);
  return new Blob(chunks).arrayBuffer();
}

export async function receiveDirect(hash,open,onProgress,signal,timeout=12000){
  const {expires,id,key}=parseDirect(hash);
  const read=ms=>request('/'+id+'/snow.bin?raw=1',{},packet,ms,signal);
  let buffer;
  try{buffer=await read(timeout);}
  catch(error){
    // A paired envelope retries both routes together. A blocked origin must
    // not hold the reader here for two consecutive timeouts.
    if(signal||error.message!==offline||globalThis.navigator?.onLine===false)throw error;
    onProgress?.('信封还在路上，再等一会儿…');
    buffer=await read(24000);
  }
  if(expires<=Date.now())throw new PostError(expired);
  return {...await open(buffer,key),expires};
}
