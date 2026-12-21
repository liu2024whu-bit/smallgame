// A handle on a rail can move under the finger, even when the finger
// overshoots the edge. Keep the cross-axis guard separate from the
// puzzle's own travel and direction checks.
export function alongRail(start,end,rect,vertical){
  if(!Number.isFinite(end?.clientX)||!Number.isFinite(end?.clientY))return false;
  const x=end.clientX,y=end.clientY;
  const along=vertical?y-start.y:x-start.x;
  const across=vertical?x-start.x:y-start.y;
  if(Math.abs(across)>Math.max(13,Math.abs(along)*.86))return false;
  const margin=end.pointerType==='touch'?36:22;
  return x>=rect.left-(vertical?0:margin)&&x<=rect.right+(vertical?0:margin)&&
         y>=rect.top-(vertical?margin:0)&&y<=rect.bottom+(vertical?margin:0);
}
