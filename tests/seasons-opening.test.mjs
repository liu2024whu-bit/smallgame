import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leaves,occasion} from '../src/seasons/catalog.js';
import {gesture,legacyGesture,touches} from '../src/seasons/opening.js';
import {choose} from '../src/seasons/opening/progress.js';

const centre=([,x,y],width=320)=>({x,y,padding:22/width});
const oldPoints={
  valentine:[[.72,.55],[.84,.81]],
  lantern:[[.72,.16],[.31,.58]],
  'dragon-boat':[[.78,.32],[.41,.56]],
  qixi:[[.66,.19],[.39,.85],[.65,.60]],
  'mid-autumn':[[.33,.2],[.36,.68],[.46,.85]],
  halloween:[[.39,.65],[.63,.32]],
  birthday:[[.5,.24]],
  graduation:[[.57,.19],[.36,.72]],
};

test('the original eight letters still open at their original tap positions',()=>{
  assert.deepEqual(leaves.filter(legacyGesture).map(item=>item.id),Object.keys(oldPoints));
  for(const [id,points] of Object.entries(oldPoints)){
    let steps=gesture(occasion(id));
    for(const [x,y] of points){
      const result=choose(steps,{x,y});
      assert.ok(result,id+' '+x+' '+y);
      steps=result.remaining;
    }
    assert.deepEqual(steps,[]);
  }
  for(const id of ['unknown','toString','__proto__']){
    assert.equal(legacyGesture({id}),false);
    assert.equal(gesture({id}),null);
  }
});

test('all 36 sequences can be completed with one button and no movement',()=>{
  for(const item of leaves){
    const original=gesture(item);
    assert.ok(original.length>=(item.id==='birthday'?1:2)&&original.length<=4,item.id);
    for(const width of [232,320,485]){
      let steps=original;
      for(const step of original){
        const [clue,x,y,r,label,{h,parts}]=step;
        assert.ok(clue.length<=32&&label&&clue,item.id);
        for(const [u,v,w,height] of [[x,y,r,h],...parts]){
          assert.ok(u>0&&u<1&&v>0&&v<1&&w>0&&height>0,item.id);
          assert.ok(touches(step,u,v),item.id+' '+label);
        }
        const point=centre(step,width);
        const result=choose(steps,point);
        assert.deepEqual(result.found,[step],item.id);
        steps=result.remaining;
        // Double tapping one object must not collect the next one.
        assert.equal(choose(steps,point),null,item.id+' '+label);
      }
      assert.deepEqual(steps,[]);
      assert.equal(gesture(item),original);
    }
  }
});

test('painted details count, while neighbouring objects and off-plate points do not',()=>{
  for(const [id,index,hits,miss] of [
    ['birthday',0,[[.465,.096],[.538,.077],[.612,.107]],[.54,.31]],
    ['halloween',1,[[.52,.517],[.505,.362],[.598,.456]],[.665,.714]],
    ['qixi',1,[[.347,.892],[.447,.807]],[.67,.65]],
    ['valentine',0,[[.583,.52],[.68,.636]],[.82,.79]],
    ['dragon-boat',0,[[.934,.29],[.804,.316]],[.67,.345]],
    ['arbor',0,[[.68,.44],[.89,.534]],[.47,.51]],
    ['solstice',0,[[.296,.44]],[.32,.17]],
    ['christmas',0,[[.398,.624]],[.505,.529]],
    ['ordinary',2,[[.398,.75],[.49,.744]],[.641,.751]],
  ]){
    const step=gesture(occasion(id))[index];
    for(const [x,y] of hits)assert.ok(touches(step,x,y),id);
    assert.ok(!touches(step,...miss),id);
    assert.ok(!touches(step,-.01,.75,1),id);
    assert.ok(!touches(step,.5,1.05,1),id);
  }
  // Even the smallest shape leaves 22 CSS pixels each side for a finger.
  const star=gesture(occasion('christmas'))[1];
  assert.ok(touches(star,star[1]+21/260,star[2],22/260));
  assert.ok(touches(star,star[1],star[2]+21*1.5/260,22/260));
});

test('drops commit both steps or neither, and two taps reach the same clue',()=>{
  let count=0;
  for(const item of leaves){
    const scene=gesture(item);
    for(const [i,step] of scene.entries()){
      const steps=scene.slice(i);
      const start=centre(step);
      if(!step[5].token){
        assert.equal(choose(steps,start,start),null);
        continue;
      }
      count++;
      const end=centre(steps[1]);
      assert.equal(choose(steps,start,start),null,item.id);
      assert.equal(choose(steps,end,end),null,item.id);
      assert.equal(choose(steps,start,{x:-.01,y:.5}),null,item.id);
      const drag=choose(steps,start,end);
      const tap=choose(steps,start);
      assert.deepEqual(drag.found,steps.slice(0,2),item.id);
      assert.deepEqual(drag.remaining,choose(tap.remaining,end).remaining,item.id);
      assert.deepEqual(steps,scene.slice(i));
    }
  }
  assert.equal(count,10);
});

test('the two objects in a pair can trade places without changing the next reading',()=>{
  let count=0;
  for(const item of leaves){
    const scene=gesture(item);
    for(const [i,step] of scene.entries()){
      if(!step[5].alternate)continue;
      count++;
      const steps=scene.slice(i);
      const reverse=choose(steps,centre(steps[1]));
      assert.deepEqual(reverse.found,[steps[1]],item.id);
      assert.equal(reverse.remaining[0][4],step[4]);
      assert.notEqual(reverse.remaining[0][0],step[0]);
      assert.equal(choose(reverse.remaining,centre(steps[1])),null,item.id);
      assert.deepEqual(choose(reverse.remaining,centre(step)).remaining,steps.slice(2));
      assert.equal(gesture(item)[i],step);
    }
  }
  assert.equal(count,6);
});

test('the player guide lists every occasion in folio order',()=>{
  const guide=readFileSync(new URL('../docs/seasons-puzzles.md',import.meta.url),'utf8');
  const rows=guide.split(/\r?\n/).filter(line=>line.startsWith('| ')).slice(2);
  assert.deepEqual(rows.map(row=>row.split('|')[2].trim()),leaves.map(item=>item.name));
});
