import {sceneHistory} from './history.js';
import {createPen} from '../../christmas/hand-light.js';
import {createChimes} from '../../christmas/sound.js';
import {choice} from '../scenes.js';
import {looksFor,studyDesign,studyIndex} from './studies.js';
import {defaults,groups,fields,colors,remember,personal,storeLastLook} from './design.js';
import {lightName} from '../sky/verses.js';
import {createChooser,decorateField} from './chooser.js';
import {sketch,strokes} from './signature.js';
import {sizes} from '../export/still.js';

function option(label,value){
  const control=document.createElement('option');
  control.textContent=label;control.value=value;
  return control;
}
export function createEditor($,{radio,repaint,redraw,tell,restart}){
  const pen=createPen($('spark-pen'),lines=>{
    if(history.apply({sketch:sketch(lines),lights:undefined}))restore();
  });
  const chimes=createChimes(),modes=$('motions');
  const tabs=[...$('studio-tabs').children],lightTabs=$('light-tabs');
  const widgets=new Map(),histories=new WeakMap();
  let history;
  let card,draft,group=0,sounding=false,muted=false,ending,look;
  const format=()=>({edge:Number($('edge').value),wide:$('format').selectedIndex===1,style:draft?.style||'sky'});
  const finishes=Array.from($('finishes').children);
  function formatButtons(){
    const {style}=format();
    for(const b of finishes)b.setAttribute('aria-pressed',b.dataset.finish===style);
    $('save').textContent=style==='paper'?'存纸笺':style==='view'?'存风景':'存画中信';
  }
  for(const b of finishes)b.onclick=()=>{
    if(b.dataset.finish===format().style)return;
    draft.style=b.dataset.finish;formatButtons();redraw();
  };
  function audioLabel(){
    $('read-music').hidden=!card.tune;
    $('read-music').textContent=sounding?'停铃':'铃声';
    $('read-music').setAttribute('aria-pressed',String(sounding));
    $('listen').disabled=!card.tune;
  }
  function stop(){
    if(sounding)radio.quiet(0);
    clearTimeout(ending);chimes.setEnabled(false);sounding=false;
  }
  function listen(complete=false){
    if(!card.tune||muted)return;
    sounding=chimes.setEnabled(true);
    if(sounding){
      radio.quiet(complete?9750:2300);
      clearTimeout(ending);
      ending=setTimeout(()=>{sounding=false;audioLabel();},complete?9750:2300);
      if(complete)chimes.celebrate(card.tune);
      else chimes.opening(card.tune);
    }else tell('这里暂时听不到铃声，画面还会继续。');
    audioLabel();
  }
  $('read-music').onclick=()=>{
    muted=sounding;
    if(sounding){stop();audioLabel();}
    else listen(true);
  };
  $('listen').onclick=()=>listen(true);
  $('replay').addEventListener('click',()=>{if(!draft)listen(true);});
  $('pause').addEventListener('click',()=>{
    if(sounding&&$('pause').dataset.paused==='true'){stop();audioLabel();}
  });
  $('tune').onchange=()=>{
    stop();card.tune=$('tune').selectedIndex;audioLabel();listen();redraw();
  };
  function showFace(){
    $('studio-word').dataset.face=$('face').selectedIndex;
  }
  $('face').onchange=()=>{card.face=$('face').selectedIndex;showFace();redraw();};
  $('cover').oninput=()=>{card.cover=$('cover').value;};
  $('lights').oninput=()=>{
    if(!history.apply({sketch:undefined,lights:$('lights').value||undefined},true))return;
    $('erase-lights').hidden=!card.lights;
    changed();
  };
  $('lights').onblur=()=>history?.endText();
  $('erase-lights').onclick=()=>{
    if(history.apply({sketch:undefined,lights:undefined}))restore();
  };
  $('pen').onclick=()=>pen(strokes(card.sketch));
  $('reset-draft').onclick=()=>$('start-over').showModal();
  $('clear-draft').onclick=()=>{$('start-over').close();stop();restart();};
  function editDesign(patch,index){
    const previous=defaults(card);
    if(Object.keys(patch).every(key=>previous[key]===patch[key]))return;
    const design={...previous,...patch};
    if(history.apply({design})){showLook(index);changed();}
  }
  $('placement').onchange=()=>editDesign({pendant:$('placement').selectedIndex});
  function choose(index){
    if(index!==look)editDesign(studyDesign(card,index),index);
  }
  const chooser=createChooser($,choose);
  function next(delta){
    const count=looksFor(card.id).length;
    choose(look<0?(delta>0?0:count-1):(look+delta+count)%count);
  }
  $('look-prev').onclick=()=>next(-1);
  $('look-next').onclick=()=>next(1);
  $('look-store').onclick=()=>{
    const saved=remember(card);
    if(saved)$('look-mine').disabled=false;
    tell(saved?'这套搭配记在这台设备上了。':'浏览器没有留住搭配，可以先存成图片。');
  };
  $('look-mine').onclick=()=>{
    const saved=personal(card.id);
    if(saved)editDesign(saved);
  };
  function historyKeys(){
    $('look-undo').disabled=!history.canUndo;
    $('look-redo').disabled=!history.canRedo;
    $('look-reset').disabled=!history.changed;
  }
  function changed(){
    if(draft&&!draft.reply)storeLastLook(card);
    historyKeys();repaint();
  }
  function restore(){
    showLook();markMotion();showInk();changed();
  }
  for(const op of ['undo','redo','reset']){
    $('look-'+op).onclick=()=>{if(history[op]())restore();};
  }
  $('studio-scene').addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||!(e.ctrlKey||e.metaKey)||e.target.closest('input,textarea,select'))return;
    const k=e.key.toLowerCase();
    if(k!=='z'&&k!=='y')return;
    e.preventDefault();
    $('look-'+(e.shiftKey||k==='y'?'redo':'undo')).click();
  });
  function showGroup(n){
    group=n;
    [...lightTabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    for(const [key,{row}] of widgets)row.hidden=!groups[n][1].includes(key);
  }
  // Escape dismisses the open picker before it can dismiss the whole editor.
  $('light-controls').addEventListener('keydown',e=>{
    if(e.key==='Escape'&&e.target.matches('option'))e.stopPropagation();
  });
  for(const [i,[name,keys]] of groups.entries()){
    const tab=document.createElement('button');
    tab.textContent=name;tab.onclick=()=>showGroup(i);lightTabs.append(tab);
    for(const key of keys){
      const [label,...values]=fields[key],row=document.createElement('label');
      row.textContent=label;
      const input=document.createElement('select');
      input.id='look-'+key;
      input.append(...values.map(option));
      input.onchange=()=>editDesign({[key]:Number(input.value)});
      row.append(input);$('light-controls').append(row);
      widgets.set(key,{input,row,update:decorateField(input,key)});
    }
  }
  function showLook(index=studyIndex(card)){
    look=index;
    const style=defaults(card);
    const label=looksFor(card.id)[index]?.name??'我的搭配';
    const lights=$('studio').dataset.stage==='lights';
    const name=lights?lightName(card.id,index,label):label;
    const stars=modes.querySelector('[data-motion="ink"]');
    if(stars)stars.textContent=lights?'只看星光':'星尘成画';
    const live=modes.querySelector('[data-motion="live"]');
    if(live){
      const theme=looksFor(card.id)[0].name;
      const text=lights?lightName(card.id,0,theme):theme;
      if(live.textContent!==text)live.textContent=text;
    }
    if($('look-name').textContent!==name)$('look-name').textContent=name;
    $('look-name').style.setProperty('--glint',colors[style.palette]);
    for(const [key,{input,update}] of widgets){
      if(input.selectedIndex!==style[key])input.selectedIndex=style[key];
      update?.(card.id);
    }
    if(!$('editor').inert&&draft?.page==='scene')chooser(card.id,index,false,card.motion==='ink');
    if($('placement').selectedIndex!==style.pendant)$('placement').selectedIndex=style.pendant;
  }
  function showInk(){
    $('lights').value=card.lights||'';
    $('lights').placeholder=card.sketch?'已点亮手绘':'用光写几个字';
    $('erase-lights').hidden=!card.lights&&!card.sketch;
    $('pen').textContent=card.sketch?'继续画':'手绘';
  }
  function select(name){
    const changed=draft.page!==name;
    draft.page=name;
    for(const b of tabs){
      const page=b.dataset.page,on=page===name;
      b.setAttribute('aria-pressed',on);$('studio-'+page).hidden=!on;
    }
    $('studio').dataset.page=name;
    if(changed)$('studio-'+name).scrollTop=0;
    if(changed&&matchMedia('(max-width:850px)').matches&&!$('studio').dataset.stage)window.scrollTo(0,0);
    if(name==='photo'&&$('studio').dataset.stage==='lights'&&!draft.placed){
      draft.placed=true;
      if(!draft.photos.length&&!card.design?.pendant)editDesign({pendant:1});
    }
    if(name==='scene'){
      history.mark();historyKeys();
      $('look-mine').disabled=!personal(card.id);
      if(!$('editor').inert)chooser(card.id,look,true,card.motion==='ink');
    }
    redraw();
  }
  for(const b of tabs)b.onclick=()=>{if(draft.page!==b.dataset.page)select(b.dataset.page);};
  function markMotion(){
    for(const b of modes.children)b.setAttribute('aria-pressed',b.dataset.motion===card.motion);
  }
  function setMotion(value){
    if(card.motion===value)return;
    if(history.apply({motion:value})){markMotion();showLook();changed();}
  }
  function bind(next,editing){
    stop();muted=false;card=next;draft=editing;
    audioLabel();
    if(!draft)return;
    formatButtons();
    if(!histories.has(card))histories.set(card,sceneHistory(card));
    history=histories.get(card);
    historyKeys();
    modes.replaceChildren(...choice(card.id).map(([value,label])=>{
      const button=document.createElement('button');
      button.dataset.motion=value;button.textContent=label;
      button.onclick=()=>setMotion(value);
      return button;
    }));
    $('cover').value=card.cover||'';
    $('face').selectedIndex=card.face||0;
    showFace();
    $('tune').selectedIndex=card.tune||0;
    showGroup(group);showLook();markMotion();showInk();select(draft.page||'word');
  }
  function summarize(photos,supported){
    const {edge,wide,style}=format(),{width,height}=sizes(edge,wide);
    $('letterhead').hidden=style!=='paper';
    $('editor').dataset.finish=style;
    const placement=defaults(card).pendant;
    const photoNote=placement?'轻点照片能看大图，拖一拖就能换个位置。':'想把照片藏进画里？「位置」里可以换个地方。';
    const emptyNote=['哪一张风景，想和信一起寄出去？','小画片挂上去以后，还能拖到喜欢的位置。','挑一张喜欢的，画里和信里都能看见。'];
    $('photo-help').textContent=photos.length?photoNote:emptyNote[placement];
    $('film-size').textContent=card.motion==='still'?'这幅画停在了这一刻。换成动态布景，还能存一段短片。':
      supported?'短片 '+width+' × '+height+(card.tune?'，设备支持时会录下铃声。':'，无声。'):'这个浏览器支持存图。录制短片可以试试电脑浏览器。';
  }
  $('format').onchange=$('edge').onchange=redraw;
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&sounding){stop();audioLabel();}});
  function keepShow(patch){
    if(history.apply(patch))restore();
  }
  return {bind,stop,format,summarize,select,listen,next,choose,get look(){return look;},setMotion,keepShow};
}
