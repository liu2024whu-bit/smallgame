import { CLUES } from '../data/clues.js';
import {CHAPTER_NOTES} from '../data/story-notes.js';
import { PUZZLE_BY_ID } from '../data/puzzles.js';
import { ITEMS } from '../data/items.js';
import {sceneOpen} from '../core/exploration.js';
import { access, inventory } from '../core/state.js';
import { FINISH_REACTIONS } from '../data/feedback.js';
import { PUZZLE_TOOL_INPUTS,PUZZLE_DIRECT_TARGETS,TOOL_RETURN_NAMES,toolMounted,toolElsewhere } from '../data/tool-uses.js';
import {pendingRewards} from '../data/rewards.js';
import { PUZZLE_VIEWS,PUZZLE_INSPECTIONS } from './puzzles/index.js';
import {lockedObject} from './locked-object.js';
import { escape, icon, itemSprite, motif } from './dom.js';

const WAITING = {
  calibration: '灯下这张画，还差一点光。',
  postbox: '邮匣的搭扣还没松。',
  wordlock: '压纸的夹层还没有松开。',
  books: '这边还少一张借阅签。',
  screen: '纸屏的边角，还暗着。',
  belt: '轮子和摇柄还没装上。',
  film: '片匣扣着呢。旁边的放映机还没转起来。',
  flowers: '窗边的小样，还没展平。',
  paperBack: '盒底还压着一张纸。',
  cloudGap: '花架挡住了后面的光。',
  album: '纸页还没凑齐。',
  stitch: '画页还散着，针路藏在纸背。',
  birthdayLock:'纸带还压着匣盖呢。',
};

const CLOSE_LOOK = new Set(['paper','cloud','calibration']);
const STEADY_WORKBENCH = new Set(['paper','cloud','calibration','postbox','books','screen','belt','film','flowers','paperBack','cloudGap','wordlock','album','stitch','chocolate','cocoa','sweets','ribbons','birthdayLock','calendar','maze','balance','drawers','flips','melody','piano']);

function pinnedPaper(state){
  const id=state.pinnedClue;
  if(!id||!state.solved.includes(id)||!CLUES[id])return '';
  const [title,body]=CLUES[id];
  const fold=globalThis.matchMedia?.('(max-height:720px), (max-width:899px)').matches;
  return `<details class="clipped-note" data-fold="clue-${id}" ${fold?'':'open'}>
    <summary>${escape(title)}</summary><p>${escape(body)}</p>
    <button class="pin-note" data-action="pin-clue" data-id="${id}">放回手账</button>
  </details>`;
}

