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
// The close-up shows exactly the circular crop the sender chose. It also
// gives a keyboard and touch alternative to targeting the little ornaments.
function gallery(photos,resume){
  const dialog=$('viewer'),stage=$('lightbox'),multiple=photos.length>1;
  let current=0,from;
  function show(index){
    current=(index+photos.length)%photos.length;
    stage.classList.remove('near');
    const img=photos[current].photo;
    img.alt='信里的第 '+(current+1)+' 张照片';
    img.draggable=false;
    stage.replaceChildren(img);
    $('where').textContent=(current+1)+' / '+photos.length;
  }
  $('earlier').hidden=$('later').hidden=!multiple;
  $('earlier').onclick=()=>show(current-1);
  $('later').onclick=()=>show(current+1);
  $('back-to-letter').onclick=()=>dialog.close();
  dialog.onclose=resume;
  dialog.onkeydown=e=>{
    if(e.key==='ArrowLeft')show(current-1);
    if(e.key==='ArrowRight')show(current+1);
  };
  stage.onpointerdown=e=>{
    from=e.isPrimary?{x:e.clientX,y:e.clientY,id:e.pointerId,top:stage.scrollTop,left:stage.scrollLeft}:null;
    if(from&&e.pointerType==='mouse')stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.pointerId!==from?.id||!stage.classList.contains('near'))return;
    stage.scrollTop=from.top+from.y-e.clientY;
    stage.scrollLeft=from.left+from.x-e.clientX;
  };
  stage.onpointercancel=()=>{from=null;};
  stage.onpointerup=e=>{
    if(e.pointerId!==from?.id)return;
    const dx=e.clientX-from.x,dy=e.clientY-from.y;
    from=null;
    if(multiple&&!stage.classList.contains('near')&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){
      show(current-Math.sign(dx));return;
    }
    if(Math.hypot(dx,dy)<7&&stage.classList.toggle('near')){
      stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
      stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;
    }
  };
  const view=index=>{stop();show(index);dialog.showModal();};
  $('album').hidden=false;
  $('album').onclick=()=>view(current);
  return view;
}
function display({look,fields,lamp,drawing,sign,moving,bells:sound,high},art,photos){
  const view=high?gallery(photos,resume):null;
  const lights=drawing||lightSign(sign)||lamp||'平安喜乐';
  const animated=()=>moving&&!quiet.matches;
  const greeting=fields.recipient?'给 '+fields.recipient:HEADINGS[fields.heading][0];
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
    if(document.hidden||$('viewer').open)return;
    if(animated())frame=requestAnimationFrame(tick);
    else{art.reveal(opened,false);art.inscription(lights,opened);}
  }
  function orient(){
    // Recompose around the tree on rotation. No tiny letterboxed landscape on a phone.
    const edge=Math.min(1920,Math.max(960,Math.round(Math.max(innerWidth,innerHeight)*(devicePixelRatio||1)/16)*16));
    art.layout(portrait.matches,edge);
    art.reveal(opened,false);
    art.write(fields,photos);
    art.inscription(lights,opened);
    resume();
  }
  function caption(){
    envelope.setAttribute('aria-pressed',opened);
    seal.textContent=opened?'再看一眼圣诞树':fields.cover||'轻点雪夜，拆开来信';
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
    if(!opened&&photos.length&&e.target===canvas&&e.detail){
      const rect=canvas.getBoundingClientRect();
      const viewing=art.enlarged;
      const grip=art.grab((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);
      if(grip){if(view)view(grip.index);else grip.tap();return;}
      if(viewing)return;
    }
    opened=!opened;
    art.reveal(opened,animated());
    art.inscription(lights,opened,animated());
    if(opened)chime();else bells.stop();
    caption();
  };
  orient();caption();label();
  envelope.disabled=false;
  $('listen').hidden=false;
  portrait.addEventListener?.('change',orient);
  quiet.addEventListener?.('change',resume);
  document.addEventListener('visibilitychange',resume);
  addEventListener('pagehide',stop);
  addEventListener('pageshow',resume);
}

async function unpackPhotos({prints,album,high}){
  if(!prints.length)return albumPhotos(album);
  return Promise.all(prints.map(async bytes=>{
    const photo=new Image();
    const url=URL.createObjectURL(new Blob([bytes],{type:high?'image/jpeg':'image/webp'}));
    try{
      photo.src=url;
      await photo.decode();
      return {photo,side:photo.naturalWidth,x:0,y:0};
    }finally{URL.revokeObjectURL(url);}
  }));
}

async function deliver(){
  let card;
  try{
    const hash=location.hash.split(/[?&]/,1)[0];
    if(hash.startsWith('#p')){
      seal.textContent='正在拆开装照片的信封…';
      card=await receiveParcel(hash);
    }else card=readLetter(hash);
    document.body.style.setProperty('--winter','url("'+SCENES[card.look.scene]+'")');
    const [art,photos]=await Promise.all([cardArt(canvas,card.look,card.angle),unpackPhotos(card)]);
    display(card,art,photos);
    if(card.high){
      const left=card.expires-Date.now();
      // Never resume a cached photo page after leaving it. Recheck the
      // mailbox on return from browser history and at the end of its life.
      addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
      if(left>0)setTimeout(()=>location.reload(),Math.min(left+500,7*86400000+500));
    }
  }catch(error){
    seal.textContent=error instanceof PostError?error.message:card?'雪景还没载好，稍后再试试。':'这封信没收全，试试再扫一次，或打开完整链接。';
    $('retry').hidden=seal.textContent.includes('到期')||!card&&!(error instanceof PostError);
    $('retry').onclick=()=>location.reload();
    $('reply').hidden=false;
  }
}
addEventListener('hashchange',()=>location.reload());
deliver();
