import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rise} from '../src/christmas/growth.js';
import {project} from '../src/seasons/sky/draw.js';
import {responseFor} from '../src/seasons/sky/echoes.js';
import {pieces} from '../src/seasons/sky/marionette.js';
import {framesFor} from '../src/seasons/sky/plates.js';
import {frameBounds} from '../src/seasons/sky/pigments.js';
import {contactSpace,resonance} from '../src/seasons/sky/resonance.js';

function poseAt(id,t,painted=1,yaw=.15){
  const open=rise(t/.89)*(1-rise((t-2.49)/1.21));
  return {id,clock:t+4.2,open,painted,yaw,tilt:-.115,project};
}
function frame(pose,t,small=false){
  const marks=[];
  const p={look:{wind:small?1:2},small};
  for(const name of ['point','star','object','wave','burst']){
    p[name]=(...args)=>marks.push([name,...args]);
  }
  responseFor(pose.id)(p,t,pose);
  return marks;
}

test('A light at a pivot stays on the same painted pixel at any output size',()=>{
  for(const id of ['childrens-day','minor-heat','winter-solstice','eve','solstice','journey']){
    const t=1.37,pose=poseAt(id,t,1,-.314);
    const parts=pieces(id,pose.clock,t,pose.open);
    for(const [i,part] of parts.entries()){
      const rect=framesFor(id)[part.cell];
      const [,,w,h,cx=w/2,cy=h/2]=rect;
      const [u,v]=contactSpace(pose,t).surface(i)(cx/w,cy/h);
      for(const S of [349,1275,3550]){
        const X=.73*S,Y=.52*S;
        const {x,y}=frameBounds(part,rect,{...pose,S,X,Y});
        assert.ok(Math.hypot(x-X-(u-.5)*S,y-Y-(v-.5)*S)<1e-9,id);
      }
    }
  }
});

test('All four lights stay near the vane tips as the windmill dissolves',()=>{
  for(const painted of [0,.25,.5,.75,1]){
    const t=1.44,pose=poseAt('childrens-day',t,painted,.33);
    const {surface,ink}=contactSpace(pose,t);
    const [cx,cy]=surface()(186/376,.5,ink(-.053,-.056,.013));
    const tips=frame(pose,t).filter(([kind])=>kind==='star');
    assert.equal(tips.length,4);
    for(const [,,x,y] of tips){
      const r=Math.hypot(x-cx,y-cy);
      assert.ok(r>.19&&r<.4);
    }
  }
});

test('The first osmanthus lands before its ripple and stays on the turning bowl',()=>{
  const id='winter-solstice',impact=.76+.63;
  for(const painted of [0,.5,1]){
    const before=frame(poseAt(id,impact-.001,painted),impact-.001);
    assert.ok(!before.some(([type])=>type==='wave'));
    const t=impact+.17,pose=poseAt(id,t,painted,-.38);
    const marks=frame(pose,t);
    const [,x,y]=marks.find(([type])=>type==='wave');
    const [,,u,v]=marks.find(([type])=>type==='object');
    assert.ok(Math.hypot(x-u,y-v)<1e-12);
    assert.deepEqual(frame(pose,t,true).find(([type])=>type==='wave').slice(1,3),[x,y]);
  }
});

test('Touch and export replay the same contacts, with bounded, finite brush work',()=>{
  for(const id of [...Object.keys(resonance),'birthday','eve']){
    for(const small of [false,true])for(const [painted,yaw] of [[0,-1.09],[.37,.62],[1,.23]]){
      let active=false;
      for(let i=0;i<24;i++){
        const t=.15*i,pose=poseAt(id,t,painted,yaw);
        const marks=frame(pose,t,small);
        assert.deepEqual(frame(pose,t,small),marks,id);
        let calls=0;
        for(const [name,...args] of marks){
          assert.ok(args.flat().every(Number.isFinite),id);
          const head=name==='wave'||name==='burst'?0:1;
          const [x,y]=args.slice(head);
          assert.ok(x>=0&&x<=1&&y>=0&&y<=1,id+' '+name+' '+[x,y]);
          if(name==='burst'){
            const n=args[5];
            calls+=1+n*(small?3:9)+4*Math.ceil(n/11);
          }else calls+=name==='star'?4:name==='wave'?(small?35:62):1;
        }
        const budget=id==='birthday'||id==='eve'?(small?360:850):200;
        assert.ok(calls<=budget,id);
        if(marks.length)active=true;
      }
      assert.ok(active,id);
    }
  }
});
