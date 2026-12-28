import {createMargins} from './margins.js';
import {previews} from './chooser.js';
import {looksFor} from './studies.js';
import {createRitual} from './ritual.js';
import {inscriptions} from './rituals.js';
import {midnight} from '../gallery/score.js';
import {invitationFor} from './invitations.js';
import {onSwipe} from '../swipe.js';
import {lunar} from '../calendar.js';
import {background,inPicture} from './design.js';
import {nightView} from '../gallery/palette.js';
import {motif} from '../gallery/pigment.js';

const ornaments={rose:motif.rose,leaf:motif.leaf,flower:motif.blush,lotus:motif.lotus,
  maple:motif.maple,ginkgo:motif.ginkgo,steam:motif.plum,lantern:motif.lantern,
  butterfly:motif.blue,swallow:motif.up,flight:motif.plane,bridge:motif.up,
  moon:motif.gold,wisp:motif.bamboo,luck:motif.leaf,sail:motif.up,wake:motif.bamboo};

// The stage borrows the actual picture. Keeping its element, canvas and clock
// means a pendant has the same hit area here, in the letter and in the gallery.
export function createPrelude($,desk,theatre,{back,write,read,save,showNight}){
  const root=$('studio'),art=$('art'),stage=$('prelude'),editor=$('editor');
  const motion=$('scene-motion'),stir=$('stir'),caption=$('action-label');
  const margins=createMargins($('landscape'),art,$('illustration'));
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const rail=$('quick-looks'),ink=$('scene-ink'),illustrate=previews(rail);
  let draft,lines;
  function miniatures(id){
    if(rail.dataset.plate===id)return;
    rail.dataset.plate=id;
    rail.replaceChildren(...looksFor(id).map(({name},i)=>{
      const button=document.createElement('button'),canvas=document.createElement('canvas');
      button.dataset.theme=i;button.title=name;
      button.setAttribute('aria-label',name);
      canvas.width=canvas.height=136;canvas.setAttribute('aria-hidden','true');
      button.append(canvas);
      button.onclick=()=>desk.choose(i);
      return button;
    }));
    illustrate(id);
  }
  const keep=$('keep-inscription');
  function offer(){
    $('scene-letter').hidden=!ritual.finished;
    const {card}=draft,words=inscriptions[card.id];
    keep.hidden=!ritual.finished||!words||!!card.sketch||!!card.lights&&card.lights!==words;
    if(keep.hidden)return;
    const written=card.lights===words;
    keep.textContent=written?'收起画中的字':'题上「'+words+'」';
    keep.setAttribute('aria-pressed',String(written));
  }
  keep.onclick=()=>{
    const {card}=draft;
    if(!card.sketch)desk.keepShow({lights:card.lights?undefined:inscriptions[card.id]});
  };
  const ritual=createRitual($,theatre,()=>{
    draft.ritualDone=true;
    offer();
    if(!theatre.paused&&draft.card.motion!=='still'){
      theatre.bloom();
      if(draft.card.tune)desk.listen(true);
    }
  });
  const visible=()=>!stage.hidden;
  const adjusting=()=>root.dataset.making==='arrange';
  function reflect(){
    if(!visible())return;
    const {card}=draft;
    const quiet=theatre.paused||card.motion==='still';
    motion.setAttribute('aria-pressed',String(!quiet));
    motion.textContent=quiet?'播放':'暂停';
    motion.setAttribute('aria-label',quiet?'播放动效':'暂停动效');
    caption.textContent=lines.action;
    const gathered=card.motion==='ink';
    ink.setAttribute('aria-pressed',String(gathered));
    ink.textContent=gathered?'还原动效':'星尘成画';
    ink.title=gathered?'回到刚才的动效':'让星尘聚成这幅画，写好的贺卡也会带上这段动效';
    for(const b of rail.children)b.setAttribute('aria-pressed',String(+b.dataset.theme===desk.look));
    ritual.enable(!adjusting()&&!midnight(card.id)&&!(inPicture(card)&&draft.photos.length));
    offer();
    const name=$('look-name').textContent;
    if($('scene-look').textContent!==name){
      if(!reduce.matches&&!adjusting()&&$('scene-look').textContent){
        const label=$('scene-look');
        for(const a of label.getAnimations())a.cancel();
        label.animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1}],{duration:240,easing:'ease-out'});
      }
      $('scene-look').textContent=name;
      $('arrange').setAttribute('aria-label','调整布景，当前是'+name);
    }
    root.dataset.ink=nightView(background(card))?'night':'day';
    $('stage-art').classList.toggle('has-photos',inPicture(card)&&draft.photos.length>0);
    root.dataset.backdrop=card.design?.view?'chosen':'original';
    if(!card.design?.view)margins();
  }
  function leave(){
    if(!visible())return;
    ritual.enable(false);
    stage.hidden=$('arrange-done').hidden=true;
    delete root.dataset.making;delete root.dataset.ink;delete root.dataset.side;delete root.dataset.backdrop;
    document.body.classList.remove('at-window');
    editor.inert=false;
    $('message').before(art);
    draft=null;
  }
  function arrange(on){
    const was=adjusting();
    root.dataset.making=on?'arrange':'scene';
    editor.inert=!on;
    $('arrange-done').hidden=!on;
    $('invitation').hidden=on;
    if(on){
      desk.select('scene');
      $('studio-scene').scrollTop=0;
      $('look-name').focus({preventScroll:true});
    }else if(was)$('arrange').focus({preventScroll:true});
    reflect();
  }
  function enter(item,data){
    draft=data;lines=invitationFor(item.id);
    miniatures(item.id);
    // Keep the text opposite the painted subject and the gesture's starting point.
    $('stage-art').dataset.plate=item.id;
    const mark=ornaments[item.scene.kind]??motif.star;
    stage.style.setProperty('--mark',mark%4*100/3+'% '+Math.floor(mark/4)*100/3+'%');
    $('occasion').textContent=[item.name,lunar[item.id]!==item.name&&lunar[item.id]].filter(Boolean).join('　·　');
    $('scene-title').textContent=item.title;
    $('scene-title').dataset.length=item.title.length;
    ritual.start(item,lines.first+'\n'+lines.second,data.ritualDone);
    const west=['mid-autumn','womens-day','mothers-day','solstice','autumn','national','halloween','christmas','ordinary','fathers-day','minor-heat','spring','lantern','little-year'];
    root.dataset.side=west.includes(item.id)?'right':'left';
    stage.hidden=false;
    document.body.classList.add('at-window');
    $('stage-art').append(art);
    art.style.cssText='';
    arrange(false);
    $('scene-title').focus({preventScroll:true});
  }
  $('arrange').onclick=()=>arrange(true);
  ink.onclick=()=>{
    const mode=draft.card.motion;
    if(mode==='ink')desk.setMotion(draft.beforeInk||'live');
    else{
      draft.beforeInk=mode;
      if(theatre.paused)$('pause').click();
      desk.setMotion('ink');
    }
  };
  $('to-scene').onclick=()=>arrange(false);
  onSwipe(stage,e=>visible()&&!adjusting()&&!e.target.closest('button,a,#art'),desk.next);
  $('scene-prev').onclick=()=>desk.next(-1);
  $('scene-next').onclick=()=>desk.next(1);
  $('scene-letter').onclick=read;
  $('scene-save').onclick=save;
  $('scene-write').onclick=$('to-desk').onclick=write;
  $('to-folio').onclick=back;
  motion.onclick=()=>{
    if(draft.card.motion==='still'){
      if(theatre.paused)$('pause').click();
      desk.setMotion('live');
    }else $('pause').click();
    reflect();
  };
  stir.onclick=()=>{
    if(midnight(draft.card.id))return showNight();
    ritual.perform();
  };
  reduce.addEventListener('change',reflect);
  function closeTools(){
    if(!adjusting())return false;
    arrange(false);return true;
  }
  stage.addEventListener('keydown',e=>{
    if(adjusting()||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();desk.next(e.key==='ArrowLeft'?-1:1);
      if(rail.contains(e.target))rail.children[desk.look]?.focus({preventScroll:true});
    }
  });
  return {enter,leave,reflect,visible,closeTools};
}
