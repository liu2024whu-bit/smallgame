/*! 第20圈以前 · 四季来信 | SR20 · Small Room Contributors | See LICENSE */
import {hasStage} from './sky/view.js';
import {midnight} from './gallery/score.js';
import {createNight} from './gallery/show.js';
import {createTheatre} from './gallery/atmosphere.js';
import {createEditor} from './studio/editor.js';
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
const theatre=createTheatre($);
const film=createFilm($);
const choose=createFolio(enterTopic,theatre);
const print=$('canvas'),image=$('illustration');
const rack=paperRack($,schedulePrint);
const opening=bindOpening(image,$('clue'),unseal,theatre.touch);
const attach=photoEditor($,refresh,tell);
const share=createShare($,save);
const desk=createEditor($,{redraw:refresh,repaint,tell,restart});
const showNight=createNight($,{
  view:()=>({card,painting:painted,editing:mode==='write',respond:!preview&&mode!=='write',edge:desk.format().edge}),
  save:download,
  keep:patch=>{desk.keepShow(patch);if(prelude.visible())toDesk();},
  listen:()=>desk.listen(true),
  reply:shots=>{
    // Only taps made by this reader enter the reply. Restore an existing
    // local draft and keep its previous effects on the undo stack.
    pendingReply={id:card.id,shots};
    visit('reply',current);
  },
});
const reel=createReel($('show-reel'),()=>({
  id:card.id,name:current.name,photos,image:painted,url:plateURL(current),palette:card.design?.palette,
  motion:!theatre.paused&&card.motion!=='still',save:download,edge:desk.format().edge,
  film:mode==='write'?reelMovie:null,add:mode==='write'?()=>prelude.visible()&&theatre.stage.active()?prelude.photos():toDesk('photo'):null
}));
const prelude=createPrelude($,desk,theatre,{back:returnToBook,write:()=>toDesk(),read:()=>tryLetter(true),
  openMail:()=>show({card,photos},mode,{fromEditor:preview}),save:()=>exportImage(true),showNight});
