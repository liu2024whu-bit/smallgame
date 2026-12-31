import {framesFor} from './plates.js';
import {pieces} from './marionette.js';

// Use the actual painted object on the button. The butterfly's two halves
// share a single cell boundary and must be printed together.
export function paintToken(canvas,id,paint){
  const subject=pieces(id,2,-1,0).reduce((a,b)=>a.width>b.width?a:b);
  const [x,y,w,h]=framesFor(id)[id==='ordinary'?0:subject.cell];
  const width=id==='ordinary'?2*w:w;
  const edge=canvas.width,scale=edge/Math.max(width,h);
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,edge,edge);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(paint,x,y,width,h,(edge-width*scale)/2,(edge-h*scale)/2,width*scale,h*scale);
  canvas.hidden=false;
}
