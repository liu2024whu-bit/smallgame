import {materials,landscape} from './print.js';
import {renderSky} from './draw.js';
import {imageAt} from '../photos.js';
import {occasion} from '../catalog.js';
import {departure,reframe,travel} from './passage.js';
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
  let chosen,paint,props,slow=cadence(),request;
  // Hold one small, flattened print while its neighbour is being prepared.
  // Only public calendar art reaches these canvases, never a letter or photo.
  const turn=page.querySelector('#book-turn'),air=page.querySelector('#book-light');
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  let fade,back;
  function release(){
    fade?.cancel();fade=null;
    turn.hidden=true;
    turn.width=turn.height=1;
  }
  function dissolve(duration,from=1){
    fade?.cancel();
    const current=fade=turn.animate([{opacity:from},{opacity:0}],{duration,easing:'ease-out',fill:'forwards'});
    current.onfinish=()=>{if(current===fade)release();};
  }
  function retain(){
    if(!turn.animate||still.matches){release();return;}
    if(!props||!page.hasAttribute('data-ready'))return;
    const ratio=Math.min(1,1440/Math.max(paper.width,paper.height));
    turn.width=Math.round(paper.width*ratio);turn.height=Math.round(paper.height*ratio);
    const ctx=turn.getContext('2d');
    for(const layer of [paper,air])ctx.drawImage(layer,0,0,turn.width,turn.height);
    turn.hidden=false;
    // Slow connections must still reveal the new miniature.
    dissolve(680);
  }
  function ready(){
    page.dataset.ready='';
    if(!turn.hidden&&fade){
      const from=Number(getComputedStyle(turn).opacity);
      if(from>.04&&!still.matches)dissolve(350,from);
      else release();
    }
  }
  function clear(){
    back=request=chosen=paint=props=null;release();
    paper.width=paper.height=1;
    delete page.dataset.ready;
  }
  function open(card,scene){
    back=scene;
    retain();
    const choice=chosen=card.id,token=request={};
    paint=props=null;slow=cadence();
    delete page.dataset.ready;
    if(back){
      paint=back.paint;
      if(!still.matches)page.querySelector('.calendar')?.animate?.(
        [{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
        {duration:450,delay:85,easing:'ease-out',fill:'backwards'});
      redraw();return;
    }
    const special=occasion(choice).chapter;
    const load=special?imageAt('assets/seasons/proofs/scene-'+choice+'.webp').catch(()=>null):materials(card);
    load.then(stock=>{
      if(request!==token)return;
      if(!stock){release();return;}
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
    if(back||!props||w!==paper.width||h!==paper.height){
      const target=viewFor(w,h),first=!props;
      const progress=back&&!quiet?(time-back.at)/.62:1;
      const view=progress<1?travel(card.id,w,h,reframe(w,back.shot),target,progress):target;
      if(view===target)back=null;
      if(paper.width!==w||paper.height!==h){paper.width=w;paper.height=h;}
      props=landscape(paper.getContext('2d'),w,h,card,paint,view);
      if(first)ready();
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
      ready();
    }
  }
  // Store coordinates in CSS-independent fractions. Both canvases can
  // change resolution as the calendar slides out of the way.
  function take(id,time,windowHeight){
    if(!props?.view||id!==chosen||!paint?.art||!paint.painted||!windowHeight)return null;
    return {id,paint,time:time+3.6,shot:departure(id,paper.width,paper.height,props.view)};
  }
  return {open,clear,draw,festive,take};
}
