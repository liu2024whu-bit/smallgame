import {announce} from '../dom.js';
import {bindReorder} from './reorder.js';

// Both trays insert a lifted piece at the selected slot and slide the
// neighbours along. A pointer drag and a pair of taps have the same result.
export function bindPrintTray(root,id,progress,move){
 const back=id==='paperBack';
 const selector=back?'.back-stamp[role="slider"]':'.operation-piece[data-plate]';
 if(!root.querySelector(selector))return ()=>{};
 const name=back?'木印':'版片';
 const position=piece=>progress.order.indexOf(Number(back?piece.dataset.backStamp:piece.dataset.plate));
 const put=(from,to)=>{
  if(from!==to&&move({type:'reorder',from,to}))announce(name+'移到了第'+(to+1)+'格。');
 };
 const controller=new AbortController();
 let held=null;
 const release=()=>{
  if(!held)return;
  held.classList.remove('press-lifted');
  held.removeAttribute('aria-describedby');
  held=null;
 };
 const select=plate=>{
  const from=held?position(held):-1;
  const to=position(plate);
  release();
  if(from===to)return;
  if(from>=0){
   put(from,to);
   return;
  }
  held=plate;held.classList.add('press-lifted');
  if(!back)held.setAttribute('aria-describedby','press-picked');
  announce(name+'拿起来了，再点一格就能放下。');
 };
 root.addEventListener('click',event=>{
  if(Date.now()<Number(root.dataset.suppressUntil??0))return;
  const plate=event.target.closest(selector);
  if(plate&&plate.getAttribute('aria-disabled')!=='true')select(plate);
  else release();
 },{signal:controller.signal});
 const reorder=bindReorder(root,id,move,release);

 const keyboard=event=>{
  const plate=event.target.closest(selector);if(event.ctrlKey||event.metaKey||event.altKey||!plate||plate.getAttribute('aria-disabled')==='true')return;
  if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();if(!event.repeat)select(plate);return;}
  if(event.key==='Escape'&&held){event.preventDefault();event.stopPropagation();release();return;}
  const from=position(plate);
  const change={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
  const last=progress.order.length-1;
  const to=event.key==='Home'?0:event.key==='End'?last:change===undefined?null:Math.max(0,Math.min(last,from+change));
  if(to===null)return;event.preventDefault();release();
  put(from,to);
 };
 root.addEventListener('keydown',keyboard,{signal:controller.signal});
 return ()=>{release();reorder();controller.abort();};
}
