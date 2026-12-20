import {MAZE_SIZE,MAZE_CENTER as center,MAZE_RADII as radii,MAZE_BOUNDARIES as bounds,MAZE_ARCS as arcs,MAZE_INNER_PORTS as inner,MAZE_OUTER_PORTS as outer,MAZE_GROOVE_WIDTH,MAZE_SEAM,mazeAngle,mazePolar,MAZE_MARKS,mazePoint} from '../data/maze-apparatus.js';

const surface=(size=MAZE_SIZE)=>{const c=document.createElement('canvas');c.width=c.height=size;return c;};
function annulus(ctx,out,inside){ctx.beginPath();ctx.arc(...center,out,0,Math.PI*2);ctx.arc(...center,inside,0,Math.PI*2,true);ctx.clip('evenodd');}
function grooves(ctx,index){
 ctx.beginPath();
 for(const[a,b]of arcs[index]){ctx.moveTo(...mazePolar(radii[index],a));ctx.arc(...center,radii[index],mazeAngle(a),mazeAngle(b));}
 for(const n of outer[index]){ctx.moveTo(...mazePolar(radii[index],n));ctx.lineTo(...mazePolar(bounds[index]+2,n));}
 for(const n of inner[index]){ctx.moveTo(...mazePolar(radii[index],n));ctx.lineTo(...mazePolar(bounds[index+1]-2,n));}
}

// Cut once in local coordinates. Two tinted copies are projected with a fixed
// vertical offset so the bevel still faces the same window as the wood turns.
function ringLayers(wood,index){
 const radius=bounds[index]+10;
 const face=surface(radius*2),ctx=face.getContext('2d');
 ctx.drawImage(wood,radius-center[0],radius-center[1]);
 ctx.translate(radius-center[0],radius-center[1]);
 ctx.globalCompositeOperation='destination-out';
 grooves(ctx,index);
 ctx.lineWidth=MAZE_GROOVE_WIDTH;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 function shade(ink){
  const layer=surface(radius*2),brush=layer.getContext('2d');
  brush.drawImage(face,0,0);brush.globalCompositeOperation='source-atop';
  brush.fillStyle=ink;brush.globalAlpha=.66;brush.fillRect(0,0,radius*2,radius*2);
  return layer;
 }
 const dark=shade('#49301d'),light=shade('#f5dfba');
 return (out,turn)=>{
  out.save();

  const angle=turn*Math.PI/3,c=Math.cos(angle),s=Math.sin(angle);
  out.translate(...center);
  for(const [plate,y]of [[dark,8],[light,-3],[face,0]]){
   out.save();
   out.transform(c,s,-s,c,0,y);out.drawImage(plate,-radius,-radius);
   out.restore();
  }
  out.restore();
 };
}

export function createMazePainting({wood,parts,markers}){
 const floor=surface(),ctx=floor.getContext('2d');
 ctx.drawImage(wood,0,0);
 ctx.save();
 ctx.beginPath();ctx.arc(...center,451,0,Math.PI*2);ctx.clip();
 ctx.globalCompositeOperation='multiply';ctx.fillStyle='#906a43';ctx.fillRect(0,0,MAZE_SIZE,MAZE_SIZE);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.2;
 ctx.drawImage(parts,790,750,640,130,177,150,900,900);
 ctx.restore();
 ctx.beginPath();ctx.moveTo(...mazePolar(470,0));ctx.lineTo(...mazePolar(449,0));
 ctx.lineWidth=MAZE_GROOVE_WIDTH;ctx.lineCap='round';ctx.strokeStyle='#806044';
 ctx.shadowColor='#49362180';ctx.shadowBlur=3;ctx.shadowOffsetY=-2;ctx.stroke();
 const rings=radii.map((_,i)=>ringLayers(wood,i));
 const previous=new WeakMap();
 return {paint(out,turns,visited=[]){
  const size=out.canvas.width,scale=size/MAZE_SIZE,old=previous.get(out);
  const last=old?.size===size?old:null;
  out.setTransform(scale,0,0,scale,0,0);
  out.imageSmoothingQuality='medium';
  if(!last)out.drawImage(floor,0,0);
  for(const [index,paint]of rings.entries()){
   const star=MAZE_MARKS.find(n=>Math.floor(n/6)===index);
   const lit=star!==undefined&&visited.includes(star);
   if(last?.turns[index]===turns[index]&&(!star||last.visited.includes(star)===lit))continue;
   out.save();
   annulus(out,bounds[index]-MAZE_SEAM,bounds[index+1]+MAZE_SEAM);
   if(last)out.drawImage(floor,0,0);
   if(star){
    const [x,y]=mazePoint(star);
    out.imageSmoothingQuality='high';
    if(!lit)out.drawImage(markers,922,368,323,305,x-19,y-18,38,36);
    out.globalAlpha=lit?1:.7;
    out.drawImage(markers,1378,368,320,305,x-19,y-18,38,36);
    out.globalAlpha=1;
    out.imageSmoothingQuality='medium';
   }
   paint(out,turns[index]);out.restore();
  }
  previous.set(out,{size,turns:[...turns],visited:[...visited]});
 }};
}
