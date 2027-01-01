/*! 第20圈以前 · 四季来信 | SR20 · Small Room Contributors | See LICENSE */
import {createRadio} from '../seasons/radio.js';
import {wireRadio} from '../seasons/tuner.js';
import {countdown} from './midnight.js';
import {writingRoute} from './looks.js';
import {replyShots} from '../seasons/gallery/score.js';
import {signTitle} from '../seasons/sky/title.js';
import { CARDS, inTune, restoreWinter } from '../puzzles/christmas.js';
import { LANTERN_SKY } from './sky-paper.js';
import { createAtelier } from './atelier.js';
import { createSky } from './sky.js';
import { syncTurn } from './turn-control.js';
import { createTree } from './tree.js';
import { createChimes } from './sound.js';
import { bindBells } from './bells.js';
import { winterLetters, festivals, wishes } from './stationery.js';
import { createPaper } from './paper.js';
import { bindTree } from './tree-input.js';
import { createReel } from '../seasons/reel/viewer.js';
import { reelMovie } from '../seasons/reel/film.js';
import { encodePrint,showPrint } from './print.js';

const $=id=>document.getElementById(id);
const story=document.querySelector('.story');
const key='smallgame:public:christmas:v1';
let saved;
try { saved=JSON.parse(localStorage.getItem(key)); } catch { /* Private browsing can disable storage. */ }
const state=restoreWinter(saved);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let motionPreference=typeof saved?.motion==='boolean'?saved.motion:null;
let moving=motionPreference??!reduced.matches;
const radio=createRadio({winter:true,initialSound:state.sound,report:text=>{$('notice').textContent=text;}});
wireRadio($('receiver'),radio,{bells:$('sound')});
const front=$('scene-front');
const tree=createTree($('lights'),document.querySelector('.stage'),{
  moving,pulse:radio.pulse,onTurn:(...state)=>syncTurn(front,...state)
});
front.onclick=()=>tree.revolve(front.dataset.home==='true');
const audio=createChimes();
const sky=createSky($('sky'));
const atelier=createAtelier({tree,sky,note:index=>cue('note',index),refresh:settings,leaveShow});
let letter,arrived=false,yearRead=false,springSent=false,springRead=false,wishIndex=0;
const finished=()=>atelier.spring?springSent:atelier.newYear?arrived:inTune(state.order);
const readBefore=()=>atelier.spring?springRead:atelier.newYear?yearRead:state.delivered;
function setWish(){
  const value=wishes[wishIndex];
  $('choose-wish').textContent=value;
  $('choose-wish').ariaLabel=value+'，换一个心愿';
  if(atelier.spring)$('arrival-line').textContent='「'+value+'」\n'+(wishIndex===0?'三只小羊，一起来拜年啦。':'灯刚过桥，信就到了。');
}
function sceneText(){
  const {newYear:year,spring,season}=atelier;
  const edition=story.querySelector('.edition');
  document.body.classList.toggle('new-year',year);
  document.body.classList.toggle('spring',spring);
  const {leaf,caption}=festivals[season];
  radio.visit(leaf);
  edition.textContent=caption;
  const artwork=story.querySelector('h1 img');
  artwork.hidden=spring||year||!!artwork.dataset.failed;
  if(!artwork.hidden&&!artwork.src){
    artwork.src=artwork.dataset.src;
    signChristmas(artwork);
  }
  $('occasion-title').hidden=!artwork.hidden;
  $('occasion-title').textContent=spring?'花灯迎春':year?'零点来信':artwork.alt;
  signTitle($('occasion-title'));
  document.title=($('occasion-title').textContent||'雪夜来信')+' · 第20圈以前';
  $('second-line').textContent=spring?'灯上写着':year?'一起数到明年吧。':'有封信，藏在这棵树里。';
  $('arrival-line').innerHTML=year?'<strong>2027</strong><br>新年第一封信到了。':'最后一声铃响，<br>信从树梢飘了下来。';
  $('choose-wish').hidden=!spring;
  setWish();
  $('atelier').ariaLabel=$('dress').textContent=spring?'布置花灯':year?'布置夜空':'布置雪夜';
  $('branches').textContent=spring?'花灯':year?'星光钟':'圣诞树';
  $('weather').textContent=spring||year?'夜色':'雪夜';
  $('to-seasons').href='seasons.html#book/'+leaf;
  $('guide-link').href='guide.html#'+season;
  $('again').textContent=spring?'再许个愿':year?'再倒数一次':'再玩一次';
  letter?.close();
  letter?.remove();
  letter=createPaper({...winterLetters[festivals[season].example],scene:story,reply:()=>write({puzzle:true})});
  letter.addEventListener('close',event=>{
    if(event.target!==letter||letter.open)return;
    radio.dim(false);
    settings();
    if(!post.open)focus('read');
  });
  postcard?.chooseSeason(season);
}
$('choose-wish').onclick=()=>{
  wishIndex=(wishIndex+1)%wishes.length;
  setWish();cue('note',wishIndex%4);
  if(moving)$('choose-wish').animate?.([{opacity:.42,transform:'translateY(.16em)'},{opacity:1,transform:'none'}],
    {duration:330,easing:'ease-out'});
};
function sendWish(){
  radio.touch();
  springSent=true;
  showScene();
  tree.wish(wishes[wishIndex]);
  sky.wish(tree.crown.x/innerWidth);
  cue('opening',1);
  $('notice').textContent=wishes[wishIndex]+'。小羊把信捎来了。';
  focus('read');
}
function leaveShow(){
  audio.stop();
  sky.midnight(null);
  $('tree').inert=false;
  showScene();
}
function startYear(){
  radio.activate();radio.quiet(3300);
  atelier.showMidnight();
  $('tree').inert=true;
  sky.midnight(number=>{
    const done=number==='2027';
    $('notice').textContent=done?'2027，新年快乐。':number;
    if(state.sound&&audio.setEnabled(true))audio.clock(number);
    if(!done)return;
    radio.touch();
    arrived=true;
    $('open-year').hidden=$('send-sky').hidden=false;
    $('open-year').textContent=yearRead?'重读来信':'拆开来信';
    tree.reflect(tree.crown.x,tree.crown.y);
  },tree.clock);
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
let postcard,invitation=0;
createReel($('show-reel'),()=>{
  const {leaf,title}=festivals[atelier.season];
  return {
    id:leaf,name:title,photos:postcard?.photos()||[],motion:moving,edge:atelier.edge,film:reelMovie,
    url:'assets/seasons/'+leaf+'.webp?v=340',palette:atelier.look.palette,
    pause:on=>{tree.pause(on);sky.pause(on);},add:()=>write({photos:true}),
    async save(canvas,name,current){
      const blob=await encodePrint(canvas);
      if(current())showPrint(blob,name+'.png',name);
    }
  };
});
$('write').onclick=()=>write();
$('options').addEventListener('click',e=>{
  if(e.target.closest('#dress-photos')&&!$('write').disabled)write({photos:true});
});
async function write({photos=false,index=-1,puzzle=null,sparks=false,salvo}={}){
  const ticket=++invitation;
  finishDelivery();
  $('write').disabled=true;
  $('write').textContent='铺开中…';
  try {
    if(!postcard){
      const {createPostcard}=await import('./postcard.js');
      if(ticket!==invitation)return;
      postcard=createPostcard(post,paused=>{tree.pause(paused);sky.pause(paused);},tree);
    }
    $('write').disabled=false;
    audio.stop();
    $('write').textContent='写贺卡';
    await postcard.open(atelier.look,tree.angle,moving,state.sound,{photos,index,puzzle,sparks,salvo,season:atelier.season,
      blessing:atelier.spring&&springSent?wishes[wishIndex]:''});
  } catch {
    if(ticket===invitation){
      $('write').textContent='重试贺卡';
      if(letter.open)letter.querySelector('.paper-status').textContent='信纸还没铺好，稍后再试。';
    }
  } finally {if(ticket===invitation)$('write').disabled=false;}
};
const focus=id=>$(id).focus({preventScroll:true});

function save(){
  try {localStorage.setItem(key,JSON.stringify({...state,motion:motionPreference}));} catch {
    $('notice').textContent='这次的铃声只能留到网页关上为止。';
  }
}
function cue(action,index){
  if(!state.sound)return;
  if(audio.setEnabled(true)){
    if(action==='celebrate')radio.quiet(9770);
    else if(action==='note')radio.quiet(710);
    audio[action](index);
  }
  else {state.sound=false;settings();}
}
function settings(){
  finishDelivery();
  $('sound').setAttribute('aria-pressed',state.sound);
  $('sound').title=state.sound?'关掉铃声':'打开铃声';
  $('motion').setAttribute('aria-pressed',moving);
  $('motion').textContent=moving?'暂停':'继续';
  $('motion').ariaLabel=moving?'暂停画面':'继续播放画面';
  $('replay').textContent=state.sound?'再听一遍':'再看一遍';
  $('replay').hidden=atelier.season!=='christmas'||!state.sound&&!moving;
  atelier.render(state.opened,moving);
  $('tree').setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home');
  $('tree').ariaLabel=letter?.open?'收起来信，左右拖动可以旋转':atelier.editing?'左右拖动或用方向键旋转，轻点'+(atelier.look.sky===LANTERN_SKY?'放灯':'放烟花'):
    atelier.spring?(springSent?'读春节来信':'放一盏写着心愿的花灯')+'，左右拖动可转动灯环':atelier.newYear?(arrived?'读新年来信':'开始跨年倒数')+'，左右拖动可转动灯环':inTune(state.order)?'读圣诞来信，左右拖动或用方向键转动圣诞树':'轻点拨开星光，左右拖动或用方向键转动圣诞树';
  tree.set({opened:state.opened,complete:finished(),animate:moving,editing:atelier.editing});
}
function showScene(){
  const complete=finished();
  // Keep the village lit and the hands at midnight while reading. Only the
  // next countdown should wind the clock back again.
  if(!$('tree').inert)tree.clock(atelier.newYear&&arrived?countdown+3:-1);
  document.body.classList.toggle('open',state.opened);
  $('arrival').hidden=state.opened||complete;
  $('melody').hidden=$('photos').hidden=!state.opened;
  $('tree').hidden=state.opened;
  $('finish').hidden=$('encore').hidden=!complete;
  $('read').textContent=readBefore()?'重读来信':'拆开来信';
  $('unfold').textContent=atelier.spring?'放盏灯':atelier.newYear?(moving?'一起倒数':'看零点烟花'):state.order.length||state.flipped.length?'再看照片':'拨开星光';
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
  if(open){radio.touch();showOrder();cue('scatter');}
  showScene();save();
  focus(open?'photo-'+CARDS[0].id:'unfold');
}
function read(){
  finishDelivery();
  if(atelier.spring)springRead=true;
  else if(atelier.newYear)yearRead=true;
  else {state.delivered=true;save();}
  $('read').textContent='重读来信';
  letter.present(moving);
  radio.dim(true);
  settings();
}
$('sound').onclick=()=>{
  state.sound=!state.sound;
  if(state.sound)cue('note',1);else{audio.setEnabled(false);radio.quiet(0);}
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
$('unfold').onclick=()=>atelier.spring?sendWish():atelier.newYear?startYear():spread(true);
$('gather').onclick=()=>spread(false);
$('read').onclick=read;
$('open-year').onclick=()=>{atelier.back();read();};
$('send-sky').onclick=()=>{atelier.back();write({sparks:true});};
$('again').onclick=()=>{
  if(atelier.newYear)return startYear();
  audio.stop();
  if(atelier.spring){
    springSent=false;tree.wish('');sky.clearWish();showScene();
    $('choose-wish').click();focus('choose-wish');return;
  }
  reset();spread(true);
};
$('replay').onclick=celebrate;
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop();});
window.addEventListener('pagehide',()=>audio.stop());
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]:not(#winter-note)'))return;
  if(letter.open)letter.close();
  else if(state.opened)spread(false);
});

