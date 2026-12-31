import {materials,vignette} from './sky/print.js';
import {pigmentsReady} from './gallery/atmosphere.js';
import {hasStage} from './sky/view.js';
import {QrCode} from '../vendor/qrcodegen.js';
import {sendParcel,recallParcel,PostError} from '../christmas/parcel.js';
import {encodeLetter,linkTo} from './letter.js';
import {occasion} from './catalog.js';
import {keepsake} from './export/still.js';
import {drawCrop,tinyLetter,tinyLimit} from './mail/tiny.js';
import {offlineFile} from './mail/offline.js';

function saveImage(image,name){
  if(!image.startsWith('data:image/png'))throw Error('图片太长了，可以少留几处空行再试。');
  if(/MicroMessenger/i.test(navigator.userAgent)){
    const panel=document.getElementById('download');
    const picture=panel.querySelector('img');
    picture.src=image;
    panel.onclose=()=>{if(!panel.open)picture.removeAttribute('src');};
    panel.showModal();panel.scrollTop=0;
  }else{
    const a=document.createElement('a');
    a.href=image;a.download=name+'.png';a.click();
  }
}
// Encode full prints outside the animation tick. The WeChat preview still
// uses an inline image so it can be long-pressed after the canvas is released.
export async function download(canvas,name,current=()=>true){
  if(!canvas.toBlob){saveImage(canvas.toDataURL('image/png'),name);return;}
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!current())return;
  if(!blob)throw Error('没能存下这张画。');
  if(/MicroMessenger/i.test(navigator.userAgent)){
    const data=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=reject;
      reader.readAsDataURL(blob);
    });
    if(current())saveImage(data,name);
    return;
  }
  saveFile(blob,name+'.png');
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
  if(art?.naturalWidth||art?.getContext&&art.width)ctx.drawImage(art,100,187,840,560);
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
const choices=[['auto','高清自动'],['window','可收回'],['tiny','随信小图'],['plain','不带图']];
const hd=mode=>mode==='auto'||mode==='window';
const caution='拿到链接或二维码的人都能读信和转发。';
function policyFor(mode,n){
  const intro='信和 '+n+' 张照片的圆形取景会在本机加密。';
  return intro+(mode==='auto'?
    '密文寄到 transfr.one 和 temp.md，自动取信，7 天内可读，寄出后无法收回。temp.md 另有 7 天恢复期。':
    '密文只寄到 temp.md，7 天内可读，平台另有 7 天恢复期。关闭这个窗口前可以收回。')+caution;
}
function control(tag,id,text=''){
  const node=document.createElement(tag);
  node.id=id;node.textContent=text;
  return node;
}
function saveFile(file,name='四季来信·离线来信.html'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);a.download=name;
  try{a.click();}
  finally{setTimeout(()=>URL.revokeObjectURL(a.href),60000);}
}
export function createShare($,save){
  const send=$('send'),notice=$('notice'),link=$('link'),qr=$('qr'),visit=$('visit');
  const ready=$('ready'),policy=$('policy'),consent=$('consent'),local=$('local-only');
  const modes=control('div','mail-modes'),recall=control('button','mail-recall','收回这封信');
  const saves=control('div','mail-saves'),hint=control('small','mail-hint');
  const long=control('button','mail-keepsake','微信长图'),file=control('button','mail-offline','离线来信');
  const noCode=control('span','mail-preview','点开预览');
  const crops=control('div','mail-crops');
  crops.setAttribute('aria-hidden','true');
  policy.prepend(crops);
  modes.setAttribute('role','group');modes.setAttribute('aria-label','链接里带什么照片');
  for(const [mode,label] of choices){
    const button=control('button','mail-'+mode,label);
    button.onclick=()=>select(mode);
    modes.append(button);
  }
  policy.before(modes);
  local.textContent='存画中信';
  saves.append(local,long,file,hint);
  send.append(recall,saves);
  visit.append(noCode);
  let mail,receipt,job,confirm;
  function resetRecall(){
    clearTimeout(confirm);confirm=0;
    recall.textContent='收回这封信';
  }
  function lock(busy,tiny=false){
    for(const button of [local,long,file,consent,recall])button.disabled=busy;
    for(const [mode] of choices){
      // Keep a sent receipt available across local previews, without posting
      // the same pictures again or mixing two different recall policies.
      $('mail-'+mode).disabled=busy&&!tiny||!!receipt&&hd(mode)&&receipt.mode!==mode;
    }
    ready.inert=busy&&!tiny;
  }
  function start(tiny=false){
    lock(true,tiny);
    return job=new AbortController();
  }
  function active(task){return job===task&&send.open;}
  function finish(task){
    if(job!==task)return;
    job=null;lock(false);
  }
  function clear(){
    job?.abort();job=null;resetRecall();
    ready.hidden=link.hidden=policy.hidden=recall.hidden=noCode.hidden=true;
    crops.replaceChildren();
    visit.removeAttribute('href');qr.removeAttribute('src');
    link.value='';notice.textContent='';
    if(receipt?.expires<=Date.now())receipt=null;
    lock(false);
  }
  send.onclose=()=>{
    if(send.open)return;
    mail=receipt=null;clear();
  };
  function show(hash,info,detail=caution,expires){
    const url=linkTo(hash,location.href);
    visit.href=link.value=url;
    ready.querySelector('small').textContent=detail;
    notice.textContent=info;
    ready.hidden=noCode.hidden=false;
    qr.hidden=$('save-code').hidden=true;
    qr.removeAttribute('src');
    const current=mail;
    // Never show the previous print while the landscape is loading. The link
    // can already be used even if the browser cannot allocate a QR canvas.
    const issue=art=>{
      if(current!==mail||!send.open||link.value!==url)return;
      try{
        const stamp=paintQR(url,art,current.card,expires);
        const image=stamp.toDataURL('image/png');
        stamp.width=stamp.height=1;
        if(!image.startsWith('data:image/png'))throw Error();
        qr.src=image;
        qr.hidden=$('save-code').hidden=false;noCode.hidden=true;
      }catch{
        notice.textContent+=' 二维码没印好，可以直接复制链接。';
      }
    };
    if(!hasStage(current.card.id))return issue(current.painting);
    const {id,design,motion}=current.card;
    const scene={id,design,motion};
    current.cover??=Promise.all([materials(scene),pigmentsReady()]).then(([stock,atlas])=>{
      if(!stock.art)return current.painting;
      const tile=Object.assign(document.createElement('canvas'),{width:840,height:560});
      return vignette(tile,scene,stock,atlas);
    }).catch(()=>current.painting);
    current.cover.then(issue);
  }
  function showReceipt(){
    const {hash,expires,cancel,single}=receipt;
    const due=new Date(expires).toLocaleString('zh-CN',{hour12:false});
    recall.hidden=!cancel;
    show(hash,(single?'这次只寄到一个信箱。':'')+due+' 前可以拆信。',
      caution+(cancel?'关闭这个窗口前可以收回。':'寄出后不能收回。'),expires);
  }
  async function select(mode){
    clear();
    mail.mode=mode;
    for(const [value] of choices)$('mail-'+value).setAttribute('aria-pressed',value===mode);
    const {card,photos}=mail;
    const plain=mode==='plain';
    local.hidden=plain&&!!photos.length;
    const posted=receipt&&!hd(mode)?'此前寄出的高清链接仍有效。':'';
    hint.textContent=posted+'文件只在本机生成，'+(plain?'不含照片。':'含 '+photos.length+' 张取景照。')+
      '离线来信用浏览器打开'+(plain?'。':'，点照片可放大。');
    if(hd(mode)){
      if(receipt){showReceipt();return;}
      try{crops.replaceChildren(...photos.map(crop=>drawCrop(document.createElement('canvas'),crop,128)));}
      catch{notice.textContent='有张取景照没能打开，请回到贺卡检查照片。';return;}
      policy.querySelector('p').textContent=policyFor(mode,photos.length);
      policy.hidden=false;
      consent.textContent=mode==='window'?'加密寄存 7 天 · 可收回':'加密寄存 7 天 · 不可收回';
      return;
    }
    if(plain){
      try{show(encodeLetter(mail.plain),photos.length?'这个链接只带画和文字，不含照片。':'点开小卡预览，或扫码拆信。');}
      catch{notice.textContent='链接装不下这封信，可以存一张微信长图。';}
      return;
    }
    const task=start(true);
    notice.textContent='正在本机缩印 '+photos.length+' 张取景照…';
    try{
      const hash=await tinyLetter(linkTo('',location.href),encodeLetter(card),photos,task.signal);
      if(!active(task))return;
      show(hash,'已夹入 '+photos.length+' 张小图，发二维码时请选择原图。',
        '链接最多 '+tinyLimit+' 个字符，图宽 12～96 像素，照片越多越模糊。小图在本机生成，不经信箱。链接未加密、无期限，无法收回。'+caution+'请勿夹带私密照片。');
    }catch{
      if(active(task))notice.textContent='链接限 '+tinyLimit+' 个字符，没能装下全部小图。可以少夹几张，或存离线来信。';
    }finally{finish(task);}
  }
  consent.onclick=async()=>{
    if(!send.open||!mail||job||policy.hidden||receipt||!hd(mail.mode))return;
    const {card,photos,mode}=mail;
    const task=start();
    notice.textContent='正在加密寄存…';
    try{
      const sent=await sendParcel(card,photos,task.signal,mode,encodeLetter);
      if(!active(task)){
        // The revocable service may finish its POST after the dialog closes.
        if(sent.cancel)await recallParcel(sent).catch(()=>{});
        return;
      }
      receipt={...sent,mode};
      policy.hidden=true;
      crops.replaceChildren();
      showReceipt();
    }catch(error){
      if(active(task))notice.textContent=(error instanceof PostError?error.message:'这次没能寄到。')+'可以重试或先存离线来信。';
    }finally{finish(task);}
  };
  recall.onclick=async()=>{
    if(!send.open||!receipt?.cancel||job||recall.hidden)return;
    if(!confirm){
      const previous=notice.textContent;
      recall.textContent='确定收回';
      notice.textContent='收回后，链接和二维码会失效。对方已经保存的副本仍会保留。';
      confirm=setTimeout(()=>{resetRecall();notice.textContent=previous;},6000);
      return;
    }
    resetRecall();
    const task=start();
    notice.textContent='正在收回…';
    try{
      await recallParcel(receipt);
      if(!active(task))return;
      receipt=null;
      select(mail.mode);
      notice.textContent='已经收回，原链接和二维码失效了。';
    }catch{
      if(active(task))notice.textContent='这次没能收回，请留在这个窗口重试。';
    }finally{finish(task);}
  };
  local.onclick=()=>{if(!receipt?.cancel)send.close();save();};
  function printLetter(){
    const {card,plain,photos,painting,stock,mode}=mail;
    const letter=mode==='plain'?plain:card,frames=mode==='plain'?[]:photos;
    return {letter,frames,canvas:keepsake(letter,frames,painting,stock)};
  }
  long.onclick=async()=>{
    if(job)return;
    const task=start();
    let canvas;
    try{
      canvas=printLetter().canvas;
      await download(canvas,'四季来信·微信长图',()=>active(task));
    }catch{if(active(task))notice.textContent='没能印出长图，可以少留几处空行再试。';}
    finally{
      if(canvas)canvas.width=canvas.height=1;
      finish(task);
    }
  };
  file.onclick=async()=>{
    if(job)return;
    resetRecall();
    const task=start();
    notice.textContent='正在本机装订离线来信…';
    try{
      const {letter,frames,canvas}=printLetter();
      const blob=await offlineFile(letter,frames,canvas,task.signal);
      if(!active(task))return;
      saveFile(blob);
      notice.textContent='请用浏览器打开下载的 HTML 文件。如果没有开始下载，可在系统浏览器里保存。';
    }catch{
      if(active(task))notice.textContent='没能存下离线来信，可以先存微信长图。';
    }finally{finish(task);}
  };
  $('native').hidden=!navigator.share;
  $('native').onclick=async()=>{
    const url=link.value;
    if(!url)return;
    try{await navigator.share({url,title:'四季来信'});}
    catch(e){if(link.value===url&&e.name!=='AbortError')notice.textContent='也可以复制链接发给对方。';}
  };
  $('copy').onclick=async()=>{
    const url=link.value;
    if(!url)return;
    try{await navigator.clipboard.writeText(url);if(link.value===url)notice.textContent='链接复制好了。';}
    catch{if(link.value===url){link.hidden=false;link.focus();link.select();notice.textContent='长按选中的链接就能复制。';}}
  };
  $('save-code').onclick=()=>{if(link.value&&qr.hasAttribute('src'))saveImage(qr.src,'四季来信·扫码拆信');};
  return (card,photos,painting,stock)=>{
    const {mounts,pins,firstPhoto,...plain}=card;
    mail={card,plain,photos,painting,stock};receipt=null;
    modes.hidden=!photos.length;
    send.showModal();
    select(photos.length?'auto':'plain');
    send.scrollTop=0;
  };
}
