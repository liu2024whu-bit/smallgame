import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {gesture} from '../src/seasons/opening.js';
import {sceneOf} from '../src/seasons/scenes.js';
import {picture} from '../src/seasons/gallery/paintings.js';
import {scenery} from '../src/seasons/gallery/light.js';
import {motif} from '../src/seasons/gallery/pigment.js';
import {theme,themeFor,designString,decodeDesign,neutral,timeRate} from '../src/seasons/studio/design.js';

test('the first nine arrangements retain their 16-digit addresses and ordering',()=>{
  const previous=['0001010100100000','3011211001101301','4200103101003004',
    '7000411001120303','8631512101102002','5500811101002203','4300314201104004',
    '2022110041003000','9400620001104103'];
  for(const [i,code] of previous.entries()){
    const card={id:'qixi',design:decodeDesign(code)};
    assert.equal(themeFor(card),i);
    assert.equal(designString(theme(card,i)),code);
  }
  for(const {id} of leaves){
    const card={id,design:{...neutral,pendant:2}};
    for(const i of [9,10,11,12]){
      const design=theme(card,i),code=designString(design);
      assert.match(code,/^\d{16}$/);
      assert.equal(design.pendant,2);
      assert.deepEqual(decodeDesign(code),design);
      assert.equal(themeFor({id,design}),i);
    }
  }
});

// Record the illustration's paint instructions before and after the extra
// arrangement. The page background, CSS preview and pointer effects never run.
function print(id,look,time=2.2){
  const objects=[],drops=[],rings=[];
  const quiet=()=>{};
  const p={look,w:900,ctx:{save:quiet,restore:quiet,beginPath:quiet,moveTo:quiet,lineTo:quiet,stroke:quiet},
    object:(...args)=>objects.push(args),point:(...args)=>drops.push(args),wave:(...args)=>rings.push(args),
    trail:quiet,star:quiet,burst:quiet};
  const t=time*timeRate({design:look});
  picture(p,sceneOf(id),t,true,-1);
  drops.length=rings.length=0;
  scenery(p,t,false);
  return {objects,drops,rings,air:p.air};
}
test('the new motifs reach all 36 illustrations and replace an existing flight of the same kind',()=>{
  for(const {id} of leaves){
    for(const [i,shape,count] of [[9,motif.blue,2],[10,motif.plane,1],[11,motif.lantern,2]]){
      const design=theme({id},i);
      const objects=print(id,design).objects.filter(([kind])=>kind===shape);
      assert.equal(objects.length,count,id);
      for(const [,x,y,d,angle,opacity] of objects){
        assert.ok(x>0&&x<1&&y>0&&y<1&&d>30&&Number.isFinite(angle)&&opacity>.5,id);
      }
    }
    const {drops}=print(id,theme({id},12));
    assert.ok(drops.some(([,x,y,,a,aspect])=>x>0&&x<1&&y>0&&y<1&&a>.3&&aspect>3),id);
  }
});
test('swinging lanterns never cover an opening target centre',()=>{
  for(const item of leaves)for(const time of [0,1.5,3,4.5,6]){
    const {objects}=print(item.id,theme(item,11),time);
    for(const [shape,x,y,d] of objects){
      if(shape!==motif.lantern)continue;
      for(const [,u,v] of gesture(item))
        assert.ok(Math.hypot((x-u)*900,(y-v)*600)>d/2,item.id);
    }
  }
});
test('individual rain settings honour the window, a water surface, and zero density',()=>{
  const wet={...neutral,fall:8};
  for(const id of ['laba','reading','graduation','exam']){
    const {air,drops,rings}=print(id,wet);
    assert.equal(rings.length,0);
    assert.ok(drops.every(([,x,y])=>x>=air.left&&x<=air.right&&y>=0&&y<=air.horizon),id);
  }
  assert.equal(print('qingming',wet).rings.length,1);
  assert.equal(print('qingming',{...wet,density:0}).drops.length,0);
  assert.equal(print('qingming',{...wet,density:0}).rings.length,0);
});

test('changing a single control preserves the chosen sky and reverses the paper flight',()=>{
  const quiet={...neutral,flow:4,density:0};
  assert.ok(print('mid-autumn',{...quiet,sky:1}).drops.length>0);
  for(const wind of [1,2]){
    const design={...quiet,sky:8,wind};
    const plane=t=>print('graduation',design,t).objects.find(([i])=>i===motif.plane);
    assert.equal(plane(2)[6],wind===1?-1:1);
    assert.equal(plane(2)[1]<plane(4)[1],wind===2);
  }
});
