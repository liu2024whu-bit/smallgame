import {glimmer} from '../../christmas/lustre.js';
import {rise} from '../../christmas/growth.js';
import {drawPhotoMount,nearest} from './layout.js';
import {sceneOf} from '../scenes.js';

// Allow for the metal rim, the clasp and a complete swing even at the edges.
const width=900,height=600,clearance=14;
const frame=count=>({x:0,y:0,w:width,h:height,radii:count<4?[54,68,82]:[45,56,66]});
const unit=n=>Math.round(n*1000);
const levelAt=(card,i)=>card.mounts?.[i]?.[2]??1;
const xAt=(card,i)=>card.pins?.[i]?.[0];
const layouts=new WeakMap();
const centre={x:0,y:0};
const {sin,cos,abs,min,max,hypot}=Math;

// Wrap the existing 3:2 print onto the near arc of a cylinder. Invert the
// perspective at rest so an old pin still projects to its exact paper x.
// At a tangent the projection stops being one-to-one. Fade the far side
// before that point, and keep a dragged pin on the near branch.
const arc=.46,perspective=.22;
const screenX=a=>arc*sin(a)/(1-perspective*cos(a));
const bearing=x=>Math.asin(max(-1,min(1,x/hypot(arc,perspective*x))))-Math.atan2(perspective*x,arc);
const wrap=a=>Math.atan2(sin(a),cos(a));
const reach=screenX(Math.acos(.45)),edge=bearing(.462);
const turning=yaw=>abs(wrap(yaw))>1e-9;

function project(p,yaw){
  const a=bearing(p.x/width-.5);
  const front=cos(a),depth=cos(a+yaw);
  const scale=(1-perspective*front)/(1-perspective*depth);
  const x=width*(.5+screenX(a+yaw));
  const y=height/2+(p.y-height/2)*min(1,scale);
  const radius=min(p.radius*scale,y-13,height-y-7);
  // Foreshorten the glass along the local tangent, never mirror a face.
  const tangent=scale*(depth-perspective)/(front-perspective);
  const room=(min(x,width-x)-abs(sin(p.angle))*(radius+7))/(radius+7);
  p.x=x;p.y=y;
  p.radius=radius;
  p.flat=min(room,p.flat*max(.15,min(1,tangent)));
  p.depth=depth;
  p.opacity=rise((depth-.24)/.21);
}

// In depth order, veil a receding mount before it crosses a nearer glass.
// Test both axes as well as the line joining the centres. Two thin edge
// views with space between them must stay separate during a vertical drag.
function extent(p,dx,dy){
  const c=cos(p.angle),s=sin(p.angle);
  return (p.radius+7)*hypot((dx*c+dy*s)*p.flat,dy*c-dx*s);
}
function separate(poses){
  const near=poses.slice().sort((a,b)=>b.depth-a.depth);
  for(let i=0;i<near.length;i++){
    const p=near[i];
    for(let j=0;j<i&&p.opacity;j++){
      const q=near[j];
      if(q.hidden)continue;
      const dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy);
      if(d<1){p.opacity=0;break;}
      const gap=max(abs(dx)-extent(p,1,0)-extent(q,1,0),abs(dy)-p.radius-q.radius-14,
        d-(extent(p,dx,dy)+extent(q,dx,dy))/d);
      p.opacity*=rise(gap/10);
    }
    p.hidden=p.opacity<.08;
  }
}

// In a few scenes the foreground also carries a subject (a lamp, a teacup,
// a windmill). Keep those on their own side of the picture.
const top=new Set(['eve','qixi','mid-autumn','start-winter','ordinary','exam','meeting','childrens-day','solstice']);
const bottom=new Set(['qingming','spring','birthday','graduation','year-end','newyear','christmas','journey']);
function layout(card,count){
  // Cache only resting places. Compare coordinates, not array identities:
  // the editor may move a single pin or replace the whole draft in one frame.
  const previous=layouts.get(card);
  if(previous&&previous.id===card.id&&previous.placed.length===count&&
    previous.source.every(([x,y,level],i)=>x===xAt(card,i)&&y===card.pins?.[i]?.[1]&&level===levelAt(card,i)))
    return previous.placed;
  const area=frame(count),focus=sceneOf(card.id);
  const above=top.has(card.id)||(!bottom.has(card.id)&&focus?.y>=.48);
  const shift=count<=2?(focus?.x>.5?-.17:.17):0;
  const spacing=count<4?198:152;
  const placed=[],source=[];
  for(let i=0;i<count;i++){
    const offset=i-(count-1)/2;
    const x=.5+shift+offset*spacing/width;
    // Reserve room for the reflected rail. The larger mount must also
    // fit when its position becomes a permanent pin on the first drag.
    const y=card.id==='qixi'?.204+.003*Math.cos(offset)-(levelAt(card,i)===2?.016:0)
      :above?.16+.032*Math.cos(offset):.83+.035*Math.cos(offset);
    const u=xAt(card,i),v=card.pins?.[i]?.[1],level=levelAt(card,i);
    source.push([u,v,level]);
    placed.push(nearest(area,[u??unit(x),v??unit(y),level],placed));
  }
  layouts.set(card,{id:card.id,placed,source});
  return placed;
}

