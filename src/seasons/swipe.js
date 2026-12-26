// Horizontal strokes belong to the open print, vertical movement to the page.
// Leave the OS back gesture, pinch, pendant drag and ordinary taps alone.
export function onSwipe(area,enabled,step){
  let active,skip;
  area.addEventListener('pointerdown',e=>{
    active=null;skip=false;
    if(e.pointerType==='mouse'||!e.isPrimary||e.clientX<22||e.clientX>innerWidth-22||!enabled(e))return;
    active={x:e.clientX,y:e.clientY,time:e.timeStamp,id:e.pointerId};
  },{passive:true});
  // A fast horizontal flick can start inertial scrolling even on a fixed stage.
  // Keep the next tap available. Do not intercept vertical scroll or pinch.
  area.addEventListener('touchmove',e=>{
    if(!active||!e.cancelable||e.touches.length!==1)return;
    const x=Math.abs(e.touches[0].clientX-active.x),y=Math.abs(e.touches[0].clientY-active.y);
    if(x>8&&x>y*1.65)e.preventDefault();
  },{passive:false});
  area.addEventListener('pointercancel',()=>{active=null;});
  area.addEventListener('pointerup',e=>{
    if(e.pointerId!==active?.id)return;
    const x=e.clientX-active.x,y=e.clientY-active.y,elapsed=e.timeStamp-active.time;
    active=null;
    if(elapsed>900||Math.abs(x)<42||Math.abs(x)<Math.abs(y)*1.65)return;
    skip=true;
    step(x<0?1:-1);
  });
  area.addEventListener('click',e=>{
    if(skip&&e.detail){skip=false;e.stopPropagation();e.preventDefault();}
  },true);
}
