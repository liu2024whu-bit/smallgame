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
  // A slow connection that is still delivering bytes is not a stalled one.
  let timer;
  const deadline=Date.now()+ms*3;
  function reset(){
    clearTimeout(timer);
    timer=setTimeout(abort,Math.max(0,Math.min(ms,deadline-Date.now())));
  }
  reset();
  signal?.addEventListener('abort',abort,{once:true});
  try{
    if(signal?.aborted)throw new PostError(offline);
    const r=await fetch(base+path,{...options,referrerPolicy:'no-referrer',credentials:'omit',
      redirect:'error',cache:'no-store',signal:controller.signal});
    if(!options.body&&(r.status===404||r.status===410))throw new PostError(expired);
    if(!r.ok)throw new PostError(offline);
    return await read(r,reset);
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

// One in-memory download per open letter. An interrupted read keeps only
// ciphertext. The entire envelope must still pass openParcel before use.
export function download(){
  let chunks=[],size=0,total=0,progress=0;
  function clear(){chunks=[];size=total=progress=0;}
  function valid(ok){
    if(!ok){clear();throw new PostError(invalid);}
  }
  async function read(response,reset,notify){
    const length=Number(response.headers.get('content-length'));
    valid(Number.isSafeInteger(length)&&length>=0&&length<=PACKET_LIMIT);
    if(response.status===206){
      const range=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(response.headers.get('content-range'));
      valid(size&&range&&Number(range[1])===size&&Number(range[2])+1===total&&
        Number(range[3])===total&&(!length||size+length===total));
    }else{
      // A cache or WebView may answer a Range request with the full file.
      clear();
      valid(response.status===200);
      total=length;
    }
    function append(bytes){
      if(!bytes.length)return;
      valid(size+bytes.length<=(total||PACKET_LIMIT));
      chunks.push(bytes);
      size+=bytes.length;
      reset();
      const step=total?Math.floor(size*10/total):0;
      if(step>progress&&step<10){
        progress=step;
        notify?.('正在收照片 · '+step*10+'%');
      }
    }
    if(!response.body?.getReader)append(new Uint8Array(await response.arrayBuffer()));
    else{
      const reader=response.body.getReader();
      try{
        while(true){
          const {value,done}=await reader.read();
          if(done)break;
          append(value);
        }
      }catch(error){reader.cancel().catch(()=>{});throw error;}
    }
    if(total&&size!==total)throw new PostError(offline);
    valid(size>50);
    const result=new Blob(chunks);
    clear();
    return result.arrayBuffer();
  }
  return {read,clear,get offset(){return size&&size<total?size:0;}};
}

export async function receiveDirect(hash,open,onProgress,{signal,timeout=12000,transfer=download()}={}){
  const {expires,id,key}=parseDirect(hash);
  const read=async ms=>{
    if(expires<=Date.now())throw new PostError(expired);
    const offset=transfer.offset;
    const options=offset?{headers:{Range:'bytes='+offset+'-'}}:{};
    try{
      return await request('/'+id+'/snow.bin?raw=1',options,(response,reset)=>transfer.read(response,reset,onProgress),ms,signal);
    }catch(error){
      // A filtered or rejected Range header must not trap the next attempt.
      if(!signal?.aborted&&offset&&transfer.offset===offset&&globalThis.navigator?.onLine!==false)transfer.clear();
      throw error;
    }
  };
  let buffer;
  try{buffer=await read(timeout);}
  catch(error){
    // Continue a working stream immediately even when its sibling frame is
    // stuck. A blocked origin with no bytes leaves retries to the pair.
    if(signal?.aborted||globalThis.navigator?.onLine===false||error.message===expired)throw error;
    if((signal||error.message!==offline)&&!transfer.offset)throw error;
    onProgress?.(transfer.offset?'信号晃了一下，接着收照片…':'信封还在路上，再等一会儿…');
    const resumed=transfer.offset;
    try{buffer=await read(24000);}
    catch(next){
      if(signal||!resumed||transfer.offset||globalThis.navigator?.onLine===false||next.message===expired)throw next;
      buffer=await read(24000);
    }
  }
  if(expires<=Date.now())throw new PostError(expired);
  const card=await open(buffer,key);
  if(expires<=Date.now())throw new PostError(expired);
  return {...card,expires};
}
