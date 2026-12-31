/*! 第20圈以前 · 四季来信 | SR20 · Small Room Contributors | See LICENSE */
import { previewDraft } from './preview.js';
import { createReel } from '../seasons/reel/viewer.js';
import { letterPart } from './routes.js';
import { download } from './direct.js';
import { bindPhotos,mixedPhotos } from './photo-input.js';
import { receiveParcel, PostError } from './parcel.js';
import { readLetter } from './letter-code.js';
import { cardArt,albumPhotos } from './card-art.js';
import { landscapeFor } from './looks.js';
import { HEADINGS,lightSign,yearCard,springCard,festivals,cardSeason } from './stationery.js';
import { midnightFrame,countdown } from './midnight.js';
import { createChimes } from './sound.js';
import { bindBells } from './bells.js';
import { createPaper,paperFields } from './paper.js';
import { restoreWinter } from '../puzzles/christmas.js';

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
function display(card,art,prints,closePreview){
  const {lamp,drawing,sign,moving,layout,high}=card;
  let sound=card.bells;
  let {fields,photos}=!closePreview&&layout?.some(Boolean)&&card.prints.length
    ?mixedPhotos(card,prints,id=>albumPhotos(0,[id]).then(([photo])=>photo),update)
    :{fields:card.fields,photos:prints};
  function update(next){
    ({fields,photos}=next);
    art.write(fields,photos);
    ornaments.update(photos);
  }
  const year=yearCard(fields),spring=springCard(fields);
  const occasion=festivals[cardSeason(fields)];
  document.title=occasion.title+'来信 · 第20圈以前';
  const lights=drawing||lightSign(sign)||lamp||occasion.lamp;
  const animated=()=>moving&&!quiet.matches;
  const greeting=fields.recipient?'给 '+fields.recipient:HEADINGS[fields.heading][0];
  const ornaments=photos.length?bindPhotos(canvas,art,photos,animated,high,caption):null;
  let projecting=false;
  if(ornaments){
    const album=$('album');
    const reel=createReel(null,()=>({
      id:occasion.leaf,photos,name:occasion.title,motion:animated(),palette:card.look.palette,
      pause(active){projecting=active;if(active)stop();else resume();}
    }));
    album.onclick=()=>{if(canvas.classList.contains('inspect'))ornaments.settlePhoto();else reel.open();};
  }
  const insert=card.note!==undefined,puzzle=insert&&!year&&!spring;
  const respond='./christmas.html'+(year||spring||puzzle?occasion.route:'');
  if(!closePreview)$('reply').href=respond;
  let opened=false,solved=false,game,paper,gameState;
  let elapsed=-1,number='';
  function playClock(dt){
    elapsed+=dt;
    if(elapsed>=countdown){
      elapsed=-1;
      art.midnight(countdown);
      reveal(true);
      return;
    }
    const beat=midnightFrame(elapsed).number;
    if(number!==beat){
      number=beat;
      if(sound&&bells.setEnabled(true))bells.clock(beat);
    }
    art.midnight(elapsed);
  }
  function tick(now){
    if(!last||now-last>=32){
      if(elapsed>=0)playClock(last?Math.min(.35,(now-last)/1000):0);
      art.paint(last?Math.min(.12,(now-last)/1000):0);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    stop();
    if(document.hidden||game?.open||paper?.open||projecting)return;
    if(animated())frame=requestAnimationFrame(tick);
    else{
      if(elapsed>=0)playClock(countdown);
      if(year&&opened)art.midnight(countdown+.88,true);
      ornaments?.settle();art.reveal(opened,false);art.inscription(lights,opened);
    }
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
    if(puzzle&&!opened)seal.textContent=solved?'重读来信':fields.cover||'摇响四枚铃铛，拆开来信';
    if(year)seal.textContent=elapsed>=0?'跳过倒数':opened?'收起祝福':fields.cover||(animated()?'一起倒数，等零点烟花':'拆开新年来信');
    if(spring)seal.textContent=opened?'再看一眼花灯':fields.cover||occasion.cover;
    $('letter-words').textContent=opened?[greeting,fields.wish,fields.signature].filter(Boolean).join('。'):greeting;
    $('reply').hidden=!opened||!!closePreview;
    $('read-note').hidden=!insert||!opened;
    if((year||spring)&&insert)$('read-note').textContent=paper?'重读来信':'拆开来信';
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
  function reveal(value){
    opened=value;
    if(year){
      if(!opened)art.midnight(-1);
      else if(!animated())art.midnight(countdown+.88,true);
    }
    ornaments?.toggle(opened);
    art.reveal(opened,animated());
    art.inscription(lights,opened,animated());
    if(opened)chime();else bells.stop();
    caption();
  }
  function readNote(){
    if(!paper){
      paper=createPaper({...paperFields(fields,card.note),
        reply:closePreview?null:()=>{location.href=respond;}});
      if(closePreview)paper.querySelector('#fold').textContent='收好';
      paper.addEventListener('close',resume);
    }
    if(!opened)reveal(true);
    $('read-note').textContent='重读来信';
    cancelAnimationFrame(frame);frame=last=0;
    paper.present(animated());
  }
  function ring(){
    if(!game){
      const state=gameState=restoreWinter({});
      game=document.createElement('dialog');
      game.id='bell-game';
      game.setAttribute('aria-labelledby','melody-title');
      game.innerHTML=`<section>
        <h2 id="melody-title">四枚铃铛</h2>
        <div id="score" role="group" aria-label="响铃顺序，拖动或用左右键换位置"></div>
        <p id="feedback" role="status"></p>
        <div class="bell-actions"><button id="gather">回到树下</button><button id="clear">重新排</button></div>
        <span class="sr-only" id="notice"></span>
      </section><div id="photos" role="group" aria-label="四张可以翻看的照片"></div>`;
      document.body.append(game);
      const {showOrder}=bindBells(state,{
        cue(action,index){if(sound&&bells.setEnabled(true))bells[action](index);},
        animated,
        finish(){
          solved=true;
          game.close();
          resume();
          readNote();
        },
      });
      showOrder();
      $('gather').onclick=()=>game.close();
      game.onclose=()=>{state.opened=false;if(!solved)resume();};
    }
    stop();
    ornaments?.settle();
    gameState.opened=true;
    game.showModal();
    if(sound&&bells.setEnabled(true))bells.scatter();
  }
  $('read-note').onclick=readNote;
  envelope.onclick=e=>{
    if(elapsed>=0){playClock(countdown);return;}
    if(!opened&&e.target===canvas&&e.detail&&ornaments?.tap(e))return;
    if(year&&!opened&&animated()){
      ornaments?.toggle(true);
      elapsed=0;number='';last=0;
      playClock(0);caption();
      return;
    }
    if(puzzle&&!opened){
      if(solved)readNote();else ring();
      return;
    }
    reveal(!opened);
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
  const local=previewDraft();
  try{
    if(local)card=local.card;
    else if(/^#(?:w|p|d|m)/.test(hash)){
      seal.textContent='正在拆开装照片的信封…';
      card=await receiveParcel(hash,text=>{seal.textContent=text;},transfer);
      transfer.clear();
      guardExpiry(card.expires);
    }else card=readLetter(hash);
    document.body.style.setProperty('--winter','url("'+landscapeFor(card.look)+'")');
    const [art,photos]=await Promise.all([
      cardArt(canvas,card.look,card.angle,{reader:true}),local?local.photos:unpackPhotos(card),
    ]);
    display(card,art,photos,local?.close);
  }catch(error){
    const text=error instanceof PostError?error.message:card?'画面还没载好，稍后再试试。':'这封信没收全，试试再扫一次，或打开完整链接。';
    if(local){seal.textContent='预览暂时没载好，草稿还在。';return;}
    recover.hidden=false;
    if(!hash)seal.textContent='信封到了，信还在链接里。';
    else if(text.includes('到期')||!card&&!(error instanceof PostError))seal.textContent=text;
    else retry(text,!card&&/^#[wdpm]/.test(hash)&&!/(少了|没收全|收回)/.test(text)?()=>deliver(transfer):null);
    $('reply').hidden=false;
  }
}
addEventListener('hashchange',()=>location.reload());
deliver();
