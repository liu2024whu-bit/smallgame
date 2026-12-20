import {viewControl} from '../view-control.js';
import {MAZE_CAMERAS,MAZE_END} from '../../data/maze-apparatus.js';
import {mazeModel} from '../maze-props.js';
export function renderMaze(p,{view={}}={}){
 const done=p.path.at(-1)===MAZE_END,mode=['play','moon'].includes(view.mazeView)&&!(view.mazeView==='moon'&&!done)?view.mazeView:'whole',camera=MAZE_CAMERAS[mode];
 return `<div class="maze-workbench"><div class="maze-viewport" style="--maze-aspect:${camera[2]/camera[3]}"><div class="maze-world" data-source-camera="${camera}">${mazeModel(p,{mode})}</div><button type="button" hidden class="quiet-button" data-reload-maze>再载入木盘</button></div><div class="maze-controls">${done?`<nav class="maze-navigation" aria-label="木盘取景">${[['whole','木盘'],['moon','月亮']].map(([id,label])=>viewControl(label,`data-maze-view="${id}" data-focus="maze-view-${id}" aria-current="${mode===id}"`)).join('')}</nav>`:''}<p class="maze-status" role="status"></p></div><span class="sr-only" id="maze-ring-use">星星嵌在底板上，透过木环的槽口能看见。轻点木环顺转一格，按住 Shift 再点或按 Shift 加回车可倒转一格。也可以沿圆弧拖动，或用左右方向键转动。轻点小球才会出发，转动木环不会放球。小球沿接通的槽试走，经过两颗星并到达中央才完成，不限定某一条走法。也可沿实际沟槽拖动或用方向键移动小球。小球在里面时，木环会停住；小闩能让它沿原路回来。</span></div>`;
}
