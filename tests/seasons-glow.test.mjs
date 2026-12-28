import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {palette} from '../src/seasons/gallery/palette.js';
import {afterglow,silk,fringe} from '../src/seasons/gallery/afterglow.js';
import {lookAlbum,festivalChoice,sameLook,restoreLook} from '../src/christmas/looks.js';
import {sidelight} from '../src/christmas/lustre.js';

function recorder(id,small=false){
  const samples=[];
  const mark=(...args)=>samples.push(args);
  return {look:{dust:2},air:palette(id),small,point:mark,star:mark,w:small?390:1366,samples};
}

test('painted scenes use finite, repeatable light at both viewport sizes',()=>{
  for(const {id,scene} of leaves){
    const counts=[];
    for(const small of [false,true]){
      const p=recorder(id,small);
      afterglow(p,scene,4.4,1.8);
      fringe(p,scene,4.4,true);
      const frame=p.samples.splice(0);
      assert.ok(frame.every(args=>args.every(Number.isFinite)),id);
      assert.ok(frame.length<820,id);
      afterglow(p,scene,4.4,1.8);
      fringe(p,scene,4.4,true);
      assert.deepEqual(p.samples,frame,id);
      counts.push(frame.length);
    }
    if(!palette(id).rain)assert.ok(counts[1]>0&&counts[1]<counts[0],id);
  }
});

test('no trail between taps, no extra light over a still picture or rain',()=>{
  const {id,scene}=leaves.find(({id})=>!palette(id).rain);
  const p=recorder(id,true);
  silk(p,{x:.4,y:.3,dx:0,dy:0},.7);
  for(const opts of [{dust:0},{dust:2,flow:4},{dust:2}]){
    p.look=opts;
    if(!opts.flow&&opts.dust)p.air={...p.air,rain:true};
    afterglow(p,scene,4,0);
    fringe(p,scene,4,true);
  }
  assert.equal(p.samples.length,0);
  silk(p,{x:.25,y:.5,dx:.055,dy:.03},.8);
  assert.ok(p.samples.length>0&&p.samples.flat().every(Number.isFinite));
});

test('album, saved look and both arrow directions agree on every page',()=>{
  for(const [season,count] of [['christmas',9],['newyear',6],['spring',6]]){
    const base=lookAlbum(season);
    assert.equal(base.length,count);
    assert.equal(lookAlbum(season,restoreLook(base[0][1])).length,count);
    const custom={...base[0][1],wind:2,glow:1,speed:0};
    const entries=lookAlbum(season,custom);
    assert.equal(entries.length,count+1);
    assert.equal(new Set(entries.map(([name])=>name)).size,count+1);
    for(const [i,[,look]] of entries.entries()){
      assert.ok(sameLook(look,restoreLook(look)),season);
      for(const d of [1,-1]){
        const next=festivalChoice(season,look,custom,d);
        assert.ok(sameLook(next,entries[(i+d+entries.length)%entries.length][1]),season);
      }
    }
  }
});

test('clock particles frame the dial and spring effects have bounded luminance',()=>{
  const out={};
  for(const spring of [true,false])for(let sky=0;sky<6;sky++){
    for(let i=0;i<216;i++){
      const {x,y,light,size}=sidelight(out,i,spring,sky,i%3,1.7+i/8,.8,i%3-1);
      assert.ok([x,y,light,size].every(Number.isFinite));
      assert.ok(light>=0&&light<=1&&size>0);
      if(!spring)assert.ok(Math.hypot(x,y)>.34&&Math.hypot(x,y)<.509);
    }
  }
});
