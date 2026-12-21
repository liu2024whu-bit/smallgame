import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {treeModel} from '../src/christmas/tree.js';
import {pins,sizes,hangPhotos,pose,hitPhoto,glass,closeup,glassCenter,zoomPhoto,fullPhoto,rimRadius} from '../src/christmas/lockets.js';
import {readLetter} from '../src/christmas/letter-code.js';

function middle({left,top,size,angle=0}){
  const {x,y}=glassCenter({left,top,size,angle});
  return [x,y];
}

function project(wire,count,span=321,a=0,level=1,sway=0){
  const projected=pins[count].map(along=>{
    const p=wire[Math.round(wire.length*along)];
    const depth=p.x*Math.sin(a)+p.z*Math.cos(a);
    return {along,depth,
      screenX:span*(.5+(p.x*Math.cos(a)-p.z*Math.sin(a))*(1+depth*.37)),
      screenY:span*(p.y+depth*(.17-p.y*.075))};
  });
  return hangPhotos(projected,span,level,1,sway);
}

test('the attachment tracks each wire through a full rotation on both tree densities',()=>{
  for(const compact of [false,true])for(const shape of [0,1,2,3,4]){
    const {wire}=treeModel(compact,shape);
    for(let count=1;count<=6;count++){
      const first=project(wire,count,1)[0],opposite=project(wire,count,1,Math.PI)[0];
      assert.notEqual(first.left,opposite.left);
      for(let j=0;j<96;j++){
        const hooks=project(wire,count,1,j*Math.PI/48,2,Math.sin(j)*3);
        assert.equal(hooks.length,count);
        for(const [i,hook] of hooks.entries()){
          const [x,y]=middle(hook);
          assert.ok(hook.top>.125&&hook.top+hook.size<.94);
          assert.ok(x>hook.size/2&&x<1-hook.size/2);
          assert.equal(hitPhoto(hooks,-1,x,y,.075),i);
          for(const other of hooks.slice(i+1)){
            const [u,v]=middle(other);
            assert.ok(Math.hypot(x-u,y-v)>.387*(hook.size+other.size),[compact,shape,count,j,i]);
          }
        }
      }
    }
  }
  const {wire}=treeModel(false);
  const widths=sizes.map((_,level)=>project(wire,1,1,0,level)[0].size);
  assert.ok(widths[0]<widths[1]&&widths[1]<widths[2]&&widths[0]<widths[2]/2);
});

test('touch follows the glass, with priority for the frontmost photo during overlap',()=>{
  const hooks=project(treeModel(true,1).wire,3,250);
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
    const hooks=project(treeModel(false).wire,count,321);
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
