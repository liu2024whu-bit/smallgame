import {pointerSession,dragGhost} from './pointer.js';
import {CHOCOLATE_SPOTS,CHOCOLATE_CUPS,CHOCOLATE_DRAWER,CHOCOLATE_DRAWER_TRAVEL,chocolatePresentation,chocolateCamera,chocolateLatch} from '../../data/chocolate.js';
import {chocolateFits} from '../../puzzles/chocolate.js';
import {chocolateDrop,chocolateTransfer} from './chocolate-places.js';
import {motionAllowed,ease} from '../../services/motion/shared.js';

export function bindChocolate(root,p,{move,changeView,view={},solved}){
 const world=root.querySelector('.choc-world'),model=world?.querySelector('[data-choc-model]');if(!model)return ()=>{};
 const slots=[...model.querySelectorAll('[data-choc-slot]')],abort=new AbortController(),{signal}=abort;
 const pose=chocolatePresentation(p,view,solved),busy=()=>!!model.dataset.chocBusy;
 const near=chocolateCamera(view)==='paper',fit=chocolateFits(p.places),rest=chocolateLatch(fit);
 const drawerBody=model.querySelector('.choc-drawer-body'),drawerGrip=model.querySelector('[data-choc-drawer]'),status=root.querySelector('.choc-quiet-status');
 const local=(x,y)=>{const box=world.getBoundingClientRect(),scale=box.width/1536;return [(x-box.left)/scale,(y-box.top)/scale];};
 const canMove=()=>!busy()&&!solved&&pose.opened;
 let held=-1;
 function clear(){
  held=-1;
  status.textContent='';
  for(const s of slots){s.classList.remove('choc-picked','choc-drop-ready');s.removeAttribute('aria-pressed');}
 }
 function select(piece){
  clear();held=piece;
  const source=slots[p.places[piece]];
  source.classList.add('choc-picked');source.setAttribute('aria-pressed','true');
 }
 function place(piece,to,focus=to){
  if(!move({type:'place',piece,to}))return;
  queueMicrotask(()=>{
   const field=root.querySelector('[data-choc-model]'),target=field?.querySelector(`[data-choc-slot="${focus}"]`);if(!target)return;
   field.querySelectorAll('[data-choc-slot]').forEach(s=>s.tabIndex=s===target?0:-1);
   const restore=()=>target.isConnected&&target.focus({preventScroll:true});
   if(field.dataset.chocBusy)field.addEventListener('choc-settled',restore,{once:true});else restore();
  });
 }
 function activate(slot){
  if(!canMove())return;
  if(near){
   const step=chocolateTransfer(p.places,slot);
   if(step)place(step.piece,step.to,slot);
   return;
  }
  const piece=p.places.indexOf(slot);
  if(piece===held)clear();
  else if(piece>=0)select(piece);
  else if(held>=0)place(held,slot);
 }
 function drawerPosition(offset){
  drawerBody.style.transform=`translateY(${offset-CHOCOLATE_DRAWER_TRAVEL}px)`;
  drawerGrip.style.top=CHOCOLATE_DRAWER[1]+23+offset+'px';
 }
 function returnDrawer(){
  const transform=getComputedStyle(drawerBody).transform,top=getComputedStyle(drawerGrip).top;
  drawerPosition(rest);
  if(!motionAllowed())return;
  drawerBody.animate([{transform},{transform:drawerBody.style.transform}],{duration:200,easing:ease});
  drawerGrip.animate([{top},{top:drawerGrip.style.top}],{duration:200,easing:ease});
 }
 function pullDrawer(){
  clear();if(!canMove())return;
  if(fit){move({type:'drawer'});return;}
  status.textContent='拉片还扣着呢。';
  drawerPosition(4);returnDrawer();
 }
 root.addEventListener('click',event=>{
  if(Date.now()<Number(root.dataset.suppressUntil??0)||busy())return;
  const control=event.target.closest('[data-choc-view],[data-choc-lid],[data-choc-drawer],[data-choc-slot]');
  if(!control){
   if(held<0||!world.contains(event.target))return;
   // The whole dish accepts a tap, even in the gaps between slots.
   const to=chocolateDrop(p.places,local(event.clientX,event.clientY));
   if(to!==null)place(held,to);else clear();
   return;
  }
  event.preventDefault();event.stopPropagation();
  if(control.hasAttribute('data-choc-view')){clear();changeView({chocolateView:control.dataset.chocView});}
  else if(control.hasAttribute('data-choc-lid')){clear();if(solved)changeView({chocolateClosed:pose.opened});else move({type:'lid'});}
  else if(control.hasAttribute('data-choc-drawer'))pullDrawer();
  else activate(Number(control.dataset.chocSlot));
 },{signal});
 root.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&held>=0){event.preventDefault();event.stopImmediatePropagation();clear();return;}
  const source=event.target.closest('[data-choc-slot]');if(!source||!canMove()||event.ctrlKey||event.metaKey||event.altKey)return;
  const slot=Number(source.dataset.chocSlot),[x,y]=CHOCOLATE_SPOTS[slot],vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!vector)return;event.preventDefault();event.stopPropagation();
  const points=near?CHOCOLATE_CUPS:CHOCOLATE_SPOTS;
  const choices=points.map(([px,py],i)=>({i,along:(px-x)*vector[0]+(py-y)*vector[1],across:Math.abs((px-x)*vector[1]-(py-y)*vector[0])})).filter(c=>c.along>5).toSorted((a,b)=>(a.along+a.across*5)-(b.along+b.across*5));
  if(!choices.length)return;
  const target=slots[choices[0].i];
  slots.forEach(s=>s.tabIndex=s===target?0:-1);target.focus({preventScroll:true});
 },{signal,capture:true});
 function track(g,event){
  const point=local(event.clientX,event.clientY);
  if(g.drawer){
   g.offset=Math.max(0,Math.min(fit?CHOCOLATE_DRAWER_TRAVEL:4,rest+point[1]-g.start[1]));
   drawerPosition(g.offset);return;
  }
  Object.assign(g.ghost.style,{left:event.clientX-g.grab[0]+'px',top:event.clientY-g.grab[1]+'px'});
  const to=chocolateDrop(p.places,point);
  if(g.to!==to){
   slots[g.to]?.classList.remove('choc-drop-ready');
   slots[to]?.classList.add('choc-drop-ready');
   g.to=to;
  }
  g.source.style.setProperty('--choc-drag-x',g.origin[0]+point[0]-g.start[0]);
  g.source.style.setProperty('--choc-drag-y',g.origin[1]+point[1]-g.start[1]);
 }
 const stop=pointerSession(root,{
  pick(event){
   if(!canMove())return null;
   const grip=event.target.closest('[data-choc-drawer]');
   if(grip&&model.contains(grip))return {source:grip,drawer:true};
   if(near)return null;
   const source=event.target.closest('[data-choc-slot]');
   if(!source||!model.contains(source)||Number(source.dataset.chocPiece)<0)return null;
   return {source,piece:Number(source.dataset.chocPiece)};
  },
  start(g){
   clear();g.start=local(g.x,g.y);if(g.drawer)return;
   const box=g.source.getBoundingClientRect();
   g.grab=[g.x-box.left,g.y-box.top];
   g.origin=CHOCOLATE_SPOTS[Number(g.source.dataset.chocSlot)];
   g.ghost=dragGhost(g.source,'choc-drag-ghost '+(Number(g.source.dataset.chocSlot)>=25?'choc-from-plate':''));
   Object.assign(g.ghost.style,{width:box.width+'px',height:box.height+'px'});
   g.source.classList.add('choc-drag-source');
  },
  move:track,
  end(g,event,cancelled){
   if(!cancelled)track(g,event);
   if(g.drawer){
    const box=world.parentElement.getBoundingClientRect(),inside=event?.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom;
    if(!cancelled&&inside&&fit&&g.offset>CHOCOLATE_DRAWER_TRAVEL/2){pullDrawer();return;}
    returnDrawer();if(!cancelled&&!fit)status.textContent='拉片还扣着呢。';return;
   }
   if(!cancelled&&g.to!=null)place(g.piece,g.to);else g.returnToSource=true;
  },
  clear(g){
   if(!g.dragging||g.drawer)return;
   slots[g.to]?.classList.remove('choc-drop-ready');
   g.source.classList.remove('choc-drag-source');
   g.source.style.removeProperty('--choc-drag-x');g.source.style.removeProperty('--choc-drag-y');
  },
 });
 window.addEventListener('blur',clear,{signal});window.addEventListener('resize',clear,{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();},{signal});
 return ()=>{stop();clear();abort.abort();};
}
