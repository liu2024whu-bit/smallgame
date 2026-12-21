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
  const size=span*(print?[0,.125,.115,.11]:[0,.098,.092,.088])[count]*(vertical?1:.96);
  return (print?prints:positions)[count].map(([x,y])=>({
    left:cx+x*span*(narrow?.83:1),top:top+y*span-.576*size,size,
  }));
}

// Keep the actual glass centred. A slim band of the embossed rim remains
// visible at reading size, with the bow on the branch outside the lens.
export const glass=.366, rimRadius=.387;
export function closeup(width,height){
  const size=.975*Math.min(width,height)/(2*rimRadius);
  return {left:width/2,top:height/2-.576*size,size,angle:0};
}

export function glassCenter({left,top,size,angle=0}){
  return {x:left-.576*size*Math.sin(angle),y:top+.576*size*Math.cos(angle)};
}

// Offsets and pointer positions are measured in radii of the round crop.
// The smaller viewing circle must remain inside the original, even when
// pinching near the rim. Both fingers can move while the scale changes.
export const fullPhoto=Object.freeze({x:0,y:0,zoom:1});
export function zoomPhoto(start,from,to,factor){
  const zoom=Math.min(5,Math.max(1,start.zoom*factor));
  if(zoom===1)return fullPhoto;
  const x=start.x+from.x/start.zoom-to.x/zoom;
  const y=start.y+from.y/start.zoom-to.y/zoom;
  const scale=Math.max(1,Math.hypot(x,y)/(1-1/zoom));
  return {x:x/scale,y:y/scale,zoom};
}

// Short films keep the inscription and star in view during each close-up.
export function pose(hook,center,progress,swing){
  return {
    size:hook.size+(.81*center.size-hook.size)*progress,
    top:hook.top+(center.top+center.size*.13-hook.top)*progress,
    left:hook.left+(center.left-hook.left)*progress,
    angle:swing*(1-progress),
  };
}

// Honour actual glass bounds first. Expand small touch targets only in the
// empty space around them, without stealing a tap from a nearer photograph.
export function hitPhoto(poses,selected,x,y,padding){
  let index=-1,nearest=Infinity;
  for(let i=0;i<poses.length;i++){
    const {size}=poses[i],point=glassCenter(poses[i]);
    const distance=Math.hypot(x-point.x,y-point.y);
    if(i===selected&&distance<=size*.427)return i;
    if(distance<=Math.max(size*.49,padding)&&distance<nearest){
      index=i;
      nearest=distance;
    }
  }
  return index;
}
