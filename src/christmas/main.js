import { SCENE_ART } from '../data/assets.js';
import { CARDS, inTune, restoreWinter, ringBell, placeBell } from '../puzzles/christmas.js';
import { createAtelier } from './atelier.js';
import { createSky } from './sky.js';
import { createTree } from './tree.js';
import { createChimes } from './sound.js';
import { bindBellOrder, bindPhotoBells } from './bell-order.js';
import { bindTree } from './tree-input.js';

const $=id=>document.getElementById(id);
const key='smallgame:public:christmas:v1';
let saved;
try { saved=JSON.parse(localStorage.getItem(key)); } catch { /* Private browsing can disable storage. */ }
const state=restoreWinter(saved);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let motionPreference=typeof saved?.motion==='boolean'?saved.motion:null;
let moving=motionPreference??!reduced.matches;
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
  try {localStorage.setItem(key,JSON.stringify({...state,motion:motionPreference}));} catch {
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
  tree.set({opened:state.opened,complete:inTune(state.order),animate:moving,editing:atelier.editing});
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
  $('feedback').textContent=busy?'好像还差一点。铃铛还能换个位置。':
    order.length>1?'左右拖能换位置，轻碰就能取下。':
    order.length?'下一枚，会落在哪儿呢？':
    state.flipped.length?'照片下的铃铛，轻碰或拖过来都行。':'照片背面，好像还写了几行字。';
  $('notice').textContent=(order.length?order.join('、')+'。':'')+$('feedback').textContent;
}
function flip(card){
  const photo=$('photo-'+card.id), back=state.flipped.includes(card.id);
  photo.setAttribute('aria-pressed',back);
  photo.ariaLabel=card.name+(back?'，'+card.line+' 翻回正面':'，翻看背面');
}
function select(id){
  const order=ringBell(state.order,id);
  arrange(order,order.indexOf(id));
}
function arrange(order,note){
  state.order=order;
  if(inTune(order)){
    state.opened=false;
    showScene();
    $('notice').textContent='四声铃响，树上落下来一封信。';
    focus('read');
    tree.celebrate();
    cue('celebrate');
  }else{
    if(note>=0)cue('note',CARDS.findIndex(card=>card.id===order[note]));
    showOrder();
    if(note>=0&&moving){
      const bell=$('score').children[note];
      bell.animate([{transform:'translateY(-5px) rotate(-6deg)'},{transform:'translateY(1px) rotate(3deg)'},{transform:'none'}],{duration:360,easing:'ease-out'});
    }
  }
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
bindPhotoBells($('photos'),$('score'),{
  place(id,index){
    const order=placeBell(state.order,id,index);
    if(order!==state.order)arrange(order,order.indexOf(id));
  },
});
bindBellOrder($('score'),{
  read:()=>state.order,
  commit(order,to){
    arrange(order,to);
    if(state.opened)$('score').children[to].focus({preventScroll:true});
  },
});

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
$('motion').onclick=()=>{
  moving=!moving;
  motionPreference=moving===reduced.matches?moving:null;
  settings();save();
};
reduced.addEventListener('change',e=>{
  moving=!e.matches;
  motionPreference=null;
  settings();save();
});
$('unfold').onclick=()=>spread(true);
$('gather').onclick=()=>spread(false);
$('clear').onclick=()=>{state.order=[];showOrder();save();focus('photo-'+CARDS[0].id);};
$('read').onclick=read;
$('close').onclick=$('fold').onclick=()=>letter.close();
$('again').onclick=()=>{audio.stop();state.order=[];state.flipped=[];state.delivered=false;CARDS.forEach(flip);spread(true);};
$('replay').onclick=()=>{tree.celebrate();cue('celebrate');};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});
window.addEventListener('pagehide',()=>audio.stop());
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && state.opened && !letter.open && !post.open)spread(false);
});

bindTree($('tree'),tree,{
  open(){
    if(inTune(state.order))read();
    else spread(true);
  },
  get editing(){return atelier.editing;},
  burst:atelier.firework,
  chime(direction){
    if(!atelier.editing&&!inTune(state.order))cue('note',direction>0?2:1);
  },
});
showOrder();showScene();
tree.grow();

const title=document.querySelector('h1 img');
title.decode().then(()=>{
  if(!moving||state.opened||atelier.editing||post.open||letter.open)return;
  const box=title.getBoundingClientRect();
  document.body.classList.add('signed');
  tree.welcome(box.left+box.width*.744,box.top+box.height*.823);
}).catch(()=>title.replaceWith(title.alt));
