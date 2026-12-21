import {PACK_COLS,PACK_ROWS,pieceTiles,fitsPiece,pictureFits,visiblePackingTurn} from '../../puzzles/packing.js';
import {gripFraction,turnGrip} from '../../data/packing-apparatus.js';
import { miniature } from '../puzzles/packing.js';
import { announce } from '../dom.js';
import { pointerSession, dragGhost } from './pointer.js';
import { motionAllowed } from '../../services/motion.js';

// Only the narrow wooden rim forgives a missed release. Never search for
// a free slot: collisions and the orientation of the picture still matter.
export function packingDrop(box, grip, x, y) {
  const step = box.width / PACK_COLS;
  const edge = Math.min(12, step * .22);
  const axis = (point, start, end, count, cell, fraction) => {
    if (point < start - edge || point > end + edge) return null;
    const index = Math.round((point - start) / ((end - start) / count) - fraction);
    return Math.max(0, Math.min(count - 1, index)) - cell;
  };
  const column = axis(x, box.left, box.right, PACK_COLS, grip.grabColumn, grip.u);
  const row = axis(y, box.top, box.bottom, PACK_ROWS, grip.grabRow, grip.v);
  return row === null || column === null ? null : {row, column, turn: grip.turn};
}

export function nearestWood(tiles, x, y) {
  let nearest, distance = Infinity;
  for (const tile of tiles) {
    const d = (tile.column + .5 - x) ** 2 + (tile.row + .5 - y) ** 2;
    if (d < distance) { nearest = tile; distance = d; }
  }
  return nearest;
}

