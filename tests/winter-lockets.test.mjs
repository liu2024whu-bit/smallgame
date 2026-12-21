import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hangPhotos,pose,hitPhoto} from '../src/christmas/lockets.js';
import {readLetter} from '../src/christmas/letter-code.js';

function middle({left,top,size,angle=0}){
  return [left-.576*size*Math.sin(angle),top+.576*size*Math.cos(angle)];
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

test('touch follows the glass through its swing, enlargement and return',()=>{
  const hooks=hangPhotos(3,145,0,250,true);
  const center={left:145,top:21.25,size:190};
  for(const selected of [0,1,2])for(const swing of [-.042,0,.042]){
    for(const lift of [0,.35,.7,1]){
      const frames=hooks.map((h,i)=>pose(h,center,i===selected?lift:0,0,swing));
      for(const [i,f] of frames.entries()){
        assert.equal(hitPhoto(frames,selected,...middle(f),22),i);
      }
      assert.equal(hitPhoto(frames,selected,0,0,22),-1);
    }
    const enlarged=pose(hooks[selected],center,1,1,swing);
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
