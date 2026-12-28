import test from 'node:test';
import assert from 'node:assert/strict';
import {seasonal} from '../src/seasons/gallery/seasonal.js';
import {picture,surrounds} from '../src/seasons/gallery/paintings.js';
import {motif} from '../src/seasons/gallery/pigment.js';
import {leaves,occasion} from '../src/seasons/catalog.js';
import {neutral} from '../src/seasons/studio/design.js';

function record(small=true,wind=0){
  const marks=[],p={w:900,small,look:{...neutral,wind}};
  for(const op of ['point','star','wave','object','burst'])p[op]=(...args)=>marks.push([op,...args]);
  return {marks,p};
}
const ordinary=leaves.filter(({id})=>id!=='newyear'&&id!=='year-end');

test('each painting has an independent gesture with finite positions on the original paper',()=>{
  const plays=new Set();
  for(const {id} of ordinary){
    const artist=seasonal(id);
    assert.ok(artist,id);
    assert(!plays.has(artist.play),id);
    plays.add(artist.play);
    for(const wind of [0,1,2]){
      const {marks,p}=record(wind!==2,wind);
      let draws=0;
      for(let i=0;i<=40;i++){
        const u=i/40;
        marks.length=0;
        artist.play(p,u);
        draws+=marks.length;
        artist.idle(p,3.8*u,u);
        assert.ok(marks.length<=(p.small?140:220),id);
        for(const [op,...args] of marks){
          assert.ok(args.every(Number.isFinite),id);
          const k=op==='wave'?0:1;
          assert.ok(args.slice(k,k+2).every(n=>n>=0&&n<=1),id);
        }
      }
      assert.ok(draws>0,id);
    }
  }
});

test('opening a festival painting never adds a second holiday to the foreground or margins',()=>{
  for(const {id,scene} of ordinary){
    const {marks,p}=record();
    for(const u of [.23,.49,.73]){
      for(const paint of [picture,surrounds])paint(p,scene,3.8*u,true,3.8*u);
    }
    assert(!marks.some(([op,m])=>op==='object'&&[motif.lotus,motif.sky].includes(m)),id);
    assert(!marks.some(([op])=>op==='burst'),id);
  }
});

test('light starts at the two stars, joins at the Qixi bridge and reaches the water last',()=>{
  const {marks,p}=record();
  const weave=seasonal('qixi').play;
  p.look.flow=1;
  const stage=u=>{marks.length=0;weave(p,u);return marks;};
  const early=stage(.09).filter(([op])=>op==='star');
  assert.equal(early.length,2);
  assert(early.every(([,,x,y])=>x>.5&&x<.9&&y<.31));
  assert(!stage(.5).some(([op])=>op==='wave'));
  const meeting=stage(.8);
  assert(meeting.filter(([op,,,y])=>op==='point'&&y>.47&&y<.64).length>=35);
  assert(meeting.some(([op,,x,y])=>op==='star'&&Math.abs(x-.673)<.01&&Math.abs(y-.51)<.01));
  assert(meeting.some(([op,x,y])=>op==='wave'&&x>.6&&y>.64));
});

test('the schoolyard uses both painted rotors, the paper plane belongs to graduation',()=>{
  const {marks,p}=record();
  const rotors=seasonal('childrens-day').play;
  rotors(p,.34);
  const pins=marks.filter(([op])=>op==='star').map(([, ,x,y])=>[x,y]);
  assert.deepEqual(pins,[[.567,.787],[.456,.691]]);
  assert(!marks.some(([op,index])=>op==='object'&&index===motif.plane));
  marks.length=0;
  picture(p,occasion('graduation').scene,1.5,true,1.5);
  assert.equal(marks.filter(([op,index])=>op==='object'&&index===motif.plane).length,1);
});
