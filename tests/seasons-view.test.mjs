import test from 'node:test';
import assert from 'node:assert/strict';
import {project,full} from '../src/seasons/gallery/lens.js';
import {surfacePixels,intervals} from '../src/seasons/gallery/frames.js';

const phone={width:375,height:750,w:375,h:250};
const centre={x:0,y:0};
test('pinch keeps a painted point under the fingers and recentres a shorter edge',()=>{
  const anchor={x:65,y:-25};
  const zoom=project(full,anchor,anchor,2,phone);
  assert.deepEqual(zoom,{scale:2,x:-65,y:0});
  const moved=project(zoom,centre,{x:27,y:18},1,phone);
  assert.equal(moved.x+anchor.x*moved.scale,anchor.x+27);
  assert.equal(moved.y,0);
  assert.deepEqual(project(moved,anchor,anchor,.45,phone),full);
});

test('a long drag stops at the edge of the painting in portrait and landscape',()=>{
  const out={x:-5050,y:2999};
  for(const frame of [phone,{width:712,height:360,w:540,h:360}]){
    const zoom=project(full,centre,out,9,frame);
    assert.equal(zoom.scale,3.5);
    assert.equal(zoom.x,(frame.width-zoom.scale*frame.w)/2);
    assert.equal(zoom.y,(zoom.scale*frame.h-frame.height)/2);
    assert.deepEqual(project(zoom,out,centre,0,frame),full);
  }
});

test('motion retains finer detail on the print than on the background',()=>{
  assert.deepEqual(surfacePixels(390,844,3,true,true),[481,1040]);
  assert.deepEqual(surfacePixels(480,320,3,false,true),[1200,800]);
  assert.deepEqual(surfacePixels(390,260,1,false,true),[390,260]);
  assert.deepEqual(surfacePixels(0,0,3,false,true),[0,0]);
  for(const outer of [true,false]){
    const [w,h]=surfacePixels(3840,2160,3,outer,false);
    assert.ok(w<=1920&&w*h<2261000);
  }
});
test('a settled lens refines ink and mounted pictures without touching the background',()=>{
  for(const [ratio,small] of [[1,true],[2,true],[1.25,false]]){
    const size=scale=>surfacePixels(360,240,ratio,false,small,scale);
    const normal=size(1);
    assert.deepEqual(size(2),normal.map(n=>n*2));
    assert.deepEqual(size(1),surfacePixels(360,240,ratio,false,small));
    const sky=scale=>surfacePixels(360,740,ratio,true,small,scale);
    assert.deepEqual(sky(3.5),sky(1));
    assert.deepEqual(size(project(full,centre,centre,.5,phone).scale),normal);
  }
});
test('the lens has a bounded frame budget even at maximum pinch and high device density',()=>{
  const zoom=project(full,centre,centre,6,phone).scale;
  assert.deepEqual(surfacePixels(390,260,3,false,true,zoom),[1920,1280]);
  assert.deepEqual(surfacePixels(1560,1040,3,false,false,zoom),[2400,1600]);
  for(const small of [true,false]){
    let prior=0;
    for(const scale of [1,1.01,1.25,1.5,2,2.25,2.5,3,zoom]){
      const [w,h]=surfacePixels(1024,1024,2,false,small,scale);
      assert.ok(w*h>=prior);
      assert.ok(w*h<=(small?2460000:3842000));
      prior=w*h;
    }
  }
});
test('a touch restores the full clock and the hidden print follows only the background',()=>{
  const rates=(visible,touch)=>intervals(false,false,true,true,visible,touch);
  const [front,air]=rates(true,false);
  assert.ok(front<air);
  assert.deepEqual(rates(true,true),[front,front]);
  assert.deepEqual(rates(false,false),[air,air]);
  assert.ok(intervals(false,true,true,true,true,false)[0]>front);
});
