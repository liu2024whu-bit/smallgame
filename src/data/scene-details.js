import {SCENE_BY_ID,hotspotBounds,hotspotVisible} from './scenes.js';
import {sceneAspect} from './display.js';

// Physical origins are separate from the pages associated with an object.
// Rectangles are top-left percentages in the same source painting as the room.
export const SCENE_DETAILS=Object.freeze({
 'wall-naruto':{scene:'collection',collection:'naruto',crop:{left:13,top:16,width:17,height:38},open:'看看稿本',back:'回到墙边'},
 'shelf-genshin':{scene:'collection',collection:'genshin',crop:{left:57,top:4,width:31,height:20},open:'翻翻画册',back:'回到架边'},
});

export function puzzleSource(state,id){
 // The same puzzle can be reached from two or more objects. Frame the
 // whole set, so the first hotspot cannot crop out the one just pressed.
 const parts=SCENE_BY_ID[state.scene]?.hotspots
   .filter(h=>hotspotVisible(h,state))
   .filter(h=>h.kind==='puzzle'&&(h.target===id||h.revisit===id)||h.kind==='album'&&['album','stitch'].includes(id))
   .map(h=>hotspotBounds(h,state));
 if(!parts?.length)return null;
 const span=(axis,size)=>{
   const lo=Math.min(...parts.map(p=>p[axis]-p[size]/2)),hi=Math.max(...parts.map(p=>p[axis]+p[size]/2));
   return [(hi+lo)/2,hi-lo];
 };
 const [x,w]=span('x','width'),[y,h]=span('y','height');
 const width=Math.min(80,Math.max(28,w+7,w*1.25)),height=Math.min(94,Math.max(32,h+7,h*1.28));
 const crop={left:Math.max(0,Math.min(100-width,x-width/2)),top:Math.max(0,Math.min(100-height,y-height/2)),width,height};
 return {crop,label:parts.map(h=>h.label).join('、'),scene:SCENE_BY_ID[state.scene].title,aspect:width/height*sceneAspect(state.scene)};
}
