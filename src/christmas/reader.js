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
function display({look,fields,lamp,drawing,sign,moving,bells:sound},art,photos){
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
    if(document.hidden)return;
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
      if(grip){grip.tap();return;}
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

async function unpackPhotos({prints,album}){
  if(!prints.length)return albumPhotos(album);
  return Promise.all(prints.map(async bytes=>{
    const photo=new Image();
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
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
    card=readLetter(location.hash);
    document.body.style.setProperty('--winter','url("'+SCENES[card.look.scene]+'")');
    const [art,photos]=await Promise.all([cardArt(canvas,card.look,card.angle),unpackPhotos(card)]);
    display(card,art,photos);
  }catch{
    seal.textContent=card?'雪景还没载好，稍后再试试。':'这封信没收全，试试再扫一次，或打开完整链接。';
    $('retry').hidden=!card;
    $('retry').onclick=()=>location.reload();
    $('reply').hidden=false;
  }
}
addEventListener('hashchange',()=>location.reload());
deliver();
