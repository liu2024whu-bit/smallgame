// Coordinates in tree widths. The pin sits above the centre of the glass.
// Spacing follows the taper of the branches, even on the slender tree.
const positions=[
  [],
  [[-.033,.483]],
  [[-.067,.384],[.105,.63]],
  [[-.043,.336],[.134,.532],[-.137,.72]],
];
const prints=[[],[[0,.49]],[[-.088,.371],[.11,.645]],[[-.066,.303],[.144,.526],[-.135,.721]]];
export function hangPhotos(count,cx,top,span,narrow,{vertical=true,print=false}={}){
  const size=span*(print?[0,.32,.283,.258]:[0,.236,.223,.21])[count]*(vertical?1:.96);
  return (print?prints:positions)[count].map(([x,y])=>({
    left:cx+x*span*(narrow?.83:1),top:top+y*span-.576*size,size,
  }));
}

// Interpolate the pin and the glass together. Keep a little swing at the
// hinge, easing it to rest while the reader looks closely.
export function pose(hook,center,lift,detail,swing){
  const size=hook.size+(.42*center.size-hook.size)*lift;
  const top=hook.top-(size-hook.size)*.48;
  return {
    size:size+(.81*center.size-size)*detail,
    top:top+(center.top+center.size*.13-top)*detail,
    left:hook.left+(center.left-hook.left)*detail,
    angle:swing*(1-.7*lift)*(1-detail),
  };
}

// Honour actual glass bounds first. Expand small touch targets only in the
// empty space around them, without stealing a tap from a nearer photograph.
export function hitPhoto(poses,selected,x,y,padding){
  let index=-1,nearest=Infinity;
  for(let i=0;i<poses.length;i++){
    const {left,top,size,angle}=poses[i];
    const distance=Math.hypot(x-left+.576*size*Math.sin(angle),y-top-.576*size*Math.cos(angle));
    if(i===selected&&distance<=size*.427)return i;
    if(distance<=Math.max(size*.49,padding)&&distance<nearest){
      index=i;
      nearest=distance;
    }
  }
  return index;
}
