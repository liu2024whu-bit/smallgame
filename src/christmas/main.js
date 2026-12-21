import { CARDS, inTune, restoreWinter } from '../puzzles/christmas.js';
import { LANTERN_SKY } from './sky-paper.js';
import { createAtelier } from './atelier.js';
import { createSky } from './sky.js';
import { createTree } from './tree.js';
import { createChimes } from './sound.js';
import { bindBells,createPaper } from './bells.js';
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
const atelier=createAtelier({tree,sky,note:index=>cue('note',index),refresh:settings,leaveShow});
const letters=[
  {greeting:'圣诞快乐',note:'解开啦？\n提示我都想好了，就等你来问呢。\n那就留着下次用吧。\n能相识这么久，很开心。'},
  {year:true,greeting:'新年快乐',edition:'Happy New Year',note:'希望你在 2027 年，有好多忍不住想讲给别人听的好消息。\n至于找谁讲嘛，我先排个队。\n元旦快乐呀。'},
];
let letter,arrived=false,yearRead=false;
const finished=()=>atelier.newYear?arrived:inTune(state.order);
const readBefore=()=>atelier.newYear?yearRead:state.delivered;
function sceneText(){
  const year=atelier.newYear;
  document.body.classList.toggle('new-year',year);
  document.querySelector('.story .edition').textContent=year?'Happy New Year':'Merry Christmas';
  $('second-line').textContent=year?'零点见，2027。':'有封信，藏在这棵树里。';
  $('arrival-line').innerHTML=year?'<strong>2027</strong><br>第一封信，到了。':'最后一声铃响，<br>信从树梢飘了下来。';
  for(const id of ['to-christmas','to-newyear']){
    if((id==='to-newyear')===year)$(id).setAttribute('aria-current','page');
    else $(id).removeAttribute('aria-current');
  }
  $('again').textContent=year?'再倒数一次':'再玩一次';
  letter?.remove();
  letter=createPaper({...letters[Number(year)],reply(){letter.close();write({puzzle:true});}});
  postcard?.chooseSeason(year);
}
function leaveShow(){
  audio.stop();
  sky.midnight(null);
  $('tree').inert=false;
  showScene();
}
function startYear(){
  atelier.showMidnight();
  $('tree').inert=true;
  sky.midnight(number=>{
    const done=number==='2027';
    $('notice').textContent=done?'2027，新年快乐。':number;
    if(state.sound&&audio.setEnabled(true))audio.clock(number);
    if(!done)return;
    arrived=true;
    $('open-year').hidden=false;
    $('open-year').textContent=yearRead?'重读来信':'拆开来信';
    tree.reflect(tree.crown.x,tree.crown.y);
  });
}
const post=$('post');
// A light envelope leaves the same tree the player was turning. Its
// destination stays clickable throughout, including while the art decodes.
let delivery;
function finishDelivery(){
  delivery?.remove();
  delivery=null;
}
window.addEventListener('resize',finishDelivery);
function celebrate(){
  tree.celebrate();
  sky.celebrate();
  cue('celebrate');
  finishDelivery();
  if(!moving||!Element.prototype.animate||!HTMLImageElement.prototype.decode)return;
  const letter=new Image();
  delivery=letter;
  letter.src='assets/illustrations/winter-envelope.webp';
  letter.alt='';
  letter.className='winter-flight';
  letter.decode().then(()=>{
    if(delivery!==letter)return;
    const button=$('read'),box=button.getBoundingClientRect(),from=tree.crown;
    const icon=getComputedStyle(button,'::before');
    const label=button.textContent.length*(parseFloat(icon.fontSize)+(parseFloat(icon.letterSpacing)||0));
    const x=box.left+(box.width-label-parseFloat(icon.marginRight))/2;
    const y=box.top+box.height*.5;
    const tall=innerHeight>innerWidth;
    // Round the end of the verse before turning toward the stamp.
    const pivot=tall?Math.max(30,box.left-14):Math.min(from.x,box.right+box.width*1.55);
    document.body.append(letter);
    const shrink=parseFloat(icon.width)/letter.width;
    const frames=Array.from({length:45},(_,i)=>{
      const t=i/44,travel=t*t*(3-2*t),lift=Math.sin(Math.PI*t);
      const dx=from.x+(x-from.x)*travel+(pivot-(x+from.x)/2)*lift;
      const landing=1-(1-travel)**(tall?1.12:2.55);
      const dy=from.y+(y-from.y)*landing+(tall?Math.min(58,innerWidth*.12):-box.height*1.32*lift)*lift;
      const tilt=(-5+21*Math.sin(t*7))*lift;
      const scale=(.22+shrink*travel)*(1-lift)+lift*(tall ? .72 : .85*lift);
      return {transform:'translate3d('+dx+'px,'+dy+'px,0) translate(-50%,-50%) rotate('+tilt+'deg) scale('+scale+')',
        opacity:Math.min(1,t*10,(1-t)*8)};
    });
    const ride=letter.animate(frames,{delay:440,duration:1770,fill:'both'});
    return ride.finished;
  }).catch(()=>{}).finally(()=>{if(delivery===letter)finishDelivery();});
}
let postcard;
$('write').onclick=()=>write();
$('options').addEventListener('click',e=>{
  if(e.target.closest('#dress-photos')&&!$('write').disabled)write({photos:true});
});
async function write({photos=false,index=-1,puzzle=false}={}){
  finishDelivery();
  $('write').disabled=true;
  $('write').textContent='铺开中…';
  try {
    if(!postcard){
      const {createPostcard}=await import('./postcard.js');
      postcard=createPostcard(post,paused=>{tree.pause(paused);sky.pause(paused);},tree);
    }
    $('write').disabled=false;
    audio.stop();
    $('write').textContent='写贺卡';
    await postcard.open(atelier.look,tree.angle,moving,state.sound,{photos,index,puzzle,year:atelier.newYear});
  } catch {
    $('write').textContent='重试贺卡';
  } finally { $('write').disabled=false; }
};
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
  finishDelivery();
  $('sound').setAttribute('aria-pressed',state.sound);
  $('sound').textContent=state.sound?'铃声开':'铃声关';
  $('motion').setAttribute('aria-pressed',moving);
  $('motion').textContent=moving?'动效开':'动效关';
  $('replay').textContent=state.sound?'再听一遍':'再看一遍';
  $('replay').hidden=atelier.newYear||!state.sound&&!moving;
  atelier.render(state.opened,moving);
  $('tree').ariaLabel=atelier.editing?'左右拖动或用方向键旋转，轻点'+(atelier.look.sky===LANTERN_SKY?'放灯':'放烟花'):
    atelier.newYear?(arrived?'读新年来信':'开始跨年倒数'):inTune(state.order)?'读圣诞来信，左右拖动或用方向键转动圣诞树':'轻点拨开星光，左右拖动或用方向键转动圣诞树';
  tree.set({opened:state.opened,complete:finished(),animate:moving,editing:atelier.editing});
}
function showScene(){
  const complete=finished();
  document.body.classList.toggle('open',state.opened);
  $('arrival').hidden=state.opened||complete;
  $('melody').hidden=$('photos').hidden=!state.opened;
  $('tree').hidden=state.opened;
  $('finish').hidden=$('encore').hidden=!complete;
  $('read').textContent=readBefore()?'重读来信':'拆开来信';
  $('unfold').textContent=atelier.newYear?(moving?'一起倒数':'看零点烟花'):state.order.length||state.flipped.length?'再看照片':'拨开星光';
  settings();
}
const {showOrder,reset}=bindBells(state,{
  finish(){
    showScene();
    $('notice').textContent='四声铃响，树上落下来一封信。';
    focus('read');
    celebrate();
  },
  save,cue,animated:()=>moving,
});

