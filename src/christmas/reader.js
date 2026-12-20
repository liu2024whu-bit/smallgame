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
    stage.scrollTop=stage.scrollLeft=0;
    const img=photos[current].photo;
    img.alt='信里的第 '+(current+1)+' 张照片';
    img.draggable=false;
    stage.replaceChildren(img);
    $('where').textContent=(current+1)+' / '+photos.length;
  }
  $('earlier').hidden=$('later').hidden=!multiple;
  $('earlier').onclick=()=>show(current-1);
  $('later').onclick=()=>show(current+1);
  $('back-to-letter').onclick=()=>{
    if(typeof dialog.close==='function')dialog.close();
    else{dialog.removeAttribute('open');resume();}
  };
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
    if(Math.hypot(dx,dy)<7){
      const box=stage.firstElementChild.getBoundingClientRect();
      const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
      if(stage.classList.toggle('near')){
        // Centre the spot that was touched, including on a wide phone.
        stage.scrollLeft=stage.scrollWidth*x-stage.clientWidth/2;
        stage.scrollTop=stage.scrollHeight*y-stage.clientHeight/2;
      }else stage.scrollLeft=stage.scrollTop=0;
    }
  };
  const view=index=>{
    stop();show(index);
    if(typeof dialog.showModal==='function')dialog.showModal();
    else dialog.setAttribute('open','');
  };
  $('album').hidden=false;
  $('album').onclick=()=>view(current);
  return view;
}
function display({fields,lamp,drawing,sign,moving,bells:sound},art,photos,view){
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
  $('early').hidden=true;
  $('early-photos').replaceChildren();
  $('retry').hidden=true;
  envelope.disabled=false;
  $('listen').hidden=false;
  portrait.addEventListener?.('change',orient);
  quiet.addEventListener?.('change',resume);
  document.addEventListener('visibilitychange',resume);
  addEventListener('pagehide',stop);
  addEventListener('pageshow',resume);
  return resume;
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

function earlyLetter(card,photos){
  const strip=$('early-photos');
  let resume;
  const view=gallery(photos,()=>resume?.());
  $('early-heading').textContent=card.fields.recipient?'给 '+card.fields.recipient:HEADINGS[card.fields.heading][0];
  for(const [i,{photo}] of photos.entries()){
    const peek=document.createElement('button');
    const miniature=document.createElement('canvas');
    miniature.width=miniature.height=400;
    miniature.getContext('2d').drawImage(photo,0,0,400,400);
    peek.setAttribute('aria-label','看第 '+(i+1)+' 张照片');
    peek.append(miniature);
    peek.onclick=()=>view(i);
    strip.append(peek);
  }
  $('early').hidden=false;
  $('early-note').textContent='照片先到了，轻点就能看。';
  return {view,ready(fn){resume=fn;}};
}
function retry(message){
  const button=$('retry');
  button.hidden=false;
  button.onclick=()=>location.reload();
  if(!navigator.onLine){
    seal.textContent='网络断开了，连上后会再试一次。';
    addEventListener('online',()=>location.reload(),{once:true});
  }else seal.textContent=message;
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
  addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)arm();});
  arm();
}
// WeChat may add a sharing suffix or drop the fragment on an intermediate
// page. Recover only a local letter code, never navigate to a pasted URL.
function letterPart(input){
  const start=input.indexOf('#');
  if(start===-1)return '';
  return input.slice(start).split(/[?&\s]/,1)[0];
}
const recover=$('restore-letter');
recover.onsubmit=event=>{
  event.preventDefault();
  const input=$('letter-link'),part=letterPart(input.value.trim());
  if(!/^#[23wpd][A-Za-z0-9._-]{34,2016}$/.test(part)){
    seal.textContent='还少了一截，链接里要有 # 和后面那串字。';
    input.select();
    return;
  }
  input.value='';
  history.replaceState(null,'',location.pathname+part);
  location.reload();
};
async function deliver(){
  let card,early,lightTimer;
  const hash=letterPart(location.hash);
  try{
    if(/^#(?:w|p|d)/.test(hash)){
      seal.textContent='正在拆开装照片的信封…';
      card=await receiveParcel(hash,text=>{seal.textContent=text;});
      guardExpiry(card.expires);
    }else card=readLetter(hash);
    document.body.style.setProperty('--winter','url("'+SCENES[card.look.scene]+'")');
    const paint=cardArt(canvas,card.look,card.angle).catch(()=>null);
    let settled=false;
    paint.then(()=>{settled=true;});
    const photos=await unpackPhotos(card);
    // Avoid a flash of the separate preview when everything is in cache.
    if(card.high&&!settled)await Promise.race([paint,new Promise(done=>setTimeout(done,170))]);
    if(card.high&&(!settled||!(await paint))){
      early=earlyLetter(card,photos);
      lightTimer=setTimeout(()=>{
        $('early-note').textContent='照片和祝福都到了。雪景还要等一会儿。';
        $('early-wish').textContent=[card.fields.wish,card.fields.signature].filter(Boolean).join('\n');
      },3400);
    }
    const art=await paint;
    clearTimeout(lightTimer);
    if(!art)throw Error('Scene unavailable');
    let resume;
    const viewer=early?.view||(card.high?gallery(photos,()=>resume?.()):null);
    resume=display(card,art,photos,viewer);
    early?.ready(resume);
  }catch(error){
    clearTimeout(lightTimer);
    if(early){
      seal.textContent='雪景还没载好。';
      $('early-note').textContent='轻点小相框，就能看到大图。';
      $('early-wish').textContent=[card.fields.wish,card.fields.signature].filter(Boolean).join('\n');
      $('retry').textContent='再看雪景';
      $('retry').hidden=false;
      $('retry').onclick=()=>location.reload();
    }else{
      const text=error instanceof PostError?error.message:card?'雪景还没载好，稍后再试试。':'这封信没收全，试试再扫一次，或打开完整链接。';
      recover.hidden=false;
      if(!hash)seal.textContent='信封到了，信还在链接里。';
      else if(text.includes('到期')||!card&&!(error instanceof PostError))seal.textContent=text;
      else retry(text);
    }
    $('reply').hidden=false;
  }
}
addEventListener('hashchange',()=>location.reload());
deliver();
