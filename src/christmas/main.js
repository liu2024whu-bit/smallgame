import { SCENE_ART } from '../data/assets.js';
import { CARDS, inTune, restoreWinter, ringBell } from '../puzzles/christmas.js';
import { createAtelier } from './atelier.js';
import { createSky } from './sky.js';
import { createTree } from './tree.js';
import { createChimes } from './sound.js';

const $=id=>document.getElementById(id);
const key='smallgame:public:christmas:v1';
let saved;
try { saved=JSON.parse(localStorage.getItem(key)); } catch { /* Private browsing can disable storage. */ }
const state=restoreWinter(saved);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!reduced.matches;
const tree=createTree($('lights'),document.querySelector('.stage'),{moving});
const audio=createChimes();
const sky=createSky($('sky'));
const atelier=createAtelier({tree,sky,note:index=>cue('note',index),refresh:settings});
const letter=$('letter');
const post=$('post');
let postcard;
$('write').onclick=async()=>{
  $('write').disabled=true;
  $('write').textContent='铺开中…';
  try {
    if(!postcard){
      const {createPostcard}=await import('./postcard.js');
      postcard=createPostcard(post,paused=>{tree.pause(paused);sky.pause(paused);});
    }
    $('write').disabled=false;
    audio.stop();
    $('write').textContent='写贺卡';
    await postcard.open(atelier.look,tree.angle,moving,state.sound);
  } catch {
    $('write').textContent='重试贺卡';
  } finally { $('write').disabled=false; }
};
const names=order=>order.map(id=>CARDS.find(card=>card.id===id).name);
const focus=id=>$(id).focus({preventScroll:true});

function save(){
  try {localStorage.setItem(key,JSON.stringify(state));} catch {
    $('notice').textContent='这次的铃声只能留到网页关上为止。';
  }
}
function cue(action,index){
  if(!state.sound)return;
  if(audio.setEnabled(true))audio[action](index);
  else {state.sound=false;settings();}
}
function settings(){
  $('sound').setAttribute('aria-pressed',state.sound);
  $('sound').textContent=state.sound?'铃声开':'铃声关';
  $('motion').setAttribute('aria-pressed',moving);
  $('motion').textContent=moving?'动效开':'动效关';
  $('replay').textContent=state.sound?'再听一遍':'再看一遍';
  $('replay').hidden=!state.sound&&!moving;
  atelier.render(state.opened,moving);
  $('tree').ariaLabel=atelier.editing?'左右拖动或用方向键旋转，轻点放烟花':
    inTune(state.order)?'读圣诞来信，左右拖动或用方向键转动圣诞树':'轻点拨开星光，左右拖动或用方向键转动圣诞树';
  tree.set({opened:state.opened,complete:inTune(state.order),animate:moving});
}
function showScene(){
  const complete=inTune(state.order);
  document.body.classList.toggle('open',state.opened);
  $('arrival').hidden=state.opened||complete;
  $('melody').hidden=$('photos').hidden=!state.opened;
  $('tree').hidden=state.opened;
  $('finish').hidden=$('encore').hidden=!complete;
  $('read').textContent=state.delivered?'重读来信':'拆开来信';
  $('unfold').textContent=state.order.length||state.flipped.length?'再看照片':'拨开星光';
  settings();
}
function showOrder(){
  const order=names(state.order);
  const buttons=$('score').children;
  for(const [i,card] of CARDS.entries()){
    const at=state.order.indexOf(card.id);
    const ring=$('ring-'+card.id);
    ring.setAttribute('aria-pressed',at!==-1);
    ring.querySelector('small').textContent=at===-1?'摇铃':'第'+'一二三四'[at]+'声';
    ring.ariaLabel=at===-1?card.name+'摇铃':'取下'+card.name+'的铃铛';
    buttons[i].disabled=!order[i];
    buttons[i].textContent=order[i]??['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i];
    buttons[i].ariaLabel='第'+(i+1)+'声'+(order[i]?'，取下'+order[i]:'，空');
  }
  $('clear').disabled=!order.length;
  const busy=order.length===CARDS.length&&!inTune(state.order);
  $('feedback').textContent=busy?'咦，和照片背面写的对不上。':
    order.length?'排好的铃铛，碰一下就能取下。':
    state.flipped.length?'相片下沿，藏着一枚枚小铃铛。':'照片背面，好像还写了几行字。';
  $('notice').textContent=(order.length?order.join('、')+'。':'')+$('feedback').textContent;
}
function flip(card){
  const photo=$('photo-'+card.id), back=state.flipped.includes(card.id);
  photo.setAttribute('aria-pressed',back);
  photo.ariaLabel=card.name+(back?'，'+card.line+' 翻回正面':'，翻看背面');
}
function select(id){
  const adding=!state.order.includes(id);
  state.order=ringBell(state.order,id);
  if(adding)cue('note',CARDS.findIndex(card=>card.id===id));
  if(inTune(state.order)){
    state.opened=false;
    showScene();
    $('notice').textContent='四声铃响，树上落下来一封信。';
    focus('read');
    tree.celebrate();
    cue('celebrate');
  }else showOrder();
  save();
}

for(const [i,card] of CARDS.entries()){
  const print=document.createElement('div');
  print.className='print';
  print.innerHTML=`<button class="photo" id="photo-${card.id}"><img src="${SCENE_ART[card.id]}" loading="lazy" alt=""><span>${card.line}</span></button>
    <button class="ring" id="ring-${card.id}">${card.name}<small></small></button>`;
  $('photos').append(print);
  flip(card);
  $('photo-'+card.id).onclick=()=>{
    state.flipped=state.flipped.includes(card.id)
      ? state.flipped.filter(id=>id!==card.id) : [...state.flipped,card.id];
    flip(card);showOrder();save();
  };
  $('ring-'+card.id).onclick=()=>select(card.id);
  const slot=document.createElement('button');
  slot.onclick=()=>{
    if(!state.order[i])return;
    const id=state.order[i];select(id);focus('ring-'+id);
  };
  $('score').append(slot);
}
function spread(open){
  state.opened=open;
  if(open){showOrder();cue('scatter');}
  showScene();save();
  focus(open?'photo-'+CARDS[0].id:'unfold');
}
function read(){
  state.delivered=true;save();
  $('read').textContent='重读来信';
  letter.showModal();
}
$('sound').onclick=()=>{
  state.sound=!state.sound;
  if(state.sound)cue('note',1);else audio.setEnabled(false);
  settings();save();
};
$('motion').onclick=()=>{moving=!moving;settings();};
reduced.addEventListener('change',e=>{moving=!e.matches;settings();});
$('unfold').onclick=()=>spread(true);
$('gather').onclick=()=>spread(false);
$('clear').onclick=()=>{state.order=[];showOrder();save();focus('photo-'+CARDS[0].id);};
$('read').onclick=read;
$('close').onclick=$('fold').onclick=()=>letter.close();
$('again').onclick=()=>{state.order=[];state.flipped=[];state.delivered=false;CARDS.forEach(flip);spread(true);};
$('replay').onclick=()=>{tree.celebrate();cue('celebrate');};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});
window.addEventListener('pagehide',()=>audio.stop());
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && state.opened && !letter.open && !post.open)spread(false);
});

