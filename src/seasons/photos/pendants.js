import {glimmer} from '../../christmas/lustre.js';
import {drawPhotoMount,nearest} from './layout.js';
import {sceneOf} from '../scenes.js';

// Allow for the metal rim, the clasp and a complete swing even at the edges.
const width=900,height=600,clearance=14;
const frame=count=>({x:0,y:0,w:width,h:height,radii:count<4?[54,68,82]:[45,56,66]});
const unit=n=>Math.round(n*1000);
const levelAt=(card,i)=>card.mounts?.[i]?.[2]??1;
const xAt=(card,i)=>card.pins?.[i]?.[0];
const layouts=new WeakMap();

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
export function gripPendant(card,photos,index,mount){
  const pins=pendantPins(card,photos).map(([x,y])=>[Math.round(x+mount.x*1000),Math.round(y+mount.y*1500)]);
  const base={...card,pins};
  const [x,y]=pins[index];
  return (dx,dy)=>movePendant(base,photos,index,x/1000+dx,y/1000+dy*1.5);
}

export function pendantPoses(card,photos,t=0){
  const gain=card.motion==='still'?0:card.motion==='soft'?.42:1;
  return layout(card,photos.length).map(({x,y,radius},i)=>{
    const phase=t*(1.52+i*.047)+i*1.83;
    const angle=gain?(Math.sin(phase)*.046+Math.sin(phase*.67)*.017)*gain:0;
    const size=(radius-clearance)*(.91+.09*y/height);
    const flat=1-.045*Math.abs(2*x/width-1)-gain*.025*Math.sin(.73*phase)**2;
    // Rotate about the clasp. Drawing and hit testing share this projection.
    return {x:x-(size+8)*Math.sin(angle),y:y+(size+8)*(Math.cos(angle)-1),radius:size,angle,flat};
  });
}

export function drawPendants(p,card,photos,t,starlit=false,poses=pendantPoses(card,photos,t)){
  const {ctx,w}=p;
  ctx.save();ctx.globalAlpha=1;ctx.scale(w/width,1);
  poses.forEach(({x,y,radius,angle,flat},i)=>{
    ctx.save();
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
        ctx.globalAlpha=shimmer*.92;
        ctx.drawImage(glimmer(),(radius+2)*u-19,(radius+2)*v-19,38,38);
      }
    }
    ctx.restore();
  });
  ctx.restore();
}

export function hitPendant(card,photos,t,x,y,padding=0){
  if(x<0||x>1||y<0||y>1)return -1;
  let hit=-1,best=Infinity;
  for(const [i,p] of pendantPoses(card,photos,t).entries()){
    const dx=x*width-p.x,dy=y*height-p.y,cos=Math.cos(p.angle),sin=Math.sin(p.angle);
    const local=Math.hypot((dx*cos+dy*sin)/p.flat,dy*cos-dx*sin);
    if(local<=p.radius+7)return i;
    const distance=Math.hypot(dx,dy);
    if(distance<best&&distance<=padding*width){hit=i;best=distance;}
  }
  return hit;
}
