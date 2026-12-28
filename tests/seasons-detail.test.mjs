import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wake,flare,tipLight,coast} from '../src/christmas/branch-light.js';
import {seasonal} from '../src/seasons/gallery/seasonal.js';

test('the travelling light starts on a branch and reaches the crown just once',()=>{
  for(const height of [-.2,.2,.5,.94,1.3]){
    const wave=wake(3,height);
    assert.ok(wave.origin>=0&&wave.origin<=1);
    assert.equal(flare(wave,2,0),0);
    assert.equal(tipLight(wave,3),0);
    assert.ok(tipLight(wave,3+wave.climb)>.9);
    assert.ok(flare(wave,3+wave.climb,0)>.8);
    assert.equal(flare(wave,5,0),0);
    assert.equal(tipLight(wave,5),0);
  }
});

test('the same turn coasts to the same angle at 24, 60 and 120 frames per second',()=>{
  for(const fps of [24,60,120]){
    let turn=0,velocity=3.1;
    for(let i=0;i<fps;i++){turn+=velocity*coast(1/fps);velocity*=Math.exp(-3.4/fps);}
    assert.ok(Math.abs(turn-coast(1)*3.1)<1e-9);
  }
});

test('a shot passes through the painted hoop and the glint lands inside the net',()=>{
  const points=[];
  const p={w:900,small:true,look:{},point(){},star:(ink,x,y,d)=>points.push([x,y,d])};
  for(let i=1;i<100;i++)seasonal('youth').play(p,i/100);
  const lead=points.filter(([x,y,d])=>d<30);
  assert.ok(lead.some(([x,y])=>x>.288&&x<.32&&y>.20&&y<.22));
  assert.ok(lead.some(([x,y])=>x<.304&&y>.22));
  assert.ok(lead.every(([x])=>x>=.303));
  points.length=0;
  for(let i=1;i<100;i++)seasonal('youth').touch(p,.81,.61,i/100);
  assert.ok(points.length&&points.every(([x,y])=>x>.75&&y>.56));
});

test('daybreak lights stay within the painting on small and large displays',()=>{
  for(const small of [true,false]){
    const check=(_,x,y)=>assert.ok(x>=0&&x<=1&&y>=0&&y<=1);
    const p={small,look:{},star:check,point:check};
    for(let i=0;i<=100;i++)seasonal('newyear').play(p,i/100);
  }
});
