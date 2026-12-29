import {rituals} from './rituals.js';
import {gesture} from '../opening.js';
import {touches} from '../opening/progress.js';

// Keep the path in painting coordinates. No overlay travels with the print
// when it is borrowed by the magnifier, the writing desk or the receiver.
export function landmarks(item){
  const request=rituals[item.id];
  if(!request)return [];
  const steps=gesture(item);
  return request[0].map(name=>steps.find(step=>step[4]===name));
}
export function createRitual($,theatre,play){
  const art=$('art'),window=$('stage-art'),pin=$('glimmer'),phrase=$('scene-caption');
  let path=[],line,words,clue,at=0,drag,handled,active=false,complete=false;
  function available(){
    return active&&path.length&&art.parentElement===window&&!art.classList.contains('arranging');
  }
  function display(){
    pin.hidden=!available();
    if(pin.hidden)return;
    const [,x,y,,name]=path[at];
    pin.style.left=x*100+'%';pin.style.top=y*100+'%';
    pin.setAttribute('aria-label',name);
    pin.dataset.next=String(at>0);
  }
  function tell(text){
    if(phrase.textContent===text)return;
    phrase.textContent=text;
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
      phrase.animate?.([{opacity:.24,translate:'0 2px'},{opacity:1,translate:'0 0'}],{duration:410,easing:'ease-out'});
  }
  function start(item,verse,finished=false,response){
    path=landmarks(item);
    [,line,clue]=rituals[item.id]||[];
    if(response)line=response;
    words=verse;complete=!!(finished&&line);
    phrase.textContent=complete?line:words;
    at=0;drag=null;
  }
  function finish(){
    at=0;complete=true;pin.hidden=true;
    tell(line);play();
  }
  function step(){
    if(!available())return;
    const [,x,y]=path[at];
    theatre.touch(x,y);
    if(++at===path.length)finish();
    else{
      complete=false;
      display();
      if(clue)tell(clue);
    }
  }
  function point(e){
    const rect=art.getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height,Math.max(.037,24/rect.width)];
  }
  window.addEventListener('pointerdown',e=>{
    drag=null;handled=null;
    if(!e.isPrimary||e.button!==0||complete||!available()||!art.contains(e.target))return;
    if(e.target!==pin&&!touches(path[at],...point(e)))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    art.setPointerCapture(drag.id);
    if(at+1<path.length){
      pin.style.left=path[at+1][1]*100+'%';
      pin.style.top=path[at+1][2]*100+'%';
      pin.hidden=false;
    }
  });
  window.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId||!available())return;
    const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10;
    drag=null;handled=e.pointerId;
    const p=point(e),next=path[at+1];
    if(tap)step();
    else if(next&&touches(next,...p)){step();step();}
    else if(touches(path[at],...p))step();
    else display();
  });
  window.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===drag?.id){drag=null;display();}
  });
  // Pointer capture retargets the follow-up click to the painting.
  // The ritual already played this tap, so do not launch it again.
  window.addEventListener('click',e=>{
    if(handled!=null&&e.detail&&e.target===art&&(e.pointerId==null||e.pointerId===handled)){
      e.stopPropagation();handled=null;
    }
  },true);
  pin.onclick=e=>{
    // Synthetic clicks from keyboards and assistive technology have no coordinates.
    e.stopPropagation();
    if(!e.detail)step();
  };
  function enable(on){
    active=on;drag=null;
    const home=active&&path.length?art:$('prelude');
    if(pin.parentNode!==home)home.append(pin);
    display();
    if(complete)pin.hidden=true;
  }
  function perform(){
    if(!path.length)return play();
    if(!available()){finish();return;}
    // The action button is the one-tap alternative to drawing across the scene.
    for(const [,x,y] of path.slice(at))theatre.touch(x,y);
    finish();
  }
  return {start,enable,perform,get finished(){return complete;}};
}
