import {sceneLetter} from './scene-letter.js';
import {signTitle} from '../sky/title.js';
import {lightVerse,lightName} from '../sky/verses.js';
import {previews} from './chooser.js';
import {looksFor} from './studies.js';
import {inscriptions} from './rituals.js';
import {onSwipe} from '../swipe.js';
import {lunar} from '../calendar.js';

// The scene, letter and writing tools share one camera and one animation clock.
export function createPrelude($,desk,theatre,{back,save,letter}){
  const root=$('studio'),stage=$('prelude'),editor=$('editor');
  const motion=$('scene-motion'),stir=$('stir'),caption=$('action-label');
  const note=sceneLetter($,letter);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const rail=$('quick-looks'),ink=$('scene-ink'),illustrate=previews(rail);
  const album=$('scene-album'),subject=$('sky-subject');
  let draft,lines,recipient=false,canReply=false;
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
  let topic;
  function headingFor(item){
    const custom=draft.card.title?.trim();
    const title=custom&&[...custom].length<=7?custom:custom?lines.title:item.name;
    const label=[item.name,lunar[item.id]!==item.name&&lunar[item.id]].filter(Boolean).join('　·　');
    $('occasion').textContent=label;
    $('occasion').hidden=label===title;
    const heading=$('scene-title');
    if(heading.textContent===title&&heading.dataset.length)return;
    heading.dataset.length=[...title].length;
    heading.replaceChildren(...[...title].map((ch,i)=>{
      const stroke=document.createElement('span');
      stroke.textContent=ch;stroke.style.setProperty('--order',i);
      return stroke;
    }));
    signTitle(heading);
  }
  function compose(item,resume){
    topic=item;root.dataset.stage='lights';
    lines=lightVerse(item);
    headingFor(item);
    $('album-heading').textContent='挑一套喜欢的灯色';
    subject.hidden=$('sky-paper').hidden=false;
    subject.setAttribute('aria-label',item.name+'，轻点或回车点亮，左右拖动可转动，长按或按住空格可散开星光');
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
    if(!theatre.paused&&draft.card.motion!=='still')theatre.bloom();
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
    const quiet=theatre.paused||card.motion==='still';
    motion.setAttribute('aria-pressed',String(!quiet));
    motion.textContent=quiet?'动效关':'动效开';
    motion.setAttribute('aria-label',quiet?'播放动效':'暂停动效');
    $('show-reel').hidden=recipient&&!draft.photos.length;
    $('scene-motion').hidden=recipient&&card.motion==='still';
    if(recipient){subject.removeAttribute('title');caption.textContent='读来信';stir.hidden=false;return;}
    miniatures(card.id);
    caption.textContent=lines.action;
    const gathered=card.motion==='ink';
    ink.setAttribute('aria-pressed',String(gathered));
    ink.textContent=gathered?'还原画色':'只看星光';
    ink.title=gathered?'让水彩在星光里显出来':'留下星光勾出的轮廓，寄出的信里也能看见';
    for(const b of rail.children)b.setAttribute('aria-pressed',String(+b.dataset.theme===desk.look));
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
  }
  const viewport=window.visualViewport;
  function fitKeyboard(){
    if(!adjusting()||!viewport)return;
    const height=Math.round(viewport.height);
    const raised=viewport.scale<=1.05&&innerHeight-height>110;
    editor.classList.toggle('on-keyboard',raised);
    editor.style.setProperty('--input-height',height+'px');
    editor.style.setProperty('--input-offset',Math.round(viewport.offsetTop)+'px');
    if(raised&&editor.contains(document.activeElement))document.activeElement.scrollIntoView({block:'nearest'});
  }
  function leave(){
    if(!visible())return;
    note.close();
    subject.removeAttribute('title');
    $('sky-paper').hidden=subject.hidden=true;
    delete root.dataset.stage;delete root.dataset.receiver;
    delete root.dataset.viewing;recipient=false;
    $('invitation').inert=false;$('scene-write').hidden=false;
    $('scene-view').textContent='赏画';
    if(album.open)album.close();
    stage.hidden=true;
    delete root.dataset.making;delete root.dataset.ink;
    document.body.classList.remove('at-window');
    viewport?.removeEventListener('resize',fitKeyboard);
    viewport?.removeEventListener('scroll',fitKeyboard);
    editor.classList.remove('on-keyboard');
    editor.inert=false;
    draft=null;
  }
  function arrange(section){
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
    note.read(draft,canReply,recipient?stir:$('scene-letter'));
    shine();
  }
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
    if(draft.ritualDone)return;
    draft.ritualDone=true;
    sentence();offer();
    if(!reduce.matches)$('scene-letter').animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1}],{duration:400});
    if(document.activeElement===document.body)$('scene-letter').focus({preventScroll:true});
  };
  stir.addEventListener('illuminate',shine);
  reduce.addEventListener('change',reflect);
  function closeTools(){
    if(root.dataset.reading==='letter')return note.close(true);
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
  return {enter,leave,reflect,visible,closeTools,photos,arrange,read,search:note.puzzle};
}
