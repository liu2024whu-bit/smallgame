import {signTitle} from '../sky/title.js';
import {lightVerse,lightName} from '../sky/verses.js';
import {hasStage} from '../sky/view.js';
import {plateURL,occasion} from '../catalog.js';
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

// The stage borrows the actual picture. Keeping its element, canvas and clock
// means a pendant has the same hit area here, in the letter and in the gallery.
export function createPrelude($,desk,theatre,{back,write,read,save,showNight,openMail}){
  const root=$('studio'),art=$('art'),stage=$('prelude'),editor=$('editor');
  const motion=$('scene-motion'),stir=$('stir'),caption=$('action-label');
  const margins=createMargins($('landscape'),art,$('illustration'));
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const rail=$('quick-looks'),ink=$('scene-ink'),illustrate=previews(rail);
  const album=$('scene-album'),other=$('other-view'),subject=$('sky-subject');
  const light=()=>root.dataset.stage==='lights';
  let draft,lines,recipient=false;
  $('open-looks').onclick=()=>{
    album.showModal();
    rail.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  $('album-back').onclick=()=>album.close();
  album.onclick=e=>{if(e.target===album){
    const r=album.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)album.close();
  }};
  album.onkeydown=e=>{
    const delta=({ArrowRight:1,ArrowLeft:-1})[e.key];
    if(!delta)return;
    e.preventDefault();
    const i=[...rail.children].indexOf(document.activeElement);
    rail.children[(i+delta+rail.children.length)%rail.children.length].focus();
  };
  function switchView(){
    const item=occasion(draft.card.id);
    const on=hasStage(item.id)&&!draft.painting;
    root.dataset.stage=on?'lights':'paint';
    lines=on?lightVerse(item):invitationFor(item.id);
    const custom=recipient?draft.card.title?.trim():'';
    const title=custom&&custom!==item.title&&[...custom].length<=7?custom:lines.title||item.title;
    const label=[item.name,lunar[item.id]!==item.name&&lunar[item.id]].filter(Boolean).join('　·　');
    $('occasion').textContent=label;
    $('occasion').hidden=label===title;
    const heading=$('scene-title');
    heading.dataset.length=[...title].length;
    if(on){
      heading.replaceChildren(...[...title].map((ch,i)=>{
        const stroke=document.createElement('span');
        stroke.textContent=ch;stroke.style.setProperty('--order',i);
        return stroke;
      }));
    }else heading.textContent=title;
    signTitle(heading,on&&!custom);
    if(!recipient)miniatures(item.id);
    $('album-heading').textContent=on?'挑一套喜欢的灯色':'挑一幅喜欢的画';
    subject.hidden=$('sky-paper').hidden=!on;
    $('stage-art').hidden=on;
    other.hidden=!hasStage(item.id);
    $('other-label').textContent=on?'水彩画':'星光';
    other.setAttribute('aria-label',on?'水彩画 · '+item.title:'回到星光里');
    $('tiny-painting').style.backgroundImage='url("'+plateURL(item)+'")';
    $('arrange').textContent=on?'布置星光':'布置画面';
    const done=on?draft.ritualDone:draft.printDone;
    ritual.start(item,lines.first+'\n'+lines.second,done,lines.response);
    subject.setAttribute('aria-label',item.name+'，轻点或回车点亮，左右拖动可转动，长按或按住空格可散开星光');
    if(on)theatre.stage.open(item.id);
  }
  other.onclick=()=>{
    draft.painting=!draft.painting;
    switchView();
    desk.showLook();theatre.play(draft.card,false,draft.photos);reflect();
  };
  function miniatures(id){
    const stars=light()&&draft.card.motion==='ink';
    const key=id+'-'+root.dataset.stage+'-'+stars;
    if(rail.dataset.plate===key)return;
    rail.dataset.plate=key;
    rail.replaceChildren(...looksFor(id).map(({name},i)=>{
      const button=document.createElement('button'),canvas=document.createElement('canvas');
      if(light())name=lightName(id,i,name);
      button.dataset.theme=i;button.title=name;
      button.setAttribute('aria-label',name);
      canvas.width=450;canvas.height=300;canvas.setAttribute('aria-hidden','true');
      button.append(canvas,document.createTextNode(name));
      button.onclick=()=>{desk.choose(i);album.close();};
      return button;
    }));
    illustrate(id,light(),stars);
  }
  const keep=$('keep-inscription');
  function offer(){
    if(recipient)return;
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
    if(light())draft.ritualDone=true;
    else draft.printDone=true;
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
    motion.textContent=quiet?'动效关':'动效开';
    motion.setAttribute('aria-label',quiet?'播放动效':'暂停动效');
    $('show-reel').hidden=recipient&&!draft.photos.length;
    if(recipient){caption.textContent='拆开来信';return;}
    miniatures(card.id);
    caption.textContent=lines.action;
    const gathered=card.motion==='ink';
    ink.setAttribute('aria-pressed',String(gathered));
    if(light()){
      ink.textContent=gathered?'还原画色':'只看星光';
      ink.title=gathered?'让水彩在星光里显出来':'留下星光勾出的轮廓，寄出的信里也能看见';
    }else{
      ink.textContent=gathered?'还原动效':'星尘成画';
      ink.title=gathered?'回到刚才的动效':'让星尘聚成这幅画，写好的贺卡也会带上这段动效';
    }
    for(const b of rail.children)b.setAttribute('aria-pressed',String(+b.dataset.theme===desk.look));
    ritual.enable(!light()&&!adjusting()&&!midnight(card.id)&&!(inPicture(card)&&draft.photos.length));
    offer();
    const name=$('look-name').textContent;
    $('open-looks').style.setProperty('--lamp',$('look-name').style.getPropertyValue('--glint')||'#ffd987');
    if($('scene-look').textContent!==name){
      if(!reduce.matches&&!adjusting()&&$('scene-look').textContent){
        const label=$('scene-look');
        for(const a of label.getAnimations())a.cancel();
        label.animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1}],{duration:240,easing:'ease-out'});
      }
      $('scene-look').textContent=name;
      $('open-looks').setAttribute('aria-label','打开画册，当前是'+name);
      $('arrange').setAttribute('aria-label','调整布景，当前是'+name);
    }
    root.dataset.ink=light()||nightView(background(card))?'night':'day';
    $('stage-art').classList.toggle('has-photos',inPicture(card)&&draft.photos.length>0);
    root.dataset.backdrop=card.design?.view?'chosen':'original';
    if(!light()&&!card.design?.view)margins();
  }
  function leave(){
    if(!visible())return;
    ritual.enable(false);
    $('sky-paper').hidden=subject.hidden=true;
    delete root.dataset.stage;delete root.dataset.receiver;
    delete root.dataset.viewing;recipient=false;
    $('invitation').inert=false;$('scene-write').hidden=false;
    $('scene-view').textContent='赏画';
    if(album.open)album.close();
    stage.hidden=$('arrange-done').hidden=true;
    delete root.dataset.making;delete root.dataset.ink;delete root.dataset.side;delete root.dataset.backdrop;
    document.body.classList.remove('at-window');
    editor.inert=false;
    $('message').before(art);
    draft=null;
  }
  function arrange(on,photos=false){
    const was=adjusting();
    root.dataset.making=on?'arrange':'scene';
    editor.inert=!on;
    $('arrange-done').hidden=!on;
    $('invitation').hidden=on;
    if(on){
      desk.select(photos?'photo':'scene');
      $(photos?'studio-photo':'studio-scene').scrollTop=0;
      $(photos?'pick':'look-name').focus({preventScroll:true});
    }else if(was)$('arrange').focus({preventScroll:true});
    reflect();
  }
  function enter(item,data,receive=false){
    draft=data;recipient=receive;
    if(receive)root.dataset.receiver='letter';
    $('to-folio').firstChild.textContent=receive?'‹ ':'‹ 四季';
    $('to-folio').setAttribute('aria-label',receive?'返回':'回到四季来信');
    $('to-folio').lastElementChild.textContent=receive?'返回':'来信';
    switchView();
    // Keep the text opposite the painted subject and the gesture's starting point.
    $('stage-art').dataset.plate=item.id;
    const mark=lines.motif;
    stage.style.setProperty('--mark',mark%4*100/3+'% '+Math.floor(mark/4)*100/3+'%');
    if(recipient){
      root.dataset.ink='night';
      const who=data.card.to?.trim();
      $('scene-caption').textContent=who&&[...who].length<=15?who+'，\n有一封信给你。':'有一封信，\n等你亲手拆开。';
    }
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
    album.close();
    if(light()&&!reduce.matches)theatre.stage.restart();
    const mode=draft.card.motion;
    if(mode==='ink')desk.setMotion(draft.beforeInk||'live');
    else{
      draft.beforeInk=mode;
      if(theatre.paused)$('pause').click();
      desk.setMotion('ink');
    }
  };
  $('to-scene').onclick=()=>arrange(false);
  onSwipe(stage,e=>!recipient&&visible()&&!adjusting()&&!e.target.closest('button,a,#art'),desk.next);
  $('scene-prev').onclick=()=>desk.next(-1);
  $('scene-next').onclick=()=>desk.next(1);
  $('scene-letter').onclick=read;
  $('scene-save').onclick=save;
  $('scene-write').onclick=$('to-desk').onclick=write;
  $('to-folio').onclick=back;
  motion.onclick=()=>{
    if(recipient){$('pause').click();reflect();return;}
    if(draft.card.motion==='still'){
      if(theatre.paused)$('pause').click();
      desk.setMotion('live');
    }else $('pause').click();
    reflect();
  };
  stir.onclick=()=>{
    if(recipient)return openMail();
    if(midnight(draft.card.id))return showNight();
    ritual.perform();
  };
  stir.addEventListener('illuminate',()=>theatre.bloom());
  reduce.addEventListener('change',reflect);
  function closeTools(){
    if(!adjusting())return false;
    arrange(false);return true;
  }
  stage.addEventListener('keydown',e=>{
    if(recipient||root.dataset.viewing||adjusting()||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();desk.next(e.key==='ArrowLeft'?-1:1);
      if(rail.contains(e.target))rail.children[desk.look]?.focus({preventScroll:true});
    }
  });
  function photos(){
    if(!recipient&&light()&&visible())arrange(true,true);
  }
  return {enter,leave,reflect,visible,closeTools,photos};
}
