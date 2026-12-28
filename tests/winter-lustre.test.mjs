import test from 'node:test';
import assert from 'node:assert/strict';
import {haloPoint,chimeWave,garlandLight} from '../src/christmas/lustre.js';
import {countdown} from '../src/christmas/midnight.js';
import {treeModel} from '../src/christmas/tree.js';

const turn=Math.PI*2;

test('the chime travels from the star to six and retires before another beat',()=>{
  for(const t of [-1,0,1,2,countdown,countdown+1.34,200]){
    for(const c of [-1,-.25,0,.25,1])assert.equal(chimeWave(t,c),0);
  }
  assert.ok(chimeWave(.1,1)>.47);
  assert.equal(chimeWave(.1,-1),0);
  assert.ok(chimeWave(countdown+1.05,-1)>.9);
  assert.equal(chimeWave(countdown+1.05,1),0);
  assert.equal(chimeWave(2.1,1),chimeWave(2.1,1.000000001));
});

test('both lengths of garland receive continuous sweeps, including full turns',()=>{
  for(const compact of [true,false]){
    const {wire}=treeModel(compact);
    const bulbs=wire.filter(p=>p.bulb);
    for(const time of [0,.25,2.4,10.8,1800]){
      let on=0;
      for(const p of bulbs){
        const alpha=garlandLight(p.along,time);
        assert.ok(alpha>=0&&alpha<=1);
        assert.ok(Math.abs(alpha-garlandLight(p.along,time+.00001))<.001);
        if(alpha>.5)on++;
      }
      assert.ok(on>8&&on<28);
    }
  }
});

test('the lantern rises on both sides of the silk while the clock circles its axle',()=>{
  const point=(spring,seed,idx=0)=>haloPoint({},idx,seed,spring,2,0,0,1,-1);
  const bottom=point(true,0),top=point(true,turn*.99999);
  assert.ok(bottom.y>.21&&bottom.light===0);
  assert.ok(top.y<-.36&&top.light<.001);
  assert.ok(point(true,Math.PI,1).x>.3);
  assert.ok(point(true,Math.PI,2).x<-.3);
  assert.ok(point(false,0).y<-.32);
  assert.ok(point(false,Math.PI/2).x>.32);
  assert.ok(point(false,Math.PI).y>.32);
  assert.ok(point(false,1.5*Math.PI).x<-.32);
});

test('repeated samples for a paused preview and a print stay aligned at any stage',()=>{
  const out={};
  for(const spring of [true,false])for(const progress of [0,.36,1]){
    for(let i=0;i<290;i++){
      const args=[i,i*2.39996%turn,spring,i%4,1.6,-.45,progress,3.23];
      const print=haloPoint({},...args);
      assert.equal(haloPoint(out,...args),out);
      assert.deepEqual(print,out);
      assert.ok(Math.hypot(out.x,out.y)<.66&&out.light>=0);
    }
  }
});
