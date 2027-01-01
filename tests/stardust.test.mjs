import {test} from 'node:test';
import assert from 'node:assert/strict';
import {constellation} from '../src/christmas/crown.js';
import {createDust,orbit,lightBough} from '../src/christmas/stardust.js';
import {restoreLook,isPreset,nextLook} from '../src/christmas/looks.js';

test('The ribbon orbits the trunk and tapers toward the star at any viewing angle',()=>{
  for(const [narrow,round] of [[0,0],[1,0],[0,1]]){
    for(let i=0;i<=36;i++){
      const angle=2*Math.PI*i/36;
      const foot=orbit(0,angle,narrow,round);
      const tip=orbit(1,angle,narrow,round);
      assert.ok(foot.y>.81&&foot.y<.97);
      assert.ok(tip.y<.065&&Math.hypot(tip.x,tip.z)<.012);
      const reverse=orbit(0,angle+Math.PI,narrow,round);
      assert.ok(Math.abs(reverse.z+foot.z)<1e-12);
    }
  }
});

test('The new silhouette round-trips through saved looks and the original presets',()=>{
  const custom=restoreLook({shape:4,ornament:4,sky:1});
  assert.equal(custom.shape,4);
  assert.ok(!isPreset(custom));
  assert.deepEqual(nextLook(nextLook(custom,custom,1),custom,-1),custom);
});

test('Depth passes are stable while paused and leave no trail on the photographs',()=>{
  const strokes=[];
  const dust=createDust((...stroke)=>strokes.push(stroke),true);
  const scene={cx:200,top:0,scale:370,angle:2,time:4,shape:2,shift:1,progress:1,turn:0,elapsed:2};
  function paint(fade){
    dust.prepare({...scene,fade});
    dust.draw(true,1,2);
    dust.draw(false,1,2);
    return strokes.splice(0);
  }
  const a=paint(1);
  assert.ok(a.length>300 && a.flat().every(Number.isFinite));
  assert.deepEqual(a,paint(1));
  assert.deepEqual(paint(0),[]);
  dust.sweep(120,240,42,4,370);
  dust.release(4.1,370,1,2,1);
  assert.ok(strokes.length);
  strokes.length=0;
  dust.reset();
  dust.release(4.2,370,1,2,1);
  assert.equal(strokes.length,0);
});


test('Light boughs fork from one stem and turn upwards before the next tier',()=>{
  for(let tier=0;tier<10;tier++){
    for(let branch=0;branch<10+tier*2;branch+=2){
      const stem=lightBough(tier,branch,0,0);
      assert.deepEqual(stem,lightBough(tier,branch+1,0,1));
      for(const seed of [0,1,3,5]){
        const tip=lightBough(tier,branch,1,seed);
        const bend=lightBough(tier,branch,.85,seed);
        assert.ok(stem.y<tip.y&&tip.y<bend.y&&bend.y<.94);
        assert.ok(Math.hypot(tip.x,tip.z)<.43);
      }
    }
  }
});

test('Topper lights preserve holes, ignore transparent margins and match across shapes',()=>{
  const shape={width:16,height:16,data:new Uint8ClampedArray(16*16*4)};
  assert.deepEqual(constellation(shape),[]);
  for(let y=1;y<15;y++)for(let x=1;x<15;x++){
    if(x<5||x>10||y<5||y>10)shape.data[(x+y*16)*4+3]=255;
  }
  const ring=constellation(shape);
  assert.ok(ring.length>0);
  assert.deepEqual(constellation(shape),ring);
  for(const [i,{x,y,bearing}] of ring.entries()){
    const r=Math.max(Math.abs(x),Math.abs(y));
    assert.ok(r>=3/16&&r<7/16);
    if(i)assert.ok(bearing>=ring[i-1].bearing);
  }
  shape.data.fill(255);
  assert.equal(constellation(shape).length,ring.length);
});

test('twin and tide paths stay distinct, and hiding them clears both depth passes',()=>{
  const dots=[],flecks=[];
  const dust=createDust((...p)=>dots.push(p),true);
  const grain=(...p)=>flecks.push(p);
  function render(trail){
    dust.prepare({cx:135,top:9,scale:220,angle:.6,shape:1,shift:1,time:5,progress:1,fade:1,turn:.1,elapsed:2,trail,spark:2});
    for(const back of [true,false])dust.draw(back,1,2,grain);
    return {dots:dots.splice(0),flecks:flecks.splice(0)};
  }
  const twin=render(1),tide=render(2);
  assert.ok(twin.flecks.length&&tide.flecks.length);
  assert.ok([...twin.dots,...tide.dots,...twin.flecks,...tide.flecks].flat().every(Number.isFinite));
  assert.notDeepEqual(twin.dots,tide.dots);
  assert.deepEqual(render(3),{dots:[],flecks:[]});
  assert.deepEqual(render(1),twin);
});

test('Star paths return to the same depth pass and position after a full turn',()=>{
  const dots=[],dust=createDust((...stroke)=>dots.push(stroke),true);
  const capture=angle=>{
    dust.prepare({cx:156,top:11,scale:270,angle,shape:0,shift:1,time:4,progress:1,fade:1,turn:0,elapsed:3,trail:1});
    return [true,false].map(back=>{
      dust.draw(back,1,2);
      return dots.splice(0).map(values=>values.map(v=>Math.round(v*1e7)));
    });
  };
  const face=capture(.4);
  assert.notDeepEqual(face,capture(.4+Math.PI/2));
  assert.deepEqual(face,capture(.4+Math.PI*2));
});

test('Clock and lantern strokes use the visitor’s brush even without preparing a fir',()=>{
  const dust=createDust(()=>{},true),marks=[];
  dust.sweep(100,80,79,2,300);
  for(const mode of [1,2,3]){
    dust.release(2.13,300,1,2,1,(...args)=>marks.push(args),mode);
    assert.ok(marks.length>0&&marks.every(a=>a[0]===mode&&a.every(Number.isFinite)));
    marks.length=0;
  }
});
