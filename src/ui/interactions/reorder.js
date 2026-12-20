import { pointerSession, dragGhost } from './pointer.js';
const SELECTORS = { paper: '.operation-piece', paperBack: '.back-stamp[role=slider]', film: '.film-frame' };

// In compact views neighbouring margins overlap. Prefer the closest slot,
// even if the destination lies to the right of the first matching box.
export function reorderSlot(boxes,x,y){
  let hit=-1,distance=Infinity;
  boxes.forEach(({left,right,top,bottom},index)=>{
    if(x<left-8||x>right+8||y<top-40||y>bottom+40)return;
    const dx=x-(left+right)/2,dy=y-(top+bottom)/2;
    const d=dx*dx+dy*dy;
    if(d<distance){distance=d;hit=index;}
  });
  return hit;
}

export function bindReorder(root, id, move, onLift) {
  const selector = SELECTORS[id];
  if (!selector) return () => {};
  const pieces = [...root.querySelectorAll(selector)];
  pieces.forEach((piece, index) => { piece.dataset.reorder = index; piece.classList.add('can-drag'); });
  return pointerSession(root, {
    pick(event) {
      const button=event.target.closest('button');
      if (button && !button.matches('.film-inspect')) return null;
      const source = event.target.closest('[data-reorder]');
      return source && !source.closest('[inert]') && source.getAttribute('aria-disabled')!=='true' ? { source, from: Number(source.dataset.reorder) } : null;
    },
    start(gesture) {
      onLift?.();
      const box = gesture.source.getBoundingClientRect();
      gesture.boxes = pieces.map(piece => piece.getBoundingClientRect());
      gesture.positions=pieces.map(piece=>[piece.offsetLeft,piece.offsetTop]);
      gesture.grabX = gesture.x - box.left; gesture.grabY = gesture.y - box.top;
      gesture.ghost = dragGhost(gesture.source, `reorder-ghost ${gesture.source.className}`);
      gesture.ghost.style.width = `${box.width}px`;
      gesture.ghost.style.height = `${box.height}px`;
      gesture.source.classList.add('drag-source');
    },
    move(gesture, event) {
      gesture.ghost.style.left = `${event.clientX - gesture.grabX}px`;
      gesture.ghost.style.top = `${event.clientY - gesture.grabY}px`;
      const hit = reorderSlot(gesture.boxes,event.clientX,event.clientY);
      pieces.forEach((piece, index) => {
        piece.classList.toggle('drop-target', index === hit);
        const shifted = hit >= 0 && index !== gesture.from && (gesture.from < hit ? index > gesture.from && index <= hit : index >= hit && index < gesture.from);
        const destination=gesture.positions[shifted?index+(gesture.from<hit?-1:1):index],origin=gesture.positions[index];
        piece.style.translate = `${destination[0]-origin[0]}px ${destination[1]-origin[1]}px`;
      });
    },
    end(gesture,event,cancelled) {
      if(cancelled)return;
      const to=reorderSlot(gesture.boxes,event.clientX,event.clientY);
      if(to<0||to===gesture.from){gesture.returnToSource=true;return;}
      move({type:'reorder',from:gesture.from,to});
    },
    clear() { pieces.forEach(piece => { piece.classList.remove('drag-source', 'drop-target'); piece.style.removeProperty('translate'); }); },
  });
}