export function bindPacking(root, progress, move) {
  const board = root.querySelector('.packing-grid');
  if (!board) return () => {};
  const cells = [...board.querySelectorAll('[data-pack-cell]')];
  const controller=new AbortController();
  const clear = () => {cells.forEach(cell => cell.classList.remove('drop-valid', 'drop-invalid', 'drag-source'));root.querySelectorAll('[data-pack-rack]').forEach(el=>el.classList.remove('drag-source'));};
  const update = (gesture, event) => {
    const box = board.getBoundingClientRect();
    const step = box.width / PACK_COLS;
    gesture.position = packingDrop(box, gesture, event.clientX, event.clientY);
    gesture.valid = !!gesture.position && fitsPiece(progress.placed, gesture.id, gesture.position);
    clear();
    if(gesture.fromBoard)cells.filter(cell => Number(cell.dataset.packId) === gesture.id).forEach(cell => cell.classList.add('drag-source'));
    else gesture.source.classList.add('drag-source');
    if (gesture.position) for (const tile of pieceTiles(gesture.id, gesture.turn)) {
      const {row, column} = gesture.position;
      const r = tile.row + row, c = tile.column + column;
      if (r >= 0 && r < PACK_ROWS && c >= 0 && c < PACK_COLS) cells[r * PACK_COLS + c].classList.add(gesture.valid ? 'drop-valid' : 'drop-invalid');
    }
    gesture.ghost.style.setProperty('--unit', `${step}px`);
    gesture.ghost.style.left = `${event.clientX - (gesture.grabColumn + gesture.u) * step}px`;
    gesture.ghost.style.top = `${event.clientY - (gesture.grabRow + gesture.v) * step}px`;
    gesture.last = {clientX:event.clientX,clientY:event.clientY};
  };
  const dispose=pointerSession(root, {
    pick(event) {
      const source = event.target.closest('[data-pack-id]');
      if (!source || source.disabled) return null;
      const id = Number(source.dataset.packId);
      const position = progress.placed[id];
      if(position&&!source.hasAttribute('data-pack-cell'))return null;
      const index = Number(source.dataset.packCell);
      const turn = visiblePackingTurn(progress,id);
      const fromBoard = source.hasAttribute('data-pack-cell');
      const tiles = pieceTiles(id, turn);
      const hit = fromBoard ? source : event.target.closest('.mini-filled');
      const rect = hit?.getBoundingClientRect();
      let grabbed;
      if (fromBoard) {
        grabbed = tiles.find(t => t.row + position.row === Math.floor(index / PACK_COLS) && t.column + position.column === index % PACK_COLS);
      } else {
        // On a narrow rack a fingertip easily lands in the gap beside a tile.
        const mini = source.querySelector('.piece-mini');
        const first = mini.firstElementChild.getBoundingClientRect();
        grabbed = nearestWood(tiles, (event.clientX - first.left) / first.width, (event.clientY - first.top) / first.height);
      }
      if (!grabbed) return null;
      return {id, source, turn, fromBoard, grabRow:grabbed.row, grabColumn:grabbed.column, grabPrint:grabbed.print,
        u:rect ? gripFraction(event.clientX, rect.left, rect.width) : .5,
        v:rect ? gripFraction(event.clientY, rect.top, rect.height) : .5};
    },
    start(gesture) { gesture.ghost = dragGhost(miniature(pieceTiles(gesture.id, gesture.turn)), 'packing-ghost'); },
    move: update,
    key(gesture, event) {
      if (event.key.toLowerCase() !== 'r') return;
      event.preventDefault();
      const previous=gesture.ghost.querySelector('.piece-mini'),matrix=new DOMMatrix(getComputedStyle(previous).transform),angle=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
      gesture.turn = (gesture.turn + 1) % 4;
      Object.assign(gesture,turnGrip(gesture));
      const grabbed = pieceTiles(gesture.id, gesture.turn).find(tile => tile.print === gesture.grabPrint);
      gesture.grabRow = grabbed.row; gesture.grabColumn = grabbed.column;
      gesture.ghost.innerHTML = miniature(pieceTiles(gesture.id, gesture.turn));
      update(gesture, gesture.last);
      if(motionAllowed()){const mini=gesture.ghost.querySelector('.piece-mini'),unit=parseFloat(gesture.ghost.style.getPropertyValue('--unit'));mini.style.transformOrigin=((gesture.grabColumn+gesture.u)*unit)+'px '+((gesture.grabRow+gesture.v)*unit)+'px';mini.animate([{transform:`rotate(${angle-90}deg)`},{transform:'rotate(0deg)'}],{duration:180,easing:'cubic-bezier(.2,.65,.25,1)'});}
    },
    end(gesture, event, cancelled) {
      if (cancelled) return;
      if (event.clientX !== gesture.last.clientX || event.clientY !== gesture.last.clientY) update(gesture, event);
      if (gesture.valid) {
        const previous = progress.placed[gesture.id];
        const {row, column, turn} = gesture.position;
        if (progress.selected === gesture.id && previous && previous.row === row && previous.column === column && previous.turn === turn) return;
        const placed = progress.placed.map((p, id) => id === gesture.id ? gesture.position : p);
        move({type:'drop', id:gesture.id, ...gesture.position});
        if (placed.every(Boolean) && !pictureFits(placed)) announce('都放下了，画似乎还没接上。');
      } else if (!gesture.position && gesture.fromBoard) move({ type: 'unplace', id: gesture.id });
      else { gesture.returnToSource=true;announce('这儿有点挤。'); if (motionAllowed()) board.animate([{ translate: '-2px' }, { translate: '2px' }, { translate: '0' }], { duration: 170 }); }
    },
    clear,
  });
  root.addEventListener('keydown',event=>{
    if(root.classList.contains('is-dragging')||event.ctrlKey||event.metaKey||event.altKey)return;
    const cell=event.target.closest('[data-pack-cell]');
    if(cell){const index=Number(cell.dataset.packCell),r=Math.floor(index/PACK_COLS),c=index%PACK_COLS,target={ArrowLeft:r*PACK_COLS+Math.max(0,c-1),ArrowRight:r*PACK_COLS+Math.min(PACK_COLS-1,c+1),ArrowUp:Math.max(0,r-1)*PACK_COLS+c,ArrowDown:Math.min(PACK_ROWS-1,r+1)*PACK_COLS+c,Home:r*PACK_COLS,End:r*PACK_COLS+PACK_COLS-1}[event.key];if(target!==undefined){event.preventDefault();cells[target].focus();return;}}
    if(event.key.toLowerCase()==='r'&&event.target.closest('.packing-workbench')){event.preventDefault();if(progress.placed[progress.selected])announce('拿近了，才好转身。');else move({type:'rotate'});}
  },{signal:controller.signal});
  return()=>{dispose();controller.abort();};
}
