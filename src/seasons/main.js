/*! 第20圈以前 · 四季来信 | SR20 · Small Room Contributors | See LICENSE */
import {createRadio} from './radio.js';
import {wireRadio} from './tuner.js';
import {hasStage} from './sky/view.js';
import {midnight,replySky} from './gallery/score.js';
import {festivals} from '../christmas/stationery.js';
import {createNight} from './gallery/show.js';
import {createTheatre} from './gallery/atmosphere.js';
import {lastLook,storeLastLook} from './studio/design.js';
import {createEditor} from './studio/editor.js';
import {createProof,printOutput} from './studio/output.js';
import {paperRack} from './studio/rack.js';
import {createPrelude} from './studio/prelude.js';
import {createGallery} from './gallery/visit.js';
import {createReel} from './reel/viewer.js';
import {reelMovie} from './reel/film.js';
import {keepsake,fullPrint} from './export/still.js';
import {createFilm} from './export/film.js';
import {createFolio} from './folio.js';
import {occasion,plateURL} from './catalog.js';
import {bindOpening,gesture} from './opening.js';
import {papers,fresh,decodeLetter,isParcel} from './letter.js';
import {drawCard,composeFor,fontsReady} from './printing.js';
import {imageAt,printsOf,photoEditor} from './photos.js';
import {createShare,download} from './share.js';
import {receiveParcel} from '../christmas/parcel.js';
import {letterPart} from '../christmas/routes.js';

