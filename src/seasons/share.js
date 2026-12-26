import {QrCode} from '../vendor/qrcodegen.js';
import {sendParcel} from '../christmas/parcel.js';
import {encodeLetter,linkTo} from './letter.js';
import {occasion} from './catalog.js';

export function download(canvas,name){
  const image=canvas.toDataURL('image/png');
  if(!image.startsWith('data:image/png'))throw Error('图片太长了，可以少留几处空行再试。');
  if(/MicroMessenger/i.test(navigator.userAgent)){
    const panel=document.getElementById('download');
    panel.querySelector('img').src=image;
    panel.showModal();
  }else{
    const a=document.createElement('a');
    a.href=image;a.download=name+'.png';a.click();
  }
}
export function paintQR(url,art,card,expires){
  const qr=QrCode.encodeText(url,expires?QrCode.Ecc.QUARTILE:url.length>780?QrCode.Ecc.LOW:QrCode.Ecc.MEDIUM);
  const out=document.createElement('canvas');
  out.width=1040;out.height=1740;
  const ctx=out.getContext('2d');
  ctx.fillStyle='#fffcf4';ctx.fillRect(0,0,out.width,out.height);
  ctx.fillStyle='#334f46';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font=card.title.trim()===occasion(card.id).title?'78px PostTitle, KaiTi, serif':'68px SeasonNote, KaiTi, serif';
  ctx.fillText(card.title.trim()||occasion(card.id).name,520,102,926);
  // Keep the full scene, including the moon, lanterns and other clues at the edges.
  if(art?.naturalWidth)ctx.drawImage(art,100,187,840,560);
  const unit=Math.floor(850/(qr.size+8)),side=unit*qr.size;
  const x=Math.round((out.width-side)/2),y=Math.round(1181-side/2);
  ctx.fillStyle='#142d38';
  for(let j=0;j<qr.size;j++)for(let i=0;i<qr.size;i++)
    if(qr.getModule(i,j))ctx.fillRect(x+i*unit,y+j*unit,unit,unit);
  ctx.font='39px SeasonNote, KaiTi, serif';
  const line=expires?'扫码拆信 · '+new Date(expires).toLocaleString('zh-CN',{hour12:false})+' 前有效':'四季来信  ·  扫码拆信';
  ctx.fillText(line,520,1651,956);
  return out;
}
export function createShare($,save){
  const send=$('send'),notice=$('notice');
  const link=$('link'),qr=$('qr');
  let job,stamp;
  function clear(){
    job?.abort();job=null;
    $('ready').hidden=link.hidden=$('policy').hidden=true;
    $('visit').removeAttribute('href');
    link.value='';notice.textContent='';
    qr.removeAttribute('src');stamp=null;
    $('consent').onclick=null;
  }
  send.onclose=()=>{if(!send.open)clear();};
  $('local-only').onclick=()=>{send.close();save();};
  $('native').hidden=!navigator.share;
  $('native').onclick=async()=>{
    try{await navigator.share({url:link.value,title:'四季来信'});}
    catch(e){if(e.name!=='AbortError')notice.textContent='也可以复制链接发给对方。';}
  };
  $('copy').onclick=async()=>{
    const url=link.value;
    try{await navigator.clipboard.writeText(url);if(link.value===url)notice.textContent='链接复制好了。';}
    catch{if(link.value===url){link.hidden=false;link.focus();link.select();notice.textContent='长按选中的链接就能复制。';}}
  };
  $('save-code').onclick=()=>download(stamp,'四季来信·扫码拆信');
  return (card,photos,painting)=>{
    clear();
    send.showModal();
    function show(hash,expires){
      const url=linkTo(hash,location.href);
      stamp=paintQR(url,painting,card,expires);
      qr.src=stamp.toDataURL('image/png');
      link.value=url;$('visit').href=url;
      $('ready').hidden=false;$('policy').hidden=true;
      notice.textContent=expires?'照片随信寄存了 7 天。':'信就藏在链接里，点开或扫码都能读。';
    }
    if(!photos.length){
      try{show(encodeLetter(card));}
      catch{notice.textContent='二维码装不下这些字，可以存成一张长图。';}
      return;
    }
    $('policy').hidden=false;$('consent').disabled=false;
    $('consent').onclick=async()=>{
      const controller=job=new AbortController();
      $('consent').disabled=true;notice.textContent='正在加密寄存…';
      try{
        const receipt=await sendParcel(card,photos,controller.signal,'auto',encodeLetter);
        if(job!==controller||!send.open)return;
        show(receipt.hash,receipt.expires);
        if(receipt.single)notice.textContent='一处信箱已收到，另一路暂时没连上。';
      }catch{
        if(job!==controller)return;
        $('consent').disabled=false;notice.textContent='这次没能寄到。照片还在，可以重试或先存图。';
      }
    };
  };
}
