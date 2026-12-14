import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budAt, crownAt, CROWN_AT, touchesTree, unfurl } from '../src/christmas/growth.js';

test('Growth climbs from the bottom tier and opens the tips last',()=>{
  for(let tier=9;tier>=0;tier--){
    const root=budAt(tier,0,0);
    if(tier)assert.ok(root<budAt(tier-1,0,0));
    const tip=budAt(tier,1,1);
    assert.ok(tip>root);
    const branch={bud:tip};
    assert.equal(unfurl(branch,tip),0);
    assert.ok(unfurl(branch,tip+.09)<unfurl(branch,tip+.17));
    assert.equal(unfurl(branch,1),1);
  }
});

test('The last lamp comes on by the time the star settles',()=>{
  const last={bud:.755,strand:true};
  assert.equal(unfurl(last,0),0);
  assert.equal(unfurl(last,CROWN_AT),1);
  assert.equal(crownAt(.5).lit,0);
  assert.ok(crownAt(CROWN_AT).pulse>0);
  assert.equal(crownAt(1).lit,1);
  assert.ok(crownAt(1).pulse<.05);
});

test('Taps in the hollow of a lit ribbon count, unlit tips and empty sky do not',()=>{
  const points=[[43,10],[57,10],[18,85],[82,85],[2,Infinity]]
    .map(([screenX,screenY])=>({screenX,screenY}));
  assert.equal(touchesTree(points,22,10,10),false);
  assert.equal(touchesTree(points,22,85,10),true);
  assert.equal(touchesTree(points,50,85,10),true);
  assert.equal(touchesTree(points,7,85,10),false);
  assert.equal(touchesTree(points,7,85,15),true);
  assert.equal(touchesTree(points,50,45,15),false);
});
