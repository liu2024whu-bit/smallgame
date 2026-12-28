// Coordinates are CSS pixels relative to the centre of the unscaled print.
// Keep the same point of the watercolour under the pinch as far as the frame allows.
const clamp=(n,r)=>r?Math.max(-r,Math.min(r,n)):0;
export const full={scale:1,x:0,y:0};
export function project(start,from,to,factor,rect){
  const scale=Math.max(1,Math.min(3.5,start.scale*factor));
  if(scale===1)return full;
  const k=scale/start.scale;
  const dx=Math.max(0,(rect.w*scale-rect.width)/2);
  const dy=Math.max(0,(rect.h*scale-rect.height)/2);
  return {scale,x:clamp(to.x-(from.x-start.x)*k,dx),y:clamp(to.y-(from.y-start.y)*k,dy)};
}

const mid=([a,b])=>b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,span:1};
export function createLens($,isHeld,setZoom){
  const frame=$('gallery-window'),art=$('art'),button=$('gallery-zoom');
  const pointers=new Map();
  let rect,position=full,start,from,lastTap,blocked=false;
  // Moving the picture only changes its transform. Resize the moving ink
  // once at pinch release or after the last event in a wheel/key sequence.
  let density=1,pending;
  function settle(defer=false){
    clearTimeout(pending);
    if(density===position.scale)return;
    if(defer&&position.scale>1){
      pending=setTimeout(settle,120);
      return;
    }
    density=position.scale;
    setZoom(density);
  }
  function paint(view){
    const changed=(view.scale>1)!==(position.scale>1);
    position=view;
    art.style.transform=view.scale===1?'':'translate3d('+view.x+'px,'+view.y+'px,0) scale('+view.scale+')';
    if(!changed)return;
    frame.classList.toggle('enlarged',view.scale>1);
    button.setAttribute('aria-pressed',String(view.scale>1));
    button.textContent=view.scale>1?'全图':'放大';
  }
  function reset(){
    pointers.clear();lastTap=null;blocked=false;paint(full);settle();
  }
  function fit(){
    if(frame.hidden)return;
    const box=frame.getBoundingClientRect();
    rect={width:box.width,height:box.height,w:art.offsetWidth,h:art.offsetHeight,
      x:box.left+box.width/2,y:box.top+box.height/2};
    reset();
  }
  new ResizeObserver(fit).observe(frame);
  const point=e=>({x:e.clientX-rect.x,y:e.clientY-rect.y});
  const centre={x:0,y:0};
  function zoom(factor,at=centre,defer=false){
    if(!rect||frame.hidden)return;
    paint(project(position,at,at,factor,rect));
    settle(defer);
  }
  const toggle=at=>zoom(position.scale===1?2:0,at);
  button.onclick=()=>toggle(centre);
  function rebase(){
    from=mid([...pointers.values()]);start=position;
  }
  frame.addEventListener('pointerdown',e=>{
    if(!rect||e.button!==0||pointers.size>1||isHeld())return;
    clearTimeout(pending);
    if(!pointers.size)blocked=false;
    if(pointers.size){blocked=true;lastTap=null;}
    pointers.set(e.pointerId,point(e));rebase();
    // The original picture remains the event target for a stationary tap.
    if(e.target===art||position.scale>1)e.target.setPointerCapture(e.pointerId);
  });
  // The frame owns panning and pinching. Native fling suppression would
  // otherwise also consume the first tap on the toolbar after a quick pan.
  frame.addEventListener('touchmove',e=>{
    if(e.cancelable&&(pointers.size||isHeld()))e.preventDefault();
  },{passive:false});
  frame.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,point(e));
    const to=mid([...pointers.values()]);
    if(!blocked&&Math.hypot(from.x-to.x,from.y-to.y)<5)return;
    blocked=true;lastTap=null;
    if(pointers.size===2||start.scale>1)paint(project(start,from,to,to.span/from.span,rect));
  });
  function end(e){
    if(!pointers.delete(e.pointerId))return;
    settle();
    if(pointers.size){rebase();return;}
    if(e.type!=='pointerup'||blocked||e.target!==art)return;
    const at=point(e),time=performance.now();
    if(lastTap&&time-lastTap.time<320&&Math.hypot(at.x-lastTap.x,at.y-lastTap.y)<23){
      toggle(at);blocked=true;lastTap=null;
    }else lastTap={...at,time};
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(name,end);
  frame.addEventListener('click',e=>{
    if(blocked){e.stopPropagation();blocked=false;}
  },true);
  frame.addEventListener('wheel',e=>{
    if(e.ctrlKey||!rect)return;
    e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode===1?.044:.0023)),point(e),true);
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(frame.hidden||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
    if(['+','=','-','0'].includes(e.key))zoom(e.key==='0'?0:e.key==='-'?1/1.45:1.45,centre,true);
    else if(position.scale>1&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      const x=({ArrowLeft:58,ArrowRight:-58})[e.key]||0,y=({ArrowUp:58,ArrowDown:-58})[e.key]||0;
      paint(project(position,centre,{x,y},1,rect));
    }else return;
    e.preventDefault();
  });
  return {fit,reset,busy:()=>pointers.size>1};
}
