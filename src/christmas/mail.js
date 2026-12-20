import { QrCode } from '../vendor/qrcodegen.js';
import { letterCode } from './letter-code.js';
import { INKS,SCENES } from './looks.js';

// Some browsers put a full colour profile into every tiny WebP. Copy only
// the compressed square frame and rebuild the short standard container.
function frame(buffer){
  const view=new DataView(buffer);
  for(let pos=12;pos+8<buffer.byteLength;){
    const size=view.getUint32(pos+4,true);
    const next=pos+8+size+(size&1);
    if(next>buffer.byteLength)break;
    if(view.getUint32(pos)===0x56503820){
      const bytes=new Uint8Array(12+next-pos);
      bytes.set([82,73,70,70,0,0,0,0,87,69,66,80]);
      new DataView(bytes.buffer).setUint32(4,bytes.length-8,true);
      bytes.set(new Uint8Array(buffer,pos,next-pos),12);
      return bytes;
    }
    pos=next;
  }
  throw Error('不能缩印这张照片。');
}

async function thumbnail({photo,x,y,side},limit){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  for(const [size,q] of [[96,.58],[72,.43],[56,.35],[48,.27],[40,.21],[32,.18],[24,.13],[20,.08]]){
    canvas.width=canvas.height=size;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(photo,x,y,side,side,0,0,size,size);
    const blob=await new Promise(ok=>canvas.toBlob(ok,'image/webp',q));
    if(blob?.type!=='image/webp')break;
    const bytes=frame(await blob.arrayBuffer());
    if(bytes.length<=limit)return bytes;
  }
  throw Error('这张照片没法放进二维码。');
}

async function address(card,photos){
  const base=new URL('letter.html',location.href).href;
  const plain=base+letterCode(card);
  if(!photos.length)return plain;
  const budget=Math.min(1250,Math.floor((1760-plain.length)*.75)-10);
  if(budget<100*photos.length)throw Error('这次笔迹比较多。');
  const prints=await Promise.all(photos.map(photo=>thumbnail(photo,Math.floor(budget/photos.length))));
  return base+letterCode({...card,prints});
}

function paintCode(canvas,url,landscape,look){
  const qr=QrCode.encodeText(url,url.length<850?QrCode.Ecc.MEDIUM:QrCode.Ecc.LOW);
  const ctx=canvas.getContext('2d');
  const size=canvas.width;
  ctx.fillStyle='#fffcf2';
  ctx.fillRect(0,0,size,canvas.height);
  const cut=Math.min(landscape.naturalHeight,landscape.naturalWidth*360/size);
  ctx.drawImage(landscape,0,landscape.naturalHeight-cut,landscape.naturalWidth,cut,0,0,size,360);
  const wash=ctx.createLinearGradient(0,0,0,364);
  for(const [stop,c] of [[0,'#132645bb'],[.44,'#152c5499'],[.75,'#102e540a'],[1,'#fffcf2']])wash.addColorStop(stop,c);
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,size,364);
  ctx.fillStyle=INKS[look.palette];
  ctx.textAlign='center';
  ctx.font='68px WinterScript, Georgia, serif';
  ctx.fillText('Winter Wishes',size/2,88);
  ctx.fillStyle='#fff9e4';
  ctx.font='80px WinterBrush, KaiTi, serif';
  ctx.fillText('雪 夜 来 信',size/2,186);

  const unit=Math.floor(788/(qr.size+8)),span=qr.size*unit;
  const x=Math.round((size-span)/2),y=Math.round(726-span/2);
  ctx.fillStyle='#102b43';
  for(let j=0;j<qr.size;j++)for(let i=0;i<qr.size;i++)
    if(qr.getModule(i,j))ctx.fillRect(x+i*unit,y+j*unit,unit,unit);
  ctx.fillStyle='#475c56';
  ctx.font='38px KaiTi, STKaiti, serif';
  ctx.fillText('扫一扫，拆开这封信',size/2,1150);
}

export function createMail(send,save){
  const $=id=>send.querySelector('#'+id);
  const stamp=$('stamp'),status=$('mail-status'),preview=$('test-letter');
  const qrPreview=$('test-code');
  const include=$('with-prints'),policy=$('photo-policy'),manual=$('link-fallback');
  let link='',ticket=0,show;
  const native=$('share-native');
  native.hidden=!navigator.share;
  function clear(){
    link='';
    manual.value='';
    manual.hidden=true;
    preview.removeAttribute('href');
    preview.hidden=true;
    qrPreview.removeAttribute('href');
    for(const b of $('share-tools').children)b.disabled=true;
    stamp.width=stamp.width;
  }
  $('mail-close').onclick=()=>send.close();
  $('save-letter').onclick=()=>{send.close();save();};
  send.onclose=()=>{
    if(send.open)return;
    ticket++;
    clear();
    show=null;
    include.checked=false;
  };
  include.onchange=()=>show?.();
  $('copy-link').onclick=async()=>{
    const current=link;
    if(!current)return;
    try{
      await navigator.clipboard.writeText(current);
      if(current===link)status.textContent='链接复制好了，粘贴到聊天里就能寄出。';
    }catch{
      if(current!==link)return;
      manual.hidden=false;
      manual.value=current;
      manual.focus();manual.select();
      status.textContent='浏览器没有自动复制，可以长按选中的链接。';
    }
  };
  native.onclick=async()=>{
    if(!link)return;
    try{await navigator.share({url:link,title:'一封雪夜来信'});}
    catch(error){if(error.name!=='AbortError')status.textContent='这里可以用「复制链接」来分享。';}
  };
  $('save-qr').onclick=()=>{
    if(!link)return;
    const current=link;
    stamp.toBlob(blob=>{
      if(!blob||current!==link)return;
      const a=document.createElement('a');
      a.download='雪夜来信-扫码拆信.png';
      const url=a.href=URL.createObjectURL(blob);
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent='小卡已生成，发原图更容易扫到。';
    });
  };
  return (card,photos)=>{
    const scene=new Image();
    scene.src=SCENES[card.look.scene];
    include.checked=false;
    $('photo-choice').hidden=!photos.length;
    show=async()=>{
      const id=++ticket;
      clear();
      const adding=include.checked;
      policy.textContent=adding?'复制和分享的链接带小图。为方便扫码，二维码只寄灯画和文字。':'照片默认留在本机。勾选后，拿到链接的人也能看见小图。';
      status.textContent='正在盖邮戳…';
      try{
        const [url]=await Promise.all([address(card,adding?photos:[]),scene.decode()]);
        if(id!==ticket)return;
        const target=adding?await address(card,[]):url;
        if(id!==ticket)return;
        paintCode(stamp,target,scene,card.look);
        link=url;
        qrPreview.href=target;
        preview.href=url;
        preview.hidden=!adding;
        for(const b of $('share-tools').children)b.disabled=false;
        status.textContent='拿到链接或二维码的人都能读信和转发。'+(target.length>650?'笔迹较多，直接发链接更方便。':'');
      }catch{
        if(id!==ticket)return;
        if(adding){
          include.checked=false;
          await show();
          if(id+1===ticket&&link)policy.textContent='小图没能放进链接。想带上照片，可以存离线来信。';
        }else status.textContent='小卡没能印好。还可以把信存到本机。';
      }
    };
    send.showModal();
    show();
  };
}
