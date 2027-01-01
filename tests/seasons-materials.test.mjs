import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {pieces} from '../src/seasons/sky/marionette.js';
import {material} from '../src/seasons/sky/materials.js';
import {pageFlower,stainsFor} from '../src/seasons/sky/brushwork.js';

test('Every watercolour has a material and star-only scenes keep the bare grains',()=>{
  for(const {id,chapter} of leaves){
    if(chapter)continue;
    assert.equal(stainsFor(id,0),undefined,id);
    for(const {cell} of pieces(id,4,-1,0)){
      const {gloss,shade}=material(id,cell);
      assert.ok(gloss>0&&gloss<1,id);
      assert.match(shade,/^#[0-9a-f]{6}$/i,id);
    }
  }
  assert.ok(material('solstice',5).gloss>material('reading',7).gloss);
  assert.ok(material('qixi',0).gloss>material('mid-autumn',1).gloss);
});

test('The four bouquets have different leaf shapes while each blade stays attached',()=>{
  const silhouettes=new Set();
  for(const id of ['valentine','teachers-day','mothers-day','womens-day']){
    for(const [time,open] of [[1,0],[4.3,.7],[7,1]]){
      const parts=pieces(id,time,1.5,open),leaves=parts.slice(0,4);
      assert.ok(parts[4].cell!==1);
      for(const {cell,x,y,angle,height} of leaves){
        assert.equal(cell,1);
        assert.ok(Math.abs(x-.48*height*Math.sin(angle))<.022);
        const stem=y+.48*height*Math.cos(angle);
        assert.ok(stem>.065&&stem<.26);
      }
      if(!open)silhouettes.add(leaves.map(p=>p.width).join());
    }
  }
  assert.equal(silhouettes.size,4);
});

test('The pressed flower lifts before landing on the page and returns to its resting spot',()=>{
  const rest=pageFlower(-1,0);
  assert.ok(pageFlower(.72,1).y<rest.y);
  const landed=pageFlower(2.2,1);
  assert.equal(landed.fall,1);
  assert.ok(landed.x<rest.x&&landed.y>rest.y&&landed.z>rest.z);
  assert.deepEqual(pageFlower(3.71,0),rest);
});
