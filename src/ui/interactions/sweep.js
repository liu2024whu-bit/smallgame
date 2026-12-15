// Intersect the whole stroke with the same round grips used by taps.
// Empty rectangles belong to wheels outside the current camera.
export function sweptTargets(from,to,boxes,padding=0){
  const hits=[];
  boxes.forEach(({left,top,right,bottom},index)=>{
    if(right<=left||bottom<=top)return;
    const rx=(right-left)/2+padding,ry=(bottom-top)/2+padding;
    const x=(from.x-(left+right)/2)/rx,y=(from.y-(top+bottom)/2)/ry;
    const dx=(to.x-from.x)/rx,dy=(to.y-from.y)/ry;
    const c=x*x+y*y-1;
    // The first wheel is picked on press. Staying on a rim must not
    // repeatedly undo and redo a visit when neighbouring grips overlap.
    if(c<=0)return;
    const a=dx*dx+dy*dy,b=dx*x+dy*y,discriminant=b*b-a*c;
    if(!a||b>=0||discriminant<0)return;
    const enter=(-b-Math.sqrt(discriminant))/a;
    if(enter<=1)hits.push({index,enter});
  });
  return hits.sort((a,b)=>a.enter-b.enter||a.index-b.index).map(hit=>hit.index);
}
