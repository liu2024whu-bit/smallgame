import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rise} from '../src/christmas/growth.js';
import {frameBounds} from '../src/seasons/sky/pigments.js';
import {waterEdge} from '../src/seasons/sky/reflection.js';
import {pieces} from '../src/seasons/sky/marionette.js';
import {framesFor} from '../src/seasons/sky/plates.js';
import {clearWater,floatingLight} from '../src/seasons/sky/footlights.js';
import {frameFor} from '../src/seasons/sky/view.js';
import {position,setting} from '../src/seasons/sky/places.js';

test('Stone piers, hulls and oars each meet their own measured waterline',()=>{
  for(const [id,v] of [['qixi',.958],['labour',.963],['journey',.963],['newyear',.963],['dragon-boat',.867]]){
    for(const S of [346,2400])for(const yaw of [-.41,.03,.33])for(const age of [.1,.91,1.97,3.62]){
      const pose={S,X:S*.53,Y:S*.42,yaw,tilt:-.14};
      const part=pieces(id,age+3.58,age,rise(age/.89)*(1-rise((age-2.49)/1.21)))[0];
      const frame=frameBounds(part,framesFor(id)[part.cell],pose),water=waterEdge(id,frame,pose);
      const {x,y,flat,w,h,l,top,angle}=frame;
      for(const u of [.15,.5,.85]){
        const at=l+u*w,below=top+v*h;
        const groundX=x+flat*(at*Math.cos(angle)-below*Math.sin(angle));
        const groundY=y+at*Math.sin(angle)+below*Math.cos(angle);
        const lightX=water.cx+(u-.5)*water.width;
        const lightY=water.level+(u-.5)*w*Math.sin(angle);
        assert.ok(Math.hypot(groundX-lightX,groundY-lightY)<1e-8,id);
      }
      assert.ok(water.fall>0&&water.fall<S*.25);
    }
  }
});

test('The two banks, reeds, quay and moored boat stay out of the moving reflections',()=>{
  const profiles=[
    ['canal',.824,.712],['dawn',.156,.801],['milkyway',.23,.78],
    ['milkyway',.08,.939],['milkyway',.918,.973],['estuary',.077,.871],
    ['osmanthus',.11,.903],['crossing',.19,.873],
  ];
  for(const [name,u,v] of profiles){
    assert.equal(clearWater(name,u,v),0,name);
    assert.equal(clearWater(name,.52,.941),1,name);
    assert.equal(clearWater(name,.54,.433),0,name);
  }
});

test('Floating lanterns stay on the river through the portrait crop and printed frame',()=>{
  for(const id of ['qixi','mid-autumn']){
    const {name}=setting(id);
    for(const [w,h] of [[395,695],[401,921],[825,1290],[1280,720],[2800,1200]]){
      for(const [edit,print] of [[false,false],[true,false],[false,true]]){
        const view=frameFor(w,h,edit,print),place=position(id,w,h,view);
        const {x:X,y:Y,size:S}=view;
        let lit=0;
        for(let i=0;i<146;i++)for(let j=0;j<3;j++){
          const {x,y,k}=floatingLight({id,X,Y,S,place,clock:i*.32},j);
          if(k<.14)continue;
          const u=(X+S*x-place.X)/place.W,v=(Y+S*y-place.Y)/place.H;
          assert.ok(clearWater(name,u,v)>.4,id+' '+[u,v]);
          lit++;
        }
        assert.ok(lit>140,id);
      }
    }
  }
});
