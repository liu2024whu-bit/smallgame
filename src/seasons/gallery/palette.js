// Air visible through the window or between branches on each 3:2 print.
// Left, right, horizon, seasonal accent (the "fall" menu), direction of the breeze.
// These are paint guides, independent of clue targets and photo positions.
const plates={
  newyear:          [.50,.99,.34,0,1],
  laba:             [.39,.94,.25,2,1],
  eve:              [.44,.96,.23,2,1],
  spring:           [.49,.83,.29,1,2],
  valentine:        [.28,.64,.48,1,2],
  lantern:          [.14,.56,.30,1,2],
  'womens-day':     [.49,.89,.54,3,1],
  arbor:            [.36,.95,.47,6,1],
  equinox:          [.31,.96,.34,1,2],
  qingming:         [.32,.87,.47,6,2],
  reading:          [.37,.86,.21,3,2],
  'mothers-day':    [.46,.85,.40,1,1],
  may20:            [.48,.96,.40,0,2],
  'childrens-day':  [.35,.99,.46,6,2],
  'dragon-boat':    [.55,.97,.25,6,1],
  'fathers-day':    [.53,.98,.45,1,2],
  solstice:         [.34,.91,.55,6,1],
  qixi:             [.38,.96,.40,0,1],
  'teachers-day':   [.03,.33,.33,3,2],
  'mid-autumn':     [.14,.67,.43,3,1],
  autumn:           [.56,.98,.48,4,1],
  national:         [.18,.99,.31,5,2],
  chongyang:        [.02,.68,.35,3,1],
  halloween:        [.31,.66,.26,5,1],
  'start-winter':   [.33,.85,.53,2,2],
  thanks:           [.22,.72,.18,5,1],
  'winter-solstice':[.04,.53,.33,2,2],
  'christmas-eve':  [.04,.36,.55,2,2],
  christmas:        [.46,.87,.37,2,1],
  'year-end':       [.02,.94,.39,0,2],
  birthday:         [.19,.81,.28,1,1],
  meeting:          [.48,.98,.46,4,1],
  graduation:       [.08,.57,.43,1,2],
  exam:             [.70,.98,.38,0,1],
  journey:          [.42,.99,.44,0,2],
  ordinary:         [.56,.98,.46,1,1],
};
export function palette(id){
  const [left,right,horizon,accent,wind]=plates[id];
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
