import test from 'node:test';
import assert from 'node:assert/strict';
import {createFireworks} from '../src/christmas/fireworks.js';
import {invitationLook,LOOKS} from '../src/christmas/looks.js';
import {CAROL_BEAT} from '../src/christmas/sound.js';
import {alongRail} from '../src/ui/interactions/pull-range.js';
import {firstCard} from '../src/christmas/routes.js';

test('direct views do not change saved presets or treat unrelated fragments as invitations',()=>{
  const preview=invitationLook('#fireworks');
  assert.equal(preview.sky,3);
  preview.sky=0;
  assert.equal(LOOKS[6].sky,3);
  assert.equal(invitationLook('#lanterns').sky,5);
  assert.equal(invitationLook(''),null);
  assert.equal(invitationLook('#unknown'),null);
});

test('short overshoots count along the rail but not across it',()=>{
  const rect={left:10,top:30,right:440,bottom:350};
  const origin={x:405,y:300};
  const end=(clientX,clientY,pointerType='mouse')=>({clientX,clientY,pointerType});
  assert.equal(alongRail(origin,end(406,366),rect,true),true);
  assert.equal(alongRail(origin,end(460,297),rect,false),true);
  assert.equal(alongRail(origin,end(407,384,'touch'),rect,true),true);
  assert.equal(alongRail(origin,end(407,384),rect,true),false);
  assert.equal(alongRail(origin,end(347,317),rect,true),false);
  assert.equal(alongRail(origin,end(455,220),rect,false),false);
  assert.equal(alongRail(origin,null,rect,false),false);
});

test('the fireworks follow the touch location and retire without leaving a permanent frame loop',()=>{
  const sky=createFireworks(stops=>stops);
  const draw=(t,w,h,automatic=false,score=-1)=>{
    const points=[];
    sky.draw(w,h,t,(_,x,y,size,alpha)=>{
      assert.ok(Number.isFinite(x+y)&&size>0&&alpha>=0&&alpha<=1);
      points.push([x,y,size,alpha]);
    },.52,false,0,automatic,score);
    return points;
  };
  assert.equal(draw(0,390,844).length,0);
  assert.equal(sky.release(.25,.5,0,true),0);
  assert.deepEqual(draw(.5,390,844)[0].slice(0,2),[97.5,422]);
  assert.deepEqual(draw(.5,844,390)[0].slice(0,2),[211,195]);
  assert.ok(sky.active);
  assert.equal(draw(4,844,390).length,0);
  assert.equal(sky.active,false);
  for(const [w,h] of [[1366,850],[390,844],[3840,2160]]){
    for(let beat=0;beat<36;beat++){
      const t=beat*CAROL_BEAT;
      assert.ok(draw(t,w,h,true,t).length>0);
    }
  }
  assert.equal(sky.release(.5,.5,2,false),1);
  assert.ok(draw(2,390,844).length>0);
  sky.clear();
  assert.equal(sky.active,false);
});

test('a parallel read starts both paths before resolving and cancels the losing path',async()=>{
  let arrived=false;
  const signals=[];
  const result=await firstCard(async signal=>{
    signals.push(signal);
    return 'first';
  },signal=>{
    arrived=true;
    signals.push(signal);
    return new Promise(resolve=>signal.addEventListener('abort',()=>resolve('late')));
  },0);
  assert.equal(result,'first');
  assert.equal(arrived,true);
  assert.equal(signals.length,2);
  assert.ok(signals.every(s=>s.aborted));
});
