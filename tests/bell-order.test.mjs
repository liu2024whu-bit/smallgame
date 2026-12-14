import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inTune, moveBell } from '../src/puzzles/christmas.js';

test('Moving a bell inserts it in either direction and leaves the other bells in order',()=>{
  const order=Object.freeze(['entry','desk','window','birthday']);
  for(let length=2;length<=order.length;length++){
    const initial=Object.freeze(order.slice(0,length));
    for(let from=0;from<length;from++)for(let to=0;to<length;to++){
      const next=moveBell(initial,from,to);
      assert.equal(next[to],initial[from]);
      assert.deepEqual(next.filter((_,i)=>i!==to),initial.filter((_,i)=>i!==from));
      assert.deepEqual(moveBell(next,to,from),initial);
    }
  }
});

test('Empty spaces, out-of-bounds moves and the original position do nothing',()=>{
  const partial=['birthday','entry'];
  for(const index of [-1,2,3,0.5,'1',null,undefined,NaN]){
    assert.equal(moveBell(partial,index,0),partial);
    assert.equal(moveBell(partial,0,index),partial);
  }
  assert.equal(moveBell(partial,1,1),partial);
});

test('A misplaced bell can complete the tune without removing any bell',()=>{
  const order=['birthday','entry','desk','window'];
  assert.equal(inTune(order),false);
  assert.equal(inTune(moveBell(order,0,3)),true);
});
