import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hangPhotos,pose,hitPhoto,glass,closeup,glassCenter,zoomPhoto,fullPhoto,rimRadius} from '../src/christmas/lockets.js';
import {readLetter} from '../src/christmas/letter-code.js';

function middle({left,top,size,angle=0}){
  const {x,y}=glassCenter({left,top,size,angle});
  return [x,y];
}

test('one, two and three lockets stay inside the tree, clear of star, trunk and each other',()=>{
  for(const count of [1,2,3])for(const narrow of [false,true]){
    for(const options of [{vertical:true},{vertical:false},{print:true}]){
      const hooks=hangPhotos(count,.5,0,1,narrow,options);
      assert.equal(hooks.length,count);
      for(const [i,hook] of hooks.entries()){
        const [x,y]=middle(hook);
        assert.ok(hook.top>.125&&hook.top+hook.size<.93);
        assert.ok(x>hook.size/2&&x<1-hook.size/2);
        for(const other of hooks.slice(i+1)){
          const [u,v]=middle(other);
          assert.ok(Math.hypot(x-u,y-v)>.418*(hook.size+other.size));
        }
      }
    }
  }
});

test('touch follows the glass, with priority for the frontmost photo during overlap',()=>{
  const hooks=hangPhotos(3,145,0,250,true);
  const center={left:145,top:21.25,size:190};
  for(const selected of [0,1,2])for(const swing of [-.042,0,.042]){
    for(const lift of [0,.35,.7,1]){
      const poses=hooks.map((h,i)=>pose(h,center,i===selected?lift:0,swing));
      for(const [i,f] of poses.entries()){
        const [x,y]=middle(f);
        const [u,v]=middle(poses[selected]);
        const covered=Math.hypot(x-u,y-v)<=poses[selected].size*.427;
        assert.equal(hitPhoto(poses,selected,x,y,22),covered?selected:i);
      }
      assert.equal(hitPhoto(poses,selected,0,0,22),-1);
    }
    const enlarged=pose(hooks[selected],center,1,swing);
    assert.equal(enlarged.left,center.left);
    assert.ok(Math.abs(enlarged.angle)<1e-6);
    assert.ok(enlarged.size<center.size);
  }
  assert.equal(hitPhoto([],-1,0,0,22),-1);
});

test('the guide includes a self-contained album using public illustrations',()=>{
  const guide=readFileSync(new URL('../guide.html',import.meta.url),'utf8');
  const [,hash]=guide.match(/id="sample-photos" href="letter\.html(#3[^"]+)"/);
  const card=readLetter(hash);
  assert.equal(card.album,1);
  assert.equal(card.prints.length,0);
  assert.equal(card.look.sky,5);
});

test('small pendants open to the full short side without clipping the rim',()=>{
  for(const [width,height] of [[1080,1920],[1920,1080],[320,568],[844,390]]){
    const frame=closeup(width,height);
    assert.deepEqual(middle(frame),[width/2,height/2]);
    assert.ok(2*glass*frame.size>.90*Math.min(width,height));
    assert.ok(2*rimRadius*frame.size<Math.min(width,height));
  }
  for(const count of [1,2,3]){
    const hooks=hangPhotos(count,170,0,321,false);
    for(const [i,hook] of hooks.entries()){
      assert.ok(hook.size<32);
      const [x,y]=middle(hook);
      assert.equal(hitPhoto(hooks,-1,x+20,y,23),i);
    }
  }
});

test('zoom stays anchored and cannot pan outside the circular print',()=>{
  const anchor={x:.8,y:0};
  const enlarged=zoomPhoto(fullPhoto,anchor,anchor,4);
  assert.equal(enlarged.x+anchor.x/enlarged.zoom,anchor.x);
  const edge=zoomPhoto(enlarged,anchor,{x:-2,y:3},8);
  assert.ok(Math.hypot(edge.x,edge.y)+1/edge.zoom<=1+1e-8);
  assert.equal(edge.zoom,5);
  assert.deepEqual(zoomPhoto(edge,anchor,anchor,.1),fullPhoto);
});
