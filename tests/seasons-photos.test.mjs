import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {fresh,papers} from '../src/seasons/letter.js';
import {compose} from '../src/seasons/printing.js';
import {arrangePhotos,movePhoto,visibleCrop} from '../src/seasons/photos/layout.js';
import {pendantPoses,movePendant,pendantPins,hitPendant} from '../src/seasons/photos/pendants.js';
import {fullPhoto,zoomPhoto} from '../src/christmas/lockets.js';

const measure=s=>[...s].length*33;
const print=(card,count)=>arrangePhotos(compose(card,true,count,measure),card,count);
function fits({width,height,rows,pictures,photoArea:area}){
  for(const [i,p] of pictures.entries()){
    assert.ok(p.x-p.radius>=area.x&&p.x+p.radius<=width-area.x);
    assert.ok(p.y-p.radius>=area.y&&p.y+p.radius<=area.y+area.h);
    assert.ok(p.y-p.radius-7>(rows.at(-1)?.[2]??0)+17&&p.y+p.radius+7<height);
    assert.ok(p.mount.every(n=>Number.isInteger(n)&&n>=0&&n<=1000));
    assert.ok(p.mount[2]<=2);
    for(const q of pictures.slice(i+1))
      assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=p.radius+q.radius+17.999);
  }
}

test('all 36 cards preserve the artwork and text, even with all photos on one spot',()=>{
  for(const item of leaves){
    const card=fresh(item);
    const cover=compose(card,false,6,measure);
    assert.equal(arrangePhotos(cover,card,6),cover);
    for(let count=0;count<=6;count++){
      const mounts=Array.from({length:count},()=>[500,500,2]);
      const base=compose(card,true,count,measure);
      const result=arrangePhotos(base,{...card,mounts},count);
      assert.equal(base.rows,result.rows);
      assert.equal(base.art,result.art);
      assert.equal(result.pictures.length,count);
      assert.ok(result.pictures.every(p=>p.mount[2]===2));
      fits(result);
    }
  }
});

test('dragging keeps other photos in place and survives a change in text or paper',()=>{
  for(const {id:paper} of papers){
    const card={...fresh(leaves[0]),paper,to:'收信人',note:'纸'.repeat(180),from:'落款'};
    for(let n=1;n<=6;n++){
      const result=print(card,n);
      const at=result.pictures[n-1],target=result.pictures[0];
      const mounts=movePhoto(result,n-1,n===1?-100:target.x,n===1?Infinity:target.y,at.mount[2]);
      const replay=print({...card,mounts},n);
      fits(replay);
      assert.notDeepEqual(at.mount,replay.pictures[n-1].mount);
      assert.deepEqual(replay.pictures.slice(0,-1),result.pictures.slice(0,-1));
      assert.deepEqual(replay.pictures.map(p=>p.mount),mounts);
      assert.deepEqual(print({...card,note:'春',mounts},n).pictures.map(p=>p.mount),mounts);
      fits(print({...card,paper:'blossom',note:'',mounts},n));
    }
  }
});

test('individual sizing and all edges remain valid after saving the resolved positions',()=>{
  for(const {id:paper} of papers){
    const card={...fresh(leaves[0]),paper};
    const mounts=[[0,0,0],[0,0,1],[1000,1000,2],[0,1000,2],[1000,0,1],[1000,1000,0]];
    const result=print({...card,mounts},6);
    const [small,medium,large]=result.pictures;
    assert.ok(small.radius<medium.radius&&medium.radius<large.radius);
    fits(result);
    const adjusted=movePhoto(result,0,small.x,small.y,2);
    const resized=print({...card,mounts:adjusted},6);
    fits(resized);
    assert.equal(resized.pictures[0].radius,large.radius);
    assert.deepEqual(resized.pictures.map(p=>p.mount[2]),[2,1,2,2,1,0]);
    const normalized=resized.pictures.map(p=>p.mount);
    assert.deepEqual(print({...card,mounts:normalized},6).pictures,resized.pictures);
  }
});

