import {gesture} from '../opening.js';
import {setPaper} from '../sky/daylight.js';
import {sceneLetter} from './scene-letter.js';
import {tone} from '../sky/view.js';
import {signTitle} from '../sky/title.js';
import {lightVerse,lightName} from '../sky/verses.js';
import {previews} from './chooser.js';
import {looksFor} from './studies.js';
import {inscriptions} from './rituals.js';
import {onSwipe} from '../swipe.js';
import {lunar} from '../calendar.js';

// The scene, letter and writing tools share one camera and one animation clock.
export function createPrelude($,desk,theatre,{radio,back,save,letter,play,stopPlay}){
  const root=$('studio'),stage=$('prelude'),editor=$('editor');
  const motion=$('scene-motion'),stir=$('stir'),caption=$('action-label');
  const note=sceneLetter($,letter,radio);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const rail=$('quick-looks'),ink=$('scene-ink'),illustrate=previews(rail);
  const album=$('scene-album'),subject=$('sky-subject');
  let draft,lines,recipient=false,canReply=false;
  $('open-looks').onclick=()=>{
    theatre.stage.delivery.end();
    album.showModal();
    album.scrollTop=0;
    const selected=rail.querySelector('[aria-pressed=true]');
    selected?.focus({preventScroll:true});
    selected?.scrollIntoView({block:'nearest'});
  };
  $('album-back').onclick=()=>album.close();
  album.onclick=e=>{if(e.target===album){
    const r=album.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)album.close();
  }};
  album.onkeydown=e=>{
    const i=[...rail.children].indexOf(document.activeElement);
    if(i<0)return;
    const delta=({ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3})[e.key];
    if(!delta)return;
    e.preventDefault();
    rail.children[(i+delta+rail.children.length)%rail.children.length].focus();
  };
  let topic;
  // The title is already written on the calendar. Keep its ink in
  // view while the distant shore moves, even at a compact phone size.
  function fromCover(name){
    if(reduce.matches||!name.animate||!name.offsetWidth)return;
    const text=name.textContent,old=name.getBoundingClientRect();
    const font=parseFloat(getComputedStyle(name).fontSize);
    return ()=>{
      const title=$('scene-title');
      if(text!==title.textContent||!title.offsetWidth||getComputedStyle(title).flexDirection==='column')return;
      stage.dataset.passage='';
      const box=title.getBoundingClientRect();
      const dx=old.left-box.left+.5*(old.width-box.width);
      const dy=old.top-box.top+.5*(old.height-box.height);
      const scale=font/parseFloat(getComputedStyle(title).fontSize);
      title.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},{transform:'none'}],
        {duration:655,easing:'cubic-bezier(.34,0,.18,1)'});
    };
  }
  function headingFor(item){
    const custom=draft.card.title?.trim();
    const title=custom&&[...custom].length<=7?custom:custom?lines.title:item.name;
    const label=[item.name,lunar[item.id]!==item.name&&lunar[item.id]].filter(Boolean).join('　·　');
    $('occasion').textContent=label;
    $('occasion').hidden=label===title;
    const heading=$('scene-title');
    if(heading.textContent===title&&heading.dataset.length)return;
    delete stage.dataset.passage;
    heading.dataset.length=[...title].length;
    heading.replaceChildren(...[...title].map((ch,i)=>{
      const stroke=document.createElement('span');
      stroke.textContent=ch;stroke.style.setProperty('--order',i);
      return stroke;
    }));
    signTitle(heading,true,title===lines.title);
  }
  function compose(item,resume){
    topic=item;root.dataset.stage='lights';
    const [night]=tone(item.id);
    root.style.setProperty('--night',night);
    root.style.setProperty('--paper',[1,3,5].map(i=>parseInt(night.slice(i,i+2),16)).join(' '));
    lines=lightVerse(item);
    headingFor(item);
    $('album-heading').textContent=lines.title;
    subject.hidden=$('sky-paper').hidden=false;
    $('scene-front').hidden=true;
    subject.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home');
    subject.setAttribute('aria-label',item.name+'，轻点或回车点亮，左右拖动或用方向键旋转，Home 回正，长按或按住空格可散开星光');
    theatre.stage.open(item.id,resume);
  }
  function miniatures(id){
    const stars=draft.card.motion==='ink';
    const key=id+'-'+stars;
    if(rail.dataset.plate===key)return;
    rail.dataset.plate=key;
    rail.replaceChildren(...looksFor(id).map(({name},i)=>{
      const button=document.createElement('button'),canvas=document.createElement('canvas');
      name=lightName(id,i,name);
      button.dataset.theme=i;button.title=name;
      button.setAttribute('aria-label',name);
      canvas.width=450;canvas.height=300;canvas.setAttribute('aria-hidden','true');
      button.append(canvas,document.createTextNode(name));
      button.onclick=()=>{desk.choose(i);album.close();};
      return button;
    }));
    illustrate(id,true,stars);
  }
  const keep=$('keep-inscription');
  function offer(){
    if(recipient)return;
    const {card,ritualDone}=draft,words=inscriptions[card.id];
    $('scene-letter').hidden=!ritualDone;
    stir.hidden=!!ritualDone;
    $('scene-encore').hidden=!ritualDone;
    $('scene-play').hidden=!gesture(topic);
    subject.title=ritualDone?'再看一次「'+lines.action+'」':lines.action;
    keep.hidden=!words||!!card.sketch||!!card.lights&&card.lights!==words;
    if(keep.hidden)return;
    const written=card.lights===words;
    keep.textContent=written?'收起画中的字':'题上「'+words+'」';
    keep.setAttribute('aria-pressed',String(written));
  }
  keep.onclick=()=>{
    const {card}=draft;
    if(!card.sketch)desk.keepShow({lights:card.lights?undefined:inscriptions[card.id]});
  };
  function shine(){
    const moving=!theatre.paused&&draft.card.motion!=='still';
    if(moving)theatre.bloom();
    if(root.dataset.reading!=='letter')radio.touch(moving);
  }
  function sentence(){
    const phrase=$('scene-caption');
    const {card}=draft;
    const verse=lines.first+'\n'+lines.second;
    if(recipient){
      phrase.textContent=card.cover?.trim()||verse;
    }else phrase.textContent=draft.ritualDone?lines.response:card.cover?.trim()||verse;
    if(!reduce.matches&&visible())
      phrase.animate([{opacity:.24,translate:'0 3px'},{opacity:1,translate:'0 0'}],{duration:380,easing:'ease-out'});
  }
  const visible=()=>!stage.hidden;
  const adjusting=()=>root.dataset.making==='arrange';
  function reflect(){
    if(!visible())return;
    const {card}=draft;
    setPaper(root,card);
    if(root.dataset.daylight==='poem'&&$('scene-title').textContent!==lines.title)root.dataset.daylight='sun';
    const quiet=theatre.paused||card.motion==='still';
    motion.setAttribute('aria-pressed',String(!quiet));
    motion.textContent=quiet?'继续':'暂停';
    motion.setAttribute('aria-label',quiet?'播放动效':'暂停动效');
    $('show-reel').hidden=recipient&&!draft.photos.length;
    $('scene-motion').hidden=recipient&&card.motion==='still';
    if(recipient){$('scene-encore').hidden=true;subject.removeAttribute('title');caption.textContent='读来信';stir.hidden=false;return;}
    miniatures(card.id);
    caption.textContent=lines.action;
    const gathered=card.motion==='ink';
    ink.setAttribute('aria-pressed',String(gathered));
    ink.textContent=gathered?'还原画色':'只看星光';
    ink.title=gathered?'让水彩在星光里显出来':'留下星光勾出的轮廓，寄出的信里也能看见';
    for(const b of rail.children)b.setAttribute('aria-pressed',String(+b.dataset.theme===desk.look));
    offer();
    const look=$('look-name').textContent;
    const name=look===$('scene-title').textContent?'换个布景':look;
    $('open-looks').setAttribute('aria-label','打开画册，当前是'+look);
    $('arrange').setAttribute('aria-label','调整布景，当前是'+look);
    $('open-looks').style.setProperty('--lamp',$('look-name').style.getPropertyValue('--glint')||'#ffd987');
    if($('scene-look').textContent!==name){
      if(!reduce.matches&&!adjusting()&&$('scene-look').textContent){
        const label=$('scene-look');
        for(const a of label.getAnimations())a.cancel();
        label.animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1}],{duration:240,easing:'ease-out'});
      }
      $('scene-look').textContent=name;
    }
  }
  // The last line of a long sheet fades into the paper only while there
  // is more to read. Keep the sticky actions outside the scroll mask.
  function edge(drawer){
    const end=drawer.scrollHeight-drawer.scrollTop-drawer.clientHeight;
    drawer.classList.toggle('more-below',end>5);
  }
  const drawers=new ResizeObserver(entries=>{
    const changed=new Set(entries.map(({target})=>target.closest('.drawer')));
    for(const drawer of changed)if(drawer?.clientHeight)edge(drawer);
  });
  for(const drawer of editor.querySelectorAll('.drawer')){
    drawer.addEventListener('scroll',()=>edge(drawer),{passive:true});
    drawers.observe(drawer);
    for(const child of drawer.children)drawers.observe(child);
  }
  const viewport=window.visualViewport;
  let followCaret=0;
  const activeField=()=>editor.contains(document.activeElement)&&document.activeElement.matches('textarea,input,select');
  function followField(){
    cancelAnimationFrame(followCaret);
    followCaret=requestAnimationFrame(()=>{
      if(!adjusting()||!activeField())return;
      // Keep the focused row inside its drawer without scrolling the page
      // (or moving the subject under a finger in another part of the scene).
      const input=document.activeElement,box=input.closest('.drawer');
      if(!box)return;
      const field=input.getBoundingClientRect(),r=box.getBoundingClientRect();
      if(field.top<r.top+5)box.scrollTop+=field.top-r.top-5;
      else if(field.bottom>r.bottom-5)box.scrollTop+=field.bottom-r.bottom+5;
    });
  }
  function fitKeyboard(){
    if(!adjusting()||!viewport)return;
    const height=Math.round(viewport.height);
    const raised=viewport.scale<=1.05&&innerHeight-height>110&&activeField();
    editor.classList.toggle('on-keyboard',raised);
    editor.classList.toggle('low-keyboard',raised&&height<405);
    if(raised){
      editor.style.setProperty('--input-height',height+'px');
      editor.style.setProperty('--input-offset',Math.round(viewport.offsetTop)+'px');
      followField();
    }
  }
  editor.addEventListener('focusin',()=>{fitKeyboard();followField();});
  editor.addEventListener('focusout',()=>requestAnimationFrame(fitKeyboard));
  $('envelope').addEventListener('toggle',()=>{
    if(!adjusting()||!$('envelope').open)return;
    const drawer=$('studio-word');
    drawer.scrollTo({top:drawer.scrollHeight,behavior:reduce.matches?'instant':'smooth'});
  });
  function leave(){
    if(!visible())return;
    delete stage.dataset.passage;
    note.close();
    subject.removeAttribute('title');
    $('sky-paper').hidden=subject.hidden=true;
    delete root.dataset.stage;delete root.dataset.receiver;
    delete root.dataset.viewing;recipient=false;
    $('invitation').inert=false;$('scene-write').hidden=false;
    $('scene-view').textContent='赏画';
    if(album.open)album.close();
    stage.hidden=true;
    delete root.dataset.making;delete root.dataset.ink;delete root.dataset.daylight;
    document.body.classList.remove('at-window');
    viewport?.removeEventListener('resize',fitKeyboard);
    viewport?.removeEventListener('scroll',fitKeyboard);
    cancelAnimationFrame(followCaret);
    editor.classList.remove('on-keyboard','low-keyboard');
    editor.inert=false;
    draft=null;
  }
  function arrange(section){
    theatre.stage.delivery.end();
    const was=adjusting(),on=!!section;
    note.close();
    root.dataset.making=on?'arrange':'scene';
    editor.inert=!on;
    $('invitation').hidden=on;
    if(on){
      desk.select(section);fitKeyboard();
      $('studio-'+section).scrollTop=0;
      $('studio-tabs').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }else if(was){
      editor.classList.remove('on-keyboard','low-keyboard');
      headingFor(topic);sentence();
      desk.select(draft.page);
      (draft.page==='word'?$('scene-write'):$('arrange')).focus({preventScroll:true});
    }
    reflect();
    theatre.showFrame();
  }
  function enter(item,data,receive=false,reply=false,resume=false){
    draft=data;recipient=receive;canReply=reply;
    viewport?.addEventListener('resize',fitKeyboard);
    viewport?.addEventListener('scroll',fitKeyboard);
    if(receive)root.dataset.receiver='letter';
    $('scene-write').textContent=draft.reply?'写回信':'写贺卡';
    $('to-folio').firstChild.textContent=receive?'‹ ':'‹ 四季';
    $('to-folio').setAttribute('aria-label',receive?'返回':'回到四季来信');
    $('to-folio').lastElementChild.textContent=receive?'返回':'来信';
    compose(item,resume);
    root.dataset.ink='night';
    sentence();
    stage.hidden=false;
    document.body.classList.add('at-window');
    arrange();
    $('scene-title').focus({preventScroll:true});
  }
  $('arrange').onclick=()=>arrange('scene');
  ink.onclick=()=>{
    album.close();
    if(!reduce.matches)theatre.stage.restart();
    const mode=draft.card.motion;
    if(mode==='ink')desk.setMotion(draft.beforeInk||'live');
    else{
      draft.beforeInk=mode;
      if(theatre.paused)$('pause').click();
      desk.setMotion('ink');
    }
  };
  $('to-scene').onclick=()=>arrange();
  onSwipe(stage,e=>!recipient&&!root.dataset.reading&&visible()&&!adjusting()&&!e.target.closest('button,a,#art'),desk.next);
  $('scene-prev').onclick=()=>desk.next(-1);
  $('scene-next').onclick=()=>desk.next(1);
  function read(){
    if(!visible()||adjusting()||root.dataset.reading==='letter')return;
    theatre.stage.delivery.end();
    radio.silence();
    if(!draft.card.tune)radio.activate();
    note.read(draft,canReply,recipient?stir:$('scene-letter'));
    shine();
  }
  $('scene-replay').onclick=()=>stir.click();
  // The optional game uses the same print and physical hit areas as a
  // delivered letter, without switching routes or mutating its play flag.
  $('scene-play').onclick=()=>{
    if(recipient||adjusting()||!visible()||root.dataset.reading)return;
    theatre.stage.delivery.end();
    note.puzzle(()=>{stopPlay();read();},true);
    play();
  };
  $('close-search').onclick=()=>{
    if(!recipient&&root.dataset.reading==='search'){
      stopPlay();note.close();$('scene-play').focus({preventScroll:true});
    }
  };
  $('scene-letter').onclick=read;
  $('scene-save').onclick=save;
  $('scene-write').onclick=()=>arrange('word');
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
    if(recipient)return read();
    shine();
    const {card}=draft;
    if(!draft.ritualDone){
      draft.ritualDone=true;
      sentence();offer();
    }
    if(!reduce.matches&&!theatre.paused&&!['still','soft'].includes(card.motion)&&card.design?.pulse!==3)
      theatre.stage.delivery.send(card.id);
    if(document.activeElement===document.body)$('scene-letter').focus({preventScroll:true});
  };
  stir.addEventListener('illuminate',shine);
  reduce.addEventListener('change',reflect);
  function closeTools(){
    if(root.dataset.reading==='letter')return note.close(true);
    if(root.dataset.reading==='search'&&!recipient){$('close-search').click();return true;}
    if(!adjusting())return false;
    arrange();return true;
  }
  stage.addEventListener('keydown',e=>{
    if(recipient||root.dataset.reading||root.dataset.viewing||adjusting()||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();desk.next(e.key==='ArrowLeft'?-1:1);
      if(rail.contains(e.target))rail.children[desk.look]?.focus({preventScroll:true});
    }
  });
  function photos(){
    if(!recipient&&visible())arrange('photo');
  }
  return {enter,fromCover,leave,reflect,visible,closeTools,photos,arrange,read,search:note.puzzle};
}
