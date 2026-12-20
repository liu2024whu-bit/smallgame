import {pointerSession} from './pointer.js';
import {animatePressHandle,readPressStroke,setPressStroke} from '../../services/press-handle.js';
import {bindPrintTray} from './print-tray.js';

export function bindPress(root,progress,move){
 const field=root.querySelector('.press-case');if(!field||!progress.opened)return ()=>{};
 const tray=bindPrintTray(root,'paper',progress,move);
 const arm=field.querySelector('.press-arm');
 const dispose=pointerSession(root,{
  pick(event){const handle=event.target.closest('[data-press-handle]');return handle&&!handle.disabled?{source:handle}:null;},
  start(g){g.distance=Math.max(40,field.getBoundingClientRect().height*.18);setPressStroke(arm,readPressStroke(arm));},
  move(g,event){setPressStroke(arm,Math.max(0,Math.min(1,(event.clientY-g.y)/g.distance)));},
  end(g,event,cancelled){
   if(!cancelled&&event.clientY-g.y>=g.distance*.55)move({type:'print'});
  },
  clear(){
   if(arm?.isConnected){const stroke=readPressStroke(arm);if(stroke)animatePressHandle(arm,[[0,stroke],[1,0]],210);}
  }
 });
 return ()=>{tray();dispose();};
}
