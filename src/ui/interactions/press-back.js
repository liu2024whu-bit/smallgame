import {bindPrintTray} from './print-tray.js';
import {pointerSession} from './pointer.js';
import {paperBackFits} from '../../puzzles/paper-back.js';
import {motionAllowed} from '../../services/motion/shared.js';

export const floorPose=amount=>`translateY(${-Math.max(0,Math.min(1,amount))*100}%)`;
export function bindPressBack(root,p,{move}){
 const world=root.querySelector('.back-world');if(!world)return ()=>{};
 const controller=new AbortController();
 world.addEventListener('pointerdown',event=>{if(event.target.closest('[data-back-stamp],[data-back-slide]'))world.getAnimations({subtree:true}).forEach(a=>a.finish());},{signal:controller.signal});
 const tray=p.opened?()=>{}:bindPrintTray(root,'paperBack',p,move);
 const floor=world.querySelector('[data-back-floor]');let preview=null,committing=false;
 const stop=pointerSession(root,{
  sampleRelease:true,
  pick(event){const source=event.target.closest('[data-back-slide]');return source&&!source.disabled?{source}:null;},
  start(g){floor.getAnimations().forEach(a=>a.finish());g.distance=Math.max(42,floor.getBoundingClientRect().width*.23);g.free=paperBackFits(p.order);},
  move(g,event){g.amount=Math.max(0,Math.min(1,(g.y-event.clientY)/g.distance));preview=g.amount*(g.free?1:.07);floor.style.transform=floorPose(preview);},
  end(g,_,cancelled){if(!cancelled&&g.amount>=.55){committing=true;if(!move({type:'submit'}))committing=false;}},
  clear(){if(committing||!floor.isConnected)return;const from=getComputedStyle(floor).transform;floor.style.transform=floorPose(Number(p.opened));if(preview!==null&&motionAllowed())floor.animate([{transform:from},{transform:floor.style.transform}],{duration:220,easing:'ease-out'});preview=null;},
 });
 return ()=>{stop();tray();controller.abort();};
}
export function preparePressBackMove(root,move,arrival){
 const world=root.querySelector('.back-world');
 if(world&&move.type==='fit'&&arrival)world.dataset.backArrival=JSON.stringify(arrival);
}
