import {pendingRewards} from '../data/rewards.js';
import {PUZZLE_BY_ID} from '../data/puzzles.js';
import {SCENE_BY_ID} from '../data/scenes.js';
import {ITEMS} from '../data/items.js';
import {escape,icon,itemSprite} from './dom.js';

// A visit points at the open compartment. The player still picks up the object.
export function rewardView(id){
  if(id==='paperBack')return {backView:'tray'};
  if(id==='film')return {filmOpen:true,filmView:'tail'};
  return {};
}

export function pendingVisits(state,missing){
  return state.solved.flatMap(id=>{
    const items=pendingRewards(state,id).filter(item=>!missing||missing.includes(item));
    return items.length?[{id,scene:PUZZLE_BY_ID[id].scene,items}]:[];
  });
}

export function visitLinks(visits){
  if(!visits.length)return '';
  return `<section class="visit-links" aria-label="还留在原处的物件"><h3>还留在原处</h3><div>${visits.map(({id,scene,items})=>{
    const names=items.map(item=>ITEMS[item].name).join('、');
    return `<button data-action="revisit" data-id="${id}"><span class="visit-items" aria-hidden="true">${items.map(item=>itemSprite(ITEMS[item].sprite)).join('')}</span><span>${escape(names)}<small>${escape(SCENE_BY_ID[scene].title)} · ${escape(PUZZLE_BY_ID[id].title)}</small></span>${icon('right')}</button>`;
  }).join('')}</div></section>`;
}
