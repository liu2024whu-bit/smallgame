// A temporary page carries a sealed envelope, never its read key. It runs
// only inside an isolated frame. The greeting and photos are opened here.
const api='https://api.temp.md/temps';
export const PACKET_LIMIT=2300000;
const lifetime=7*86400000;
const slugPattern=/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const network='这会儿没连上信箱。';
const gone='这封信已经到期或被收回了。';
export class PostError extends Error{}
class MissingLetter extends PostError{}
function check(value){
  if(!value)throw new PostError('这封信没收全，试试原来的链接或二维码。');
}

export function parseDelivery(hash,now=Date.now()){
  const [,date,slug,key]=/^#w([a-z0-9]{7})\.([a-z0-9-]{1,63})\.([a-zA-Z0-9_-]{43})w$/.exec(hash)||[];
  check(slugPattern.test(slug||''));
  const expires=parseInt(date,36)*1000;
  if(expires<=now)throw new PostError(gone);
  return {slug,expires,key};
}

// This small, static document does not request resources or receive messages.
// A sandboxed child has an opaque origin, no cookies or storage access and
// cannot inspect the parent URL. The one outbound message targets the game.
const bridge='parent.postMessage({snowpost:document.getElementById("packet").textContent},"https://liu2024whu-bit.github.io")';
export async function sealedPage(envelope){
  check(envelope.size<=PACKET_LIMIT);
  const bytes=new Uint8Array(await envelope.arrayBuffer());
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(bridge));
  const hash=btoa(String.fromCharCode(...new Uint8Array(digest)));
  const parts=[`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'sha256-${hash}';base-uri 'none';form-action 'none'">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow">
<title>雪夜来信</title></head><body>这是一封加密的信。请用收到的完整链接或二维码拆信。
<script type="application/octet-stream" id="packet">`];
  // Multiples of three keep padding out of intermediate pieces.
  for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
  parts.push('</script><script>'+bridge+'</script></body></html>');
  return new Blob(parts,{type:'text/html'});
}

async function contact(path,options,timeout){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);
  try{
    const res=await fetch(api+path,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
      cache:'no-store',signal:controller.signal,...options});
    if(res.status===429)throw new PostError('刚刚寄出的信有点多，稍后再试试。');
    if(options.method==='DELETE'&&[404,410].includes(res.status))return;
    if(!res.ok)throw new PostError(network);
    if(options.method==='POST')return await res.json();
  }catch(error){
    if(error instanceof PostError)throw error;
    throw new PostError(network);
  }finally{clearTimeout(timer);}
}
export async function withdraw({id,cancel}){
  check(/^[a-zA-Z0-9_-]{1,96}$/.test(id)&&typeof cancel==='string'&&cancel.length>15&&cancel.length<=512);
  await contact('/'+id,{method:'DELETE',headers:{Authorization:'Bearer '+cancel}},18000);
}
export async function publish(body,secret,signal){
  const form=new FormData();
  form.append('file',await sealedPage(body),'index.html');
  if(signal?.aborted)throw new PostError(network);
  // Finish an in-flight POST even after the window closes so the caller
  // can remove a late receipt instead of abandoning it on the host.
  const {canonicalUrl,tempId:id,updateToken:cancel,expiresAt}=await contact('',{method:'POST',body:form},60000);
  const slug=/^https:\/\/([a-z0-9-]+)\.temp\.md\/?$/.exec(canonicalUrl)?.[1];
  const expires=Math.floor(Date.parse(expiresAt)/1000)*1000;
  const left=expires-Date.now();
  const receipt={id,cancel,expires,service:'window'};
  try{
    check(/^[a-zA-Z0-9_-]{1,96}$/.test(id)&&typeof cancel==='string'&&cancel.length>15);
    check(slugPattern.test(slug||'')&&left>0&&left<lifetime+86400000);
    const hash='#w'+(expires/1000).toString(36).padStart(7,'0')+'.'+slug+'.'+secret+'w';
    return {...receipt,hash};
  }catch(error){await withdraw(receipt).catch(()=>{});throw error;}
}

function frameRead(slug,timeout,signal){
  return new Promise((resolve,reject)=>{
    const frame=document.createElement('iframe');
    frame.hidden=true;
    frame.loading='eager';
    frame.title='读取加密来信';
    frame.sandbox='allow-scripts';
    frame.referrerPolicy='no-referrer';
    frame.setAttribute('credentialless','');
    let wait,settled=false;
    const stop=()=>end(new PostError(network));
    const timer=setTimeout(()=>end(new PostError('这封信还在路上，稍后可以重新打开。')),timeout);
    function end(error,buffer){
      if(settled)return;
      settled=true;
      clearTimeout(timer);clearTimeout(wait);
      signal?.removeEventListener('abort',stop);
      window.removeEventListener('message',receive);
      frame.remove();
      if(error)reject(error);else resolve(buffer);
    }
    function receive(event){
      if(event.source!==frame.contentWindow||event.origin!=='null')return;
      const encoded=event.data?.snowpost;
      if(typeof encoded!=='string')return;
      try{
        check(encoded.length>=72&&encoded.length<=Math.ceil(PACKET_LIMIT/3)*4);
        const binary=atob(encoded);
        const data=new Uint8Array(binary.length);
        for(let i=0;i<binary.length;i++)data[i]=binary.charCodeAt(i);
        end(null,data.buffer);
      }catch{end(new PostError('没能读全这封信，可以重新打开。'));}
    }
    if(signal?.aborted){stop();return;}
    signal?.addEventListener('abort',stop,{once:true});
    window.addEventListener('message',receive);
    frame.onerror=()=>end(new PostError(network));
    // A revoked page returns the host's default page without a packet.
    frame.onload=()=>{if(frame.isConnected)wait=setTimeout(()=>end(new MissingLetter('没能取到这封信，可能已被收回，或网络暂时不通。')),2200);};
    frame.src='https://'+slug+'.temp.md/';
    document.body.append(frame);
  });
}

export async function receiveDelivery(hash,open,onProgress,signal,timeout=13500){
  const {slug,key,expires}=parseDelivery(hash);
  let buffer;
  try{buffer=await frameRead(slug,signal?timeout:22000,signal);}
  catch(error){
    if(signal||error instanceof MissingLetter||!navigator.onLine||Date.now()>=expires)throw error;
    onProgress?.('信还没到，再等一会儿…');
    await new Promise(resolve=>setTimeout(resolve,800));
    buffer=await frameRead(slug,32000);
  }
  if(expires<=Date.now())throw new PostError(gone);
  return {...await open(buffer,key),expires};
}
