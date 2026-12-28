import {test} from 'node:test';
import assert from 'node:assert/strict';
import {petals} from '../src/seasons/gallery/blossoms.js';
import {shell} from '../src/seasons/gallery/pyrotechnics.js';
import {strokeOfTwelve,village} from '../src/christmas/dial.js';
import {shot,sequence,zero} from '../src/seasons/gallery/score.js';

test('the five selectable shells have different silhouettes and retain their timing in a replay',()=>{
  const rows=petals.map((_,i)=>shot(.38,.42,i?.3:0,i));
  const replay=sequence(rows);
  assert.deepEqual(replay.map(s=>s.hue),[0,1,2,3,4]);
  for(const small of [true,false]){
    const rows=new Set();
    for(const [j,event] of replay.entries()){
      const points=[];
      const mark=(...args)=>points.push(args);
      const p={point:mark,star:mark,w:small?278:926,small,wave:mark,look:{wind:1}};
      assert.ok(Math.abs(event.at-zero-j*.3)<1e-9);
      for(const t of [-1,3])shell(p,event.x,.46,t,event.hue,99,.644);
      assert.equal(points.length,0);
      for(const t of [.2,.51,1.23,1.89,2.32])shell(p,event.x,.46,t,event.hue,99,.644);
      assert.ok(points.length>=120&&points.every(args=>args.every(Number.isFinite)));
      rows.add(JSON.stringify(points.map(p=>p.slice(1,3))));
    }
    assert.equal(rows.size,5);
  }
});

test('the painted windows light up one after another and the chime has a finite end',()=>{
  const counts=[];
  for(const t of [1.9,3.2,4.8]){
    const points=[];
    village((...p)=>points.push(p),0,1,390,5,t);
    assert.ok(points.every(args=>args.every(Number.isFinite)));
    counts.push(points.length);
  }
  assert.equal(counts[0],0);
  assert.ok(counts[1]>0&&counts[1]<counts[2]);
  for(const t of [-1,5.7])strokeOfTwelve(()=>assert.fail('unexpected afterimage'),0,1,2,390,t);
});
