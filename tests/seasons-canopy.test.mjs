import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rise} from '../src/christmas/growth.js';
import {project} from '../src/seasons/sky/draw.js';
import {contactSpace} from '../src/seasons/sky/resonance.js';
import {canopy} from '../src/seasons/sky/canopy.js';
import {exposure} from '../src/seasons/sky/exposure.js';
import {motif} from '../src/seasons/gallery/pigment.js';

function poseAt(id,t,painted=1,yaw=.19){
  return {id,clock:t+3.7,open:rise(t/.89)*(1-rise((t-2.49)/1.21)),yaw,tilt:-.136,painted,project};
}
function marks(pose,t,small=false,wind=2){
  const all=[],p={look:{wind},small};
  for(const kind of ['point','star','object'])p[kind]=(...args)=>all.push([kind,...args]);
  canopy[pose.id](p,t,contactSpace(pose,t),pose);
  return all;
}

test('Both spring flowers receive light at their own stamens in print, during a turn and on a phone',()=>{
  for(const [painted,yaw] of [[0,-.92],[.31,.61],[1,.27]]){
    const t=.82,pose=poseAt('equinox',t,painted,yaw);
    const {surface,ink}=contactSpace(pose,t);
    const contacts=[surface()(.51,.512,ink(-.108,.081,.004)),surface(1)(.501,.594,ink(.136,.14,.088))];
    for(const small of [true,false]){
      const all=marks(pose,t,small);
      assert.deepEqual(all.filter(([kind])=>kind==='star').map(item=>item.slice(2,4)),contacts);
      assert.deepEqual(new Set(all.filter(([kind])=>kind==='object').map(item=>item[1])),new Set([motif.gold,motif.blush]));
    }
  }
});

test('The first autumn light runs up the veins before the leaves lift off',()=>{
  for(const id of ['national','autumn']){
    const early=marks(poseAt(id,.55),.55);
    assert.ok(early.length&&!early.some(([kind])=>kind==='object'));
    const pose=poseAt(id,1.51);
    const leaves=wind=>marks(pose,1.51,true,wind).filter(([kind])=>kind==='object');
    const west=leaves(1),east=leaves(2);
    assert.ok(west[0][2]>east[0][2]);
    assert.ok(west.every(([,cell])=>cell===(id==='national'?motif.maple:motif.ginkgo)));
  }
});

test('Wind and blossom gestures replay deterministically within a bounded frame',()=>{
  for(const id of Object.keys(canopy)){
    for(const [painted,yaw] of [[0,-1],[.45,.58],[1,.19]])for(const wind of [1,2]){
      for(let frame=0;frame<37;frame++){
        const t=frame*.1,pose=poseAt(id,t,painted,yaw);
        const full=marks(pose,t,false,wind),compact=marks(pose,t,true,wind);
        assert.deepEqual(full,marks(pose,t,false,wind),id);
        assert.ok(compact.length<=full.length,id);
        for(const all of [compact,full]){
          let cost=0;
          for(const [kind,...args] of all){
            const [,x,y,d]=args;
            assert.ok(args.every(Number.isFinite)&&x>=0&&x<=1&&y>=0&&y<=1&&d>0,id);
            cost+=kind==='star'?4:1;
          }
          assert.ok(cost<=(all===compact?116:188),id);
        }
      }
    }
  }
});

test('A quiet sky and the pre-existing sunrise and projection do not add a second exposure',()=>{
  for(const id of [...Object.keys(canopy),'birthday','goodnight','solstice','may20','newyear']){
    for(const showAt of [-1,1.31,3.7]){
      const strength=showAt===1.31&&(id==='newyear'||id==='may20')?1:0;
      exposure(null,{id,showAt},'#152342',strength);
    }
  }
});
