// A single fragment carries both public addresses and a single read key.
// Keep the two existing envelopes readable when only one deposit succeeds.
import {postDirect,parseDirect,receiveDirect,download} from './direct.js';
import {PostError,publish,parseDelivery,receiveDelivery,withdraw} from './delivery.js';

// WeChat may add a sharing suffix or drop the fragment on an intermediate
// page. Recover only a local letter code, never navigate to a pasted URL.
export function letterPart(input){
  const start=input.indexOf('#');
  if(start===-1)return '';
  try{
    // Decode the fragment only. The read key never belongs in a query.
    const part=input.slice(start+1).split(/[?&\s]/,1)[0];
    const hash='#'+decodeURIComponent(part).replace(/^#/,'').split(/[?&#\s]/,1)[0].replace(/[。，、！？）》」”]+$/u,'');
    // Only the fixed final route marker is redundant. Never guess key bytes.
    if(/^#[dmw][a-z0-9]{7}\.(?:[a-z0-9-]{1,63}\.){1,2}[A-Za-z0-9_-]{43}$/.test(hash))
      return hash+hash[1];
    return hash;
  }catch{return '';}
}

export function joinMail(direct,windowMail){
  const a=parseDirect(direct.hash),b=parseDelivery(windowMail.hash);
  if(a.key!==b.key)throw new PostError('两封信没能合在一起。');
  const expires=Math.min(a.expires,b.expires);
  const stamp=(expires/1000).toString(36).padStart(7,'0');
  return {service:'auto',expires,hash:'#m'+stamp+'.'+a.id+'.'+b.slug+'.'+a.key+'m'};
}
export function splitMail(hash,now=Date.now()){
  const [,date,id,slug,key]=/^#m([a-z0-9]{7})\.([a-f0-9-]{11})\.([a-z0-9-]{1,63})\.([A-Za-z0-9_-]{43})m$/.exec(hash)||[];
  if(!key)throw new PostError('链接好像少了一截，试试原来的二维码。');
  const direct='#d'+date+'.'+id+'.'+key+'d',backup='#w'+date+'.'+slug+'.'+key+'w';
  parseDirect(direct,now);
  parseDelivery(backup,now);
  return {direct,backup};
}

export async function postBoth(body,secret,signal){
  const [first,second]=await Promise.allSettled([postDirect(body,secret,signal),publish(body,secret,signal)]);
  const primary=first.value,backup=second.value;
  if(signal.aborted){
    if(backup)await withdraw(backup).catch(()=>{});
    throw new DOMException('Aborted','AbortError');
  }
  if(primary&&backup)return joinMail(primary,backup);
  if(primary||backup)return {...(primary||backup),single:true};
  throw new PostError('两个信箱都没连上，照片还留在这里。');
}

// Prefer one direct read. Start the alternative after a short head start,
// or immediately on failure. Only a decoded, authenticated card may win.
export function firstCard(primary,alternate,delay=1250){
  const controller=new AbortController();
  const signal=controller.signal;
  let started=false,timer,start,offline;
  const other=new Promise((resolve,reject)=>{
    start=()=>{
      if(started||signal.aborted)return;
      started=true;
      Promise.resolve().then(()=>alternate(signal)).then(resolve,reject);
    };
    if(delay===0)start();
    else timer=setTimeout(start,delay);
  });
  const first=Promise.resolve().then(()=>primary(signal)).catch(error=>{start();throw error;});
  return new Promise((resolve,reject)=>{
    // Do not miss a quick Wi-Fi to cellular switch while an iframe is
    // waiting for its timeout. The reader will re-arm on reconnection.
    offline=()=>reject(new PostError('信号断了，等网络好些再试试。'));
    globalThis.addEventListener?.('offline',offline,{once:true});
    let failures=0;
    const failed=()=>{
      if(++failures===2)reject(new PostError('信还没取到，等网络好些再来看看。'));
    };
    first.then(resolve,failed);
    other.then(resolve,failed);
  }).finally(()=>{
    globalThis.removeEventListener?.('offline',offline);
    clearTimeout(timer);
    controller.abort();
  });
}

export async function receiveBoth(hash,open,onProgress,transfer=download()){
  const {direct,backup}=splitMail(hash);
  // WebViews sometimes leave a cross-origin request pending until timeout.
  // Give either mailbox the chance to deliver the very first photo.
  const wechat=/MicroMessenger/i.test(globalThis.navigator?.userAgent||'');
  const read=(delay,timeout)=>firstCard(
    signal=>receiveDirect(direct,open,text=>{if(!signal.aborted)onProgress?.(text);},{signal,timeout,transfer}),
    signal=>{
      if(delay&&!transfer.offset)onProgress?.('照片还在路上，正从另一边取信…');
      return receiveDelivery(backup,open,null,signal,timeout);
    },delay
  );
  try{return await read(wechat?0:1250,12500);}
  catch(error){
    if(globalThis.navigator?.onLine===false)throw error;
    onProgress?.('刚才没接上，再等一会儿…');
    await new Promise(resolve=>setTimeout(resolve,850));
    splitMail(hash); // Recheck the lifetime after a suspended browser resumes.
    return read(0,24000);
  }
}
