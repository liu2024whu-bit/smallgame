import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leaves,plateURL,occasion} from '../src/seasons/catalog.js';
import {frameFor} from '../src/seasons/sky/view.js';
import {position,setting} from '../src/seasons/sky/places.js';
import {sampling,cadence} from '../src/seasons/sky/budget.js';
import {sculpture} from '../src/seasons/sky/subjects.js';
import {SCENES,LOOKS,clockLook,springLook,landscapeFor} from '../src/christmas/looks.js';

const ids=leaves.filter(item=>!item.chapter).map(item=>item.id);

test('all 47 settings exist and keep the original four shores on the Christmas tree',()=>{
  assert.equal(ids.length+2,47);
  const sources=new Set();
  for(const id of ids){
    const plan=setting(id);
    assert.ok(plan?.lamps.length,id);
    assert.ok(plan.lamps.flat().every(n=>n>0&&n<1),id);
    sources.add(plan.url);
  }
  for(const look of [clockLook,springLook]){
    const path=landscapeFor(look);
    assert.ok(!sources.has(path));
    sources.add(path);
    for(const [scene,url] of SCENES.entries())if(scene!==look.scene){
      assert.equal(landscapeFor({...look,scene}),url);
    }
  }
  assert.equal(sources.size,27);
  for(const id of ids)if(setting(id).study)
    assert.equal(setting(id).url,({'dragon-head':'assets/seasons/view-summer.webp',meeting:'assets/seasons/view-autumn.webp'})[id]??plateURL(occasion(id)));
  for(const url of sources){
    const bytes=readFileSync(new URL('../'+url,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP',url);
  }
  for(const look of LOOKS)assert.equal(landscapeFor(look),SCENES[look.scene]);
});

test('the view and its distant lights share one horizon at every aspect ratio',()=>{
  for(const id of ids)for(const [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1366,850],[3840,2160],[2160,3840]]){
    for(const [edit,print] of [[false,false],[true,false],[false,true]]){
      const view=frameFor(w,h,edit,print);
      const {X,Y,W,H,horizon,bottom}=position(id,w,h,view);
      assert.ok(X<=.001&&X+W>=w-.001&&bottom>0,id);
      assert.ok(Math.abs(W/H-1.5)<1e-7,id);
      assert.ok(horizon>0&&horizon<h,id);
      assert.ok(Math.abs((horizon-Y)/H-setting(id).line)<1e-7,id);
      assert.ok(view.x-.48*view.size>=0&&view.x+.48*view.size<=w,id);
    }
  }
});

test('particle subsets stay stable during gestures and the print contains every grain',()=>{
  for(const id of ids){
    const points=sculpture(id);
    const print=sampling(points,id,true,true,false,true);
    assert.equal(print.samples.length,points.length);
    assert.equal(print.detail,1);assert.equal(print.boost,1);
    const compact=sampling(points,id,true,false,false,true);
    const normal=sampling(points,id,false,false,false);
    const settled=sampling(points,id,true,false,true,true);
    assert.ok(compact.samples.length<=normal.samples.length,id);
    assert.equal(compact,sampling(points,id,true,false,false,true));
    const all=new Set(normal.samples);
    assert.ok(compact.samples.every(q=>all.has(q)),id);
    const keep=new Set(compact.samples);
    assert.ok(settled.samples.every(q=>q.persistent&&keep.has(q)),id);
    assert.ok(print.samples.every(q=>[7,10,30,38].includes(q.p.part)?keep.has(q):true),id);
    assert.ok(normal.samples.every(q=>Number.isFinite(q.delay)),id);
  }
});

test('a single pause does not thin the glow, sustained stalls do, recovery is gradual',()=>{
  const measure=cadence();
  let t=1;
  assert.equal(measure(t),false);
  assert.equal(measure(t+=.084),false);
  assert.equal(measure(t+=3),false);
  for(let j=0;j<12;j++)measure(t+=.048);
  assert.equal(measure(t+=.016),true);
  for(let j=0;j<300;j++)measure(t+=.016);
  assert.equal(measure(t+=.016),false);
});
