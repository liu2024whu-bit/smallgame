import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {arrival,arrive,sequence} from '../src/seasons/sky/entrance.js';
import {sculpture} from '../src/seasons/sky/subjects.js';

test('the bridge meets in the middle, blossoms climb, pages unfold and silk hangs down',()=>{
  const when=(id,x,y)=>sequence(arrival(id),x,y);
  for(const side of [-1,1]){
    assert.ok(when('qixi',side*.39,.19)<when('qixi',0,-.09));
    assert.ok(when('reading',side*.32,0)>when('reading',0,0));
  }
  assert.ok(when('equinox',0,.27)<when('equinox',.16,.08));
  assert.ok(when('start-spring',.28,.34)<when('start-spring',-.24,-.21));
  assert.ok(when('lantern',0,-.31)<when('lantern',0,.28));
});

test('turning a moving object does not rewind its formation, including the slower ink mode',()=>{
  const a={},b={};
  for(const {id,chapter} of leaves){
    if(chapter)continue;
    const kind=arrival(id);
    assert.ok(kind,id);
    const points=sculpture(id);
    for(let i=0;i<points.length;i+=73){
      const p=points[i],{x,y,z}=p;
      let last=0;
      for(const time of [0,.2,.5,.9,1.2,1.6,2,2.4]){
        arrive(a,kind,p,x,y,z,time,1.28,1);
        arrive(b,kind,p,-x,-y,-z,time,1.28,-1);
        assert.equal(a.amount,b.amount,id);
        assert.ok(a.amount>=last&&a.amount<=1,id);
        assert.ok(Number.isFinite(a.x+a.y+a.z),id);
        last=a.amount;
      }
      assert.deepEqual(a,{amount:1,x,y,z},id);
    }
  }
});
