import { rise } from './growth.js';

// Each value is a distance along the actual wire. The points are projected
// once by the tree, including the transition between different silhouettes.
export const pins=[
  [],[.457],[.251,.635],[.237,.411,.663],[.237,.411,.663,.851],
  [.105,.343,.515,.689,.865],[.109,.245,.401,.563,.723,.865],
];
export const maxLockets=pins.length-1;
export const sizes=[.041,.062,.09];

// Persist distance in thousandths of the whole garland. Different
// screen sizes sample the same bough, even on a lower-density tree.
export const validPin=n=>Number.isInteger(n)&&n>=100&&n<=875;
export const wirePoint=(wire,pin)=>wire[Math.round(pin*wire.length/1000)];
export function defaultMounts(count,level){
  return pins[count].map(f=>({pin:Math.round(1000*f),level}));
}
function facing(p){
  return p.depth/Math.max(.001,p.distance??Math.hypot(p.x,p.z));
}
function width(span,level,count){
  return span*sizes[level]*(count===6?.74:count===5?.88:1);
}
function project(p,base,time,sway){
  const {screenX,screenY,depth=0,along}=p;
  const front=Math.min(1,Math.max(-1,facing(p)));
  const side=p.side??Math.sign(p.x)*Math.sqrt(1-front*front);
  // The glass hangs from the wire on a short, loose ribbon. Project the
  // tangent of the wire across the glass. The bow stays on the same pin.
  const flat=Math.sqrt(.0256+.9744*Math.max(0,front)**1.6);
  const tilt=-side*(.17-.075*(p.height??p.y??.5))/(1+depth*.37);
  const angle=(.05*Math.sin(time*1.7+along*39)-sway*.083)*(.25+.75*flat);
  const size=base*(1+depth*.37);
  const visible=Number.isFinite(screenY)&&Number.isFinite(screenX);
  return {left:visible?screenX:0,top:visible?screenY:0,angle,depth,size,flat,tilt,side,
    opacity:visible?rise((front+.045)/.36)*(p.hung??1):0};
}
export function hangPhotos(points,span,level,time,sway){
  const poses=points.map((p,i)=>project(p,width(span,level[i]??level,points.length),time,sway));
  // A pair may line up for a few frames on a narrow tree. Veil the
  // receding glass before the rims touch, leaving the front one clickable.
  const near=poses.filter(p=>p.opacity>0).sort((a,b)=>b.depth-a.depth);
  for(let i=0;i<near.length;i++){
    const a=near[i],c=glassCenter(a);
    if(!a.opacity)continue;
    for(let j=i+1;j<near.length;j++){
      const b=near[j],d=glassCenter(b);
      const gap=Math.hypot(c.x-d.x,c.y-d.y)/(a.size+b.size);
      b.opacity*=rise((gap-.433)/.14);
    }
  }
  return poses;
}

// If the tree happened to turn its back to the camera, choose the closest
// clear view for the still or envelope. Never move a mount to another bough.
export function pictureAngle(points,levels,angle,time,sway){
  if(!points.length)return angle;
  const evaluate=a=>{
    const sin=Math.sin(a),cos=Math.cos(a);
    const projection=points.map(p=>{
      const depth=p.x*sin+p.z*cos;
      return {x:p.x,y:p.y,z:p.z,along:p.along,depth,
        screenX:(p.x*cos-p.z*sin)*(1+.37*depth),screenY:p.y+depth*(.17-.075*p.y)};
    });
    return hangPhotos(projection,1,levels,time,sway).reduce((sum,p)=>sum+p.opacity*(.94+.06*rise(p.flat/.82)),0);
  };
  let best=angle,score=evaluate(angle);
  for(let i=1;i<=48&&score<points.length-.005;i++){
    for(const side of [-1,1]){
      const a=angle+side*i*Math.PI/48,visible=evaluate(a);
      if(visible>score+.005){score=visible;best=a;}
    }
  }
  return best;
}

