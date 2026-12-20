import {hydrateSceneMaterials} from '../services/scene-materials.js';
import { escape, icon, motif } from './dom.js';
import { captureMotion, playMotion, motionAllowed } from '../services/motion.js';
import { captureDialogState, restoreDialogState, selectorFor } from './dialog-state.js';
import {createSourceViews} from '../services/source-views.js';
import {autoSaveStatus} from './auto-save.js';

import {FINISH_REACTIONS} from '../data/feedback.js';

const covers = {
  'music-dialog':'moon', 'navigation-dialog':'cloud', 'notebook-dialog':'book',
  'pet-dialog':'paw', 'flower-dialog':'daisy', 'collection-dialog':'rose',
  'settings-dialog':'lavender', 'inspect-dialog':'envelope',
};

function titleArt(classes) {
  const id = classes.find(c=>c.startsWith('puzzle-'))?.slice(7);
  return motif(FINISH_REACTIONS[id]?.[1] ?? covers[classes[0]] ?? 'leaf');
}

export function createDialog(element, onClose) {
  const sourceViews=createSourceViews();
  let returnFocus, returnSelector, backdropPress = false;
  element.addEventListener('cancel', event => { event.preventDefault(); onClose(); });
  element.addEventListener('pointerdown', event => {
    const box=element.getBoundingClientRect();
    backdropPress=event.target===element&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom);
  });
  element.addEventListener('click', event => {
    if (event.target === element && backdropPress && Date.now()>=Number(element.dataset.suppressUntil??0)) onClose();
    backdropPress=false;
  });
  return {
    capture: () => captureDialogState(element),
    show(panel, { preserveFocus = false, restore = null,save=null,showJournal=true } = {}) {
      const movement = preserveFocus && element.open ? captureMotion(element) : null;
      const reading = preserveFocus ? captureDialogState(element) : restore;
      if (!element.open) {
        returnFocus = document.activeElement;
        returnSelector = selectorFor(returnFocus, element.parentElement);
      }
      element.className = panel.className;
      const journal=showJournal?`<button class="icon-button" data-action="journal" aria-label="查看手账">${icon('book')}</button>`:'';
      element.innerHTML = `<header class="dialog-header"><h2 id="dialog-title" tabindex="-1" data-focus="dialog-heading"><span aria-hidden="true">${titleArt([...element.classList])}</span>${escape(panel.title)}</h2><div>${save?autoSaveStatus(save.writable,save.info,'dialog-save-status'):''}${journal}<button class="icon-button close-dialog" data-action="close" aria-label="返回">${icon('close')}</button></div></header><div class="dialog-body">${panel.html}</div>`;
      element.querySelectorAll('.solved-field [data-pmove]:not([data-return-fitting]),.solved-field [data-music-track]').forEach(button => { button.disabled = true; });
      if (!element.open) element.showModal();
      if (!reading?.focus) element.querySelector('#dialog-title')?.focus({ preventScroll: true });
      restoreDialogState(element, reading);
      sourceViews.refresh(element);
      hydrateSceneMaterials(element);
      playMotion(element, movement);
      if (!preserveFocus && motionAllowed()) element.querySelector('.dialog-body').animate([{ opacity: .25 }, { opacity: 1 }], { duration: 205, easing: 'cubic-bezier(.16,.7,.36,1)' });
    },
    hide() {
      sourceViews.clear();
      if(!element.open)return;
      element.close();
      // Solving a puzzle repaints the room, replacing the original hotspot.
      const opener=returnFocus?.isConnected?returnFocus:returnSelector&&element.parentElement.querySelector(returnSelector);
      opener?.focus({preventScroll:true});
      returnFocus=returnSelector=null;
    },
    element,
  };
}
