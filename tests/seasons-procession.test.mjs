import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {sceneOf} from '../src/seasons/scenes.js';
import {procession} from '../src/seasons/gallery/procession.js';

function draw(scene,beat,small=true,wind=0){
  const marks=[];
  const point=(ink,x,y,d,a,aspect=1)=>marks.push({ink,x,y,d,a,aspect});
  const star=(...args)=>{point(...args);marks.at(-1).star=true;};
  procession({w:900,small,look:{wind},point,star},scene,beat+7,beat);
  return marks;
}
test('every close-up has a distinct score and vanishes outside its 3.9 seconds',()=>{
  const signatures=new Set();
  for(const {id,scene} of leaves){
    for(const b of [-1,0,3.9,7])assert.equal(draw(scene,b).length,0,id);
    const peak=draw(scene,1.95);
    assert.ok(peak.length>=168,id);
    signatures.add(JSON.stringify(peak.slice(0,10)));
    draw(scene,3.1);
    assert.deepEqual(draw(scene,1.95),peak,id);
  }
  assert.equal(signatures.size,leaves.length);
});
test('both displays preserve the painted bounds, easing and peak particle budgets',()=>{
  for(const {scene,id} of leaves){
    for(const small of [true,false]){
      let count=0;
      for(let i=1;i<20;i++){
        const frame=draw(scene,3.9*i/20,small,i%3);
        count=Math.max(count,frame.length);
        assert.ok(frame.filter(p=>p.star).length<=(small?4:6),id);
        for(const {x,y,d,a,ink,aspect} of frame){
          assert.ok(x>0&&x<1&&y>0&&y<1&&d>0&&d<40&&a>=0&&a<=1&&aspect>0&&aspect<=1,id);
          assert.ok(Number.isInteger(ink)&&ink>=0&&ink<=6,id);
        }
      }
      assert.ok(count>=(small?170:340)&&count<=(small?180:360),id);
      for(const beat of [.08,3.82])assert.ok(draw(scene,beat,small).every(p=>p.a<.09),id);
    }
  }
});
test('light reaches water only where the print has a reflection',()=>{
  const end=(id,beat)=>draw(sceneOf(id),beat);
  assert.ok(end('qixi',.23).every(p=>p.y<.25));
  assert.ok(end('qixi',3.63).every(p=>p.y>.62));
  assert.ok(end('newyear',2.05).some(p=>p.aspect<.4&&p.y>.5));
  assert.ok(end('mid-autumn',3.63).every(p=>p.y>.7));
  for(const id of ['birthday','ordinary','valentine','lantern','spring']){
    assert.ok(end(id,2.05).every(p=>p.aspect===1),id);
  }
});
