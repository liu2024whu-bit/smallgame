import { pointerSession, dragGhost } from './pointer.js';
import { itemSprite } from '../dom.js';
import { ITEMS } from '../../data/items.js';
import { access } from '../../core/state.js';
import { roomFitting, roomToolTarget, toolFor } from '../../data/tool-uses.js';

// Leave diagonal reaches towards the painting available for using a tool.
const verticalStrip=strip=>strip.scrollHeight>strip.clientHeight&&strip.clientHeight>strip.clientWidth;
export function swipesInventory(strip, pointerType, dx, dy) {
  if(pointerType!=='touch'||!strip)return false;
  if(verticalStrip(strip))
    return Math.abs(dy)>Math.abs(dx)*1.5;
  return strip.scrollWidth>strip.clientWidth&&Math.abs(dx)>Math.abs(dy)*1.5;
}

export function inventoryWheelDistance(strip, event) {
  if (event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY || strip.scrollWidth <= strip.clientWidth) return 0;
  const unit = event.deltaMode === 2 ? strip.clientWidth : event.deltaMode === 1 ? 16 : 1;
  return event.deltaY * unit;
}

function browseItems(event) {
  const strip = event.target.closest('.inventory-items');
  if (!strip) return;
  const distance = inventoryWheelDistance(strip, event);
  if (!distance) return;
  const before = strip.scrollLeft;
  strip.scrollLeft += distance;
  if (strip.scrollLeft !== before) event.preventDefault();
}

export function roomDropTarget(state,spot,item) {
  const place=roomToolTarget(state,spot,item);
  if(place)return place;
  const fitting=roomFitting(state,spot,item);
  return fitting&&access(state,fitting.id).ready?fitting.target:undefined;
}

function dropEnabled(el){
  return (!el.disabled||el.hasAttribute('data-drop-only'))&&!el.closest('[inert],[hidden],[data-inventory-drag]');
}