export function pendantPins(card,photos){
  return layout(card,photos.length).map(p=>p.mount.slice(0,2));
}
export function movePendant(card,photos,index,x,y){
  const count=photos.length,poses=layout(card,count);
  const next=nearest(frame(count),[unit(x),unit(y),levelAt(card,index)],poses.filter((_,i)=>i!==index));
  return poses.map((p,i)=>(index===i?next:p).mount.slice(0,2));
}

// Convert the floating rail to the same 3:2 coordinate system as the
// print when the first photo is moved. Keep the finger's initial offset.
export function gripPendant(card,photos,index,mount=centre,yaw=0,t=0){
  const pins=pendantPins(card,photos).map(([x,y])=>[Math.round(x+mount.x*1000),Math.round(y+mount.y*1500)]);
  const base={...card,pins};
  const [x,y]=pins[index];
  if(!turning(yaw))return (dx,dy)=>movePendant(base,photos,index,x/1000+dx,y/1000+dy*1.5);
  const from=pendantPoses(base,photos,t)[index];
  const at={...from};
  project(at,yaw);
  const start=at.x/width-.5,limit=max(reach,abs(start));
  const angle=wrap(yaw);
  // A legal spacing on the flat print can still put two rims over one
  // another in perspective. Keep the last visible placement under the
  // pointer until there is room; never move a neighbour to make space.
  let visible=pins;
  return (dx,dy)=>{
    // Measure from the original centre, not the fingertip or the last
    // rounded pin. A round trip through many pointer moves loses no pixels.
    const next=bearing(max(-limit,min(limit,start+dx)));
    const initial=max(-edge,min(edge,next-angle));
    const scale=(1-perspective*cos(initial))/(1-perspective*cos(next));
    const u=screenX(initial)+.5-from.x/width;
    const v=((at.y+dy*width-height/2)/min(1,scale)+height/2-from.y)/height;
    const moved=movePendant(base,photos,index,x/1000+u,y/1000+v);
    const projected=pendantPoses({...base,pins:moved},photos,t,yaw);
    if(!projected[index].hidden)visible=moved;
    return visible;
  };
}

export function pendantPoses(card,photos,t=0,yaw=0,mount=centre){
  const gain=card.motion==='still'?0:card.motion==='soft'?.42:1;
  const rotated=turning(yaw);
  const poses=layout(card,photos.length).map(({x,y,radius,mount:pin},i)=>{
    if(rotated&&(mount.x||mount.y)){
      // Evaluate the floating rail on the same thousandth grid that will
      // become permanent on the first drag. Subtract its translation after
      // projecting, since the canvas applies it to the entire layer.
      x=Math.round(pin[0]+mount.x*1000)*width/1000;
      y=Math.round(pin[1]+mount.y*1500)*height/1000;
    }
    const phase=t*(1.52+i*.047)+i*1.83;
    const angle=gain?(Math.sin(phase)*.046+Math.sin(phase*.67)*.017)*gain:0;
    const size=(radius-clearance)*(.91+.09*y/height);
    const flat=1-.045*Math.abs(2*x/width-1)-gain*.025*Math.sin(.73*phase)**2;
    // Rotate about the clasp. Drawing and hit testing share this projection.
    return {x:x-(size+8)*Math.sin(angle),y:y+(size+8)*(Math.cos(angle)-1),radius:size,angle,flat};
  });
  if(rotated){
    for(const p of poses){
      project(p,yaw);
      p.x-=mount.x*width;p.y-=mount.y*width;
    }
    separate(poses);
  }
  return poses;
}

export function drawPendants(p,card,photos,t,starlit=false,poses=pendantPoses(card,photos,t)){
  const {ctx,w}=p;
  ctx.save();ctx.globalAlpha=1;ctx.scale(w/width,1);
  const order=poses.map((_,i)=>i);
  if(poses[0]?.depth!==undefined)order.sort((a,b)=>poses[a].depth-poses[b].depth);
  for(const i of order){
    const {x,y,radius,angle,flat,opacity=1,hidden}=poses[i];
    if(hidden)continue;
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flat,1);
    ctx.beginPath();ctx.arc(0,-radius-8,4,0,2*Math.PI);
    ctx.strokeStyle='#b0854e';ctx.lineWidth=2.5;ctx.stroke();
    drawPhotoMount(ctx,{x:0,y:0,radius},photos[i],card);
    if(starlit){
      const a=t*.69+i*1.84;
      const shimmer=Math.max(0,Math.cos(a))**5;
      if(shimmer>.045){
        const u=Math.cos(a-1.31),v=Math.sin(a-1.31);
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=shimmer*.92*opacity;
        ctx.drawImage(glimmer(),(radius+2)*u-19,(radius+2)*v-19,38,38);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function hitPendant(card,photos,t,x,y,padding=0,yaw=0,mount=centre){
  if(!turning(yaw)&&(x<0||x>1||y<0||y>1))return -1;
  let hit=-1,best=Infinity;
  for(const [i,p] of pendantPoses(card,photos,t,yaw,mount).entries()){
    if(p.hidden)continue;
    const dx=x*width-p.x,dy=y*height-p.y,cos=Math.cos(p.angle),sin=Math.sin(p.angle);
    const local=Math.hypot((dx*cos+dy*sin)/p.flat,dy*cos-dx*sin);
    if(local<=p.radius+7)return i;
    const distance=Math.hypot(dx,dy);
    if(distance<best&&distance<=padding*width){hit=i;best=distance;}
  }
  return hit;
}
