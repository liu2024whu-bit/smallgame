import {hitPendant,movePendant,pendantPins} from '../photos/pendants.js';
import {inPicture} from '../studio/design.js';

// The picture stays in its original 3:2 frame. All pointers, moving keepsakes
// and effects use the same canvas, even after a resize or a rotation.
export function createGallery($,theatre,photosUI,{save,view,notify}){
  const art=$('art'),tools=$('gallery-tools'),sheet=$('print-sheet');
  let drag,prior,tap=false;
  function controls(){
    const {card}=view();
    $('gallery-pause').textContent=theatre.paused?'继续':'定格';
    $('gallery-pause').hidden=card.motion==='still';
    $('gallery-replay').hidden=card.motion==='still'||theatre.paused;
  }
  function leave(){
    if(tools.hidden)return false;
    drag=null;
    document.body.classList.remove('in-gallery');
    tools.hidden=true;
    $('editor').inert=$('reader-tools').inert=false;
    $('projection').inert=false;
    const last=prior;
    prior=null;
    if(last){
      $('display').scrollTop=last.inside;
      document.scrollingElement.scrollTop=last.scroll;
      last.focus?.focus({preventScroll:true});
    }
    return true;
  }
  function enter(){
    const {card,painting}=view();
    if(!card||!painting||sheet.classList.contains('sealed'))return;
    prior={scroll:scrollY,inside:$('display').scrollTop,focus:document.activeElement};
    document.body.classList.add('in-gallery');
    $('editor').inert=$('reader-tools').inert=$('projection').inert=true;
    tools.hidden=false;
    controls();theatre.bloom();
    $('leave-picture').focus({preventScroll:true});
  }
  $('see-scene').onclick=$('read-picture').onclick=enter;
  $('leave-picture').onclick=leave;
  $('gallery-pause').onclick=()=>{$('pause').click();controls();};
  $('gallery-replay').onclick=()=>$('replay').click();
  $('gallery-picture').onclick=save;

  function cursor(e){
    const box=art.getBoundingClientRect();
    return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height,20/box.width];
  }
  function sync(){
    const {card,photos,open,editing,painting}=view();
    $('read-picture').hidden=!open;
    $('read-picture').disabled=$('see-scene').disabled=!painting;
    const visible=!!(card&&open&&photos.length&&inPicture(card));
    art.classList.toggle('arranging',visible&&editing);
    $('look-photos').hidden=!open||!photos.length;
    if(!visible)drag=null;
  }
  $('look-photos').onclick=()=>photosUI.inspect(0);
  art.addEventListener('pointerdown',event=>{
    tap=false;
    const {card,photos,editing,open}=view();
    if(!open||!card||!photos.length||!inPicture(card)||event.button!==0||!event.isPrimary)return;
    const [x,y,gap]=cursor(event);
    const index=hitPendant(card,photos,theatre.time,x,y,gap);
    if(index<0)return;
    const [u,v]=pendantPins(card,photos)[index];
    drag={index,id:event.pointerId,l:event.clientX,t:event.clientY,editing,
      dx:u/1000-x,dy:v/1000-y,original:card.pins};
    art.setPointerCapture(event.pointerId);
    if(editing)photosUI.select(index);
  });
  function move(e){
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.l,e.clientY-drag.t)<5)return;
    drag.moved=true;
    if(!drag.editing)return;
    const {card,photos}=view(),[x,y]=cursor(e);
    card.pins=movePendant(card,photos,drag.index,x+drag.dx,y+drag.dy);
    theatre.showFrame();
  }
  art.addEventListener('pointermove',move);
  art.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return;
    move(e);
    const {index,editing,moved}=drag;
    tap=true;drag=null;
    if(!moved){
      if(editing&&tools.hidden)photosUI.edit(index);
      else photosUI.inspect(index);
    }else if(editing)notify();
  });
  art.addEventListener('lostpointercapture',e=>{
    if(drag?.id!==e.pointerId)return;
    if(drag.editing&&drag.moved){view().card.pins=drag.original;theatre.showFrame();}
    drag=null;
  });
  art.addEventListener('click',e=>{if(tap){tap=false;e.stopImmediatePropagation();}},true);
  return {sync,leave};
}