export function bindInventoryUse(root,{getState,owns,use}) {
  let target;
  const clear=()=>{target?.classList.remove('tool-drop-ready','tool-drop-wrong');target=null;};
  const destination=(element,item)=>element?.classList.contains('hotspot')
    ?roomDropTarget(getState(),element.dataset.id,item):element?.dataset.toolTarget;
  function locate(event,item){
    clear();const candidates=[];
    const hit = document.elementFromPoint(event.clientX,event.clientY);
    if (hit?.closest('[data-inventory-drag]')) return;
    let under=hit?.closest('[data-tool-target],.hotspot');
    // Explicit transparent mounting sockets may overlap at a small scale.
    // Search that declared group only; solid covers still block the drop.
    if(under?.hasAttribute('data-tool-overlap'))for(const element of document.elementsFromPoint(event.clientX,event.clientY)){
      const socket=element.closest('[data-tool-overlap][data-tool-target]');if(socket&&!candidates.includes(socket))candidates.push(socket);
    }
    while(under){candidates.push(under);under=under.parentElement?.closest('[data-tool-target],.hotspot');}
    const active=candidates.filter(dropEnabled);
    target=active.find(el=>toolFor(destination(el,item))===item)??active[0];
    if(toolFor(destination(target,item))!==item){
      const scope=root.querySelector('dialog[open]')??root,near=[];
      for(const el of scope.querySelectorAll('[data-tool-target],.hotspot')){
        if(!dropEnabled(el)||toolFor(destination(el,item))!==item)continue;
        const box=el.getBoundingClientRect();if(!box.width||!box.height||getComputedStyle(el).visibility==='hidden')continue;
        let left=Math.max(0,box.left),right=Math.min(innerWidth,box.right),top=Math.max(0,box.top),bottom=Math.min(innerHeight,box.bottom);
        for(let parent=el.parentElement;parent&&parent!==scope.parentElement;parent=parent.parentElement){const s=getComputedStyle(parent),b=parent.getBoundingClientRect();if(['hidden','clip','auto','scroll'].includes(s.overflowX)){left=Math.max(left,b.left);right=Math.min(right,b.right);}if(['hidden','clip','auto','scroll'].includes(s.overflowY)){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);}}
        if(right<=left||bottom<=top)continue;
        const distance=Math.hypot(Math.max(left-event.clientX,0,event.clientX-right),Math.max(top-event.clientY,0,event.clientY-bottom));
        // A narrow edge allowance helps a real drag land, without reaching
        // through an opaque cover or seeking a target elsewhere on screen.
        if(distance<=0||distance>12)continue;
        const x=Math.max(left+1,Math.min(right-1,event.clientX));
        const y=Math.max(top+1,Math.min(bottom-1,event.clientY));
        if(el.contains(document.elementFromPoint(x,y)))near.push({el,distance});
      }
      near.sort((a,b)=>a.distance-b.distance);if(near.length&&(near.length===1||near[1].distance-near[0].distance>2))target=near[0].el;
    }
    const place=destination(target,item);if(target)target.classList.add(toolFor(place)===item?'tool-drop-ready':'tool-drop-wrong');
    return place;
  }
  const unbind = pointerSession(root,{
    pick(event){const source=event.target.closest('[data-inventory-drag]'),id=source?.dataset.inventoryDrag;if(!id||!owns(id))return null;const box=(source.querySelector('.item-art')??source).getBoundingClientRect();const onArt=event.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom;return {source,id,box,grab:onArt?[(event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height]:[.5,.5]};},
    start(gesture,event){
      // Lock the direction once so a tool lifted off the strip can move sideways freely.
      const strip = gesture.source.closest('.inventory-items');
      if (swipesInventory(strip, event.pointerType, event.clientX - gesture.x, event.clientY - gesture.y)) {
        gesture.strip = strip;
        gesture.vertical=verticalStrip(strip);
        gesture.scrollFrom = gesture.vertical ? strip.scrollTop : strip.scrollLeft;
        return;
      }
      gesture.ghost=dragGhost(itemSprite(ITEMS[gesture.id].sprite),'inventory-ghost');root.dataset.dragItem=gesture.id;
      const scale=90/Math.max(gesture.box.width,gesture.box.height);gesture.size=[gesture.box.width*scale,gesture.box.height*scale];
      gesture.ghost.style.width=gesture.size[0]+'px';gesture.ghost.style.height=gesture.size[1]+'px';
      const art=gesture.ghost.firstElementChild;art.style.width='100%';art.style.height='100%';art.style.maxHeight='none';
    },
    move(gesture,event){
      if (gesture.strip) {
        if(gesture.vertical)gesture.strip.scrollTop=gesture.scrollFrom+gesture.y-event.clientY;
        else gesture.strip.scrollLeft=gesture.scrollFrom+gesture.x-event.clientX;
        return;
      }
      gesture.ghost.style.left=`${event.clientX-gesture.grab[0]*gesture.size[0]}px`;gesture.ghost.style.top=`${event.clientY-gesture.grab[1]*gesture.size[1]}px`;
      locate(event,gesture.id);
    },
    end(gesture,event,cancelled){
      if (cancelled || gesture.strip) return;
      const place=locate(event,gesture.id);
      if(!place||toolFor(place)!==gesture.id)gesture.returnToSource=true;
      if(place){
        // A fast release may arrive a frame ahead of the last painted ghost.
        const [width,height]=gesture.size,[gx,gy]=gesture.grab;
        use(gesture.id,place,{left:event.clientX-gx*width,top:event.clientY-gy*height,width,height,grab:[gx,gy]});
      }
    },
    clear(){clear();delete root.dataset.dragItem;},
  });
  const hud = root.querySelector('#hud');
  hud.addEventListener('wheel', browseItems, {passive:false});
  return () => { hud.removeEventListener('wheel', browseItems); unbind(); };
}
