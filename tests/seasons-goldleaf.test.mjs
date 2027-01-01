import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {pieces} from '../src/seasons/sky/marionette.js';
import {flecks,gilding} from '../src/seasons/sky/goldleaf.js';

test('Two fronts meet on the bridge, wings open from a shared hinge and petals from the stamens',()=>{
  const bridge=x=>gilding('qixi',0,x,.41);
  assert.equal(bridge(0),0);
  assert.equal(bridge(.25),bridge(.75));
  assert.equal(bridge(.5),1);
  for(const u of [.125,.5,.875]){
    assert.equal(gilding('ordinary',0,1-u,.2),gilding('ordinary',1,u,.2));
    assert.ok(gilding('reading',7,u,.5)>=gilding('reading',7,.5,.5));
  }
  assert.ok(gilding('equinox',3,.5,.5)<gilding('equinox',3,.8,.3));
  assert.ok(gilding('equinox',1,.5,.94)<gilding('equinox',1,.5,.1));
});

test('Every glint uses an original painted sample, with bounded budgets and stable order',()=>{
  const points=Array.from({length:350},(_,i)=>({
    u:(i%25+.5)/25,v:(Math.floor(i/25)+.5)/14,ink:i%7,a:i/350,b:i*.618%1,
  }));
  const original=new Set(points.map(p=>p.u+','+p.v));
  for(const {id,chapter} of leaves){
    if(chapter)continue;
    for(const {cell} of pieces(id,4,-1,0))for(const rim of [false,true]){
      const bank=points.slice(),plan=flecks(id,cell,bank,rim);
      assert.ok(plan.length>0&&plan.length<=(rim?105:123),id);
      assert.equal(flecks(id,cell,bank,rim),plan);
      assert.deepEqual(flecks(id,cell,points.slice(),rim),plan);
      for(const {u,v,along,strength} of plan){
        assert.ok(original.has(u+','+v),id);
        assert.ok(along>=0&&along<=1&&strength>0&&strength<=1,id);
        if(id==='start-autumn'||id==='white-dew')assert.ok(v<.88);
      }
    }
  }
});
