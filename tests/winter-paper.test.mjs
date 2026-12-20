import test from 'node:test';
import assert from 'node:assert/strict';
import { flight, visibility, LANTERN_SKY } from '../src/christmas/sky-paper.js';
import { LOOKS, OPTIONS, restoreAtelier, restoreLook, nextLook } from '../src/christmas/looks.js';
import { readLetter, letterCode } from '../src/christmas/letter-code.js';

test('paper lanterns lift at the touch point and drift with the chosen wind',()=>{
  const seed={x:.6,y:.8,phase:1.42,near:true,size:.1,travel:.85};
  const start=flight(seed,0,0);
  assert.equal(start.x,seed.x);
  assert.equal(start.y,seed.y);
  assert.equal(start.size,seed.size);
  let last=start;
  for(let step=1;step<=100;step++){
    const t=step/100,p=flight(seed,t,0);
    assert.ok(p.y<last.y&&p.size<last.size&&p.size>0);
    assert.ok(p.opacity>=0&&p.opacity<=1);
    assert.ok(flight(seed,t,-.64).x<p.x&&flight(seed,t,.64).x>p.x);
    last=p;
  }
  assert.equal(last.opacity,0);
  assert.deepEqual(flight(seed,1.6,0),last);
});

test('drifting lights fade clear of the greeting, then yield to the light drawing',()=>{
  assert.equal(visibility({x:.33,y:.3},false,true,0),0);
  assert.equal(visibility({x:.83,y:.26},false,true,1),0);
  assert.equal(visibility({x:.5,y:.25},true,true,0),0);
  assert.equal(visibility({x:.5,y:.7},true,true,1),0);
  assert.equal(visibility({x:.92,y:.74},false,true,0),1);
  assert.equal(visibility({x:.78,y:.25},false,false,0),1);
  assert.equal(visibility({x:.78,y:.25},false,false,1),0);
});

test('lantern scene survives cycling, custom saves and the letter link',()=>{
  const lantern=LOOKS.find(p=>p.sky===LANTERN_SKY);
  assert.ok(lantern);
  assert.equal(OPTIONS.sky[lantern.sky+1],'放灯');
  assert.equal(nextLook(LOOKS[0],null,-1),lantern);
  const custom=restoreLook({...lantern,wind:2,shape:4});
  const saved=restoreAtelier({edition:2,current:custom,custom});
  assert.deepEqual(saved.current,custom);
  assert.deepEqual(saved.custom,custom);
  for(const look of [...LOOKS,custom]){
    assert.deepEqual(readLetter(letterCode({look,fields:{}})).look,restoreLook(look));
  }
});