const gallery=createGallery($,theatre,attach,{
  view:()=>({card,photos,open,painting:painted,editing:mode==='write'}),
  save:()=>exportImage(true),notify:refresh,returned:prelude.reflect,album:reel.open
});
const inputs=['title','to','note','from'];
const fonts=fontsReady();
let mode,current,card,photos,open,ticket=0,notice,layout,painted,page,preview=false,frame;
let editingDraft,expiresAt=0,expiryTimer,pendingReply;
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
    if(photos.length||studio.dataset.page==='photo')
      attach(photos,mode==='write',composeFor(card,true,photos.length),card);
    theatre.showFrame();
    return;
  }
  layout=composeFor(card,open,photos.length);
  // The readable on-screen card and PNG use the same measured lines, positions and images.
  // Only the live painting is visible in the phone's scenery tab.
  const sampleOnly=rack.tucked();
  const width=sampleOnly?144:print.clientWidth;
  if(width){
    const target=sampleOnly?width*Math.max(2,Math.min(3,devicePixelRatio)):Math.max(720,width*devicePixelRatio);
    const pixels=Math.min(Math.ceil(target),1440,Math.floor(12000*layout.width/layout.height));
    drawCard(print,layout,card,photos,painted,page,pixels,open);
    print.style.visibility='';
  }
  rack.size(layout);
  placeArt();
  attach(photos,mode==='write',layout,card);
  if(mode==='write'&&!$('studio-keep').hidden&&painted){
    const sample=$('output-art');
    const size=Math.min(1120,Math.ceil(Math.max(550,$('sample-output').clientWidth*devicePixelRatio)));
    const preview=keepsake(card,photos,painted,page,size,desk.format().wide);
    sample.width=preview.width;sample.height=preview.height;
    sample.getContext('2d').drawImage(preview,0,0);
  }
  theatre.showFrame();
}
function refresh(){
  if(!card)return;
  rack.sync(mode==='write'&&!prelude.visible()&&editingDraft.page==='word');
  $('message').hidden=!open;
  updateWords();
  $('clue').hidden=open||!card.play;
  sheet.classList.toggle('folded',!open&&!card.play);
  $('unfold').hidden=open;
  $('unfold').classList.toggle('green',!card.play);
  $('unfold').textContent=card.play?'直接读信':'拆开来信';
  $('save-copy').hidden=!open;
  $('finish').textContent=preview?(returnPoint?.scene?'回到画里':'返回编辑'):'四季来信';
  $('reply').hidden=preview||!open;
  $('reply').textContent=mode==='delivered'?'回一封信':'我也写一张';
  $('reply').href='#reply/'+current.id;
  $('whole-card').disabled=$('try').disabled=$('save').disabled=$('share').disabled=!painted;
  $('save-copy').disabled=!painted;
  $('movie').disabled=$('save-print').disabled=$('take-plate').disabled=$('scene-save').disabled=!painted;
  studio.toggleAttribute('data-hanging',mode==='write'&&card.design?.pendant===1);
  if(mode==='write')desk.summarize(photos,film.supported);
  gallery.sync();
  prelude.reflect();
  $('movie').hidden=card.motion==='still'||!film.supported;
  const night=midnight(card.id);
  $('midnight').hidden=!night||!open||mode==='write';
  $('night-edit').hidden=!night;
  $('night-film').hidden=!(night||hasStage(card.id))||$('movie').hidden;
  $('film-heading').textContent=night?'短片开头放一场跨年烟花':'短片从星光聚起时开始';
  schedulePrint();
}
function unseal(){
  open=true;opening.stop();refresh();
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
  $('close-edit').textContent=editingDraft.reply?'‹ 四季来信':'‹ 回到画里';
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
function toDesk(section='word'){
  gallery.leave();
  prelude.leave();
  desk.showLook();
  theatre.play(card,false,photos);
  desk.select(section);
  if(section==='photo'&&!photos.length&&!card.design?.pendant)desk.hang();
  $(section==='photo'?'pick':'close-edit').focus({preventScroll:true});
  window.scrollTo(0,0);
  $('display').scrollTop=0;
  schedulePrint();
}
function toScene(){
  prelude.enter(current,editingDraft);
  desk.showLook();prelude.reflect();
  theatre.play(card,false,photos);
  window.scrollTo(0,0);
  theatre.showFrame();
}
async function show(data,kind,{fromEditor=false,scenic=false,unfolded=false,salvo=null}={}){
  const run=++ticket;
  const samePlate=current?.id===data.card.id&&painted;
  clearTimeout(inputTimer);inputTimer=0;
  clearTimeout(notice);$('alert').hidden=true;
  prelude.leave();
  mode=kind;preview=fromEditor;
  if(mode==='write')editingDraft=data;
  card=data.card;photos=data.photos;current=occasion(card.id);
  const edit=mode==='write';
  open=edit||unfolded||scenic;
  document.title=current.name+' · 四季来信';
  document.body.classList.add('at-desk');
  book.hidden=$('arrival').hidden=true;
  studio.hidden=false;panel.hidden=!edit;
  print.style.visibility='hidden';
  $('reader-tools').hidden=edit||scenic;
  studio.classList.toggle('writing',edit||scenic);
  sheet.classList.toggle('sealed',!open);
  opening.stop();
  if(!samePlate)painted=null;
  if(edit){
    editor();
    $('film-intro').checked=editingDraft.intro??true;
  }
  if(scenic)prelude.enter(current,data,!edit);
  theatre.play(card,false,photos);
  desk.bind(card,edit?editingDraft:null);
  if(edit&&salvo){
    desk.keepShow({salvo});
    tell('烟花已经放进回信了。');
  }
  image.alt=current.name+' · '+current.title;
  if(!samePlate)image.src=plateURL(current);
  if(!open&&gesture(current)&&card.play)opening.start(current);
  if(!gesture(current))card.play=false;
  loadPaper(card.paper);
  window.scrollTo(0,0);
  const [scene]=await Promise.all([samePlate||imageAt(plateURL(current)).catch(()=>null),fonts,stock.get(card.paper)]);
  if(run!==ticket)return;
  painted=scene;
  if(scenic&&prelude.visible()&&!theatre.stage.active()&&scene&&!theatre.paused&&card.motion==='ink')theatre.bloom();
  if(!scene){
    card.play=false;opening.stop();
    tell('插画暂时没到，信里的话还在。');
  }
  refresh();
  if(!edit&&card.firstPhoto&&photos.length)requestAnimationFrame(()=>{
    if(run===ticket&&card&&!open&&!document.querySelector('dialog[open]'))attach.inspect(0);
  });
}
function enterTopic(item){
  history.replaceState(null,'','#book/'+item.id);
  if(item.chapter)location.assign(item.chapter[1]);
  else visit('write',item);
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
    const run=ticket;
    requestAnimationFrame(()=>{
      if(!point||run!==ticket||mode!=='write'||prelude.visible())return;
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
  exportImage(false);
}
let printing;
async function exportImage(picture){
  const run=ticket;
  if(printing===run)return;
  if(!card||!painted){tell('画还没到，稍等一下。');return;}
  printing=run;
  let out;
  try{
    const {edge,wide}=desk.format();
    const moment=theatre.paused?theatre.snapshot():undefined;
    out=picture&&theatre.stage.active()?await theatre.stage.save(edge):picture?fullPrint(card,photos,painted,edge,theatre.snapshot()):
      keepsake(card,photos,painted,page,mode==='write'?edge:0,mode==='write'&&wide,moment);
    await download(out,'四季来信·'+current.name+(picture?'·画面':''),()=>run===ticket);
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
  Object.assign(editingDraft,{card:blank,photos:[],page:'word',intro:true,closer:false,versions:[blank.note,current.alternative]});
  show(editingDraft,'write');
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
let inputTimer;
function editText(e){
  if(!card||mode!=='write')return;
  const field=e.currentTarget;
  card[field.id]=field.value;
  updateWords(field.id);
  // A live composition is already visible in the field. Wait for the IME
  // before measuring a paragraph or painting the tiny, non-interactive proof.
  clearTimeout(inputTimer);
  if(e.isComposing)return;
  if(rack.tucked())inputTimer=setTimeout(()=>{inputTimer=0;schedulePrint();},125);
  else schedulePrint();
}
for(const key of inputs){
  const field=$(key);
  field.oninput=field.oncompositionend=editText;
  field.onblur=()=>{
    if(inputTimer){clearTimeout(inputTimer);inputTimer=0;schedulePrint();}
  };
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
function tryLetter(unfolded){
  returnPoint={scene:prelude.visible(),scroll:scrollY,inside:$('display').scrollTop,focus:document.activeElement,field:$('note').scrollTop};
  show({card:{...card},photos},'read',{fromEditor:true,unfolded,scenic:!unfolded&&opensWithLights(card,photos)});
}
$('try').onclick=()=>tryLetter(false);
$('whole-card').onclick=()=>tryLetter(true);
$('finish').onclick=returnToBook;
$('close-edit').onclick=()=>editingDraft.reply?returnToBook():toScene();
$('unfold').onclick=unseal;
sheet.onclick=()=>{if(card&&!open&&!card.play)unseal();};
$('save').onclick=$('save-copy').onclick=$('save-print').onclick=save;
$('take-plate').onclick=()=>exportImage(true);
$('film-intro').onchange=()=>editingDraft.intro=$('film-intro').checked;
$('movie').onclick=()=>film.start({...card},[...photos],painted,page,
  {...desk.format(),intro:(midnight(card.id)||hasStage(card.id))&&$('film-intro').checked});
$('share').onclick=()=>share({...card},[...photos],painted,page);
for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
  if(gallery.leave()||prelude.closeTools())return;
  if(!studio.hidden&&mode==='write'&&!prelude.visible()&&!editingDraft.reply)toScene();
  else if(!studio.hidden)returnToBook();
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
function opensWithLights(letter,pictures){
  return hasStage(letter.id)&&!(letter.firstPhoto&&pictures.length)&&letter.motion!=='still';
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
    await show({card:received,photos},'delivered',{scenic:+revision>=345&&opensWithLights(received,photos)});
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
  clearTimeout(inputTimer);inputTimer=0;
  returnPoint=null;rack.sync(false);
  reel.close();gallery.leave();prelude.leave();desk.stop();ticket++;theatre.stop();opening.stop();cancelAnimationFrame(frame);frame=0;
  expiresAt=0;clearTimeout(expiryTimer);
  card=photos=current=editingDraft=null;
  print.width=1;$('output-art').width=1;
  attach([],false);
  $('words').textContent=$('signed').textContent=$('salute').textContent='';
  $('envelope').open=false;
  image.removeAttribute('src');
  for(const popup of document.querySelectorAll('dialog[open]'))popup.close();
  $('alert').hidden=$('arrival').hidden=studio.hidden=true;
  const hash=letterPart(location.hash)||location.hash;
  let [kind,id]=hash.slice(1).split('/');
  const shortcut=occasion(kind);
  if(shortcut){
    if(shortcut.chapter){location.replace(shortcut.chapter[1]);return;}
    id=shortcut.id;kind='write';
  }
  const response=pendingReply;pendingReply=null;
  if((kind==='write'||kind==='reply')&&occasion(id)){
    const item=occasion(id);
    const key=kind+'/'+id;
    if(!drafts.has(key)){
      const reply=kind==='reply';
      const draft=fresh(item);
      if(reply)draft.note='';
      drafts.set(key,{reply,card:draft,photos:[],closer:false,versions:[draft.note,item.alternative]});
    }
    const salvo=kind==='reply'&&response?.id===id&&midnight(id)?response.shots:null;
    show(drafts.get(key),'write',{scenic:kind==='write',salvo});
  }else if(kind==='read'&&occasion(id)){
    show({card:fresh(occasion(id)),photos:[]},'read');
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
