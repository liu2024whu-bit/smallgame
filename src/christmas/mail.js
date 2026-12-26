import { QrCode } from '../vendor/qrcodegen.js';
import { sendParcel,recallParcel,PostError } from './parcel.js';
import { letterCode,noteLimit } from './letter-code.js';
import { INKS,SCENES } from './looks.js';
import { yearCard,springCard,HEADINGS } from './stationery.js';
import { createPaper,paperFields } from './paper.js';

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
  for(const [size,q] of [[96,.58],[72,.43],[56,.35],[48,.27],[40,.21],[32,.18],[24,.13],[20,.08],[16,.06],[12,.05]]){
    canvas.width=canvas.height=size;
    ctx.fillStyle='#fff3d9';ctx.fillRect(0,0,size,size);
    ctx.beginPath();ctx.arc(size/2,size/2,size*.366/.74,0,Math.PI*2);ctx.clip();
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(photo,x,y,side,side,0,0,size,size);
    const blob=await new Promise(ok=>canvas.toBlob(ok,'image/webp',q));
    if(blob?.type!=='image/webp')break;
    const bytes=frame(await blob.arrayBuffer());
    if(bytes.length<=limit)return bytes;
  }
  throw Error('这张照片没法放进二维码。');
}

// In-app browsers may keep the previous self-contained reader for a long
// time. Version the public shell only. The entire letter stays after #.
function readerURL(){
  const url=new URL('letter.html',location.href);
  const version=new URL(import.meta.url).searchParams.get('v');
  if(/^\d+$/.test(version))url.searchParams.set('v',version);
  return url.href;
}

async function address(card,photos){
  const base=readerURL();
  const layout=card.layout?.filter(Boolean);
  const mounts=card.fields.mounts?.filter((_,i)=>card.layout?.[i]);
  const plain=base+letterCode({...card,layout,fields:{...card.fields,mounts}});
  if(!photos.length)return plain;
  const budget=Math.min(680,Math.floor((1180-plain.length)*.75)-10);
  if(budget<100*photos.length)throw Error('这次笔迹比较多。');
  const prints=await Promise.all(photos.map(photo=>thumbnail(photo,Math.floor(budget/photos.length))));
  return base+letterCode({...card,prints});
}

function paintCode(canvas,url,landscape,look,due,puzzle,year,springHeading){
  // A short HD address leaves room for more error correction after a chat
  // compresses the saved image. Keep long in-fragment thumbnails less dense.
  const qr=QrCode.encodeText(url,due?QrCode.Ecc.QUARTILE:url.length<850?QrCode.Ecc.MEDIUM:QrCode.Ecc.LOW);
  const ctx=canvas.getContext('2d');
  const size=960;
  ctx.fillStyle='#fffcf2';
  ctx.fillRect(0,0,size,canvas.height);
  if(landscape.naturalWidth){
    const cut=Math.min(landscape.naturalHeight,landscape.naturalWidth*360/size);
    ctx.drawImage(landscape,0,landscape.naturalHeight-cut,landscape.naturalWidth,cut,0,0,size,360);
  }else{
    ctx.fillStyle='#25435c';ctx.fillRect(0,0,size,360);
  }
  const wash=ctx.createLinearGradient(0,0,0,364);
  for(const [stop,c] of [[0,'#132645bb'],[.44,'#152c5499'],[.75,'#102e540a'],[1,'#fffcf2']])wash.addColorStop(stop,c);
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,size,364);
  ctx.fillStyle=INKS[look.palette];
  ctx.textAlign='center';
  ctx.font=springHeading?'45px WinterPen, KaiTi, serif':'68px WinterScript, Georgia, serif';
  ctx.fillText(springHeading?springHeading[1]:year?'Happy New Year':'Winter Wishes',size/2,88);
  ctx.fillStyle='#fff9e4';
  ctx.font='80px WinterBrush, KaiTi, serif';
  ctx.fillText(springHeading?[...springHeading[0]].join(' '):year?'新 年 快 乐':'雪 夜 来 信',size/2,186);

  const unit=Math.floor(788/(qr.size+8)),span=qr.size*unit;
  const x=Math.round((size-span)/2),y=Math.round(726-span/2);
  ctx.fillStyle='#102b43';
  for(let j=0;j<qr.size;j++)for(let i=0;i<qr.size;i++)
    if(qr.getModule(i,j))ctx.fillRect(x+i*unit,y+j*unit,unit,unit);
  ctx.fillStyle='#475c56';
  ctx.font='38px KaiTi, STKaiti, serif';
  const caption=springHeading?'扫一扫，点亮小羊灯':year?'扫一扫，一起倒数到 2027':puzzle?'四声铃响，拆开来信':'扫一扫，拆开这封信';
  ctx.fillText(due?(springHeading?'灯下读信':year?'跨年烟花':puzzle?'解铃读信':'扫一扫拆信')+'  ·  '+due+' 前有效':caption,size/2,1150);
}


