import {motionAllowed} from './motion/shared.js';

export function capturePickup(source){
 const art=source?.querySelector('.item-art');if(!art)return null;
 const box=art.getBoundingClientRect();if(!box.width||!box.height)return null;
 return {html:art.outerHTML,x:box.x,y:box.y,width:box.width,height:box.height};
}
export function playPickup(root,from,destination=null){
 if(!from||!motionAllowed())return;
 const target=destination??root.querySelector('.tools-fold summary')??root.querySelector('.dialog-header h2');
 if(!target)return;
 const to=target.getBoundingClientRect(),ghost=document.createElement('span');
 ghost.className='pickup-flight';ghost.setAttribute('aria-hidden','true');ghost.innerHTML=from.html;
 const width=Math.min(100,from.width),height=from.height*width/from.width;
 const x=from.x+from.width/2-width/2,y=from.y+from.height/2-height/2,dx=to.x+to.width/2-x-width/2,dy=to.y+to.height/2-y-height/2;
 ghost.style.cssText=`left:${x}px;top:${y}px;width:${width}px;height:${height}px;`;
 root.append(ghost);
 if(destination){
   const scale=Math.min(to.width/width,to.height/height);
   const path=[
    {translate:'0 0',opacity:1},
    {translate:`${dx*.38}px ${dy*.24-28}px`,scale:1.12,rotate:'-6deg',offset:.40},
    {translate:`${dx}px ${dy}px`,scale,opacity:.95}
   ];
   const timing={duration:420,easing:'cubic-bezier(.27,.65,.32,1)'};
   const flight=ghost.animate(path,timing);
   destination.animate([{opacity:0},{opacity:0,offset:.78},{opacity:1}],timing);
   flight.finished.catch(()=>{}).finally(()=>ghost.remove());
   return;
 }
 const movement=ghost.animate([{translate:'0 0',scale:1,opacity:.95},{translate:`${dx*.55}px ${dy*.55-25}px`,scale:.7,opacity:.8},{translate:`${dx}px ${dy}px`,scale:.2,opacity:0}],{duration:490,easing:'cubic-bezier(.22,.75,.3,1)',fill:'forwards'});
 movement.finished.catch(()=>{}).finally(()=>ghost.remove());
}
