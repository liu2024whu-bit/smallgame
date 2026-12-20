import { pointerSession } from './pointer.js';
import {mod} from '../../puzzles/common.js';
import {bindTouchEntry,normaliseEntry} from './touch-entry.js';

export function bindLocks(root, progress, move, feedback=()=>{},view={}) {
  const apparatus = root.querySelector('[data-password-lock]');
  if (!apparatus) return () => {};
  const kind = apparatus.dataset.passwordLock;
  const drums = [...root.querySelectorAll('[data-lock-digit]')];
  if(kind==='number'&&!drums.length)return ()=>{};
  const stopEntry=progress.opened||root.querySelector('.word-readout')?()=>{}:bindTouchEntry(root,{kind,length:progress.values.length,move,view});
  const paint=(button,value)=>{
    const strip=button.querySelector('[data-number-strip]');
    const current=mod(Math.round(value),10);
    if(strip){
      strip.getAnimations().forEach(a=>a.cancel());strip.style.setProperty('--digit',mod(value,10));
      button.setAttribute('aria-valuenow',current);button.setAttribute('aria-valuetext',current);
    }
  };
  const abort = new AbortController();
  root.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    const readout=kind==='letter'&&event.target.closest('.word-readout [data-cursor]');
    if(!apparatus.contains(event.target)&&!readout)return;
    if(kind==='number'&&!event.target.closest('[data-lock-digit]')&&event.target!==apparatus)return;
    const slot = Number(event.target.closest('[data-lock-digit]')?.dataset.lockDigit ?? progress.cursor);
    let action;
    if(event.isComposing)return;
    const key=normaliseEntry(event.key);
    if (kind === 'number' && /^\d$/.test(key)) action = { type:'set', index:slot, value:Number(key) };
    if (kind === 'letter' && /^[A-Z]$/.test(key)) action = { type:'key', index:slot, value:key.charCodeAt(0) - 65 };
    if (kind === 'letter' && ['Backspace','Delete'].includes(event.key)) action = { type:'erase',index:slot };
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') action = { type:'cursor', index:Math.max(0, Math.min(progress.values.length - 1, slot + (event.key === 'ArrowLeft' ? -1 : 1))) };
    if(kind==='number'&&['Home','End'].includes(event.key))action={type:'set',index:slot,value:event.key==='Home'?0:9};
    if(kind==='letter'&&['Home','End'].includes(event.key))action={type:'cursor',index:event.key==='Home'?0:progress.values.length-1};
    if (kind === 'number' && ['ArrowUp','ArrowDown'].includes(event.key)) action = { type:'turn', index:slot, direction:event.key === 'ArrowUp' ? 1 : -1 };
    // Only Enter from the apparatus submits; native Enter still activates toolbar buttons.
    if (event.key === 'Enter' && (readout||event.target.closest('[data-lock-digit]')||event.target===apparatus)) action = { type:'submit' };
    if (!action) return;
    event.preventDefault(); event.stopPropagation(); move(action);
    const focusLetter=index=>(root.querySelector(`[data-focus="letter-${index}"]`)??root.querySelector('[data-password-lock="letter"]'))?.focus({preventScroll:true});
    if (action.type === 'cursor') {if(kind==='letter')focusLetter(action.index);else root.querySelector(`[data-focus="number-${action.index}"]`)?.focus({preventScroll:true});}
    if (kind === 'number' && action.type === 'set') root.querySelector(`[data-focus="number-${Math.min(progress.values.length-1,slot + 1)}"]`)?.focus({preventScroll:true});
    if (kind === 'letter' && action.type === 'key') focusLetter(Math.min(progress.values.length-1,slot+1));
    if (kind === 'letter' && action.type === 'erase') focusLetter(progress.values[slot]===26&&slot>0?slot-1:slot);
  }, { signal:abort.signal });
  const stop = kind === 'number' ? pointerSession(root, {
    pick(event) { const source = event.target.closest('[data-lock-digit]'); return source&&!source.disabled ? { source, index:Number(source.dataset.lockDigit) } : null; },
    start(g){g.step=g.source.querySelector('[data-number-strip]')?Math.max(18,Math.min(32,g.source.getBoundingClientRect().height/2)):22;g.last=progress.values[g.index];},
    move(g,event){
      const value=progress.values[g.index]+(g.y-event.clientY)/g.step,tick=mod(Math.round(value),10);
      paint(g.source,value);
      if(tick!==g.last){g.last=tick;feedback('detent');}
    },
    end(g,event,cancelled){
      if(cancelled)return;
      // A fast swipe can end beyond the last delivered pointermove.
      const value=progress.values[g.index]+(g.y-event.clientY)/g.step;
      move({type:'set',index:g.index,value:mod(Math.round(value),10)});
    },
    clear() { drums.forEach(button => paint(button,progress.values[Number(button.dataset.lockDigit)])); },
  }) : () => {};
  const pull=kind==='number'?pointerSession(root,{
    pick(event){const source=event.target.closest('[data-postal-latch]');return source&&!source.disabled?{source}:null;},
    start(g){g.span=Math.max(44,g.source.getBoundingClientRect().width);},
    move(g,event){const amount=Math.max(0,Math.min(1,(event.clientX-g.x)/g.span));g.source.style.rotate=`${-amount*70}deg`;},
    end(g,event,cancelled){if(!cancelled&&event.clientX-g.x>=g.span*.6)move({type:'submit'});},
    clear(){root.querySelector('[data-postal-latch]')?.style.removeProperty('rotate');}
  }):()=>{};
  return () => { stopEntry();stop();pull();abort.abort(); };
}
