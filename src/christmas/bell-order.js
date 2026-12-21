import { keepNextTap } from './touch.js';
import { moveBell } from '../puzzles/christmas.js';

export function bindBellOrder(score,{read,commit}){
  const slots=Array.from(score.children);
  let drag=null,blockClick=false;

  function reset(){
    if(!drag)return;
    const {button,id}=drag;
    drag=null;
    delete score.dataset.reordering;
    delete button.dataset.held;
    for(const slot of slots)slot.style.removeProperty('--bell-x');
    if(button.hasPointerCapture(id))button.releasePointerCapture(id);
  }

  // Only a completed tap may reach the original remove handler. A cancelled
  // drag can still produce a click after capture is lost.
  score.addEventListener('click',event=>{
    if(blockClick&&event.detail)event.stopImmediatePropagation();
  },true);
  document.addEventListener('pointerdown',event=>{
    if(drag&&event.pointerId!==drag.id)reset();
  },true);
  score.addEventListener('pointerdown',event=>{
    if(drag||!event.isPrimary||event.button!==0)return;
    const button=event.target.closest('button:enabled');
    const from=slots.indexOf(button);
    if(from<0)return;
    const order=read();
    const bounds=slots.map(slot=>slot.getBoundingClientRect());
    const step=bounds[1].left-bounds[0].left;
    const {pointerId:id,clientX:x,clientY:y}=event;
    blockClick=true;
    drag={button,id,x,y,from,step,bounds,order,moved:false};
    button.setPointerCapture(id);
  });

  function preview(event){
    const {x,y,bounds,step,order,button,from}=drag;
    const dx=event.clientX-x,dy=event.clientY-y;
    if(!drag.moved&&Math.hypot(dx,dy)<(event.pointerType==='touch'?9:6))return from;
    drag.moved=true;
    const first=bounds[0],last=bounds[order.length-1];
    const inside=event.clientX>=first.left&&event.clientX<=last.right&&
      event.clientY>=first.top&&event.clientY<=first.bottom;
    const to=inside?Math.round((event.clientX-first.left-first.width/2)/step):from;
    score.dataset.reordering='';
    button.dataset.held='';
    for(let i=0;i<order.length;i++){
      const shift=i>from&&i<=to?-step:i<from&&i>=to?step:0;
      const offset=i===from&&inside?Math.max(-from*step,Math.min((order.length-1-from)*step,dx)):shift;
      slots[i].style.setProperty('--bell-x',offset+'px');
    }
    return to;
  }
  score.addEventListener('pointermove',event=>{
    if(event.pointerId===drag?.id)preview(event);
  });
  score.addEventListener('pointerup',event=>{
    if(event.pointerId!==drag?.id)return;
    const {order,from,bounds}=drag;
    const to=preview(event);
    const current=read();
    const valid=order.length===current.length&&order.every((bell,i)=>bell===current[i]);
    const {left,right,top,bottom}=bounds[from];
    blockClick=!valid||drag.moved||event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom;
    reset();
    if(valid&&to!==from)commit(moveBell(order,from,to),to);
  });
  keepNextTap(score,()=>drag?.moved);
  for(const type of ['pointercancel','lostpointercapture'])score.addEventListener(type,event=>{
    if(event.pointerId===drag?.id)reset();
  });
  window.addEventListener('blur',reset);
  window.addEventListener('resize',reset);
  score.addEventListener('focusout',event=>{
    if(event.target===drag?.button)reset();
  });
  score.addEventListener('keydown',event=>{
    if(drag&&event.key==='Escape'){
      event.stopPropagation();
      reset();
      return;
    }
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const step=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
    if(!step)return;
    event.preventDefault();
    reset();
    const from=slots.indexOf(event.target),order=read();
    const next=moveBell(order,from,from+step);
    if(next!==order)commit(next,from+step);
  });
}

// One pointer owns a bell until release. The print never moves, and a
// cancelled drop cannot toggle the underlying button or open the letter.
export function bindPhotoBells(photos,score,{place}){
  const slots=Array.from(score.children);
  let grab,block=false;
  function release(){
    if(!grab)return;
    const {button,ghost,pointer}=grab;
    grab=null;
    if(button.hasPointerCapture(pointer))button.releasePointerCapture(pointer);
    ghost?.remove();
    delete button.dataset.lifted;
    for(const slot of slots)delete slot.dataset.landing;
  }
  photos.addEventListener('click',event=>{
    if(block&&event.detail&&event.target.closest('.ring'))event.stopImmediatePropagation();
  },true);
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary){release();return;}
    block=false;
    const button=e.target.closest('.ring');
    if(e.button!==0||!button||!photos.contains(button))return;
    const end=slots.filter(slot=>!slot.disabled).length-Number(button.getAttribute('aria-pressed')==='true');
    grab={button,end,pointer:e.pointerId,x:e.clientX,y:e.clientY};
    button.setPointerCapture(e.pointerId);
  },true);
  function track(e){
    if(grab?.pointer!==e.pointerId)return;
    const {x,y,button}=grab;
    const dx=e.clientX-x,dy=e.clientY-y;
    if(!grab.ghost){
      if(Math.hypot(dx,dy)<(e.pointerType==='touch'?11:6))return;
      block=true;
      button.dataset.lifted='';
      const ghost=document.createElement('span');
      ghost.className='carried-bell';
      ghost.dataset.bell=button.id.slice(5);
      ghost.setAttribute('aria-hidden','true');
      (photos.closest('dialog')||document.body).append(ghost);
      grab.ghost=ghost;
    }
    grab.ghost.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) rotate('+Math.max(-18,Math.min(18,dx*.09))+'deg)';
    const box=score.getBoundingClientRect(),pad=e.pointerType==='touch'?22:10;
    const inside=e.clientY>=box.top-pad&&e.clientY<=box.bottom+pad&&e.clientX>=box.left-pad&&e.clientX<=box.right+pad;
    const index=inside?Math.max(0,Math.min(slots.length-1,Math.floor((e.clientX-box.left)*slots.length/box.width))):-1;
    // There are no silent slots. Show the actual landing place if a
    // bell is carried past the end of the notes already in the tray.
    const landing=Math.min(index,grab.end);
    if(grab.index!==landing)slots.forEach((slot,i)=>slot.toggleAttribute('data-landing',i===landing));
    grab.index=landing;
  }
  keepNextTap(photos,()=>grab?.ghost);
  photos.addEventListener('pointermove',track);
  photos.addEventListener('pointerup',event=>{
    if(grab?.pointer!==event.pointerId)return;
    track(event);
    const {button,index}=grab;
    release();
    if(index>=0)place(button.id.slice(5),index);
  });
  for(const type of ['pointercancel','lostpointercapture'])photos.addEventListener(type,e=>{
    if(grab?.pointer===e.pointerId)release();
  });
  window.addEventListener('blur',release);
  window.addEventListener('resize',release);
  window.addEventListener('keydown',event=>{
    if(grab&&event.key==='Escape'){
      event.preventDefault();event.stopImmediatePropagation();block=true;release();
    }
  },true);
}
