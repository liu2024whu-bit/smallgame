import {mazeHome} from '../../puzzles/maze.js';
import {MAZE_SIZE,MAZE_CENTER,MAZE_BRAKE_PIVOT} from '../../data/maze-apparatus.js';
import {advanceMazeBall,mazeKeyBall,mazeJourney,mazeNeighbours} from '../../data/maze-travel.js';
import {mazeMaterial,mazeBallPoint} from '../../services/maze-material.js';
import {routeMeasure} from '../../services/motion/maze.js';
import {createMazeAutoRoll} from '../../services/maze-auto-roll.js';
import {pointerSession} from './pointer.js';
import {mod} from '../../puzzles/common.js';

export function bindMaze(root,p,{move,changeView,feedback=()=>{}}){
 const model=root.querySelector('[data-maze-model]'),world=model?.closest('.maze-world');if(!world)return ()=>{};
 const material=()=>mazeMaterial(model),busy=()=>model.dataset.mazeBusy==='true'||model.dataset.mazeReady!=='true',controller=new AbortController(),{signal}=controller;
 const point=e=>{const b=world.getBoundingClientRect(),s=b.width/MAZE_SIZE;return [(e.clientX-b.left)/s,(e.clientY-b.top)/s];};
 const inside=e=>{const b=world.parentElement.getBoundingClientRect();return e&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom;};
 const status=root.querySelector('.maze-status');
 function report(text,cue='stop'){
  feedback(cue);
  if(status)status.textContent=text;
 }
 const blocked=()=>report(mazeHome(p)?'入口这儿，木槽还没接上。':'小球还在里面。底下的小闩能带它回来。');
 const returned=count=>report(['小球兜了一圈，又回到了入口。','一颗星亮过了，小球又滚了回来。','两颗星都亮过了，离月亮还差一截。'][count]??'小球回到了入口。','return');
 function wall(){
  if(mazeHome(p)&&!mazeNeighbours(p).length)blocked();
  else report('这边是槽壁，小球过不去。');
 }
 function turn(ring,direction){
  if(!mazeHome(p)){blocked();return;}
  move({type:'turn',index:Number(ring.dataset.mazeRing),direction});
  feedback('detent');
 }
 const roll=q=>move({type:'roll',path:q.path,next:q.next,amount:q.amount});
 const autoRoll=createMazeAutoRoll(root,model,p,{roll,feedback,blocked,returned});
 function drag(g,e){
   if(!g.pose||g.lastX===e.clientX&&g.lastY===e.clientY)return;
   g.lastX=e.clientX;g.lastY=e.clientY;
   const at=point(e);
   if(g.kind==='ring'){
    const dx=at[0]-MAZE_CENTER[0],dy=at[1]-MAZE_CENTER[1];
    // An accidental sweep through the hub has no valid angular direction.
    if(Math.hypot(dx,dy)<90){g.angle=null;return;}
    const angle=Math.atan2(dy,dx);
    if(g.angle===null){g.angle=angle;return;}
    g.rotation+=Math.atan2(Math.sin(angle-g.angle),Math.cos(angle-g.angle));g.angle=angle;
    const steps=g.rotation/(Math.PI/3),turns=[...g.base];turns[g.index]+=steps;
    // A new short stroke cannot undo a previous click still settling into its notch.
    const value=mod(p.turns[g.index]+Math.round(steps),6);
    if(value!==g.value)feedback('detent');g.value=value;material()?.preview(p,{turns});
   }
   if(g.kind==='ball'){
    const desired=at.map((v,i)=>v-g.grab[i]),d=desired.map((v,i)=>v-g.previous[i]),count=Math.max(1,Math.ceil(Math.hypot(...d)/6));
    const before=mazeBallPoint(g.pose);
    for(let i=1;i<=count;i++)g.pose=advanceMazeBall(g.pose,g.previous.map((v,k)=>v+d[k]*i/count),9,30);
    const after=mazeBallPoint(g.pose);g.rollSound+=Math.hypot(after[0]-before[0],after[1]-before[1]);if(g.rollSound>=70){feedback('roll');g.rollSound%=70;}
    g.previous=desired;material()?.preview(g.pose);
   }
   if(g.kind==='handle'){
    const angle=Math.atan2(at[1]-MAZE_BRAKE_PIVOT[1],at[0]-MAZE_BRAKE_PIVOT[0]),delta=Math.atan2(Math.sin(g.angle-angle),Math.cos(g.angle-angle));
    const amount=g.leverGrip?delta/(Math.PI*42/180):((e.clientX-g.x)-(e.clientY-g.y)*.5)/(30*g.scale);
    g.amount=Math.max(0,Math.min(1,amount));material()?.preview(p,{brake:g.brake*(1-g.amount)});
   }
  }
 const stop=pointerSession(root,{
  pick(e){
   if(busy())return null;const ball=e.target.closest('button[data-maze-ball]'),handle=e.target.closest('[data-maze-return]');if(ball||handle){model.dataset.mazeHeld='true';return {source:ball??handle,kind:ball?'ball':'handle'};}
   // The three clipped buttons already follow the painted annuli at every scale.
   const ring=e.target.closest('button[data-maze-ring]');
   if(!ring||!mazeHome(p))return null;
   const at=point(e);
   model.dataset.mazeHeld='true';return {source:ring,kind:'ring',index:Number(ring.dataset.mazeRing),angle:Math.atan2(at[1]-MAZE_CENTER[1],at[0]-MAZE_CENTER[0]),rotation:0};
  },
  start(g){
   const state=material()?.snapshot();if(!state)return;g.base=state.turns;g.pose=structuredClone(p);g.scale=world.getBoundingClientRect().width/MAZE_SIZE;
   if(g.kind==='ball'){const at=point({clientX:g.x,clientY:g.y}),ball=mazeBallPoint(p);g.grab=at.map((v,i)=>v-ball[i]);g.previous=ball;g.rollSound=0;}
   if(g.kind==='ring')g.value=p.turns[g.index];
   if(g.kind==='handle'){const at=point({clientX:g.x,clientY:g.y});g.angle=Math.atan2(at[1]-MAZE_BRAKE_PIVOT[1],at[0]-MAZE_BRAKE_PIVOT[0]);g.leverGrip=Math.hypot(at[0]-MAZE_BRAKE_PIVOT[0],at[1]-MAZE_BRAKE_PIVOT[1])>30;g.brake=state.brake;}
  },
  move:drag,
  end(g,e,cancelled){
   if(cancelled||!inside(e))return;
   drag(g,e);
   if(g.kind==='ring'&&g.value!==undefined){
    if(g.value!==p.turns[g.index])move({type:'set-turn',index:g.index,value:g.value});
    else if(Math.abs(g.rotation)<Math.PI/6)report('木环弹回了原位。轻点也能转一格。','detent');
   }
   if(g.kind==='ball'&&g.pose&&!roll(g.pose)){
    if(g.pose.path.length>p.path.length&&mazeHome(p))returned();
    else wall();
   }
   if(g.kind==='handle'&&g.amount>=.6){move({type:'return'});feedback('return');}
  },
  clear(g){
   delete model.dataset.mazeHeld;
   if(!g.dragging||!model.isConnected)return;
   const before=material()?.snapshot();if(!before)return;
   const route=mazeJourney(before.p,p,before.ball),distance=routeMeasure(route).total;
   const duration=Math.min(1500,Math.max(190,distance*.75));
   material().animate(before,p,route,{duration,blocking:distance>1});
  },
 });
 root.addEventListener('click',e=>{
  if(busy()||Date.now()<Number(root.dataset.suppressUntil??0))return;
  const button=e.target.closest('[data-maze-view],button[data-maze-ring],[data-maze-return],button[data-maze-ball]');if(!button)return;e.preventDefault();e.stopPropagation();
  if(button.dataset.mazeView){changeView({mazeView:button.dataset.mazeView});feedback('turn');return;}
  if(button.hasAttribute('data-maze-return')){move({type:'return'});feedback('return');return;}
  if(button.hasAttribute('data-maze-ball')){if(status)status.textContent='';autoRoll.start();return;}
  if(button.hasAttribute('data-maze-ring'))turn(button,e.shiftKey?-1:1);
 },{signal});
 root.addEventListener('keydown',e=>{
  if(busy()||root.classList.contains('is-dragging')||e.altKey||e.ctrlKey||e.metaKey)return;
  const ring=e.target.closest('button[data-maze-ring]'),ball=e.target.closest('button[data-maze-ball]');if(!ring&&!ball)return;
  if(ring&&['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){
   e.preventDefault();e.stopPropagation();
   const reverse=e.key==='ArrowLeft'||(e.shiftKey&&e.key!=='ArrowRight');
   turn(ring,reverse?-1:1);
  }
  const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(ball&&direction){e.preventDefault();e.stopPropagation();const next=mazeKeyBall(p,direction);if(next===p)wall();else{roll(next);feedback('roll');}}
 },{signal});
 return ()=>{autoRoll.dispose();stop();controller.abort();};
}