const $=id=>document.getElementById(id);
const stock=new Map(),drafts=new Map();
const book=$('book'),studio=$('studio'),panel=$('editor'),sheet=$('print-sheet');
const radio=createRadio({report:tell});
const closeTuner=wireRadio($('receiver'),radio);
const theatre=createTheatre($,radio);
const film=createFilm($,{listen:()=>desk.listen(true),stop:()=>desk.stop()});
const choose=createFolio(enterTopic,theatre);
const print=$('canvas'),image=$('illustration');
const rack=paperRack($),proof=createProof($);
const opening=bindOpening(image,$('clue'),unseal,theatre.touch);
const attach=photoEditor($,refresh,tell);
const share=createShare($,()=>exportImage(false,'sky'));
const desk=createEditor($,{radio,redraw:refresh,repaint,tell,restart});
createNight($,{
  view:()=>({card,painting:painted,edge:desk.format().edge}),
  save:download,
  listen:()=>desk.listen(true),
  reply:shots=>location.assign('christmas.html'+replySky(shots)),
});
const reel=createReel($('show-reel'),()=>({
  id:card.id,name:current.name,photos,image:painted,url:plateURL(current),palette:card.design?.palette,
  motion:!theatre.paused&&card.motion!=='still',save:download,edge:desk.format().edge,
  film:mode==='write'?reelMovie:null,add:mode==='write'?()=>prelude.photos():null
}));
const prelude=createPrelude($,desk,theatre,{radio,
  back:returnToBook,save:()=>exportImage(true),
  play:()=>opening.start(current),stopPlay:opening.stop,
  letter:{save,reply:()=>visit('reply',current),inspect:attach.inspect,listen:()=>desk.listen(true),stop:desk.stop}
});
const gallery=createGallery($,theatre,attach,{
  view:()=>({card,photos,open,painting:painted,editing:mode==='write'}),
  save:()=>exportImage(true),notify:refresh,returned:prelude.reflect,album:reel.open
});
const inputs=['title','to','note','from'];
const fonts=fontsReady();
let mode,current,card,photos,open,ticket=0,notice,layout,painted,page,preview=false,frame;
let editingDraft,expiresAt=0,expiryTimer;
function tell(message){
  const toast=$('alert');
  toast.hidden=false;toast.textContent=message;
  clearTimeout(notice);notice=setTimeout(()=>toast.hidden=true,3100);
}
function placeArt(){
  const {art,width,height,clueY}=layout;
  if(clueY!==null)$('clue').style.top=clueY/height*100+'%';
  Object.assign($('art').style,{left:art.x/width*100+'%',top:art.y/height*100+'%',
    width:art.w/width*100+'%',height:art.h/height*100+'%'});
}
function schedulePrint(){
  if(!frame&&card)frame=requestAnimationFrame(redraw);
}
function redraw(){
  frame=0;
  if(!card)return;
  if(prelude.visible()){
    attach(photos,mode==='write',composeFor(card,true,photos.length),card);
    theatre.showFrame();
    if(mode!=='write'||studio.dataset.making!=='arrange')return;
    if(studio.dataset.page==='keep'&&painted)proof.update(card,photos,painted,page,desk.format());
    if(!rack.preview())return;
  }
  layout=composeFor(card,open,photos.length);
  // The readable on-screen card and PNG use the same measured lines, positions and images.
  // Only the live painting is visible in the phone's scenery tab.
  const width=print.clientWidth;
  if(width){
    const target=Math.max(720,width*devicePixelRatio);
    const pixels=Math.min(Math.ceil(target),1440,Math.floor(12000*layout.width/layout.height));
    drawCard(print,layout,card,photos,painted,page,pixels,open);
    print.style.visibility='';
  }
  placeArt();
  if(!prelude.visible())attach(photos,mode==='write',layout,card);
  theatre.showFrame();
}
function refresh(){
  if(!card)return;
  const screen=prelude.visible(),section=mode==='write'&&(!screen||studio.dataset.making==='arrange')&&editingDraft.page;
  rack.sync(section,screen,photos.length&&card.design?.pendant!==1);
  $('letter-save').disabled=!painted;
  $('message').hidden=!open;
  updateWords();
  $('clue').hidden=screen?studio.dataset.reading!=='search':open||!card.play;
  $('scene-play').disabled=!painted;
  sheet.classList.toggle('folded',!open&&!card.play);
  $('unfold').hidden=open;
  $('unfold').classList.toggle('green',!card.play);
  $('unfold').textContent=card.play?'直接读信':'拆开来信';
  $('save-copy').hidden=!open;
  $('finish').textContent=preview?'返回编辑':'四季来信';
  $('reply').hidden=preview||!open;
  $('reply').textContent=mode==='delivered'?'回一封信':'我也写一张';
  $('reply').href='#reply/'+current.id;
  $('try').disabled=$('save').disabled=$('share').disabled=!painted;
  $('save-copy').disabled=!painted;
  $('try-film').disabled=$('movie').disabled=$('scene-save').disabled=!painted;
  studio.toggleAttribute('data-hanging',mode==='write'&&card.design?.pendant===1);
  if(mode==='write')desk.summarize(photos,film.supported);
  gallery.sync();
  prelude.reflect();
  $('movie').hidden=card.motion==='still'||!film.supported;
  $('midnight').hidden=!midnight(card.id)||!open||mode!=='delivered';
  $('night-film').hidden=$('try-film').hidden=mode!=='write'||card.motion==='still';
  // Moving a proof into the editor or switching paper changes its containing
  // block. A tab change alone need not trigger a window resize or a keystroke.
  schedulePrint();
}
function unseal(){
  open=true;opening.stop();
  if(prelude.visible()){prelude.read();refresh();return;}
  refresh();
  if(mode!=='write')window.scrollTo(0,0);
  sheet.classList.remove('sealed');
  theatre.bloom();desk.listen(true);
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
    sheet.animate?.([{opacity:.88,transform:'translateY(5px)'},{opacity:1}],{duration:510,easing:'ease-out'});
}
async function loadPaper(paper){
  studio.dataset.paper=sheet.dataset.paper=paper;
  const run=ticket;
  page=null;
  if(!stock.has(paper))stock.set(paper,imageAt('assets/seasons/'+paper+'.webp').catch(()=>null));
  for(const button of $('papers').children)button.setAttribute('aria-pressed',button.dataset.paper===paper);
  refresh();
  const texture=await stock.get(paper);
  if(run===ticket&&card?.paper===paper){page=texture;schedulePrint();}
}
function editor(){
  $('close-edit').textContent='‹ 四季来信';
  $('edit-title').replaceChildren(current.name);
  const action=document.createElement('span');
  action.className='action-name';action.textContent=editingDraft.reply?' · 回信':' · 贺卡';
  $('edit-title').append(action);
  for(const key of inputs)$(key).value=card[key];
  $('tone').hidden=!current.alternative;
  $('tone').textContent=editingDraft.closer?'换回前一封':'换个说法';
  $('puzzle').hidden=!gesture(current);
  $('play').checked=card.play;
}
async function show(data,kind,{fromEditor=false,scenic=false}={}){
  const run=++ticket;
  const sameDay=current?.id===data.card.id;
  const samePlate=sameDay&&painted;
  const continuing=sameDay&&scenic&&prelude.visible();
  proof.clear();
  clearTimeout(notice);$('alert').hidden=true;
  prelude.leave();
  mode=kind;preview=fromEditor;
  if(mode==='write')editingDraft=data;
  card=data.card;photos=data.photos;current=occasion(card.id);
  radio.visit(scenic?card.id:null);
  const edit=mode==='write';
  const hiddenLetter=scenic&&!edit&&data.card.play&&!!gesture(current);
  open=edit||scenic&&!hiddenLetter;
  document.title=current.name+' · 四季来信';
  document.body.classList.add('at-desk');
  book.hidden=$('arrival').hidden=true;
  studio.hidden=false;panel.hidden=!edit;
  print.style.visibility='hidden';
  $('reader-tools').hidden=edit||scenic;
  studio.classList.toggle('writing',edit||scenic);
  sheet.classList.toggle('sealed',!open&&!scenic);
  opening.stop();
  if(!samePlate)painted=null;
  if(edit){
    editor();
    $('film-intro').checked=editingDraft.intro??true;
  }
  if(scenic)prelude.enter(current,data,!edit,kind==='delivered',continuing);
  theatre.play(card,false,photos);
  desk.bind(card,edit?editingDraft:null);
  image.alt=current.name+' · '+current.title;
  if(!samePlate)image.src=plateURL(current);
  if(!open&&gesture(current)&&card.play){
    if(scenic)prelude.search(unseal);
    opening.start(current);
  }
  if(!gesture(current))card.play=false;
  loadPaper(card.paper);
  window.scrollTo(0,0);
  const [scene]=await Promise.all([samePlate||imageAt(plateURL(current)).catch(()=>null),fonts,stock.get(card.paper)]);
  if(run!==ticket)return;
  painted=scene;
  if(!scene){
    card.play=false;opening.stop();
    if(studio.dataset.reading==='search')unseal();
    tell('插画暂时没到，信里的话还在。');
  }
  refresh();
  if(!edit&&card.firstPhoto&&photos.length)requestAnimationFrame(()=>{
    if(run===ticket&&card&&(scenic||!open)&&!document.querySelector('dialog[open]'))attach.inspect(0);
  });
}
function enterTopic(item){
  history.replaceState(null,'','#book/'+item.id);
  if(item.chapter)location.assign(item.chapter[1]);
  else{
    const opening=prelude.fromCover($('name'));
    theatre.enter(item.id);
    visit('write',item);
    opening?.();
    radio.activate();
  }
}
function visit(kind,item){
  history.pushState({fromFolio:true},'','#'+kind+'/'+item.id);
  route();
}
function returnToBook(){
  if(preview){
    const point=returnPoint;
    returnPoint=null;
    show(editingDraft,'write',{scenic:!!point?.scene});
    if(point?.scene&&point.section)prelude.arrange(point.section);
    const run=ticket;
    requestAnimationFrame(()=>{
      if(!point||run!==ticket||mode!=='write')return;
      if(point.section)$('studio-'+point.section).scrollTop=point.drawer;
      $('display').scrollTop=point.inside;
      $('note').scrollTop=point.field;
      window.scrollTo(0,point.scroll);
      point.focus?.focus({preventScroll:true});
    });
    return;
  }
  if(history.state?.fromFolio){history.back();return;}
  history.replaceState(null,'','#book/'+current.id);
  route();
}
function save(){
  exportImage(false,studio.dataset.reading==='letter'?'sky':null);
}
let printing;
async function exportImage(picture,force){
  const run=ticket;
  if(printing===run)return;
  if(!card||!painted){tell('画还没到，稍等一下。');return;}
  printing=run;
  let out;
  try{
    const {edge,wide,style:selected}=mode==='write'?desk.format():{edge:2560,wide:innerWidth>innerHeight};
    const style=force||selected||'sky';
    const moment=theatre.paused?theatre.snapshot():undefined;
    const live=prelude.visible(),name=current.name;
    const suffix=picture||live&&style==='view'?'·画面':live&&style==='sky'?'·画中信':'·纸笺';
    if(picture)out=theatre.stage.active()?await theatre.stage.save(edge):fullPrint(card,photos,painted,edge,theatre.snapshot());
    else if(live)out=await printOutput({...card},[...photos],painted,page,{edge,wide,style},moment);
    else out=keepsake(card,photos,painted,page,mode==='write'?edge:0,mode==='write'&&wide,moment);
    if(run===ticket)await download(out,'四季来信·'+name+suffix,()=>run===ticket);
  }catch{if(run===ticket)tell('没能存下这张卡，试试小一些的尺寸。');}
  finally{
    if(out)out.width=out.height=1;
    if(printing===run)printing=null;
  }
}
function restart(){
  const {reply}=editingDraft;
  const blank=fresh(current);
  if(reply)blank.note='';
  else storeLastLook(blank);
  Object.assign(editingDraft,{card:blank,photos:[],placed:false,ritualDone:false,beforeInk:null,page:'word',style:'sky',intro:true,closer:false,versions:[blank.note,current.alternative]});
  const here=prelude.visible();
  show(editingDraft,'write',{scenic:here});
  if(here)prelude.arrange('word');
}
function repaint(){
  theatre.play(card,false,photos);theatre.bloom();refresh();
}

