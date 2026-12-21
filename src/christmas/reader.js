import { letterPart } from './routes.js';
import { download } from './direct.js';
import { bindPhotos,mixedPhotos } from './photo-input.js';
import { receiveParcel, PostError } from './parcel.js';
import { readLetter } from './letter-code.js';
import { cardArt,albumPhotos } from './card-art.js';
import { SCENES } from './looks.js';
import { HEADINGS,lightSign } from './stationery.js';
import { createChimes } from './sound.js';

const $=id=>document.getElementById(id);
const envelope=$('open-letter'),canvas=envelope.querySelector('canvas'),seal=$('seal');
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(orientation:portrait)');
const bells=createChimes();
let frame=0,last=0;
function stop(){
  cancelAnimationFrame(frame);
  frame=last=0;
  bells.stop();
}
function display(card,art,prints){
  const {lamp,drawing,sign,moving,layout,high}=card;
  let sound=card.bells;
  let {fields,photos}=layout?.some(Boolean)&&card.prints.length
    ?mixedPhotos(card,prints,id=>albumPhotos(0,[id]).then(([photo])=>photo),update)
    :{fields:card.fields,photos:prints};
  function update(next){
    ({fields,photos}=next);
    art.write(fields,photos);
    ornaments.update(photos);
  }
  const lights=drawing||lightSign(sign)||lamp||'平安喜乐';
  const animated=()=>moving&&!quiet.matches;
  const greeting=fields.recipient?'给 '+fields.recipient:HEADINGS[fields.heading][0];
  const ornaments=photos.length?bindPhotos(canvas,art,photos,animated,high,caption):null;
  let opened=false;
  function tick(now){
    if(!last||now-last>=32){
      art.paint(last?Math.min(.12,(now-last)/1000):0);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    stop();
    if(document.hidden)return;
    if(animated())frame=requestAnimationFrame(tick);
    else{ornaments?.settle();art.reveal(opened,false);art.inscription(lights,opened);}
  }
  function orient(){
    // Recompose around the tree on rotation. No tiny letterboxed landscape on a phone.
    const edge=Math.min(1920,Math.max(960,Math.round(Math.max(innerWidth,innerHeight)*(devicePixelRatio||1)/16)*16));
    art.layout(portrait.matches,edge);
    art.reveal(opened,false);
    art.write(fields,photos);
    art.inscription(lights,opened);
    ornaments?.settle();
    resume();
  }
  function caption(){
    envelope.setAttribute('aria-pressed',opened);
    seal.textContent=opened?'再看一眼圣诞树':fields.cover||(canvas.classList.contains('inspect')?'拆开来信':'轻点雪夜，拆开来信');
    $('letter-words').textContent=opened?[greeting,fields.wish,fields.signature].filter(Boolean).join('。'):greeting;
    $('reply').hidden=!opened;
  }
  function label(){
    $('listen').textContent=sound?'铃声开':'铃声关';
    $('listen').setAttribute('aria-pressed',sound);
  }
  function chime(){
    if(sound&&bells.setEnabled(true))bells.opening(fields.tune);
    else bells.stop();
  }
  $('listen').onclick=()=>{sound=!sound;label();chime();};
  envelope.onclick=e=>{
    if(!opened&&e.target===canvas&&e.detail&&ornaments?.tap(e))return;
    opened=!opened;
    ornaments?.toggle(opened);
    art.reveal(opened,animated());
    art.inscription(lights,opened,animated());
    if(opened)chime();else bells.stop();
    caption();
  };
  orient();caption();label();
  if(ornaments)$('album').hidden=false;
  if(high&&card.photoFirst)ornaments?.showFirst();
  $('retry').hidden=true;
  envelope.disabled=false;
  $('listen').hidden=false;
  portrait.addEventListener?.('change',orient);
  quiet.addEventListener?.('change',resume);
  document.addEventListener('visibilitychange',resume);
  addEventListener('pagehide',stop);
  addEventListener('pageshow',resume);
}

async function unpackPhotos({prints,album,high,layout}){
  if(!prints.length)return albumPhotos(album,layout?.filter(Boolean));
  return Promise.all(prints.map(async bytes=>{
    const photo=new Image();
    const url=URL.createObjectURL(new Blob([bytes],{type:high?'image/jpeg':'image/webp'}));
    try{
      const loaded=new Promise((resolve,reject)=>{photo.onload=resolve;photo.onerror=reject;});
      photo.src=url;
      await loaded;
      // Some embedded browsers reject decode() even for a loaded JPEG.
      if(photo.decode)await photo.decode().catch(()=>{});
      return {photo,side:photo.naturalWidth,x:0,y:0};
    }finally{URL.revokeObjectURL(url);}
  }));
}

function retry(message,resume){
  const button=$('retry');
  button.hidden=false;
  button.onclick=()=>location.reload();
  seal.textContent=navigator.onLine===false?'网络断开了，连上后会再试一次。':message;
  if(!resume)return;
  // Older WeChat views can resume without an online event. Do not loop
  // while a user reads the page, or reload the page shell over a weak link.
  const controller=new AbortController(),{signal}=controller;
  const again=event=>{
    if(document.hidden||signal.aborted||event?.type!=='click'&&navigator.onLine===false)return;
    controller.abort();
    button.hidden=true;
    recover.hidden=$('reply').hidden=true;
    resume();
  };
  button.textContent='再取一次';
  button.onclick=again;
  addEventListener('online',again,{signal});
  document.addEventListener('visibilitychange',again,{signal});
  addEventListener('pageshow',event=>{if(event.persisted)again();},{signal});
}
function guardExpiry(expires){
  let timer;
  const remaining=expires-Date.now();
  if(remaining<=0)throw new PostError('这封信已经到期了。');
  function arm(){
    clearTimeout(timer);
    const left=expires-Date.now();
    if(left<=0){stop();location.reload();return;}
    timer=setTimeout(arm,Math.min(left+300,7*86400000));
  }
  addEventListener('pageshow',e=>{if(e.persisted)arm();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)arm();});
  arm();
}
const recover=$('restore-letter');
recover.onsubmit=event=>{
  event.preventDefault();
  const input=$('letter-link'),part=letterPart(input.value.trim());
  if(!/^#[2345wpdm][A-Za-z0-9._-]{34,2016}$/.test(part)){
    seal.textContent='还少了一截，链接里要有 # 和后面那串字。';
    input.select();
    return;
  }
  input.value='';
  history.replaceState(null,'',location.pathname+location.search+part);
  location.reload();
};
async function deliver(transfer=download()){
  let card;
  const hash=letterPart(location.hash);
  try{
    if(/^#(?:w|p|d|m)/.test(hash)){
      seal.textContent='正在拆开装照片的信封…';
      card=await receiveParcel(hash,text=>{seal.textContent=text;},transfer);
      transfer.clear();
      guardExpiry(card.expires);
    }else card=readLetter(hash);
    document.body.style.setProperty('--winter','url("'+SCENES[card.look.scene]+'")');
    const [art,photos]=await Promise.all([
      cardArt(canvas,card.look,card.angle,{reader:true}),unpackPhotos(card),
    ]);
    display(card,art,photos);
  }catch(error){
    const text=error instanceof PostError?error.message:card?'雪景还没载好，稍后再试试。':'这封信没收全，试试再扫一次，或打开完整链接。';
    recover.hidden=false;
    if(!hash)seal.textContent='信封到了，信还在链接里。';
    else if(text.includes('到期')||!card&&!(error instanceof PostError))seal.textContent=text;
    else retry(text,!card&&/^#[wdpm]/.test(hash)&&!/(少了|没收全|收回)/.test(text)?()=>deliver(transfer):null);
    $('reply').hidden=false;
  }
}
addEventListener('hashchange',()=>location.reload());
deliver();
