import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDust,orbit} from '../src/christmas/stardust.js';
import {restoreLook,isPreset,nextLook} from '../src/christmas/looks.js';

test('The ribbon orbits the trunk and tapers toward the star at any viewing angle',()=>{
  for(const [narrow,round] of [[0,0],[1,0],[0,1]]){
    for(let i=0;i<=36;i++){
      const angle=2*Math.PI*i/36;
      const foot=orbit(0,angle,narrow,round);
      const tip=orbit(1,angle,narrow,round);
      assert.ok(foot.y>.81&&foot.y<.97);
      assert.ok(tip.y<.065&&Math.abs(tip.x)<.06);
      const reverse=orbit(0,angle+Math.PI,narrow,round);
      assert.ok(Math.abs(reverse.z+foot.z)<1e-12);
    }
  }
});

test('The new silhouette round-trips through saved looks and the original presets',()=>{
  const custom=restoreLook({shape:4,ornament:4,sky:1});
  assert.equal(custom.shape,4);
  assert.ok(!isPreset(custom));
  assert.deepEqual(nextLook(nextLook(custom,custom,1),custom,-1),custom);
});

test('Depth passes are stable while paused and leave no trail on the photographs',()=>{
  const strokes=[];
  const dust=createDust((...stroke)=>strokes.push(stroke),true);
  const scene={cx:200,top:0,scale:370,angle:2,time:4,shape:2,shift:1,progress:1,turn:0,elapsed:2};
  function paint(fade){
    dust.prepare({...scene,fade});
    dust.draw(true,1,2);
    dust.draw(false,1,2);
    return strokes.splice(0);
  }
  const a=paint(1);
  assert.ok(a.length>300 && a.flat().every(Number.isFinite));
  assert.deepEqual(a,paint(1));
  assert.deepEqual(paint(0),[]);
  dust.sweep(120,240,42,4,370);
  dust.release(4.1,370,1,2,1);
  assert.ok(strokes.length);
  strokes.length=0;
  dust.reset();
  dust.release(4.2,370,1,2,1);
  assert.equal(strokes.length,0);
});