function dateLabel(when){
  const d=new Date(when);
  const two=n=>String(n).padStart(2,'0');
  return (d.getMonth()+1)+'月'+d.getDate()+'日 '+two(d.getHours())+':'+two(d.getMinutes());
}
const modes=['no-prints','with-prints','high-prints'];
export function createMail(send,save,showPicture,tryPhotos){
  const $=id=>send.querySelector('#'+id);
  const stamp=$('stamp'),status=$('mail-status'),preview=$('test-code'),mark=$('postmark');
  const policy=$('photo-policy'),manual=$('link-fallback'),native=$('share-native');
  const seal=$('seal-photos'),recall=$('take-back'),route=$('mailbox');
  const kind=$('delivery-kind'),puzzle=$('bell-letter'),note=$('letter-note');
  let modeId=0,pending,preferredMode=2;
  function stationery(){
    $('note-page').hidden=!puzzle.checked;
    $('note-count').textContent=note.value.length+' / '+noteLimit;
    $('save-letter').hidden=puzzle.checked;
    $('send-intro').hidden=puzzle.checked||!$('photo-choice').hidden;
    $('send-intro').textContent=note.value.trim()?'信纸还留在草稿里。这次只寄贺卡。':'朋友点开链接或扫一下小卡，就能收到祝福。';
  }
  kind.onchange=e=>{if(e.target.type==='radio')show?.(modeId);};
  note.oninput=()=>{
    stationery();
    if(modeId===2)return;
    // Retire the previous QR as soon as the ink changes.
    if(!pending)send.style.setProperty('--draft-height',send.querySelector('.mail-art').offsetHeight+'px');
    ticket++;clear(true);
    pending=setTimeout(()=>show?.(modeId),320);
  };
  const base=readerURL();
  const canvas=document.createElement('canvas');
  const wechat=/MicroMessenger/i.test(navigator.userAgent);
  let link='',ticket=0,show,job,confirm=0;
  native.hidden=!navigator.share;
  if(wechat)$('save-qr').textContent='长按存图';
  const idle='拿到链接或二维码的人都能读信和转发。';
  function clear(typing=false){
    clearTimeout(pending);pending=null;
    send.toggleAttribute('data-writing',typing);
    if(!typing)send.style.removeProperty('--draft-height');
    link='';
    job?.abort();job=null;
    clearTimeout(confirm);confirm=0;
    recall.textContent='收回这封信';
    recall.hidden=seal.hidden=true;
    manual.value='';manual.hidden=true;
    preview.removeAttribute('href');
    $('mail-route').hidden=true;
    $('opening-view').hidden=true;
    $('share-tools').hidden=preview.hidden=!typing;
    stamp.removeAttribute('src');stamp.hidden=true;
    $('high-preview').hidden=true;
    $('test-photos').hidden=true;
    $('high-preview').replaceChildren();
    mark.hidden=false;mark.textContent='正在盖邮戳…';
    status.textContent=typing?'改好后，小卡会跟着更新。':'';
    for(const b of $('share-tools').children)b.disabled=true;
  }
  route.onchange=()=>show?.(2);
  $('mail-close').onclick=()=>send.close();
  const photoLetter=$('photo-letter');
  photoLetter.onclick=async()=>{
    photoLetter.disabled=true;
    photoLetter.textContent='正在冲印…';
    try{await showPicture();}
    catch{status.textContent='长图没印出来，照片还在。也可以存一份离线信。';}
    finally{photoLetter.disabled=false;photoLetter.textContent='微信长图';}
  };
  $('save-letter').onclick=()=>{send.close();save();};
  send.onclose=()=>{
    if(send.open)return;
    ticket++;
    clear();show=null;
    seal.onclick=recall.onclick=$('proof').onclick=$('test-photos').onclick=null;
  };
  modes.forEach((id,i)=>$(id).onclick=()=>{preferredMode=i;show?.(i);});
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
    const current=link;
    try{await navigator.share({url:current,title:'有一封信，等你拆开'});}
    catch(error){if(current===link&&error.name!=='AbortError')status.textContent='这里可以用「复制链接」来分享。';}
  };
  $('save-qr').onclick=()=>{
    if(!link)return;
    if(!wechat){
      const a=document.createElement('a');
      a.download='节日来信-扫码拆信.png';
      a.href=stamp.src;
      a.click();
    }
    status.textContent='长按小卡也可以保存，发原图更容易扫到。';
    if(wechat)stamp.scrollIntoView({block:'nearest'});
  };
  function compose(card,photos,previewTree){
    const year=yearCard(card.fields),spring=springCard(card.fields);
    $('test-photos').onclick=tryPhotos;
    $('proof').onclick=()=>{
      const paper=createPaper(paperFields(card.fields,note.value.trim()));
      paper.present(card.moving);
    };
    $('send-title').textContent=spring?'寄一盏灯':year?'寄一场烟花':'寄一场雪';
    $('direct-name').textContent=spring?'点亮花灯':year?'倒数看烟花':'直接拆信';
    $('puzzle-name').textContent=spring?'灯下读信':year?'零点读信':'解铃读信';
    $('note-caption').textContent=spring?'花灯亮起来，这封信就到了。':year?'烟花开了，再拆这封信。':'四声铃响过，才看得到这段话。';
    const scene=new Image();
    scene.src=SCENES[card.look.scene];
    send.style.setProperty('--mail-scene',`url("${scene.src}")`);
    let parcel,sprig;
    route.value='auto';
    $('photo-choice').hidden=!photos.length;
    modes.forEach(name=>$(name).disabled=false);
    $('send-intro').hidden=!!photos.length;
    show=async(mode=0,generate=false)=>{
      modeId=mode;
      const sealed=puzzle.checked;
      const letter=sealed?{...card,note:note.value.trim()}:card;
      photoLetter.hidden=!photos.length||mode===0;
      if(sealed)photoLetter.hidden=true;
      $('local-note').textContent=sealed?'这封信可以用链接或二维码寄出。拿到的人也能转发。':photoLetter.hidden?(photos.length?'离线信会保留照片，只在本机生成。':year?'离线版保留钟面和祝福，倒数烟花在链接和二维码里。':'离线信存为 HTML 文件，断网也能用浏览器拆开。'):'微信长图把贺卡和照片印在一起，无需上传。离线信可以用浏览器拆开。';
      const id=++ticket;
      clear(mode!==2&&sealed&&!!pending);
      if(parcel?.expires<=Date.now())parcel=null;
      kind.disabled=!!parcel;
      stationery();
      modes.forEach((name,i)=>$(name).setAttribute('aria-pressed',i===mode));
      if(mode===0)policy.textContent='照片留在这里，选好的画片会跟信一起走。';
      if(mode===1)policy.textContent='小图随链接和二维码一起发出，不经信箱，没有期限，也不能收回。';
      if(mode===2){
        const direct=route.value==='direct'||route.value==='auto';
        policy.textContent={
          auto:'信和取景图在本机加密，寄到 transfr.one 和 temp.md。微信会自动取信。完整链接或二维码可读 7 天，寄出后不能收回。temp.md 另有 7 天恢复期。',
          window:'信和取景图在本机加密，密文存入 temp.md。7 天内可读，平台另留 7 天恢复期。更在意收信顺畅的话，可以选「微信 · 自动取信」。',
          direct:'信和取景图在本机加密，密文存入 transfr.one。拿到完整链接或二维码的人都能读信，有效期 7 天，寄出后不能收回。',
          original:'信和取景图在本机加密，密文存入原信箱。完整链接或二维码可读 7 天。部分网络可能打不开这个信箱。'
        }[route.value];
        seal.textContent=direct?'加密寄出 · 不可收回':'加密并生成高清来信';
        if(!parcel&&!generate){
          const strip=$('high-preview');
          sprig??=previewTree();
          strip.replaceChildren(sprig);
          strip.hidden=false;
          $('test-photos').hidden=false;
          mark.hidden=true;
          $('mail-route').hidden=false;
          $('opening-view').hidden=false;
          seal.hidden=false;
          seal.onclick=()=>show(2,true);
          return;
        }
        if(!parcel){
          kind.disabled=true;
          mark.textContent='正在封好信和照片…';
          modes.forEach(name=>$(name).disabled=true);
          job=new AbortController();
          try{
            const sent=await sendParcel({...letter,photoFirst:$('photo-first').checked},photos,job.signal,route.value);
            if(id!==ticket){if(sent.cancel)recallParcel(sent).catch(()=>{});return;}
            parcel=sent;
          }catch(error){
            if(id!==ticket)return;
            modes.forEach(name=>$(name).disabled=false);
            show(2);
            status.textContent=(error instanceof PostError?error.message:'照片没寄出。')+' 可以换个信箱再试，或存离线来信。';
            return;
          }finally{if(id===ticket){job=null;modes.forEach(name=>$(name).disabled=false);}}
        }
      }
      try{
        const [url]=await Promise.all([mode===2?base+parcel.hash:address(letter,mode===1?photos:[]),Promise.race([scene.decode().catch(()=>{}),new Promise(done=>setTimeout(done,1300))])]);
        if(id!==ticket)return;
        const due=mode===2?dateLabel(parcel.expires):'';
        // Keep a generous quiet zone on both the screen preview and the print.
        const scale=url.length>500?2:1;
        canvas.width=960*scale;canvas.height=1200*scale;
        canvas.getContext('2d').scale(scale,scale);
        paintCode(canvas,url,scene,card.look,due,sealed,year,spring&&HEADINGS[card.fields.heading]);
        stamp.src=canvas.toDataURL('image/png');
        stamp.hidden=false;mark.hidden=true;
        send.removeAttribute('data-writing');
        send.style.removeProperty('--draft-height');
        preview.href=link=url;
        $('share-tools').hidden=preview.hidden=false;
        for(const b of $('share-tools').children)b.disabled=false;
        status.textContent=url.length>500?'这张码比较密，发原图或直接发链接更稳。':spring?'对方轻点花灯，就能看见你的祝福。':year?'对方点开贺卡，才开始倒数。':sealed?'预览时也可以亲手摇一次铃。':idle;
        if(mode===2){
          const name={auto:'微信自动取信',window:'可收回信箱',direct:'手机直取',original:'原信箱'}[parcel.service];
          policy.textContent='信里有 '+photos.length+' 张照片。'+name+' · '+due+' 前可以拆信。';
          if(!parcel.cancel){
            const first=$('photo-first').checked?'扫码先看大图，轻点照片就能回到贺卡。':'扫一下，照片就挂在灯串上。';
            status.textContent=(parcel.single?'这次只寄到了一个信箱。':'')+first+'链接可以转发，寄出后不能收回。';
            return;
          }
          recall.hidden=false;
          status.textContent=(parcel.single?'这次只寄到了一个信箱。':'拿到链接的人也能转发。')+'关掉这个窗口前，还可以收回。';
          recall.onclick=async()=>{
            if(!confirm){
              recall.textContent='确定收回';
              status.textContent='收回后，已经寄出的链接和二维码都会失效。';
              confirm=setTimeout(()=>{confirm=0;recall.textContent='收回这封信';status.textContent=idle;},5500);
              return;
            }
            clearTimeout(confirm);confirm=0;
            const original=parcel;
            recall.disabled=true;
            modes.forEach(name=>$(name).disabled=true);
            try{
              await recallParcel(original);
              if(original===parcel)parcel=null;
              if(id===ticket){show(2);status.textContent='已经收回，原链接和二维码都不能再打开了。';}
            }catch{
              if(id===ticket){recall.textContent='收回这封信';status.textContent='还没收回，请稍后再试。';}
            }finally{
              recall.disabled=false;
              modes.forEach(name=>$(name).disabled=false);
            }
          };
        }
      }catch{
        if(id!==ticket)return;
        send.removeAttribute('data-writing');
        $('share-tools').hidden=preview.hidden=true;
        mark.textContent=mode===1?'小图放不下，照片还在本机':'小卡没印好';
        send.style.removeProperty('--draft-height');
        status.textContent=sealed?'信里有点挤，少几笔灯画或换成高清来信试试。':mode===1?'这里可以改用高清分享，或存一份离线来信。':'可以再试一次，或存一份离线来信。';
      }
    };
    send.showModal();
    show(photos.length?preferredMode:0);
    send.scrollTop=0;
    if(photos.length&&preferredMode===2)$('test-photos').focus({preventScroll:true});
  }
  compose.asPuzzle=()=>{puzzle.checked=true;};
  compose.draft=()=>({note:note.value,sealed:puzzle.checked,mode:preferredMode,first:$('photo-first').checked});
  compose.restore=draft=>{
    compose.reset();
    if(draft){
      note.value=draft.note;puzzle.checked=draft.sealed;
      preferredMode=draft.mode;$('photo-first').checked=draft.first;
    }
  };
  compose.reset=()=>{
    note.value='';kind.querySelector('[value=direct]').checked=true;
    preferredMode=2;$('photo-first').checked=true;
  };
  return compose;
}
