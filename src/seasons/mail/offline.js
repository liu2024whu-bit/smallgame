import {printPhoto} from '../../christmas/parcel.js';

const escapeText=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'",'&#39;');
function picture(src){
  if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src))throw Error('没能印好图片。');
  return src;
}

// Native disclosure widgets work offline and with JavaScript disabled. Only
// the visible words and freshly printed pixels are part of this document.
export function offlineHTML(card,cover,images){
  const words=[card.title,card.to,card.note,card.from].filter(Boolean).map(escapeText).join('&#10;');
  const album=images.map((src,i)=>`<details><summary><img src="${picture(src)}" alt="第 ${i+1} 张照片"><span>${i+1} · </span><span class="more">放大</span><span class="less">收起</span></summary></details>`).join('');
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>四季来信</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#eee4cf;color:#355749;font:17px/1.65 KaiTi,STKaiti,serif;text-align:center}
main{max-width:780px;margin:auto;padding:clamp(8px,3vw,22px) clamp(6px,2vw,16px) 32px}
img{display:block;width:100%;box-shadow:0 3px 12px #59482f38}
h1{font-size:1.2em;font-weight:400;margin:1.25em auto .45em;letter-spacing:.18em}
section{display:flex;flex-wrap:wrap;justify-content:center;gap:1em;padding:.5em}
details{flex:0 0 28%;max-width:162px}
summary{cursor:pointer;list-style:none;padding:4px;touch-action:manipulation}
summary::-webkit-details-marker{display:none}
summary:focus-visible{outline:2px solid #355749}
summary img{border-radius:50%;margin-bottom:.45em}
details[open]{flex-basis:100%;max-width:none}
details[open] img{max-width:min(100%,78vh);margin-inline:auto}
details[open] .more,details:not([open]) .less{display:none}
</style></head><body><main>
<img src="${picture(cover)}" alt="${words||'四季来信'}">
${album?'<h1>夹在信里的照片</h1><section aria-label="点照片可以放大或收起">'+album+'</section>':''}
</main></body></html>`;
}
function dataURL(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
export async function offlineFile(card,photos,canvas,signal){
  let cover;
  try{
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
    cover=await dataURL(blob);
  }finally{canvas.width=canvas.height=1;}
  const images=[];
  for(const crop of photos){
    signal.throwIfAborted();
    const frame=await printPhoto(crop);
    images.push(await dataURL(new Blob([frame],{type:'image/jpeg'})));
  }
  signal.throwIfAborted();
  return new Blob([offlineHTML(card,cover,images)],{type:'text/html;charset=utf-8'});
}
