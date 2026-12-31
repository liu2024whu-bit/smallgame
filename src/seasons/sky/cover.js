import {materials,landscape} from './print.js';
import {renderSky} from './draw.js';
import {imageAt} from '../photos.js';
import {occasion} from '../catalog.js';
import {cadence} from './budget.js';

// Leave space at the foot of the landscape for the illuminated calendar.
// The dormant room and the book share a frame scheduler, never two loops.
export function coverFrame(w,h,tall=w<=h*1.1){
  return {tall,x:w*(tall?.5:.691),y:h*(tall?.672:.525),
    size:tall?Math.min(w*.94,h*.582):Math.min(w*.52,h*.894)};
}
function winter(ctx,w,h,{x,y,size,tall},image){
  ctx.fillStyle='#11213c';ctx.fillRect(0,0,w,h);
  if(!image)return;
  const dh=Math.max(size,tall?h*.582:h*.924),dw=dh*1.5,dx=x-dw/2,dy=y-dh/2;
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,dx,dy,dw,dh);
  // Dissolve the outer sky into the dark part of the page, with the clock,
  // tree or lantern still in the exact proportion of its native painting.
  const fade=(a,b,horizontal)=>{
    const grad=horizontal?ctx.createLinearGradient(a,0,b,0):ctx.createLinearGradient(0,a,0,b);
    grad.addColorStop(0,'#11213c');grad.addColorStop(1,'#11213c00');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  };
  if(dy>0)fade(dy+2,dy+dh*(tall?.09:.054),false);
  if(dx>0)fade(dx+2,dx+dw*.215,true);
  if(dx+dw<w)fade(dx+dw-2,dx+dw*.831,true);
  if(dy+dh<h)fade(dy+dh-2,dy+dh*.932,false);
}
export function createCover(page,paper,redraw){
  let chosen,paint,props,slow=cadence();
  function clear(){
    chosen=paint=props=null;
    paper.width=paper.height=1;
    delete page.dataset.ready;
  }
  function open(card){
    const choice=chosen=card.id;
    paint=props=null;slow=cadence();
    delete page.dataset.ready;
    const special=occasion(choice).chapter;
    const load=special?imageAt('assets/seasons/proofs/scene-'+choice+'.webp').catch(()=>null):materials(card);
    load.then(stock=>{
      if(chosen!==choice)return;
      paint=stock;redraw();
    });
  }
  const viewFor=(w,h)=>coverFrame(w,h,matchMedia('(max-aspect-ratio:11/10)').matches);
  function draw(overlay,card,time,atlas,small,quiet){
    const {width:w,height:h}=overlay;
    if(!w||!h)return;
    const ctx=overlay.getContext('2d');
    ctx.clearRect(0,0,w,h);
    if(!paint||card.id!==chosen)return;
    if(!props||w!==paper.width||h!==paper.height){
      const view=viewFor(w,h);
      paper.width=w;paper.height=h;
      props=landscape(paper.getContext('2d'),w,h,card,paint,view);
      page.dataset.ready='';
    }
    renderSky(ctx,w,h,card,3.6+time,{...props,atlas,small,live:true,slow:!quiet&&slow(time),still:quiet});
  }
  function festive(canvas,card){
    if(!paint||card.id!==chosen)return;
    const {width:w,height:h}=canvas;
    if(!props||w!==paper.width||h!==paper.height){
      paper.width=w;paper.height=h;
      props=viewFor(w,h);
      winter(paper.getContext('2d'),w,h,props,paint);
      page.dataset.ready='';
    }
  }
  // Store coordinates in CSS-independent fractions. Both canvases can
  // change resolution as the calendar slides out of the way.
  function take(id,time,windowHeight){
    if(!props?.view||id!==chosen||!paint?.art||!paint.painted||!windowHeight)return null;
    const {x,y,size,tall}=props.view;
    const height=paper.clientHeight/windowHeight;
    return {id,paint,time:time+3.6,x:x/paper.width,y:y/paper.height*height,
      span:size/paper.width,tall};
  }
  return {open,clear,draw,festive,take};
}