// Find a real light on the near half of the tree. Measure the gap at the
// centre of the photograph, not at the knot, and leave room for its swing.
export function pinNear(wire,plan,index,x,y,span,time,sway,limit=.135){
  const others=[];
  // A spot remains usable after enlarging a photograph or hiding the tail.
  const base=width(span,2,plan.length);
  const offset=sizes[plan[index].level]/sizes[2];
  for(const [i,m] of plan.entries()){
    if(!m||i===index)continue;
    const point=wirePoint(wire,m.pin);
    const pose=project(point,base,time,sway);
    others.push({pin:m.pin,pose,center:glassCenter(pose)});
  }
  let best=span*limit,found=null;
  for(const p of wire){
    if(!Number.isFinite(p.screenY)||facing(p)<.36)continue;
    const pin=Math.round(p.along*1000);
    if(!validPin(pin))continue;
    const pose=project(p,base,time,sway);
    const c=glassCenter(pose);
    const distance=Math.hypot(x-(p.screenX+(c.x-p.screenX)*offset),y-(p.screenY+(c.y-p.screenY)*offset));
    if(distance>=best)continue;
    if(others.some(o=>Math.abs(o.pin-pin)<18||
      o.pose.opacity>0&&Math.hypot(c.x-o.center.x,c.y-o.center.y)<.58*(pose.size+o.pose.size)))continue;
    best=distance;
    found=pin;
  }
  return found;
}

// Fill only vacant slots. An extra picture should not displace a photo
// already hung by hand. Prefer alternating shoulders in the current view.
export function fillMounts(wire,plan,level,cx,top,span,time,sway){
  const defaults=defaultMounts(plan.length,level);
  const slots=plan.slice();
  // A hidden draft may have had its spot taken while it was put away.
  // Give priority to the mounts that were already on display.
  for(let i=1;i<slots.length;i++){
    if(slots[i]&&slots.slice(0,i).some(m=>m&&Math.abs(m.pin-slots[i].pin)<18)){
      defaults[i].level=slots[i].level;
      slots[i]=null;
    }
  }
  for(let i=0;i<slots.length;i++){
    if(slots[i])continue;
    const mount=defaults[i];
    const along=mount.pin/1000;
    slots[i]=mount;
    const x=cx+span*(slots.length===1?0:(i%2?1:-1)*(.015+along*.137));
    const y=top+span*(.15+.75*along);
    const near=pinNear(wire,slots,i,x,y,span,time,sway,1);
    if(near!==null)mount.pin=near;
  }
  return slots;
}

// Keep the actual glass centred. A slim band of the embossed rim remains
// visible at reading size, with the bow on the branch outside the lens.
export const glass=.366, rimRadius=.387;
export const photoSpan=.74;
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

// The editor can move around the whole original, unlike the reader, which
// only receives the crop. Keep the source pixel under the two fingertips.
export function cropPhoto(start,from,to,zoom){
  const {photo,side}=start;
  const level=Math.max(100,Math.min(320,Math.round(zoom*50)*2));
  const next=Math.min(photo.width,photo.height)*100/level;
  const offset=(key,extent)=>Math.max(0,Math.min(extent-next,
    start[key]+(.5+from[key])*side-(.5+to[key])*next));
  return {side:next,x:offset('x',photo.width),y:offset('y',photo.height)};
}

// Short films keep the inscription and star in view during each close-up.
export function pose(hook,center,progress,swing){
  return {
    size:hook.size+(.81*center.size-hook.size)*progress,
    top:hook.top+(center.top+center.size*.13-hook.top)*progress,
    left:hook.left+(center.left-hook.left)*progress,
    angle:swing*(1-progress),
    ...unturn(hook,progress),
  };
}

// Lift a locket out from under the needles and turn it towards the reader.
export function unturn(hook,opening){
  const remaining=1-opening;
  return {flat:1-remaining*(1-(hook.flat??1)),tilt:(hook.tilt||0)*remaining,side:(hook.side||0)*remaining};
}

// Honour actual glass bounds first. Expand small touch targets only in the
// empty space around them, without stealing a tap from a nearer photograph.
export function hitPhoto(poses,selected,x,y,padding){
  let index=-1,nearest=Infinity,inside=false;
  for(let i=0;i<poses.length;i++){
    const at=poses[i];
    if((at.opacity??1)<.18)continue;
    const {size,angle=0,flat=1,tilt=0}=at,point=glassCenter(at);
    const dx=x-point.x,dy=y-point.y,cos=Math.cos(angle),sin=Math.sin(angle);
    const u=(dx*cos+dy*sin)/flat,v=dy*cos-dx*sin-tilt*u;
    const distance=Math.hypot(dx,dy),local=Math.hypot(u,v);
    const onGlass=local<=size*.427;
    if(i===selected&&onGlass)return i;
    if(inside&&!onGlass)continue;
    if((onGlass&&!inside)||(local<=size*.49||distance<=padding)&&distance<nearest){
      index=i;
      nearest=distance;
      inside=onGlass;
    }
  }
  return index;
}
