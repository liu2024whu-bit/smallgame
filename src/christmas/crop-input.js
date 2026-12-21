import { closeup, cropPhoto, photoSpan } from './lockets.js';

const center={x:0,y:0};
const zoomOf=({photo,side})=>Math.min(photo.width,photo.height)/side;

// A gesture belongs to a single print. Rebase on every finger change so
// adding a second finger or lifting it never jumps back to an old crop.
export function cropInput(canvas,slider,current,redraw,done){
  const fingers=new Map();
  let target,start,origin,scale,moved=false,wheel;
  function point(e){
    const r=canvas.getBoundingClientRect();
    scale=closeup(r.width,r.height).size*photoSpan;
    return {x:(e.clientX-r.left-r.width/2)/scale,y:(e.clientY-r.top-r.height/2)/scale};
  }
  function position(){
    const [a,b]=fingers.values();
    if(!b)return {...a,d:1};
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(.02,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function rebase(){
    start={...target};
    origin=position();
  }
  function apply(print,source,from,to,zoom){
    const crop=cropPhoto(source,from,to,zoom);
    if(print.side===crop.side&&print.x===crop.x&&print.y===crop.y)return;
    Object.assign(print,crop);
    slider.value=Math.round(zoomOf(print)*100);
    redraw();
  }
  function cancel(){
    fingers.clear();
    target=start=origin=wheel=null;
    moved=false;
  }
  function begin(e){
    const print=current();
    if(!print)return false;
    if(target!==print)cancel();
    if(fingers.size===2)return true;
    const p=point(e);
    if(!fingers.size&&Math.hypot(p.x,p.y)>.427/photoSpan)return false;
    target=print;
    fingers.set(e.pointerId,p);
    canvas.setPointerCapture(e.pointerId);
    if(fingers.size===2)moved=true;
    rebase();
    return true;
  }
  function move(e){
    if(!fingers.has(e.pointerId))return;
    if(current()!==target){cancel();return;}
    fingers.set(e.pointerId,point(e));
    const next=position();
    if(!moved&&Math.hypot(next.x-origin.x,next.y-origin.y)*scale<4)return;
    moved=true;
    apply(target,start,origin,next,zoomOf(start)*next.d/origin.d);
  }
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',e=>{
    move(e);
    if(!fingers.delete(e.pointerId))return;
    if(fingers.size){rebase();return;}
    const tap=!moved;
    cancel();
    if(tap)done();
  });
  for(const type of ['pointercancel','lostpointercapture']){
    canvas.addEventListener(type,e=>{if(fingers.has(e.pointerId))cancel();});
  }
  canvas.addEventListener('wheel',e=>{
    const print=current();
    if(!print||e.ctrlKey||e.metaKey||fingers.size)return;
    const p=point(e);
    if(Math.hypot(p.x,p.y)>.427/photoSpan)return;
    e.preventDefault();
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    const prev=wheel?.photo===print&&e.timeStamp-wheel.time<180?wheel.zoom:zoomOf(print);
    const zoom=Math.max(1,Math.min(3.2,prev*Math.exp(-dy*.0025)));
    wheel={photo:print,zoom,time:e.timeStamp};
    apply(print,print,p,p,zoom);
  },{passive:false});
  slider.oninput=()=>{
    const print=current();
    cancel();
    if(print)apply(print,print,center,center,Number(slider.value)/100);
  };
  return {begin,cancel,get moved(){return moved;}};
}
