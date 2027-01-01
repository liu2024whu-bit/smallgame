import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {gripPendant,hitPendant,pendantPoses} from '../src/seasons/photos/pendants.js';

const six=Array(6),time=1.29;
const large=Array.from(six,()=>[500,500,2]);

test('a complete turn returns all 45 scenes to the existing print without changing their pins',()=>{
  for(const {id,chapter} of leaves){
    if(chapter)continue;
    const card={id,motion:'live',mounts:large};
    const rest=pendantPoses(card,six,time);
    assert.deepEqual(pendantPoses(card,six,time,Math.PI*2),rest,id);
    const away=pendantPoses(card,six,time,Math.PI);
    assert.ok(away.every(p=>p.hidden),id);
    assert.equal(hitPendant(card,six,time,.5,.5,1,Math.PI),-1,id);
    for(const angle of [-1.3,-.82,-.2,.23,.76,1.39]){
      const mount={x:.004*Math.sin(angle),y:id==='qixi'?.443:0};
      const poses=pendantPoses(card,six,time,angle,mount);
      for(const [i,p] of poses.entries()){
        if(p.hidden)continue;
        const x=p.x+900*mount.x,y=p.y+900*mount.y;
        assert.ok(x>=(p.radius+7)*p.flat&&x<=900-(p.radius+7)*p.flat,id);
        assert.ok(y>=p.radius+13&&y<=600-p.radius-7,id);
        assert.equal(hitPendant(card,six,time,p.x/900,p.y/600,0,angle,mount),i,id);
      }
    }
    assert.equal(card.pins,undefined);
  }
});

test('the visible edge of the glass narrows, and the hidden neighbour can no longer intercept taps',()=>{
  const card={id:'qixi',motion:'still',pins:[[540,680],[702,862]],mounts:large.slice(0,2)};
  const pair=Array(2),yaw=.65;
  const [near,far]=pendantPoses(card,pair,time,yaw);
  assert.ok(near.depth>far.depth&&near.radius>far.radius&&near.flat>far.flat);
  assert.ok(far.depth>.5&&far.hidden&&!near.hidden);
  assert.equal(hitPendant(card,pair,time,far.x/900,far.y/600,0,yaw),-1);
  const edge=(near.radius+7)*near.flat;
  assert.equal(hitPendant(card,pair,time,(near.x+edge-1)/900,near.y/600,0,yaw),0);
  assert.equal(hitPendant(card,pair,time,(near.x+edge+1)/900,near.y/600,0,yaw),-1);
});

test('the first rotated drag includes the bridge offset and keeps every other mount fixed',()=>{
  const card={id:'qixi',motion:'live',mounts:large};
  for(const yaw of [-.7,.62,1.21+Math.PI*2]){
    const mount={x:.004*Math.sin(yaw),y:.443};
    const poses=pendantPoses(card,six,time,yaw,mount);
    for(const [i,p] of poses.entries()){
      if(p.hidden)continue;
      const grip=gripPendant(card,six,i,mount,yaw,time);
      const pins=grip(0,0);
      const at=pendantPoses({...card,pins},six,time,yaw);
      for(const [k,q] of at.entries()){
        assert.ok(Math.hypot(poses[k].x+900*mount.x-q.x,poses[k].y+900*mount.y-q.y)<1e-8);
      }
      const moved=grip(0,-.067);
      const next=pendantPoses({...card,pins:moved},six,time,yaw)[i];
      assert.ok(!next.hidden&&Math.abs(next.y-at[i].y+900*.067)<1);
      for(let k=0;k<6;k++)if(k!==i)assert.deepEqual(moved[k],pins[k]);
      const limit=grip(-.8,-.5);
      assert.ok(!pendantPoses({...card,pins:limit},six,time,yaw)[i].hidden);
      assert.deepEqual(grip(0,0),pins);
    }
  }
  assert.equal(card.pins,undefined);
});

test('a diagonal drag inverts perspective rather than storing its projected screen position',()=>{
  const card={id:'reading',motion:'live',pins:[[480,450]]},photos=Array(1);
  for(const yaw of [.31,-.84,Math.PI*4+.65]){
    const start=pendantPoses(card,photos,time,yaw)[0];
    const grip=gripPendant(card,photos,0,undefined,yaw,time);
    const pins=grip(.061,.097);
    const end=pendantPoses({...card,pins},photos,time,yaw)[0];
    assert.ok(Math.hypot(end.x-start.x-900*.061,end.y-start.y-900*.097)<1);
    assert.equal(hitPendant({...card,pins},photos,time,end.x/900,end.y/600,0,yaw),0);
    assert.ok(pins[0].every(Number.isInteger));
    assert.deepEqual(grip(0,0),card.pins);
  }
});
