// Padding is measured in fractions of the width. A minimum 44 px target
// should be round in physical pixels even when the print is very small.
export function touches(step,x,y,padding=0){
  if(!(x>=0&&x<=1&&y>=0&&y<=1))return false;
  const [,u,v,r,,shape]=step;
  const contains=(a,b,w,h=w*1.5)=>Math.hypot(
    (x-a)/Math.max(padding,w),(y-b)/Math.max(padding*1.5,h)
  )<=1;
  if(contains(u,v,r,shape?.h)){
    if(!padding||!shape.neighbour||Math.hypot((x-u)/r,(y-v)/shape.h)<=1)return true;
    const [a,b]=shape.neighbour;
    return Math.hypot(x-u,(y-v)/1.5)<=Math.hypot(x-a,(y-b)/1.5);
  }
  return !!shape?.parts?.some(part=>contains(...part));
}

// No changes are committed until the finger lifts. Sharing this transition
// between pointer, touch and keyboard keeps a drag equivalent to two taps.
export function choose(steps,point,drop){
  const [first,second]=steps;
  if(!first)return null;
  const hit=(step,p)=>touches(step,p.x,p.y,p.padding);
  const {token,alternate}=first[5];
  if(drop){
    if(!token||!hit(first,point)||!hit(second,drop))return null;
    return {found:[first,second],remaining:steps.slice(2)};
  }
  if(alternate&&hit(second,point)){
    // If finger padding overlaps, prefer the nearer of the two objects.
    const distance=step=>Math.hypot(step[1]-point.x,(step[2]-point.y)/1.5);
    if(!hit(first,point)||distance(second)<distance(first)){
      return {found:[second],remaining:[alternate,...steps.slice(2)]};
    }
  }
  if(!hit(first,point))return null;
  return {found:[first],remaining:steps.slice(1)};
}