for(const {id,name} of papers){
  const b=document.createElement('button');
  b.textContent=name;b.dataset.paper=id;
  b.onclick=()=>{card.paper=id;loadPaper(id);};
  $('papers').append(b);
}
function updateWords(key){
  if(!key||key==='title')$('print-name').textContent=card.title.trim()||current.name;
  if(!key||key==='to')$('salute').textContent=open?card.to:'';
  if(!key||key==='from')$('signed').textContent=open?card.from:'';
  if(!key||key==='note'){
    $('words').textContent=open?card.note:'';
    $('count').textContent=card.note.length+' / 180';
  }
}
function editText(e){
  if(!card||mode!=='write')return;
  const field=e.currentTarget;
  card[field.id]=field.value;
  updateWords(field.id);
}
for(const key of inputs){
  const field=$(key);
  field.oninput=field.oncompositionend=editText;
}
$('tone').onclick=()=>{
  const draft=editingDraft;
  draft.versions[Number(draft.closer)]=card.note;
  draft.closer=!draft.closer;
  card.note=draft.versions[Number(draft.closer)];
  editor();refresh();
};
$('play').onchange=()=>{card.play=$('play').checked;};
let returnPoint;
function tryLetter(){
  const section=editingDraft.page;
  returnPoint={scene:prelude.visible(),section,drawer:$('studio-'+section).scrollTop,scroll:scrollY,inside:$('display').scrollTop,focus:document.activeElement,field:$('note').scrollTop};
  show({card:{...card},photos},'read',{fromEditor:true,scenic:hasStage(card.id)});
}
$('try').onclick=tryLetter;
$('finish').onclick=returnToBook;
$('close-edit').onclick=returnToBook;
$('unfold').onclick=unseal;
sheet.onclick=()=>{if(card&&!open&&!card.play)unseal();};
$('save').onclick=$('save-copy').onclick=save;
$('film-intro').onchange=()=>editingDraft.intro=$('film-intro').checked;
function playFilm(preview){
  if(mode!=='write'||!painted||card.motion==='still')return;
  film.start({...card},[...photos],painted,page,{...desk.format(),intro:$('film-intro').checked,preview});
}
$('movie').onclick=()=>playFilm(false);
$('try-film').onclick=()=>playFilm(true);
$('share').onclick=()=>share({...card},[...photos],painted,page);
for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
  if(gallery.leave()||prelude.closeTools())return;
  if(!studio.hidden)returnToBook();
});
async function collect(hash,run){
  for(let tries=0;tries<2;tries++){
    try{
      return await receiveParcel(hash,text=>{
        if(run===ticket)$('delivery').textContent=text;
      },undefined,decodeLetter);
    }catch(e){
      if(tries||run!==ticket||/到期|收回|过期|没收全/.test(e.message))throw e;
      $('delivery').textContent='信箱还没连上，稍后再取一次。';
      await new Promise(resolve=>setTimeout(resolve,1350));
      if(run!==ticket)throw e;
    }
  }
}
async function receive(hash){
  const run=ticket;
  book.hidden=studio.hidden=true;
  $('arrival').hidden=false;$('retry').hidden=true;
  $('delivery').textContent='正在取信…';
  try{
    const message=isParcel(hash)?await collect(hash,run):decodeLetter(hash);
    const photos=await printsOf(message);
    if(run!==ticket)return;
    if(message.expires){
      const remaining=message.expires-Date.now();
      if(remaining<=0)throw Error();
      expiresAt=message.expires;
      expiryTimer=setTimeout(checkExpiry,remaining+200);
    }
    // January links from the clock edition belong to the midnight painting.
    const revision=new URLSearchParams(location.search).get('v');
    const oldClock=message.id==='newyear'&&(message.salvo||message.title==='零点来信'||/^\d{3}$/.test(revision)&&+revision<340);
    const received=oldClock?{...message,id:'year-end'}:message;
    await show({card:received,photos},'delivered',{scenic:hasStage(received.id)&&(+revision>=350||+revision>=345&&!(received.firstPhoto&&photos.length)&&received.motion!=='still')});
  }catch{
    if(run!==ticket)return;
    $('delivery').textContent=isParcel(hash)?'没能取到这封信。可能已经过了七天，也可能是网络暂时没接上。':'这张贺卡没收全，试试重新打开完整链接。';
    $('retry').hidden=false;
  }
}
function checkExpiry(){
  if(expiresAt&&Date.now()>=expiresAt)location.reload();
}
addEventListener('pageshow',checkExpiry);
document.addEventListener('visibilitychange',checkExpiry);
function route(){
  $('loading').hidden=true;
  closeTuner();radio.visit(null);
  proof.clear();
  returnPoint=null;rack.sync(false);
  reel.close();gallery.leave();prelude.leave();desk.stop();ticket++;theatre.stop();opening.stop();cancelAnimationFrame(frame);frame=0;
  expiresAt=0;clearTimeout(expiryTimer);
  card=photos=current=editingDraft=null;
  print.width=print.height=1;
  attach([],false);
  $('words').textContent=$('signed').textContent=$('salute').textContent='';
  $('envelope').open=false;
  image.removeAttribute('src');
  for(const popup of document.querySelectorAll('dialog[open]'))popup.close();
  $('alert').hidden=$('arrival').hidden=studio.hidden=true;
  const hash=letterPart(location.hash)||location.hash;
  let [kind,id]=hash.slice(1).split('/');
  if(kind==='fireworks'){location.replace('christmas.html#send-fireworks');return;}
  const shortcut=occasion(kind);
  if(shortcut){
    id=shortcut.id;kind='write';
  }
  // Shared, encoded mail is decoded below. All example, write and reply
  // routes use the same scene as the corresponding calendar entry.
  const item=occasion(id);
  if(item?.chapter&&['write','read','reply'].includes(kind)){
    const target=kind==='reply'?'christmas.html'+Object.values(festivals).find(f=>f.leaf===id).route:item.chapter[1];
    location.replace(target);return;
  }
  if((kind==='write'||kind==='reply')&&item){
    const key=kind+'/'+id;
    if(!drafts.has(key)){
      const reply=kind==='reply';
      const draft=fresh(item);
      if(reply)draft.note='';
      else Object.assign(draft,lastLook(id));
      drafts.set(key,{reply,card:draft,photos:[],closer:false,versions:[draft.note,item.alternative]});
    }
    show(drafts.get(key),'write',{scenic:true});
    if(kind==='reply')prelude.arrange('word');
  }else if(kind==='read'&&item){
    show({card:{...fresh(item),play:!!gesture(item)},photos:[]},'read',{scenic:true});
  }else if(!hash||kind==='book'){
    document.body.classList.remove('at-desk');
    choose(id);
    window.scrollTo(0,0);
  }else receive(hash);
}
$('retry').onclick=route;
window.addEventListener('hashchange',route);
window.addEventListener('resize',()=>{
  if(card&&!studio.hidden)schedulePrint();
});
route();
