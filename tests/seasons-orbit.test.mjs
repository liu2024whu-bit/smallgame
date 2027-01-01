import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {neutral} from '../src/seasons/studio/design.js';
import {orbit} from '../src/seasons/sky/orbit.js';

const inks=Array.from({length:8},(_,i)=>[i,i+8]);
const scenes=leaves.filter(item=>!item.chapter).map(item=>item.id);
function render(id,yaw,look={},props={},amount=1){
  const grains=[];
  const cues={id,yaw,tilt:-.123,X:0,Y:0,S:1,clock:4.23,small:true,inks,
    look:{...neutral,...look},...props,
    light:(c,x,y,d,a)=>grains.push({c,x,y,d,a}),
    star:(x,y,d,a,c)=>grains.push({c:c+16,x,y,d,a})};
  orbit(cues,'back',amount);
  const back=grains.length;
  orbit(cues,'front',amount);
  return {grains,back};
}

test('Every sculpture keeps two depths and a visible side profile throughout a full turn',()=>{
  assert.equal(scenes.length,45);
  for(const id of scenes){
    for(let flow=0;flow<4;flow++)for(let i=0;i<16;i++){
      const {grains,back}=render(id,i*Math.PI/8,{flow});
      assert.ok(back>5&&grains.length-back>5,id);
      let left=1,right=-1;
      for(const {x,y,d,a} of grains){
        assert.ok(Math.abs(x)<.62&&Math.abs(y)<.62&&d>0&&a>0&&a<=1,id);
        left=Math.min(left,x);right=Math.max(right,x);
      }
      assert.ok(right-left>.28,id);
    }
    const start=render(id,.17),end=render(id,.17+2*Math.PI);
    assert.equal(start.back,end.back,id);
    assert.equal(start.grains.length,end.grains.length,id);
    start.grains.forEach(({x,y,a},i)=>{
      const other=end.grains[i];
      assert.ok(Math.abs(x-other.x)+Math.abs(y-other.y)+Math.abs(a-other.a)<1e-10,id);
    });
  }
});

test('Controls keep the four trails distinct, preserve chosen colours and respect the compact budget',()=>{
  const run=(look,props,amount)=>render('qixi',Math.PI/2,look,props,amount).grains;
  assert.equal(run({flow:4}).length,0);
  assert.equal(run({}, {},0).length,0);
  assert.equal(run({}, {grows:0}).length,0);
  const modes=new Set([0,1,2,3].map(flow=>JSON.stringify(run({flow}))));
  assert.equal(modes.size,4);
  assert.notDeepEqual(run({wind:1}),run({wind:2}));
  assert.ok(run({palette:2}).every(({c})=>c%8===0));
  assert.ok(run({dust:0}).length<run({dust:1}).length);
  assert.ok(run({dust:1}).length<run({dust:2}).length);
  const full=run({dust:2},{small:false}),small=run({dust:2},{small:true});
  assert.ok(small.length<full.length&&small.length<=312);
  const positions=new Set(full.map(p=>p.x+','+p.y));
  assert.ok(small.every(p=>positions.has(p.x+','+p.y)));
  assert.deepEqual(run({pulse:3}),run({pulse:3},{showAt:.47}));
  assert.notDeepEqual(run({}),run({},{showAt:.47}));
});
