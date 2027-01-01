import { test } from 'node:test';
import assert from 'node:assert/strict';
import { snowPath } from '../src/christmas/branch-light.js';
import { firstShell } from '../src/christmas/fireworks.js';
import { wishFlight, flight } from '../src/christmas/sky-paper.js';
import { bankLight } from '../src/christmas/winter-shore.js';
import { countdown } from '../src/christmas/midnight.js';

test('the returning star clears the verse and meets the window at any print scale',()=>{
  for(const scale of [1,3.2]){
    const at=t=>snowPath({},t,861*scale,177*scale,600*scale,157*scale,645*scale);
    assert.equal(at(0).x,861*scale);
    assert.ok(Math.abs(at(1).x-157*scale)<1e-9&&Math.abs(at(1).y-645*scale)<1e-9);
    for(let i=0;i<=100;i++){
      const {x,y}=at(i/100);
      assert.ok(x>540*scale||y>480*scale);
    }
  }
});

test('the first pair of fireworks fits above the portrait year and inside both edges',()=>{
  for(const [w,h] of [[320,568],[390,844],[768,1024],[1200,760],[3840,2160]]){
    for(const right of [false,true]){
      const {x,y,radius}=firstShell(w,h,right,.25*Math.min(w,h));
      assert.ok(x*w>radius&&(1-x)*w>radius);
      assert.ok(y*h>radius);
      if(h>w)assert.ok(y+radius/h<.215);
    }
  }
});

test('both wish lights leave the same paper and enter the existing breeze without jumping',()=>{
  for(const x of [.13,.87]){
    const seed={x,y:.61,origin:.5,near:true,duration:8,travel:.66,phase:1,size:.1};
    const start=wishFlight(seed,0,0,true);
    assert.equal(start.x,.5);
    const halfway=wishFlight(seed,.0625,0,true);
    assert.ok(x<.5?halfway.x<.5:halfway.x>.5);
    assert.ok(halfway.y<start.y&&halfway.size>start.size);
    for(const wind of [-.64,0,.64]){
      const later=wishFlight(seed,.25,wind,true),ordinary=flight(seed,.25,wind);
      for(const name of ['x','y','tilt','size'])assert.ok(Math.abs(later[name]-ordinary[name])<1e-9);
    }
  }
});

test('the town answers the clock, the river answers the wish, and both settle',()=>{
  const town=(x,t)=>bankLight(false,x,800,countdown+t,0);
  const river=(x,a)=>bankLight(true,x,800,-1,a);
  assert.equal(town(138,0),0);
  assert.ok(town(138,.6)>town(900,.6));
  assert.ok(town(138,3)>0&&town(138,3)<town(138,.52));
  assert.equal(river(800,0),0);
  assert.ok(river(800,.36)>river(400,.36));
  assert.equal(river(300,1),1);
});
