import test from 'node:test';
import assert from 'node:assert/strict';
import {setting} from '../src/seasons/sky/places.js';
import {leaves} from '../src/seasons/catalog.js';
import {exposures} from '../src/seasons/reel/frames.js';
import {filmLength} from '../src/seasons/reel/film.js';
import {bounces,glide,rebound,station,leafLight} from '../src/seasons/sky/movement.js';
import {motionOf,flight} from '../src/seasons/reel/motion.js';
import {arrival,arrive} from '../src/seasons/sky/entrance.js';
import {hasStage,mountFrame,skySource} from '../src/seasons/sky/view.js';
import {gripPendant,pendantPoses} from '../src/seasons/photos/pendants.js';
import {backdrop,views} from '../src/seasons/scenes.js';
import {visibleCrop} from '../src/seasons/photos/layout.js';

test('both details belong to their own plate and stay inside it',()=>{
  const names=new Set();
  for(const {id} of leaves){
    for(const [width,height] of [[1536,1024],[1024,1536]]){
      const image={width,height};
      const pair=exposures(id,image,[]);
      assert.equal(pair.length,2,id);
      assert.notEqual(pair[0].caption,pair[1].caption,id);
      for(const {image:source,x,y,side,caption} of pair){
        assert.equal(source,image);
        assert.ok(caption.length>0&&caption.length<=15,id);
        assert.ok(x>=0&&y>=0&&side>0&&x+side<=width+.0001&&y+side<=height+.0001,id);
        names.add(caption);
      }
    }
    assert.deepEqual(exposures(id,null,[]),[]);
  }
  assert.ok(names.size>=leaves.length*1.9);
});

test('real photographs replace the entire sample roll and use only the visible crop',()=>{
  const photos=Array.from({length:6},(_,i)=>({x:11*i,y:18*i,side:680-12*i,photo:{index:i}}));
  const plate={width:1536,height:1024};
  for(const {id} of leaves){
    for(const n of [1,2,6]){
      const input=photos.slice(0,n);
      const roll=exposures(id,plate,input);
      assert.deepEqual(roll,input.map(crop=>({image:crop.photo,...visibleCrop(crop),caption:''})));
      assert.equal(Math.round(1000*filmLength(roll.length)),n*4800);
    }
  }
});

test('particles take separate paths before arriving at the actual object',()=>{
  const variants=new Set(),starts=new Set();
  for(const {id} of leaves){
    const kind=motionOf(id);
    variants.add(kind);
    for(let i=0;i<=30;i++){
      const xyz=flight(kind,i/30,i%3,1-i/15);
      assert.ok(xyz.every(n=>Number.isFinite(n)&&Math.abs(n)<1.5),id);
    }
    if(!hasStage(id))continue;
    const mode=arrival(id),out={};
    starts.add(mode);
    for(const x of [-.43,0,.43]){
      const p={x,angle:Math.PI/3,s:.87};
      let previous=0;
      for(const elapsed of [0,.5,.9,1.7,3.1]){
        arrive(out,mode,p,x,.23,-.16,elapsed,1,.8);
        assert.ok(Object.values(out).every(Number.isFinite),id);
        assert.ok(out.amount>=previous&&out.amount<=1,id);
        previous=out.amount;
      }
      assert.deepEqual(out,{amount:1,x,y:.23,z:-.16},id);
    }
  }
  assert.equal(variants.size,6);
  assert.ok(starts.size>=9);
});

test('dragging a pendant respects the shifted bridge and keeps all six inside the frame',()=>{
  const card={id:'qixi',motion:'still'},photos=[1,2,3,4,5,6];
  const shift=mountFrame(card,null,0);
  const grip=gripPendant(card,photos,0,shift);
  const before=grip(0,0),moved=grip(.08,-.18);
  assert.equal(moved[0][0]-before[0][0],80);
  assert.equal(moved[0][1]-before[0][1],-270);
  assert.deepEqual(moved.slice(1),before.slice(1));
  for(const [x,y] of [[0,0],[.17,0],[1,1],[-1,-1]]){
    const next={...card,pins:grip(x,y)};
    assert.deepEqual(mountFrame(next,null,0),{x:0,y:0});
    const poses=pendantPoses(next,photos);
    for(const [i,a] of poses.entries()){
      assert.ok(a.x>=a.radius&&a.y>=a.radius&&a.x+a.radius<=900&&a.y+a.radius<=600);
      for(const b of poses.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.radius+b.radius);
    }
  }
  assert.equal(card.pins,undefined);
});

test('flight, tuning, leaf light and bounce all settle before the gesture ends',()=>{
  const rest=glide(0),far=glide(1.87);
  assert.ok(far.z<0&&far.scale<1&&far.y<0);
  for(const key of Object.keys(rest))assert.ok(Math.abs(glide(3.72)[key]-rest[key])<1e-6);
  assert.equal(station(0),station(3.72));
  assert.equal(station(2.72),10);
  for(let i=0;i<4;i++){
    assert.equal(leafLight(i,i*.55),0);
    assert.equal(leafLight(i,i*.55+.58),1);
    assert.equal(leafLight(i,3.72),0);
  }
  let height=Infinity;
  for(let i=1;i<bounces.length;i++){
    const peak=rebound((bounces[i-1]+bounces[i])/2);
    assert.ok(peak>0&&peak<height);
    assert.equal(rebound(bounces[i]),0);
    height=peak;
  }
});

test('the opening uses its own plate unless the sender chose a setting',()=>{
  for(const item of leaves.filter(l=>hasStage(l.id))){
    const {id}=item;
    assert.equal(skySource({id}),setting(id).url);
    for(const [i,view] of views.entries())
      assert.equal(skySource({id,design:{view:i+1}}),backdrop(view));
  }
});
