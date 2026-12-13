import test from 'node:test';
import assert from 'node:assert/strict';
import {beltNotchAt,BELT_RATIO_POINTS,BELT_CAMERAS} from '../src/data/belt.js';
import {createFilmPlayer,reelPosition} from '../src/services/film-player.js';

test('both projector views include every selectable feed notch',()=>{
 for(const [left,,width] of [BELT_CAMERAS.whole,BELT_CAMERAS.right]){
  BELT_RATIO_POINTS.forEach((x,i)=>{
   assert.ok(x>left&&x<left+width);
   assert.equal(beltNotchAt(x-10),i);
   assert.equal(beltNotchAt(x+10),i);
  });
 }
});
test('scrub the full reel in either direction without changing the strip order',()=>{
 const player=createFilmPlayer(),order=Object.freeze([2,0,1]);
 for(const [position,id] of [[0,2],[1/3,0],[.9,1],[.49,0],[.24,2],[1,1]]){
  player.seekReel(order,position);
  const snap=player.snapshot();
  assert.equal(snap.id,id);
  assert.deepEqual(snap.frames,order);
  assert.ok(Math.abs(reelPosition(order,snap.id,snap.phase)-position)<1e-8);
  assert.equal(snap.playing,false);
  assert.equal(snap.finished,position===1);
 }
 player.select(2,1,[1,2,0]);
 assert.equal(player.snapshot().id,2);
 assert.equal(player.snapshot().finished,false);
 player.dispose();
});