test('viewer can pan at 5× without exposing corners or changing the sender crop',()=>{
  const crop=Object.freeze({x:367,y:31,side:1000});
  const full=visibleCrop(crop);
  for(const point of [{x:1,y:-1},{x:-2,y:1},{x:0,y:3}]){
    const zoomed=zoomPhoto(fullPhoto,point,{x:0,y:0},10);
    const view=visibleCrop(crop,zoomed);
    assert.equal(view.side,full.side/5);
    const offset=(a,b)=>a+b/2;
    const distance=Math.hypot(offset(view.x,view.side)-offset(full.x,full.side),
      offset(view.y,view.side)-offset(full.y,full.side));
    assert.ok(distance+view.side/2<=full.side/2+1e-9);
    assert.deepEqual(visibleCrop(crop,zoomPhoto(zoomed,point,point,0)),full);
  }
});

test('swing, perspective and hit testing agree on every illustration',()=>{
  for(const item of leaves){
    const card=fresh(item);
    for(const n of [1,3,6]){
      const photos=Array(n);
      for(const t of [0,.6,3.4,12]){
        const poses=pendantPoses(card,photos,t);
        for(const [i,p] of poses.entries()){
          assert.ok(p.x>p.radius+7&&p.x+p.radius+7<900);
          assert.ok(p.y>p.radius+13&&p.y+p.radius+7<600);
          for(const q of poses.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>p.radius+q.radius+14);
          assert.equal(hitPendant(card,photos,t,p.x/900,p.y/600),i);
        }
      }
    }
  }
});

test('pendants move independently, keep their sizes and stop swaying on still cards',()=>{
  const photos=Array(6),mounts=Array.from(photos,(_,i)=>[500,500,i%3]);
  const card={...fresh(leaves[1]),mounts,pins:Array.from(photos,()=>[500,500])};
  const initial=pendantPins(card,photos);
  const pins=movePendant(card,photos,5,2,-1);
  assert.deepEqual(initial.slice(0,-1),pins.slice(0,-1));
  assert.notDeepEqual(initial.at(-1),pins.at(-1));
  assert.ok(pins.every(pin=>pin.length===2&&pin.every(x=>Number.isInteger(x)&&x>=0&&x<=1000)));
  const moved={...card,pins},still={...moved,motion:'still'};
  const posed=pendantPoses(still,photos,1);
  assert.deepEqual(posed,pendantPoses(still,photos,5));
  assert.notDeepEqual(posed,pendantPoses(moved,photos,5));
  assert.deepEqual(pendantPins(still,photos),pins);
  assert.ok(posed[2].radius>posed[1].radius&&posed[1].radius>posed[0].radius);
  assert.equal(hitPendant(still,photos,0,0,0),-1);
  assert.equal(hitPendant(still,photos,0,1,0,.15),5);
  assert.deepEqual(mounts,Array.from(photos,(_,i)=>[500,500,i%3]));
});

test('resting positions follow changes to a live draft and never leak cached coordinates',()=>{
  const draft={id:'eve',motion:'still'},photos=[{}];
  const top=pendantPoses(draft,photos,0)[0];
  draft.id='newyear';
  assert.ok(pendantPoses(draft,photos,0)[0].y>top.y);
  draft.pins=[[500,500]];draft.mounts=[[300,400,0]];
  const first=pendantPoses(draft,photos,1)[0];
  draft.pins[0][0]=700;draft.mounts[0][2]=2;
  const next=pendantPoses(draft,photos,1)[0];
  assert.ok(next.x>first.x&&next.radius>first.radius);
  pendantPins(draft,photos)[0][0]=0;
  assert.deepEqual(pendantPins(draft,photos),[[700,500]]);
  assert.equal(pendantPins(draft,[{},{}]).length,2);
});
