import {sceneAspect} from '../data/display.js';
import {icon} from '../ui/dom.js';
import {pointerSession} from '../ui/interactions/pointer.js';

export function roomCameraBounds(width,height,ratio){
  // Keep a real change of scale even if the phone already fits the artwork.
  const paintingHeight=Math.max(height,width/ratio,Math.min(height,width/ratio)*1.65);
  return {width:paintingHeight*ratio,height:paintingHeight,x:(paintingHeight*ratio-width)/2,y:(paintingHeight-height)/2};
}
// Preserve the viewed point within the painting when rotating a phone.
export function panAfterResize(pan,before,after){
  if(!before)return [0,0];
  return [pan[0]*after.width/before.width,pan[1]*after.height/before.height];
}
const bound=(n,limit)=>Math.max(-limit,Math.min(limit,n));

export function roomSwipe(dx,dy,width){
  const threshold=Math.max(46,Math.min(85,width*.11));
  return Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.65?-Math.sign(dx):0;
}

export function createRoomCamera(root,getState,turn){
  const shell=root.querySelector('.game-shell'),frame=root.querySelector('.game-frame'),stage=root.querySelector('.room-stage');
  const media=matchMedia('(any-pointer:coarse)'),button=document.createElement('button');
  button.className='room-camera-toggle quiet-button';button.type='button';button.dataset.roomCamera='';button.setAttribute('aria-pressed','false');
  button.dataset.buttonTaps='';
  shell.querySelector('.room-nav').append(button);
  let close=false,scene='',pan=[0,0],bounds;
  const eligible=()=>media.matches&&innerWidth<=1200;
  function draw(){
    if(!bounds)return;
    pan=[bound(pan[0],bounds.x),bound(pan[1],bounds.y)];
    const dpr=window.devicePixelRatio||1;
    stage.style.translate=pan.map(n=>Math.round(n*dpr)/dpr+'px').join(' ');
  }
  function fit(){
    const next=getState().scene;if(next!==scene){scene=next;pan=[0,0];}
    if(!eligible())close=false;
    button.hidden=!eligible();shell.dataset.roomClose=String(close);
    button.setAttribute('aria-pressed',String(close));button.innerHTML=icon(close?'zoom-out':'zoom-in')+(close?'看全屋':'近看');
    frame.style.touchAction=close?'none':'';frame.tabIndex=close?0:-1;
    if(!close){for(const key of ['width','height','translate'])stage.style.removeProperty(key);bounds=null;return;}
    const {width,height}=frame.getBoundingClientRect();if(!width||!height)return;
    const nextBounds=roomCameraBounds(width,height,sceneAspect(scene));
    pan=panAfterResize(pan,bounds,nextBounds);bounds=nextBounds;
    stage.style.width=bounds.width+'px';stage.style.height=bounds.height+'px';draw();
  }
  button.addEventListener('click',()=>{close=!close;pan=[0,0];fit();});
  pointerSession(root,{
    pick(event){
      if(!event.target.closest('.game-frame')||event.target.closest('.room-loading'))return null;
      if(!close){
        return turn&&event.pointerType==='touch'&&!event.target.closest('[data-inventory-drag]')
          ?{swipe:true,scene:getState().scene}:null;
      }
      return {start:[...pan]};
    },
    move(g,event){if(g.swipe)return;pan=[g.start[0]+event.clientX-g.x,g.start[1]+event.clientY-g.y];draw();},
    end(g,event,cancelled){
      if(g.swipe){
        if(cancelled||close||g.scene!==getState().scene||root.querySelector('dialog[open]'))return;
        const direction=roomSwipe(event.clientX-g.x,event.clientY-g.y,frame.clientWidth);
        if(direction)turn(direction);
      }else if(!cancelled){pan=[g.start[0]+event.clientX-g.x,g.start[1]+event.clientY-g.y];draw();}
      else if(g.viewportWidth===innerWidth&&g.viewportHeight===innerHeight){pan=g.start;draw();}
    },
  });
  root.addEventListener('keydown',event=>{
    if(!close||event.target!==frame||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();const shift={ArrowLeft:[55,0],ArrowRight:[-55,0],ArrowUp:[0,55],ArrowDown:[0,-55]}[event.key];
    pan=pan.map((v,i)=>v+shift[i]);draw();
  });
  const size=new ResizeObserver(fit);size.observe(frame);
  new MutationObserver(fit).observe(stage,{childList:true});media.addEventListener('change',fit);fit();
  return {fit};
}
