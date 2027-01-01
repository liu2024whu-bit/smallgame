import test from 'node:test';
import assert from 'node:assert/strict';
import {lettering,onLamp,knot,printScale,paperCentre,sheepWidth,hoof} from '../src/christmas/silk.js';

test('the full ink area fits between the two embroidered bands on either face',()=>{
  const upper=knot+.835*203/887;
  const lower=knot+.835*608/887;
  for(const sheep of [true,false]){
    const r=214/543;
    const marks=[-r,-r,.01,r,r,.99];
    lettering(marks,sheep);
    assert.equal(marks[2],.01);
    assert.equal(marks[5],.99);
    assert.ok(paperCentre+marks[1]*printScale>upper);
    const bottom=paperCentre+marks[4]*printScale;
    assert.ok(bottom<lower);
    if(sheep){
      // Count only the opaque foil from the horns to the feet. The rest
      // of the original plate is a transparent margin.
      const horn=hoof-sheepWidth*(790-183)/1536;
      assert.ok(bottom<horn);
      assert.ok(hoof<lower&&lower-hoof<.02);
    }
  }
});

test('the gold print and the letter share the lamp pivot for a complete swing',()=>{
  const marks=[0,-.37,0,0,.37,1];
  lettering(marks,true);
  for(const angle of [-.16,-.023,0,.023,.16]){
    const c=Math.cos(angle),s=Math.sin(angle);
    const {x:x0,y:y0}=onLamp({},0,0,1,c,s,marks[3],marks[4]);
    const x1=(knot-hoof)*s,y1=knot+(hoof-knot)*c;
    assert.ok(y1>y0);
    assert.ok(Math.abs(Math.hypot(x1-x0,y1-y0)-(hoof-paperCentre-marks[4]*printScale))<1e-10);
  }
});
