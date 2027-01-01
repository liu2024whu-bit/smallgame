import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {lightVerse} from '../src/seasons/sky/verses.js';
import {frameFor} from '../src/seasons/sky/view.js';
import {subjectFrame} from '../src/seasons/sky/daylight.js';
import {dispatchPoint,envelopeAt,releaseAt} from '../src/seasons/sky/delivery.js';
import {meetingAt} from '../src/seasons/sky/cues.js';
import {rise} from '../src/christmas/growth.js';

const topics=leaves.filter(item=>!item.chapter);
test('one invitation per scene, including the suggestion shown after a touch',()=>{
  assert.equal(topics.length,45);
  for(const item of topics){
    const words=lightVerse(item);
    assert.equal(words,item.invitation);
    assert.ok(words.action.length<=6,item.id);
    assert.ok(words.response.length<=24,item.id);
    for(const text of [words.first,words.second,item.text,item.alternative]){
      assert.equal(text,text.trim());
      assert.ok(!text.includes('undefined'));
    }
  }
});

test('letters start at the painted object and finish inside the reading control',()=>{
  for(const {id} of topics){
    const showAt=releaseAt(id),open=rise(showAt/meetingAt);
    assert.ok(showAt>=.2&&showAt<1.7,id);
    for(const [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1440,900]]){
      const {size:S,x:X,y:Y,tall}=subjectFrame({id},frameFor(w,h));
      for(const yaw of [-.55,0,.55]){
        const [x,y]=dispatchPoint({S,X,Y,id,yaw,tilt:-.115,clock:2.4,open,showAt,meadow:true});
        assert.ok(x>=0&&y>=0&&x<w&&y<h,id);
        const destX=w*(tall?.42:.26),destY=h*(tall?.37:.54);
        const route={x,y,w,h,destX,destY,seal:26,span:tall?76:120};
        for(let step=0;step<=36;step++){
          const stamp=envelopeAt(route,step/36);
          assert.ok(stamp.size<=route.span&&stamp.size>=route.seal);
          assert.ok(stamp.x>=stamp.size/2&&stamp.x<=w-stamp.size/2);
          assert.ok(stamp.y>=stamp.size/2&&stamp.y<=h-stamp.size/2);
          if(step===36)assert.ok(Math.hypot(stamp.x-destX,stamp.y-destY)<.001);
        }
      }
    }
  }
});

test('Qixi waits for both stars while the plane carries its letter in flight',()=>{
  assert.equal(releaseAt('qixi'),meetingAt);
  const common={S:430,X:250,Y:610,clock:Math.PI,open:1,tilt:0,yaw:0};
  const [x,y]=dispatchPoint({...common,id:'qixi',showAt:meetingAt});
  assert.equal(x,common.X);
  assert.ok(Math.abs(y-(610-.384*430))<.01);
  const point=t=>dispatchPoint({...common,id:'graduation',showAt:t});
  assert.notDeepEqual(point(0),point(releaseAt('graduation')));
});
