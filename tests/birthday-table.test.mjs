import test from 'node:test';
import assert from 'node:assert/strict';
import {chocolateDrop,chocolateTransfer} from '../src/ui/interactions/chocolate-places.js';
import {chocolate,chocolateFits} from '../src/puzzles/chocolate.js';
import {CHOCOLATE_PATTERN} from '../src/data/birthday.js';
import {CHOCOLATE_SPOTS} from '../src/data/chocolate.js';
import {COCOA_CAPACITIES,COCOA_PARTS,COCOA_VESSELS} from '../src/data/cocoa.js';
import {cocoaArea,cocoaFluid,cocoaPourAngle,cocoaPourCamera,cocoaPourPose,cocoaRotate} from '../src/services/cocoa-geometry.js';

test('the painted dish accepts gaps, but never an occupied spot or a drop on the cloth',()=>{
 const {places}=chocolate.create();
 assert.ok(chocolateDrop(places,[356,584])>=25);
 assert.equal(chocolateDrop(places,[96,575]),null);
 assert.equal(chocolateDrop(places,[400,575]),25);
 places[1]=25;
 assert.equal(chocolateDrop(places,[400,575]),null);
 assert.equal(chocolateDrop(places,CHOCOLATE_SPOTS[0]),null);
 assert.equal(chocolateDrop(places,CHOCOLATE_SPOTS[1]),1);
 assert.equal(chocolateDrop(places,[1030,445]),1);
});

test('close view preserves each bonbon, including when swapping back from another spot',()=>{
 let state=chocolate.move(chocolate.create(),{type:'lid'});
 const tap=slot=>{
  const step=chocolateTransfer(state.places,slot);
  assert.ok(step);
  state=chocolate.move(state,{type:'place',...step});
  assert.ok(chocolate.valid(state));
 };
 tap(4);tap(3);tap(3);
 assert.equal(state.places[3],3);
 state=chocolate.move(state,{type:'place',piece:2,to:4});
 tap(2);
 assert.equal(state.places[4],2);
 assert.equal(chocolateTransfer(state.places,25),null);
 assert.equal(chocolate.move(state,{type:'drawer'}).drawer,false);
 CHOCOLATE_PATTERN.forEach((empty,slot)=>{if(empty)tap(slot);});
 assert.ok(chocolateFits(state.places));
 assert.equal(chocolate.solved(state),false);
 assert.equal(chocolate.solved(chocolate.move(state,{type:'drawer'})),true);
});

test('a tilt keeps cocoa level with the pouring lip from full to nearly empty',()=>{
 for(const [index,v] of COCOA_VESSELS.entries()){
  let prev=-90;
  for(const fraction of [.001,.1,.45,.8,.95,.999,1]){
   const amount=COCOA_CAPACITIES[index]*fraction,angle=cocoaPourAngle(index,amount);
   const fluid=cocoaFluid(index,amount,angle),lip=cocoaRotate(v.spout,angle);
   assert.ok(angle>prev&&angle<0);
   assert.ok(Math.abs(fluid.level-lip[1])<.001);
   if(!v.opening)assert.ok(Math.abs(cocoaArea(fluid.points)-cocoaArea(v.cavity)*fraction)<.01);
   prev=angle;
  }
 }
});

test('all 20 pours line up with the receiver and keep the complete handle in frame',()=>{
 for(const [from,v] of COCOA_VESSELS.entries()){
  const [,,w,h]=COCOA_PARTS.frames[from],full=COCOA_CAPACITIES[from];
  for(const [to,receiver] of COCOA_VESSELS.entries()){
   if(from===to)continue;
   const [left,top,width,height]=cocoaPourCamera(from,to,full,0);
   assert.equal(width/height,1.5);
   for(let i=0;i<=16;i++){
    const angle=cocoaPourAngle(from,full*i/16),pose=cocoaPourPose(from,to,angle);
    const project=p=>{
     const [x,y]=cocoaRotate(p.map(n=>n*v.scale),angle);
     return [pose.x+x,pose.y+y];
    };
    const [x,y]=project(v.spout);
    assert.ok(Math.abs(x-receiver.x-receiver.mouth[0]*receiver.scale)<.001);
    assert.ok(y<receiver.y+receiver.mouth[1]*receiver.scale);
    for(const p of [[0,0],[w,0],[0,h],[w,h]]){
     const [cx,cy]=project(p);
     assert.ok(cx>=left&&cx<=left+width&&cy>=top&&cy<=top+height);
    }
   }
  }
 }
});