const crown=$('tree');
let drag=null, ignoreClick=false, lastChime=-1000;
crown.onpointerdown=e=>{
  if(drag || e.button!==0)return;
  ignoreClick=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  crown.setPointerCapture(e.pointerId);
  tree.grab(e.clientX);
};
crown.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
  if(!drag.moved)return;
  tree.slide(e.clientX,e.clientY);
  if(!atelier.editing&&!inTune(state.order)&&Math.abs(e.clientX-drag.x)>28&&performance.now()-lastChime>900){
    lastChime=performance.now();
    cue('note',e.clientX>drag.x?2:1);
  }
};
crown.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return;
  ignoreClick=drag.moved;
  drag=null;
  tree.release();
};
crown.onpointercancel=()=>{drag=null;tree.release();};
crown.onclick=e=>{
  if(!e.detail||(!ignoreClick&&!drag?.moved)){
    if(atelier.editing){
      const rect=crown.getBoundingClientRect();
      sky.burst(e.detail?e.clientX:rect.x+rect.width*.82,e.detail?e.clientY:rect.y+rect.height*.27);
      cue('note',3);
    }else if(inTune(state.order))read();else spread(true);
  }
  drag=null;ignoreClick=false;
};
crown.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();tree.turn(e.key==='ArrowRight' ? .35 : -.35);
  }
};
showOrder();showScene();

const title=document.querySelector('h1 img');
title.decode().then(()=>{
  if(!moving||state.opened||atelier.editing||post.open||letter.open)return;
  const box=title.getBoundingClientRect();
  document.body.classList.add('signed');
  tree.welcome(box.left+box.width*.744,box.top+box.height*.823);
}).catch(()=>title.replaceWith(title.alt));