bindTree($('tree'),tree,{
  photo:index=>write({photos:true,index}),
  place:(index,mount)=>postcard.place(index,mount),
  open(){
    if(letter.open)letter.close();
    else if(finished())read();
    else $('unfold').click();
  },
  get editing(){return atelier.editing;},
  burst:atelier.firework,
  chime(direction){
    if(!atelier.editing&&!inTune(state.order))cue('note',direction>0?2:1);
  },
});
// Following a second invitation in this tab changes only the fragment.
let via=writingRoute(location.hash);
if(atelier.invited||atelier.season!=='christmas'||via)state.opened=false;
addEventListener('hashchange',()=>{
  invitation++;
  $('write').disabled=false;
  $('write').textContent='写贺卡';
  const changed=atelier.followLink(location.hash),route=writingRoute(location.hash);
  if(changed||via||route){
    // A proof, a saved image or an album can still be on top of the editor.
    for(const panel of document.querySelectorAll('dialog[open]:not(#winter-note)'))panel.close();
    postcard?.finishSession();
  }
  via=route;
  if(changed){
    finishDelivery();audio.stop();
    state.opened=false;
    tree.wish('');sky.clearWish(true);sceneText();showScene();
    if(atelier.spring&&springSent)tree.wish(wishes[wishIndex]);
    tree.grow();
  }
  followInvitation();
});
function followInvitation(){
  if(via==='letter'||via==='card')write({puzzle:via==='letter'});
  else if(via==='sparks'){
    const salvo=replyShots(location.hash);
    if(location.hash.includes('/'))history.replaceState(null,'','#send-fireworks');
    write({sparks:true,salvo});
  }
}
sceneText();showOrder();showScene();
tree.grow();followInvitation();

function signChristmas(title){
  title.decode().then(()=>{
    if(title.hidden||!moving||state.opened||atelier.editing||post.open||letter.open)return;
    const box=title.getBoundingClientRect();
    document.body.classList.add('signed');
    tree.welcome(box.left+box.width*.744,box.top+box.height*.823);
  }).catch(()=>{
    title.hidden=true;
    title.dataset.failed='true';
    if(atelier.season==='christmas'){
      $('occasion-title').textContent=title.alt;
      $('occasion-title').hidden=false;
    }
  });
}
