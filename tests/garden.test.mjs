import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from '../src/core/state.js';
import {GARDEN_NAMES,GARDEN_PLANTS} from '../src/data/garden.js';
import {flowers,turnFlowers} from '../src/puzzles/flowers.js';
import {motif} from '../src/ui/dom.js';
import {renderFlowers} from '../src/ui/puzzles/flowers.js';

test('each close-up uses the right flower and only its visible crank can turn',()=>{
 const state=createState(),p=state.progress.flowers;
 const whole=renderFlowers(p,{state});
 for(const [i,gardenView] of ['left','middle','right'].entries()){
  const name=GARDEN_NAMES[i];
  assert.ok(whole.includes('title="'+name+'">'+motif(GARDEN_PLANTS[i])));
  const detail=renderFlowers(p,{state,view:{gardenView}});
  const visible=[...detail.matchAll(/<button data-garden-crank="(\d)"[^>]*>/g)].filter(m=>!m[0].includes('disabled'));
  assert.deepEqual(visible.map(m=>Number(m[1])),[i]);
 }
});

test('a pinned flower stays at its engraved height while a crank hits the end stop and reverses',()=>{
 const state=createState();
 const first=turnFlowers(state.progress.flowers,0);
 const pinned=flowers.move(first,{type:'fit',index:0,port:1});
 const high=turnFlowers(pinned,0,3);
 assert.deepEqual(high.heights,[3,2,2]);
 assert.equal(turnFlowers(high,0),high);
 const reversed=turnFlowers(high,1,-1);
 assert.deepEqual(reversed.turns,[3,3,0]);
 assert.deepEqual([...renderFlowers(reversed,{state}).matchAll(/class="garden-height"[^>]*>(\d)/g)].map(m=>Number(m[1])),[3,2,1]);
 assert.ok(flowers.solved(flowers.move(reversed,{type:'submit'})));
});
