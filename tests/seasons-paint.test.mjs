import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leaves} from '../src/seasons/catalog.js';
import {plateFor,framesFor,wingFrame} from '../src/seasons/sky/plates.js';
import {pieces} from '../src/seasons/sky/marionette.js';
import {dissolve,inFront,keepGrain} from '../src/seasons/sky/pigments.js';
import {holdTime,loosen} from '../src/seasons/sky/press.js';
import {sculpture} from '../src/seasons/sky/subjects.js';
import {pendantPoses,gripPendant} from '../src/seasons/photos/pendants.js';
import {mountFrame,eveningTone} from '../src/seasons/sky/view.js';
import {studyDesign} from '../src/seasons/studio/studies.js';
import {wisps} from '../src/seasons/sky/wisps.js';

const scenes=leaves.filter(item=>!item.chapter).map(item=>item.id);

test('Each light scene uses painted frames within the original sheet and finite, positive poses',()=>{
  const used=new Map();
  for(const id of scenes){
    const sheet=plateFor(id);
    assert.ok(sheet,id);
    if(!used.has(sheet)){
      const name=sheet==='keepsakes'?sheet:'stage-'+sheet;
      const file=readFileSync(new URL('../assets/seasons/'+name+'.webp',import.meta.url));
      assert.equal(file.toString('ascii',8,12),'WEBP');
      assert.equal(file.toString('ascii',12,16),'VP8X');
      used.set(sheet,[file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1]);
    }
    const [w,h]=used.get(sheet);
    for(const [x,y,width,height] of framesFor(id)){
      assert.ok(x>=0&&y>=0&&x+width<=w&&y+height<=h,id);
    }
    for(const age of [-1,.08,.8,1.6,2.7,3.9]){
      const pose=pieces(id,age+4,age,age>=.8&&age<2.7?1:0);
      assert.ok(pose.length,id);
      for(const part of pose){
        assert.ok(framesFor(id)[part.cell],id);
        assert.ok([part.x,part.y,part.z,part.angle,part.width,part.height??1].every(Number.isFinite),id);
        assert.ok(part.width>0,id);
      }
    }
  }
  assert.equal(scenes.length,45);
  for(const item of leaves.filter(i=>i.chapter))assert.equal(plateFor(item.id),undefined);
});

test('Short presses do not scatter light, long holds gather back to the original centre',()=>{
  const out={},press={x:0,y:0,time:1},at=t=>loosen(out,press,.21,.11,0,2.34,.71,t);
  assert.equal(at(1+holdTime-.001),0);
  assert.equal(dissolve(press,1.1),0);
  assert.equal(dissolve(press,2.3),1);
  assert.ok(at(2.3)>.99);
  press.end=2.4;
  assert.ok(at(2.7)>0);
  assert.equal(at(4),0);
  assert.equal(dissolve(press,4),0);
  assert.equal(dissolve(undefined,2.3),0);
});

test('Petals cover the stems, candles meet the cake and both wings share their hinge',()=>{
  for(const id of ['valentine','mothers-day','teachers-day','womens-day']){
    assert.ok(inFront(id));
    assert.ok(sculpture(id).some(p=>p.part===35&&keepGrain(id,p)));
  }
  const [cake]=pieces('birthday',4,-1,0);
  assert.equal(inFront('birthday'),false);
  const candles=sculpture('birthday').filter(p=>p.part===38);
  for(const x of [-.105,0,.105]){
    const group=candles.filter(p=>Math.abs(p.x-x)<.042&&keepGrain('birthday',p));
    assert.ok(Math.max(...group.map(p=>p.y))>cake.y-.34*cake.height);
  }
  for(const age of [.3,1,1.4,2.7]){
    const [a,b]=pieces('ordinary',2.8,age,1);
    for(const key of ['x','y','z','width','height'])assert.equal(a[key],b[key]);
    assert.equal(a.wing,-b.wing);
  }
});

test('Both depths of each particle trail use finite coordinates and bounded opacity',()=>{
  const check=(x,y,d,a)=>{
    assert.ok([x,y,d,a].every(Number.isFinite));
    assert.ok(a>=0&&d>0);
  };
  const tools={star:check,light:(_, ...args)=>check(...args),inks:Array(8).fill([1,2])};
  for(const id of scenes)for(const wind of [-1,1]){
    const trail=wisps(id,{S:300,X:180,Y:315,time:3.78,wind,open:.91,lit:1.23,small:true,
      yaw:wind*.31,tilt:-.11},tools);
    trail(false);trail(true);
  }
});

test('All nine flight images are inside the sheet with a stable head position',()=>{
  const poses=new Set();
  for(let i=0;i<120;i++){
    const frame=wingFrame(i*Math.PI/60);
    const [x,y,w,h,cx,cy]=frame;
    assert.ok(x>=0&&x+w<=1254&&y>=0&&y+h<=1254);
    assert.ok(cx>0&&cx<w&&cy>0&&cy<h);
    poses.add(frame);
  }
  assert.equal(poses.size,9);
  assert.equal(wingFrame(0),wingFrame(2*Math.PI));
});

test('Bridge presets light the background and the first drag starts at the visible pin',()=>{
  const card={id:'qixi',motion:'still'};
  const colours=new Set(Array.from({length:5},(_,i)=>eveningTone({...card,design:studyDesign(card,i)}).join()));
  assert.equal(colours.size,5);
  for(let n=1;n<=6;n++)for(const level of [0,1,2]){
    const base={...card,mounts:Array.from({length:n},()=>[500,500,level])};
    const photos=Array(n),shift=mountFrame(base,null,0);
    const a=pendantPoses(base,photos),pins=gripPendant(base,photos,0,shift)(0,0);
    const b=pendantPoses({...base,pins},photos);
    for(let i=0;i<n;i++){
      assert.ok(Math.abs(a[i].y+900*shift.y-b[i].y)<.5,n+' / '+level);
      assert.ok(Math.abs(a[i].x-b[i].x)<.5);
    }
  }
});
