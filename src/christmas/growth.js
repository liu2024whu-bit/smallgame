// The same clock drives the live opening, the quiet view and the recorded card.
export const GROW_SECONDS=2.7;
export const CROWN_AT=.84;
const clamp=n=>Math.max(0,Math.min(1,n));
export function rise(n){
  const u=clamp(n);
  return u*u*(3-2*u);
}

// The lowest tier opens first. The outer needles lag behind the joint of
// their bough. Give the lights a little longer to follow the tips.
export function budAt(tier,fraction,seed){
  return .59*(9-tier)/9+.094*fraction+.036*seed;
}

export function crownAt(progress){
  const lit=rise((progress-CROWN_AT+.05)/.1);
  const pulse=Math.sin(Math.PI*clamp((progress-CROWN_AT+.025)/.185));
  return {lit,pulse};
}

// Radius and height are in the same local space as the pine needles.
export function unfurl(point,progress){
  return rise((progress-point.bud)/(point.strand?.078:.21));
}

// Use the visible silhouette, with a little extra room for fingertips. A
// ribbon still counts as one tree even where the loops leave a hollow centre.
export function touchesTree(points,x,y,margin){
  let left=false,right=false;
  for(const p of points){
    if(Math.abs(y-p.screenY)>margin)continue;
    if(p.screenX<=x+margin)left=true;
    if(p.screenX>=x-margin)right=true;
    if(left&&right)return true;
  }
  return false;
}
