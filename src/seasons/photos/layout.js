import {glass,photoSpan} from '../../christmas/lockets.js';

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const gap=18;
const unit=(n,span)=>Math.round(1000*n/span);

// Place centres on the same thousandth grid that travels with the letter.
// At each x, the closest legal y is either the requested y, or just outside
// one of the other mounts. Try the nearest columns first and stop early.
export function nearest(area,[u,v,level],others){
  const {w,h,radii}=area,radius=radii[level];
  const mx=Math.ceil(radius*1000/w),my=Math.ceil(radius*1000/h);
  const cx=clamp(u,mx,1000-mx),cy=clamp(v,my,1000-my);
  let best=Infinity,pose;
  function test(i,j){
    if(j<my||j>1000-my)return;
    const distance=((i-cx)*w)**2+((j-cy)*h)**2;
    if(distance>=best)return;
    const x=area.x+i*w/1000,y=area.y+j*h/1000;
    if(others.some(p=>(x-p.x)**2+(y-p.y)**2<(radius+p.radius+gap)**2))return;
    best=distance;pose={x,y,radius,mount:[i,j,level]};
  }
  function column(i){
    if(i<mx||i>1000-mx)return;
    test(i,cy);
    if(!best)return;
    for(const p of others){
      const span=(radius+p.radius+gap)**2-(area.x+i*w/1000-p.x)**2;
      if(span<=0)continue;
      const dy=Math.sqrt(span)*1000/h;
      test(i,Math.ceil(p.mount[1]+dy));
      test(i,Math.floor(p.mount[1]-dy));
    }
  }
  column(cx);
  for(let d=1;d<=1000-2*mx&&(d*w)**2<best;d++){
    column(cx-d);column(cx+d);
  }
  return pose;
}

export function arrangePhotos(layout,card,count){
  const {width,pictures}=layout;
  if(!count||!pictures.length)return layout;
  const first=pictures[0],last=pictures.at(-1),r=first.radius;
  const inset=layout.margin-14,top=first.y-r,twoRows=first.y!==last.y;
  const area={x:inset,y:top,w:width-2*inset,h:twoRows?354:248,radii:[Math.round(.74*r),r,Math.round(1.22*r)]};
  const spacing=area.radii[2]*2+22;
  const defaults=pictures.map(({x,y})=>[
    500+unit((x-width/2)*spacing/(r*2+37),area.w),
    500+unit((y-(first.y+last.y)/2)*spacing/(r*2+27),area.h),1,
  ]);
  const placed=[];
  for(const [i,base] of defaults.entries()){
    const pose=nearest(area,card.mounts?.[i]??base,placed);
    if(!pose)break;
    placed.push(pose);
  }
  // A dense arrangement can run out of space after changing paper or size.
  // This centred grid fits even six large photographs; keep each size.
  if(placed.length!==pictures.length){
    placed.length=0;
    defaults.forEach(([u,v],i)=>placed.push(nearest(area,[u,v,card.mounts?.[i]?.[2]??1],[])));
  }
  const height=Math.max(layout.height,Math.ceil(top+area.h+layout.height-last.y-r-20));
  return {...layout,height,photoArea:area,pictures:placed};
}

// Drag only this picture. Other placements remain fixed even when a pointer
// crosses directly over a neighbour. On enlargement a full reflow may be needed.
export function movePhoto(layout,index,x,y,level){
  const {photoArea:area,pictures}=layout;
  const request=[unit(x-area.x,area.w),unit(y-area.y,area.h),level].map(n=>clamp(n,0,1000));
  const pose=nearest(area,request,pictures.filter((_,i)=>i!==index));
  return pictures.map((p,i)=>i===index?pose?.mount??request:p.mount);
}

// The JPEG and WebP encoders mask the corners outside the same round aperture.
export function visibleCrop({x,y,side},view={x:0,y:0,zoom:1}){
  const half=side*glass/photoSpan,edge=2*half/view.zoom;
  return {x:x+side/2+view.x*half-edge/2,y:y+side/2+view.y*half-edge/2,side:edge};
}

export function drawPhotoMount(ctx,{x,y,radius:r},crop,card){
  const night=card.paper==='indigo',rose=card.paper==='blossom';
  const circle=radius=>{ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);};
  const scale=ctx.getTransform().a;
  ctx.save();
  const edge=ctx.createLinearGradient(x-r,y-r,x+r,y+r);
  edge.addColorStop(0,night?'#ffedbe':'#fffdf4');
  edge.addColorStop(.48,night?'#c79456':rose?'#dfb09d':'#d5b992');
  edge.addColorStop(.75,'#fff0cd');
  edge.addColorStop(1,night?'#a87045':'#c59b73');
  ctx.fillStyle=edge;ctx.shadowColor=night?'#0008179c':'#59321755';
  ctx.shadowBlur=5*scale;ctx.shadowOffsetY=3*scale;
  circle(r+7);ctx.fill();
  ctx.shadowColor='transparent';
  ctx.fillStyle=night?'#263b4d':rose?'#fff3eb':'#fffae9';
  circle(r+5);ctx.fill();
  ctx.strokeStyle=night?'#ffda92b0':'#9a673d91';ctx.lineWidth=1.5;
  circle(r+.7);ctx.stroke();
  circle(r);ctx.clip();
  const frame=visibleCrop(crop);
  ctx.drawImage(crop.photo,frame.x,frame.y,frame.side,frame.side,x-r,y-r,2*r,2*r);
  ctx.restore();
}
