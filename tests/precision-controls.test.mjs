import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pinOffset} from '../src/ui/interactions/music.js';
import {crankPath} from '../src/services/music-crank.js';
import {MUSIC_LANES,musicPoint,musicNoteAt} from '../src/data/melody-apparatus.js';
import {reorderSlot} from '../src/ui/interactions/reorder.js';
import {sweptTargets} from '../src/ui/interactions/sweep.js';
import {BELT_WHEELS} from '../src/data/belt.js';
import {BELT_EDGES} from '../src/puzzles/belt.js';

test('music pins keep grip offset only when the original notch was touched',()=>{
  MUSIC_LANES.forEach((_,index)=>{
    for(let note=0;note<=4;note++){
      const [x,y]=musicPoint(index,note);
      for(const sign of [-1,1]){
        if(note+sign<0||note+sign>4)continue;
        assert.equal(pinOffset(index,note,x,y-12*sign),-12*sign);
        const offset=pinOffset(index,note,x,y-34*sign);
        assert.equal(Math.round(musicNoteAt(index,y-44*sign-offset)),note+sign);
      }
    }
  });
});

test('music crank continues from the release pose in either direction without skipping intermediate frames',()=>{
  for(const start of [-530,-285,-60,0,44,120,283,830]){
    const path=crankPath(start,6);
    assert.deepEqual(path[0],{degrees:start%360,offset:0});
    assert.equal(path.at(-1).offset,1);
    assert.equal(Math.abs(path.at(-1).degrees)%360,0);
    for(let i=1;i<path.length;i++){
      const step=(path[i].degrees-path[i-1].degrees)*(start<0?-1:1);
      assert.ok(step>0&&step<=60);
      assert.ok(path[i].offset>path[i-1].offset);
    }
  }
});

test('small film strips and stamps choose the closest slot when touch margins overlap',()=>{
  const boxes=[0,70,140].map(left=>({left,right:left+60,top:5,bottom:27}));
  assert.equal(reorderSlot(boxes,64,18),0);
  assert.equal(reorderSlot(boxes,66,18),1);
  assert.equal(reorderSlot(boxes,136,18),2);
  assert.equal(reorderSlot(boxes,146,80),-1);
});

test('a fast stroke hits wheels in order, never the empty corners or hidden guides',()=>{
  const boxes=[0,120].map(left=>({left,right:left+100,top:0,bottom:100}));
  boxes.push({left:0,right:0,top:0,bottom:0});
  assert.deepEqual(sweptTargets({x:250,y:50},{x:-10,y:50},boxes),[1,0]);
  assert.deepEqual(sweptTargets({x:-10,y:5},{x:5,y:5},boxes,1),[]);
  assert.deepEqual(sweptTargets({x:50,y:50},{x:50,y:52},boxes),[]);
});

test('every valid projector connection remains traceable in both directions on small and large screens',()=>{
  for(const width of [300,375,450,680,1240]){
    const factor=width/1436;
    const points=BELT_WHEELS.map(w=>({x:w.x*factor,y:w.y*factor,r:Math.max(22,w.r*factor)}));
    const boxes=points.map(({x,y,r})=>({left:x-r,right:x+r,top:y-r,bottom:y+r}));
    for(const [a,b] of BELT_EDGES){
      assert.deepEqual(sweptTargets(points[a],points[b],boxes,1),[b]);
      assert.deepEqual(sweptTargets(points[b],points[a],boxes,1),[a]);
    }
  }
});
