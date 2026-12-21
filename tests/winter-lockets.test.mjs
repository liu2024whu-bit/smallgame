import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {treeModel} from '../src/christmas/tree.js';
import {pins,sizes,fillMounts,pictureAngle,pinNear,wirePoint,hangPhotos,pose,hitPhoto,glass,closeup,glassCenter,zoomPhoto,fullPhoto,rimRadius,cropPhoto} from '../src/christmas/lockets.js';
import {readLetter} from '../src/christmas/letter-code.js';

test('a photo rises with its own branch and returns to full brightness',()=>{
  const origin={screenX:45,screenY:50,x:0,z:.2,depth:.2,along:.5};
  const alpha=hung=>hangPhotos([{...origin,hung}],240,1,0,0)[0].opacity;
  assert.deepEqual([alpha(0),alpha(.25),alpha(1),alpha(undefined)],[0,.25,1,1]);
});

test('editor pinch, pan and slider keep the same source pixel and stay inside the original',()=>{
  for(const [width,height] of [[3600,2400],[2400,3600],[900,900]]){
    const side=Math.min(width,height),base={photo:{width,height},x:(width-side)/2,y:(height-side)/2,side};
    const a={x:.14,y:-.12},b={x:-.06,y:.09};
    const first=cropPhoto(base,a,b,2);
    for(const axis of ['x','y'])assert.ok(Math.abs(first[axis]+(.5+b[axis])*first.side-base[axis]-(.5+a[axis])*side)<1e-7);
    const last=cropPhoto({...base,...first},b,{x:b.x-.02,y:b.y},2);
    assert.ok(Math.abs(last.x-first.x-.02*first.side)<1e-7);
    const edge=cropPhoto(base,a,{x:3,y:-3},9);
    assert.deepEqual(edge,{x:0,y:height-side/3.2,side:side/3.2});
    assert.equal(cropPhoto(base,b,b,.5).side,side);
  }
});

test('side views tilt in opposite directions and only the projected glass responds',()=>{
 const at=a=>hangPhotos([{screenX:120,screenY:30,x:Math.sin(a),depth:Math.cos(a),distance:1,along:.4}],1000,2,0,0)[0];
 const side=at(1.22),other=at(-1.22),face=at(0);
 assert.ok(side.size<face.size&&side.flat<.55&&face.flat===1);
 assert.ok(side.tilt<0&&other.tilt===-side.tilt);
 const {x,y}=glassCenter(side);
 assert.equal(hitPhoto([side],-1,x,y,0),0);
 assert.equal(hitPhoto([side],-1,x+side.size*.32,y,0),-1);
 assert.equal(hitPhoto([at(Math.PI)],-1,x,y,100),-1);
 const full=pose(side,closeup(390,844),1,side.angle);
 assert.equal(full.flat,1);
 assert.ok(!full.tilt&&!full.side);
});

function middle({left,top,size,angle=0}){
  const {x,y}=glassCenter({left,top,size,angle});
  return [x,y];
}

function project(wire,count,span=321,a=0,level=1,sway=0){
  const projected=pins[count].map(along=>{
    const p=wire[Math.round(wire.length*along)];
    const depth=p.x*Math.sin(a)+p.z*Math.cos(a);
    return {along,depth,x:p.x,z:p.z,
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
          if(hook.opacity>=.18)assert.equal(hitPhoto(hooks,-1,x,y,.075),i);
          else assert.notEqual(hitPhoto(hooks,-1,x,y,.075),i);
          if(hook.depth<-.03)assert.equal(hook.opacity,0);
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
      if(hook.opacity>=.18)assert.equal(hitPhoto(hooks,-1,x+20,y,23),i);
      else assert.equal(hitPhoto([hook],-1,x,y,23),-1);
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

function spin(wire,angle){
  const sin=Math.sin(angle),cos=Math.cos(angle);
  for(const p of wire){
    p.depth=p.x*sin+p.z*cos;
    p.screenX=.5+(p.x*cos-p.z*sin)*(1+p.depth*.37);
    p.screenY=p.y+p.depth*(.17-p.y*.075);
  }
}

test('new slots find a clear branch and enlarged frames never cross in a full turn',()=>{
  for(const shape of [0,1,2,3,4]){
    const {wire}=treeModel(false,shape),small=treeModel(true,shape).wire;
    for(const angle of [0,.8,2.8,4.6]){
      spin(wire,angle);
      const slots=fillMounts(wire,Array(6).fill(null),0,.5,0,1,1,0);
      const anchors=slots.map(m=>wirePoint(wire,m.pin));
      const levels=slots.map((_,i)=>i%3);
      assert.ok(hangPhotos(anchors,1,2,1,0).every(p=>p.opacity>.8));
      spin(small,angle);
      assert.ok(hangPhotos(slots.map(m=>wirePoint(small,m.pin)),1,levels,1,0).every(p=>p.opacity>.8));
      const extra=fillMounts(wire,[slots[0],slots[1],null],2,.5,0,1,1,0);
      assert.deepEqual(extra.slice(0,2),slots.slice(0,2));
      const restored=fillMounts(wire,[slots[1],{...slots[1],level:2}],1,.5,0,1,1,0);
      assert.equal(restored[0],slots[1]);
      assert.notEqual(restored[1].pin,restored[0].pin);
      assert.equal(restored[1].level,2);
      assert.equal(pinNear(wire,slots,2,3,4,1,1,0),null);
      const pin=pinNear(wire,slots,2,.5,.61,1,1,0,1);
      assert.ok(pin&&wirePoint(wire,pin).depth>0);
      assert.ok(slots.every((m,i)=>i===2||Math.abs(pin-m.pin)>=18));
      const still=pictureAngle(anchors,levels,angle+Math.PI,1,0);
      spin(wire,still);
      assert.ok(hangPhotos(anchors,1,levels,1,0).every(p=>p.opacity>.98));
      assert.equal(pictureAngle(anchors,levels,still,1,0),still);
      anchors[2]=wirePoint(wire,pin);
      for(let j=0;j<72;j++){
        spin(wire,angle+j*Math.PI/36);
        const visible=hangPhotos(anchors,1,levels,j/8,Math.sin(j)*3).filter(p=>p.opacity>0);
        for(const [i,p] of visible.entries()){
          const [x,y]=middle(p);
          for(const q of visible.slice(i+1)){
            const [u,v]=middle(q);
            assert.ok(Math.hypot(x-u,y-v)>.43*(p.size+q.size));
          }
        }
      }
    }
  }
});

test('only the front locket receives a tap when two glasses meet',()=>{
  const one={x:.1,z:.2,screenX:.6,screenY:.6,along:.55,depth:.2};
  const [a,b]=hangPhotos([one,{...one,depth:.22,along:.6}],320,[1,1],0,0);
  assert.equal(a.opacity,0);
  assert.equal(b.opacity,1);
  assert.equal(hitPhoto([a,b],-1,...middle(a),22),1);
});
