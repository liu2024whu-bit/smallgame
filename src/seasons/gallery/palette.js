import {occasion} from '../catalog.js';

// Air visible through the window or between branches on each 3:2 print.
// Left, right, horizon, seasonal accent (the "fall" menu), direction of the breeze.
// These are paint guides, independent of clue targets and photo positions.
export function palette(id){
  const [left,right,horizon,accent,wind]=occasion(id).air;
  return {left,right,horizon,accent,wind};
}
export const nightView=view=>['lake','canal','pine','evening'].includes(view);
export const waterView=view=>['lake','canal','summer','rain'].includes(view);
// One source of weather per layer, including custom combinations from old cards.
export function weather(view,look){
  if(!look.density||look.fall)return '';
  if(view==='rain'&&!look.sky&&!look.flies&&look.vignette!==2)return 'rain';
  if(view==='pine'&&look.sky!==6&&!look.flies)return 'snow';
  return '';
}