function spread(open){
  state.opened=open;
  if(open){showOrder();cue('scatter');}
  showScene();save();
  focus(open?'photo-'+CARDS[0].id:'unfold');
}
function read(){
  finishDelivery();
  if(atelier.newYear)yearRead=true;
  else {state.delivered=true;save();}
  $('read').textContent='重读来信';
  letter.showModal();
  letter.scrollTop=0;
}
$('sound').onclick=()=>{
  state.sound=!state.sound;
  if(state.sound)cue('note',1);else audio.setEnabled(false);
  settings();save();
};
$('motion').onclick=()=>{
  moving=!moving;
  motionPreference=moving===reduced.matches?moving:null;
  showScene();save();
};
reduced.addEventListener('change',e=>{
  moving=!e.matches;
  motionPreference=null;
  showScene();save();
});
$('unfold').onclick=()=>atelier.newYear?startYear():spread(true);
$('gather').onclick=()=>spread(false);
$('read').onclick=read;
$('open-year').onclick=()=>{atelier.back();read();};
$('again').onclick=()=>{if(atelier.newYear)return startYear();audio.stop();reset();spread(true);};
$('replay').onclick=celebrate;
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});
window.addEventListener('pagehide',()=>audio.stop());
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && state.opened && !letter.open && !post.open)spread(false);
});

bindTree($('tree'),tree,{
  photo:index=>write({photos:true,index}),
  place:(index,mount)=>postcard.place(index,mount),
  open(){
    if(finished())read();
    else $('unfold').click();
  },
  get editing(){return atelier.editing;},
  burst:atelier.firework,
  chime(direction){
    if(!atelier.editing&&!inTune(state.order))cue('note',direction>0?2:1);
  },
});
// Following a second invitation in this tab changes only the fragment.
if(atelier.invited||atelier.newYear)state.opened=false;
addEventListener('hashchange',()=>{
  if(atelier.followLink(location.hash)){
    finishDelivery();audio.stop();
    state.opened=false;
    sceneText();showScene();
    tree.grow();
  }
  if(location.hash==='#write-bells'||location.hash==='#write-newyear')write({puzzle:true});
});
sceneText();showOrder();showScene();
tree.grow();
if(location.hash==='#write-bells'||location.hash==='#write-newyear')write({puzzle:true});

const title=document.querySelector('h1 img');
title.decode().then(()=>{
  if(!moving||state.opened||atelier.editing||post.open||letter.open)return;
  const box=title.getBoundingClientRect();
  document.body.classList.add('signed');
  tree.welcome(box.left+box.width*.744,box.top+box.height*.823);
}).catch(()=>title.replaceWith(title.alt));
