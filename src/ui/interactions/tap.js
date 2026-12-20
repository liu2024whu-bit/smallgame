import {dragThreshold} from './pointer.js';

const moved=(event,tap)=>Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>=dragThreshold('touch');

// Some touch UAs omit the compatibility click immediately after a custom drag.
// Keep the zero-delay fallback for rapid taps after a custom drag. A delayed
// native compatibility click is deduplicated by its original physical press.
export function bindButtonTaps(root){
 const controller=new AbortController(),signal=controller.signal;
 let down,pending;
 const cancel=()=>{down=null;if(pending)clearTimeout(pending.timer);pending=null;};
 root.addEventListener('pointerdown',event=>{
  cancel();if(event.pointerType!=='touch'||!event.isPrimary)return;
  const button=event.target.closest('button');
  if(button&&!button.disabled&&(button.matches('[data-action],[data-pmove]')||button.closest('[data-button-taps]')))down={button,pointer:event.pointerId,x:event.clientX,y:event.clientY};
 },{capture:true,signal});
 window.addEventListener('pointermove',event=>{
  if(down?.pointer===event.pointerId&&moved(event,down))down=null;
 },{capture:true,passive:true,signal});
 window.addEventListener('pointerup',event=>{
  if(down?.pointer!==event.pointerId)return;
  const tap=down;down=null;
  if(moved(event,tap))return;
  pending={...tap,x:event.clientX,y:event.clientY,fired:false};
  const current=pending;
  current.timer=setTimeout(()=>{
   if(pending!==current||!current.button.isConnected||current.button.disabled)return;
   current.fired=true;
   // A coordinate-aware surface must receive the same physical touch in the
   // fallback as in the native click. HTMLElement.click() loses that position.
   current.button.dispatchEvent(new PointerEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,detail:1,button:0,buttons:0,pointerId:current.pointer,pointerType:'touch',isPrimary:true,clientX:current.x,clientY:current.y}));
  },0);
 },{capture:true,signal});
 root.addEventListener('click',event=>{
  if(!event.isTrusted||!pending)return;
  const samePress=(event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents)&&!moved(event,pending);
  // A fallback can replace the button before a delayed native click arrives.
  // Match the physical tap, rather than the now-detached DOM node.
  if(event.target.closest('button')!==pending.button&&!samePress)return;
  if(pending.fired){event.preventDefault();event.stopImmediatePropagation();}
  else cancel();
 },{capture:true,signal});
 window.addEventListener('pointercancel',cancel,{signal});
 window.addEventListener('blur',cancel,{signal});
 window.addEventListener('keydown',cancel,{capture:true,signal});
 return ()=>{cancel();controller.abort();};
}
