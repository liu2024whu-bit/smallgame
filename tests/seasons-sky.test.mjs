import test from 'node:test';
import assert from 'node:assert/strict';
import {makeEdition} from '../src/seasons/edition.js';
import {neutral} from '../src/seasons/studio/design.js';
import {leaves} from '../src/seasons/catalog.js';
import {sculpture} from '../src/seasons/sky/subjects.js';
import {hasStage,frameFor,camera,along,mountFrame,atmosphere} from '../src/seasons/sky/view.js';
import {lightVerse} from '../src/seasons/sky/verses.js';
import {project} from '../src/seasons/sky/draw.js';
import {pendantPoses,hitPendant} from '../src/seasons/photos/pendants.js';
import {workshop} from '../src/seasons/sky/grains.js';

const topics=leaves.filter(item=>hasStage(item.id));
test('Existing tree, clock and spring lantern still lead to their own chapters',()=>{
  assert.deepEqual(leaves.filter(i=>!hasStage(i.id)).map(i=>i.id).sort(),['christmas','spring','year-end']);
  assert.equal(topics.length,45);
  assert.equal(hasStage('unknown'),false);
});
test('Every other topic has its own reproducible subject, gesture and complete perspective',()=>{
  const signatures=new Set();
  for(const item of topics){
    const label=lightVerse(item),dots=sculpture(item.id);
    assert.ok(label.title&&label.first&&label.second&&label.action,item.id);
    assert.ok([...label.title].length<=7,item.id);
    assert.ok(dots.length>1500&&dots.length<7200,item.id);
    signatures.add(JSON.stringify(dots.slice(-6)));
    for(const p of dots){
      assert.ok(Object.values(p).every(Number.isFinite),item.id);
      assert.ok(p.size>0&&Number.isInteger(p.ink)&&p.ink>=0&&p.ink<=7,item.id);
      for(let step=0;step<12;step++){
        const turn=step*Math.PI/6;
        const [u,v]=project(p.x,p.y,p.z,turn,-.123);
        assert.ok(Math.abs(u)<.49&&Math.abs(v)<.506,item.id);
      }
    }
  }
  assert.equal(signatures.size,topics.length);
  const prior=sculpture('lantern');
  for(const id of ['birthday','qixi','meeting','eve','arbor'])sculpture(id);
  assert.deepEqual(sculpture('lantern'),prior);
});
test('Fractional detail budgets never sample beyond the last petal',()=>{
  const w=workshop('petals');
  w.cloud(10.1,u=>[u,Math.sqrt(1-u),0]);
  assert.ok(w.dots.every(d=>d.phase>=0&&d.phase<1&&Number.isFinite(d.y)));
});
test('Unpinned Qixi photos clear both birds, follow a turn and stay tappable',()=>{
  const turn={angle:1,speed:2,time:3},card={id:'qixi'},time=3.42;
  const mount=mountFrame(card,turn,time);
  for(let count=1;count<=6;count++){
    const photos=Array(count);
    for(const [index,p] of pendantPoses(card,photos,time).entries()){
      const x=p.x/900-.5+mount.x,y=(p.y-300)/900+mount.y;
      assert.ok(y-p.radius/900>.18&&y+p.radius/900<.46);
      assert.ok(Math.abs(x)+p.radius/900<.5);
      assert.equal(hitPendant(card,photos,time,x+.5-mount.x,(y-mount.y)*1.5+.5),index);
    }
  }
  assert.ok(mount.x>0);
  assert.deepEqual(mountFrame({...card,pins:[[473,335]]},turn,time),{x:0,y:0});
});
test('Search includes light scenes and the weather selector respects custom choices',()=>{
  const book=makeEdition('2027-01-01');
  for(const item of topics)
    assert.ok(book.results(lightVerse(item).title).some(i=>i.id===item.id));
  assert.equal(atmosphere({id:'winter-solstice'}).fall,2);
  assert.equal(atmosphere({id:'valentine'}).fall,1);
  assert.equal(atmosphere({id:'qingming'}).fall,8);
  for(const design of [{...neutral,fall:4},{...neutral,density:0}])
    assert.equal(atmosphere({id:'lantern',design}),design);
});
test('The clean view, desk and greeting share the same projection during a turn',()=>{
  for(const [w,h] of [[320,568],[390,844],[1024,768],[812,375],[1366,850],[3840,2160]]){
    const a=frameFor(w,h),b=frameFor(w,h,false,true),desk=frameFor(w,h,true);
    assert.equal(b.x,w/2);
    for(const p of [a,b,desk,along(a,b,.5),along(b,desk,.3)]){
      assert.ok(p.x-p.size*.49>0&&p.x+p.size*.49<w);
      assert.ok(p.y-p.size*.48>0&&p.y+p.size*.48<h);
    }
    assert.deepEqual(along(a,b,1),b);
    assert.deepEqual(along(desk,b,0),desk);
  }
  const turn={angle:.35,speed:2,time:3};
  assert.ok(camera(turn,3.6)>camera(turn,3));
  assert.ok(camera(turn,12)>camera(turn,3.6));
  assert.ok(Math.abs(camera(turn,12)-(.35+2/3.4))<1e-10);
});
