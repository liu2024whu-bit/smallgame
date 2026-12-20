import test from 'node:test';
import assert from 'node:assert/strict';
import {placeBell,inTune} from '../src/puzzles/christmas.js';
import {inkTargets} from '../src/christmas/hand-light.js';
import {CAROL_BEAT,chimeLights} from '../src/christmas/sound.js';

test('bells taken from a photo can be inserted, moved or appended without gaps',()=>{
  const order=Object.freeze(['window','desk']);
  assert.equal(placeBell(order,'unknown',1),order);
  assert.equal(placeBell(order,'entry',-1),order);
  const phrase=placeBell(placeBell(order,'entry',0),'window',3);
  assert.deepEqual(phrase,['entry','desk','window']);
  assert.equal(inTune(placeBell(phrase,'birthday',3)),true);
  assert.deepEqual(placeBell([], 'desk',3),['desk']);
});

test('handwritten lights keep separate strokes separate, even with pauses or dots',()=>{
  assert.equal(inkTargets([[]],140),null);
  const dot=inkTargets([[[.3,.5]]],25);
  assert.equal(dot.length,75);
  assert.ok(dot.every(Number.isFinite));
  const stars=inkTargets([[[0,0],[0,1]],[[1,1],[1,1],[1,0]]],480);
  assert.deepEqual(stars,inkTargets([[[0,0],[0,.2],[0,1]],[[1,1],[1,0]]],480));
  for(let i=0;i<stars.length;i+=3){
    assert.ok(Math.abs(stars[i])>.2);
    assert.ok(Math.abs(stars[i+1])<.35);
    assert.ok(stars[i+2]>0&&stars[i+2]<1);
  }
});

test('the bell light follows the phrase and fades across rests',()=>{
  const at=beat=>chimeLights(beat*CAROL_BEAT);
  assert.deepEqual(at(-.1),[]);
  assert.equal(at(.25)[0].accent,true);
  assert.ok(at(.25)[0].power>at(.85)[0].power);
  assert.deepEqual(at(15.9),[]);
  assert.ok(at(30.25)[0].height<at(29.25)[0].height);
  assert.deepEqual(at(32),[]);
});

test('opening older snow scenes keeps the hand-picked tree separate from old presets',async()=>{
  const {restoreAtelier,restoreLook,LOOKS}=await import('../src/christmas/looks.js');
  const custom=restoreLook({palette:6,topper:2,sky:2,snow:2});
  for(const old of [{...LOOKS[0],ornament:0},{...LOOKS[3],shape:3}]){
    const current=restoreLook(old);
    assert.deepEqual(restoreAtelier({current,custom}),{current:restoreLook(LOOKS[current.palette]),custom});
    assert.deepEqual(restoreAtelier({edition:2,current,custom:current}),{current,custom:current});
    assert.deepEqual(restoreAtelier({current,custom:current}),{current,custom:current});
  }
  assert.deepEqual(restoreAtelier({current:custom,custom}),{current:custom,custom});
});
