import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,reduce} from '../src/core/state.js';
import {neighborScene} from '../src/core/exploration.js';
import {SCENE_ART,ASSETS} from '../src/data/assets.js';
import {SCENE_BY_ID,hotspotBounds} from '../src/data/scenes.js';
import {puzzleSource} from '../src/data/scene-details.js';
import {MUSIC_CAMERA,MUSIC_REWARD_CAMERA,MUSIC_CRANK,MUSIC_LANES} from '../src/data/melody-apparatus.js';
import {MAZE_CAMERAS,MAZE_CENTER,MAZE_BOUNDARIES} from '../src/data/maze-apparatus.js';
import {renderMaze} from '../src/ui/puzzles/maze.js';
import {renderMelody} from '../src/ui/puzzles/melody.js';
import {lightMiniature} from '../src/ui/puzzles/light.js';
import {renderScenePicture,renderRoom} from '../src/ui/room.js';
import {puzzlePanel} from '../src/ui/workbench.js';
import {normaliseEntry} from '../src/ui/interactions/touch-entry.js';
import {panAfterResize} from '../src/services/room-camera.js';
import {scenePreloadSources} from '../src/services/scene-preloader.js';
import {solvedProgress} from './solutions.mjs';

test('start and adjacent rooms warm up without downloading unrelated close-ups',()=>{
 const state=createState(),sources=scenePreloadSources(state);
 for(const id of [state.scene,neighborScene(state,-1),neighborScene(state,1)])assert.ok(sources.includes(SCENE_ART[id]));
 assert.ok(sources.includes(ASSETS.pressParts));
 assert.ok(!sources.includes(ASSETS.cloudParts));
 assert.equal(new Set(sources).size,sources.length);
});

test('a shared close-up keeps all of the visible physical entrances in frame',()=>{
 for(const [scene,id] of [['desk','calibration'],['birthday','chocolate'],['atelier','wordlock']]){
  const state={...createState(),scene},parts=SCENE_BY_ID[scene].hotspots.filter(h=>h.kind==='puzzle'&&h.target===id);
  assert.ok(parts.length>=2);
  const {crop}=puzzleSource(state,id);
  for(const part of parts){
   const {x,y,width,height}=hotspotBounds(part,state);
   assert.ok(x-width/2>=crop.left&&x+width/2<=crop.left+crop.width,part.id);
   assert.ok(y-height/2>=crop.top&&y+height/2<=crop.top+crop.height,part.id);
  }
 }
});

test('room and close-up show the same loose items, only the room handles pickup',()=>{
 let state=reduce(createState(),{type:'start'});
 const count=html=>html.match(/pickup-hotspot/g)?.length??0;
 for(const [id,left] of [['bookmark',2],['thread',1],[null,0]]){
  const picture=renderScenePicture(state);
  assert.equal(count(picture),left);
  assert.equal(count(renderRoom(state)),left);
  assert.doesNotMatch(picture,/data-id="take-(bookmark|thread)"/);
  if(id)state=reduce(state,{type:'pickup',id});
 }
 const pose=state.progress.calibration;
 assert.equal(lightMiniature(pose,false),'');
 const parts=lightMiniature({...pose,fitted:[true,false,false]},false);
 assert.match(parts,/data-light-plane="film-post"/);
 assert.doesNotMatch(parts,/data-light-plane="(mirror|book|lamp|paper|rail)"/);
});

test('a print can be arranged in two taps and collected from the open drawer',()=>{
 let state=reduce(createState(),{type:'start'});
 state=reduce(state,{type:'pickup',id:'bookmark'});
 for(const move of [{type:'open'},{type:'reorder',from:0,to:2},{type:'print'}]){
  state=reduce(state,{type:'move',id:'paper',move});
 }
 assert.ok(state.solved.includes('paper'));
 const html=puzzlePanel('paper',{state}).html;
 assert.doesNotMatch(html,/data-inventory-drag="bookmark"|press-target-label/);
 assert.match(html,/class="press-reward"/);
 state=reduce(state,{type:'pickup',id:'transparency'});
 assert.doesNotMatch(puzzlePanel('paper',{state}).html,/class="press-reward"/);
});

test('reading the lid keeps the six independent pin lanes and leaves space for the prize',()=>{
 const state=createState(),p=state.progress.melody;
 const close=renderMelody(p,{state,view:{musicReading:true}});
 assert.equal(close.match(/data-music-paper/g)?.length,2);
 assert.equal(close.match(/data-music-track=/g)?.length,6);
 assert.match(close,/data-reading/);
 assert.ok(close.includes('data-source-camera="'+MUSIC_CAMERA+'"'));
 for(let i=1;i<MUSIC_LANES.length;i++){
  const prev=MUSIC_LANES[i-1],next=MUSIC_LANES[i];
  assert.ok((next[0]+next[2]-prev[0]-prev[2])/2>=102);
 }
 const [left,top,w,h]=MUSIC_CAMERA,[x,y,a,b]=MUSIC_CRANK.rect;
 assert.ok(left<x&&top<y&&x+a<=left+w&&y+b<=top+h);
 const solved=renderMelody(solvedProgress('melody'),{state:{...state,solved:['melody']}});
 assert.ok(solved.includes('data-source-camera="'+MUSIC_REWARD_CAMERA+'"'));
 assert.match(solved,/music-windbell/);
 assert.ok(MUSIC_REWARD_CAMERA[0]<=15);
});

test('maze starts close, keeps the outer groove and return handle, then opens the moon view',()=>{
 const start=createState().progress.maze;
 const [x,y,width,height]=MAZE_CAMERAS.play;
 assert.ok(renderMaze(start).includes('data-source-camera="'+MAZE_CAMERAS.play+'"'));
 assert.ok(MAZE_CENTER[0]-MAZE_BOUNDARIES[0]>x&&MAZE_CENTER[0]+MAZE_BOUNDARIES[0]<x+width);
 assert.ok(MAZE_CENTER[1]-MAZE_BOUNDARIES[0]>y&&y+height>=1155);
 const finished=renderMaze(solvedProgress('maze'),{view:{mazeView:'moon'}});
 assert.ok(finished.includes('data-source-camera="'+MAZE_CAMERAS.moon+'"'));
});

test('full-width input preserves leading zeroes without accepting unrelated symbols',()=>{
 assert.equal(normaliseEntry('　０９ 1２'),'0912');
 assert.equal(normaliseEntry('Ａｂ C\nｚ'),'ABCZ');
 assert.equal(normaliseEntry('2。①ß'),'2。①ß');
 assert.equal(normaliseEntry('12345'),'12345');
});

test('changing screen orientation keeps the same point on the room painting',()=>{
 assert.deepEqual(panAfterResize([40,-24],{width:640,height:360},{width:960,height:540}),[60,-36]);
 assert.deepEqual(panAfterResize([0,0],null,{width:640,height:360}),[0,0]);
});
