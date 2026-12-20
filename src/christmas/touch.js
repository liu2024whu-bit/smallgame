// Native fling inertia can take the next tap, even on a different button.
// Do not block ordinary taps, scrolling outside the grip, or multi-touch.
export function keepNextTap(area,dragging){
  area.addEventListener('touchmove',event=>{
    if(event.cancelable&&event.touches.length===1&&dragging())event.preventDefault();
  },{passive:false});
}
