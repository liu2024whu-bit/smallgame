import {pointerSession} from './pointer.js';
import {animatePressHandle,readPressStroke,setPressStroke} from '../../services/press-handle.js';
import {announce} from '../dom.js';
import {bindReorder} from './reorder.js';

export function bindPress(root,progress,move){
 const field=root.querySelector('.press-case');if(!field||!progress.opened)return ()=>{};
 const controller=new AbortController();
 // A second tap inserts the first plate into that slot, just like a drag.
 let held=null;
 const release=()=>{
  if(!held)return;
  held.classList.remove('press-lifted');
  held.removeAttribute('aria-describedby');
  held=null;
 };
 const select=plate=>{
  const from=held?progress.order.indexOf(Number(held.dataset.plate)):-1;
  const to=progress.order.indexOf(Number(plate.dataset.plate));
  release();
  if(from===to)return;
  if(from>=0){
   if(move({type:'reorder',from,to}))announce(PRESS_POSITION(to));
   return;
  }
  held=plate;held.classList.add('press-lifted');
  held.setAttribute('aria-describedby','press-picked');
  announce('版片拿起来了，再点一格就能放下。');
 };
 root.addEventListener('click',event=>{
  if(Date.now()<Number(root.dataset.suppressUntil??0))return;
  const plate=event.target.closest('.operation-piece[data-plate]');
  if(plate&&plate.getAttribute('aria-disabled')!=='true')select(plate);
  else release();
 },{signal:controller.signal});
 const reorder=bindReorder(root,'paper',move,release);

 const keyboard=event=>{
  const plate=event.target.closest('[data-plate]');if(!plate||plate.getAttribute('aria-disabled')==='true')return;
  if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();if(!event.repeat)select(plate);return;}
  if(event.key==='Escape'&&held){event.preventDefault();event.stopPropagation();release();return;}
  const from=progress.order.indexOf(Number(plate.dataset.plate));
  const change={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
  const to=event.key==='Home'?0:event.key==='End'?2:change===undefined?null:Math.max(0,Math.min(2,from+change));
  if(to===null)return;event.preventDefault();release();
  if(move({type:'reorder',from,to}))announce(PRESS_POSITION(to));
 };
 root.addEventListener('keydown',keyboard,{signal:controller.signal});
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
 return ()=>{release();reorder();dispose();controller.abort();};
}
const PRESS_POSITION=to=>'版片移到了第'+(to+1)+'格。';