export function puzzlePanel(id, context) {
  const { state, view = {} } = context;
  const definition = PUZZLE_BY_ID[id];
  const availability = access(state, id);
  const completed = state.solved.includes(id);
  if (!availability.ready && !(definition.inspectWithoutTools&&!availability.waiting.length&&sceneOpen(state,definition.scene))) return lockedObject(definition,context,availability,WAITING[id]??'还少点东西。');
  const inspection=PUZZLE_INSPECTIONS[id]?.(state.progress[id],context);
  if(inspection)return inspection;
  const hintPage=completed?0:Math.min(view.hintPage??0,state.hints[id]??0);
  const owned=inventory(state);
  const finishedWithTools=id==='paper'&&state.progress.paper.opened||id==='calibration'&&completed||
    id==='birthdayLock'&&state.progress.birthdayLock.lid||id==='stitch'&&state.progress.stitch.path.length>0;
  const availableTools=finishedWithTools?[]:[...new Set([...definition.tools,...(PUZZLE_TOOL_INPUTS[id]??[])])].filter(tool=>owned.includes(tool));
  const tools=availableTools.length ? `<section class="tools-fold tools-dock" aria-label="手边"><span class="tools-caption">手边</span><div class="workbench-tools" aria-label="手边的物件">${availableTools.map(tool => {
    const index=(PUZZLE_TOOL_INPUTS[id]??[]).indexOf(tool),placed=toolMounted(state,id,index),direct=PUZZLE_DIRECT_TARGETS[id]?.[index],elsewhere=toolElsewhere(state,id,index);
    const use=direct?`data-action="use-direct" data-tool-target="${direct}" aria-label="使用${escape(ITEMS[tool].name)}"`:`data-action="arm-tool" aria-pressed="${state.selected===tool}"`;
    if(elsewhere)return `<button data-action="tool-location" data-id="${elsewhere}" data-tool="${tool}" aria-label="${escape(ITEMS[tool].name)}还在${TOOL_RETURN_NAMES[elsewhere]}上">${itemSprite(ITEMS[tool].sprite)}${escape(ITEMS[tool].name)}<small>在${TOOL_RETURN_NAMES[elsewhere]}上</small></button>`;
    return `<button ${placed?`data-pmove='${JSON.stringify({type:'unfit',index})}' data-return-fitting aria-label="从${TOOL_RETURN_NAMES[id]}取回${escape(ITEMS[tool].name)}"`:`${use} data-id="${tool}" data-inventory-drag="${tool}"`} class="${state.selected===tool?'tool-armed':''}" title="${escape(ITEMS[tool].description)}">${itemSprite(ITEMS[tool].sprite)}${escape(ITEMS[tool].name)}${placed?'<small>取回</small>':direct?'<small>放上</small>':''}</button>`;
  }).join('')}</div></section>` : '';
  const look=CLOSE_LOOK.has(id) ? `<button class="text-button workbench-look" data-action="workbench-look" aria-pressed="${!!view.closeLook}" aria-controls="puzzle-viewport">${icon(view.closeLook?'zoom-out':'zoom-in')}<span>${view.closeLook?'放远些':'凑近看'}</span></button>` : '';
  const field=`<div class="puzzle-viewport ${CLOSE_LOOK.has(id)&&view.closeLook?'close-look':''}" id="puzzle-viewport"><div class="puzzle-field ${completed?'solved-field':''}" role="group" aria-label="${escape(definition.instruction)}">${PUZZLE_VIEWS[id](state.progress[id], context)}</div></div>`;
  const hints=hintPage?hintNote(definition.hints,hintPage):'';
  const object=`<div class="workbench-top">${tools}${look}</div>${field}`;
  const steady=STEADY_WORKBENCH.has(id),actions=completed?completion(id,state,context.returnLabel):footer(state,id,hintPage);
  const note=completed||hintPage?'':pinnedPaper(state);
  const html=steady?`<div class="steady-layout ${completed?'completed-workbench':''}"><div class="steady-tools workbench-top">${tools}${look}</div><div class="steady-object">${field}</div><aside class="steady-aside">${note}${actions}${hints}</aside></div>`:completed?`<div class="completed-workbench"><div class="completed-object">${object}</div>${actions}</div>`:`${object}${note}${actions}${hints}`;
  return { title:definition.title, className:`workbench-dialog puzzle-${id} ${steady?'steady-workbench':''} ${completed?'puzzle-complete':''}`, html };
}

function hintNote(hints,page){
  const last=page===hints.length;
  return `<aside class="hint-notes" id="hint-notes" aria-label="一点提醒"><p>${escape(hints[page-1])}</p>
    <div><button data-action="hint-prev" aria-label="上一条提醒" ${page===1?'disabled':''}>${icon('left')}</button>
    <small>${page} / ${hints.length}</small>
    <button data-action="hint-next" aria-label="${page===hints.length-1?'查看最后一条提醒，可能含解法':'下一条提醒'}" ${last?'disabled':''}>${!last&&page===hints.length-1?'最后一条':icon('right')}</button></div></aside>`;
}

function footer(state,id,hintPage) {
  return `<div class="workbench-footer"><div><button class="quiet-button" data-action="undo" aria-keyshortcuts="Control+Z Meta+Z" ${state.history[id]?.length?'':'disabled'}>${icon('undo')}退一步</button><button class="quiet-button" data-action="reset-puzzle" title="重来后也能退一步">${icon('reset')}重来</button></div><button class="quiet-button hint-button" data-action="hint" ${hintPage?'aria-controls="hint-notes"':''} aria-expanded="${hintPage>0}">${icon('hint')}${hintPage?'收起提醒':'一点提醒'}</button></div>`;
}

function completion(id,state,returnLabel='返回') {
  const definition = PUZZLE_BY_ID[id];
  const pending=definition.rewardsInScene?[]:pendingRewards(state,id);
  const [line, mark] = FINISH_REACTIONS[id];
  return `<section class="completion-note finish-${definition.scene}" aria-live="polite"><div class="finish-caption">${motif(mark)}<h3>${escape(line)}</h3></div>${CHAPTER_NOTES[id]?`<p class="completion-afterword">${escape(CHAPTER_NOTES[id])}</p>`:''}${pending.length ? `<div class="reward-items">${pending.map(item => `<button data-action="collect-item" data-id="${item}" aria-label="拿起${escape(ITEMS[item].name)}">${itemSprite(ITEMS[item].sprite)}<span>${escape(ITEMS[item].name)}</span></button>`).join('')}</div>` : ''}<button class="text-button finish-return" data-action="close">${escape(returnLabel)}${icon(returnLabel==='返回'?'right':'undo')}</button></section>`;
}
