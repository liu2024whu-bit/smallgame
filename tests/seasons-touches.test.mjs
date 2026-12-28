import test from 'node:test';
import assert from 'node:assert/strict';
import {responses} from '../src/seasons/gallery/atmosphere.js';
import {sceneOf,views} from '../src/seasons/scenes.js';
import {leaves} from '../src/seasons/catalog.js';
import {motif} from '../src/seasons/gallery/pigment.js';
import {fields,neutral} from '../src/seasons/studio/design.js';

// Record the paint commands for one input, independently of the ambient scene.
function trace(id,{path=0,x=.5,y=.5,u=.42,wind=0,hand=false,contact=false,outside='',original=false,small=true,spark=0}={}){
  const source=sceneOf(id),scene=outside?{...source,view:outside}:source;
  const marks={object:[],point:[],burst:[],wave:[],star:[]};
  const p={w:900,small,look:{...neutral,path,wind,spark,view:original?0:views.indexOf(outside)+1}};
  for(const k in marks)p[k]=(...args)=>marks[k].push(args);
  responses(p,scene,2*u,[{x,y,hand,contact,time:0,life:2}],!!outside);
  return marks;
}

test('the graduation scene takes over the flight without losing the contact light',()=>{
  const tap=options=>trace('graduation',{x:.296,y:.19,u:.12,...options});
  assert.equal(tap({x:.428,y:.697}).object.length,0);
  assert.equal(tap().object.length,1);
  const opening=tap({contact:true});
  assert.equal(opening.object.length,0);
  assert.ok(opening.point.length);
  assert.ok(tap({contact:true,spark:1}).object.some(([shape])=>shape===motif.blush));
});
test('every explicit tap overrides the scene, including a lake and a rainy picture',()=>{
  assert.deepEqual(fields.path.slice(1),['随画','烟花','纸灯','蝴蝶','花雨','纸飞机']);
  for(const id of ['qingming','qixi','birthday','ordinary']){
    for(const outside of ['','lake']){
      const action=path=>trace(id,{path,y:.72,outside});
      assert.equal(action(1).burst.length,1);
      for(const [i,shape] of [[2,motif.sky],[3,motif.blue],[4,motif.blush],[5,motif.plane]])
        assert.ok(action(i).object.some(([m])=>m===shape),id);
    }
  }
});
test('paper lights and flights are still visible when released along an edge',()=>{
  for(const path of [2,3,5])for(const x of [.03,.97]){
    const [[,px,py]]=trace('ordinary',{path,x,y:.04,u:.55}).object;
    assert.ok(px>0&&px<1&&py>0&&py<1,String(path));
  }
  for(const wind of [1,2]){
    const [[,x]]=trace('ordinary',{path:5,wind}).object;
    assert.equal(x<.5,wind===1);
  }
});
test('flower rain falls in the wind and a moving finger leaves only the chosen spark',()=>{
  const petals=trace('arbor',{path:4,wind:1,u:.72}).object;
  assert.ok(petals.length>=3&&petals.every(([,x,y])=>y>.5));
  assert.ok(petals.some(([m])=>m===motif.plum));
  assert.ok(petals.filter(([,x])=>x<.5).length>petals.length/2);
  const hand=trace('qixi',{path:1,spark:2,hand:true});
  assert.ok(!hand.burst.length&&!hand.wave.length);
  assert.deepEqual(hand.object.map(([shape])=>shape),[motif.gold]);
  for(const u of [-.01,1,2])assert.ok(Object.values(trace('exam',{u})).every(a=>!a.length));
});
test('Qixi lights the two painted blossoms, an extra lotus requires a custom lake',()=>{
  const water=trace('qixi',{y:.81});
  assert.ok(water.wave.length);
  assert.ok(!water.object.some(([shape])=>shape===motif.lotus));
  assert.ok(trace('qixi',{outside:'lake',y:.84}).object.some(([shape])=>shape===motif.lotus));
  assert.ok(!trace('qixi',{outside:'desk',y:.84}).object.some(([shape])=>shape===motif.lotus));
  assert.ok(trace('qixi',{y:.16}).star.length>=2);
});
test('the default waterside carries each festival’s own reflection',()=>{
  for(const id of ['qixi','mid-autumn','lantern','spring','eve','newyear']){
    const action=y=>trace(id,{y,outside:sceneOf(id).view,original:true});
    const river=action(.82);
    assert.ok(river.wave.length,id);
    for(const marks of [river,action(.22)]){
      assert.ok(!marks.object.some(([m])=>m===motif.lotus||m===motif.sky),id);
    }
  }
});
test('morning light catches the ferry, river and sunrise separately',()=>{
  const ferry=trace('newyear',{x:.338,y:.55});
  assert.ok(ferry.wave.length&&ferry.star.length);
  assert.ok(ferry.star.every(([,x,y])=>x>.16&&x<.51&&y>.52&&y<.6));
  const sky=trace('newyear',{x:.74,y:.34});
  assert.ok(sky.point.some(([,x,y])=>x===.74&&y===.34));
  assert.ok(sky.point.some(([,x,y])=>x>.65&&y>.5));
  assert.ok(trace('newyear',{x:.742,y:.698}).wave.length);
  assert.ok(!sky.burst.length&&!ferry.burst.length);
});
test('the kitchen, cinema, radio, bell, clover and snow window do not make water rings',()=>{
  for(const id of ['laba','eve','winter-solstice','may20','fathers-day','solstice','exam',
    'halloween','start-winter','christmas-eve','christmas','birthday','equinox']){
    const marks=trace(id);
    assert.ok(!marks.wave.length&&!marks.burst.length,id);
    assert.ok(marks.star.length||marks.object.length||marks.point.some(a=>a[6]===1),id);
  }
  assert.ok(trace('qingming',{y:.8}).wave.length);
  assert.ok(trace('dragon-boat',{x:.86,y:.31}).wave.length);
  assert.ok(trace('dragon-boat',{x:.34,y:.58}).object.some(([shape])=>shape===motif.bamboo));
  assert.ok(trace('journey',{x:.83,y:.2}).object.some(([shape])=>shape===motif.up||shape===motif.down));
});

test('every original scene and every backdrop responds in a bounded number of paint calls',()=>{
  for(const {id} of leaves)for(const outside of ['',...views]){
    for(const y of [.25,.72]){
      const marks=trace(id,{outside,y});
      const commands=Object.values(marks).flat();
      assert.ok(commands.length>0&&commands.length<=16,id+' '+outside);
      for(const args of commands)assert.ok(args.flat().every(Number.isFinite),id);
    }
  }
});
test('nearby subjects within one picture have different responses',()=>{
  const cup=trace('mid-autumn',{x:.44,y:.82});
  assert.ok(!cup.wave.length&&cup.point.some(a=>a[6]===1));
  assert.ok(trace('mid-autumn',{x:.35,y:.68}).wave.length);
  assert.ok(trace('mid-autumn',{x:.33,y:.2}).object.some(([shape])=>shape===motif.gold));
  const willow={x:.12,y:.7};
  assert.equal(trace('qingming',willow).wave.length,0);
  assert.ok(trace('qingming',{...willow,u:.7}).wave[0][1]>willow.y);
});
