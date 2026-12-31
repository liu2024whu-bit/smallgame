import {test} from 'node:test';
import assert from 'node:assert/strict';
import {occasion} from '../src/seasons/catalog.js';
import {midnight,replySky,replyShots,sequence,shot,maxShots,lengthOfShow,zero,validScore,crossing} from '../src/seasons/gallery/score.js';
import {leapDuration} from '../src/seasons/gallery/tide.js';
import {frameFor} from '../src/seasons/gallery/midnight.js';
import {encodeLetter,decodeLetter,fresh} from '../src/seasons/letter.js';
import {sceneHistory} from '../src/seasons/studio/history.js';

const wishes=Array.from({length:maxShots},(_,i)=>shot(i*.13,(i*1.43)%1,i?5:0,i%5));
test('only year-end offers fireworks, while old January links still decode',()=>{
  assert.equal(midnight('newyear'),false);
  assert.equal(midnight('year-end'),true);
  for(const id of ['newyear','year-end']){
    const original=fresh(occasion(id));
    assert.equal(encodeLetter(original).slice(0,4),'#s1.');
    assert.deepEqual(decodeLetter(encodeLetter(original)),original);
    const lit={...original,lights:'来年再见'};
    const code=encodeLetter(lit);
    assert.equal(code.slice(0,4),'#s3.');
    assert.deepEqual(decodeLetter(code),lit);
    const ink={...original,sketch:'YxjA'};
    for(const card of [lit,ink]){
      const composed={...card,salvo:wishes};
      assert.deepEqual(decodeLetter(encodeLetter(composed)),composed);
      assert.ok(encodeLetter(composed).length-encodeLetter(card).length<185);
    }
  }
});

test('score limits and event order are preserved at portrait, landscape and export size',()=>{
  assert.deepEqual(shot(-1,1.35,3.9,2),[0,100,16,2]);
  assert.ok(validScore(wishes));
  const events=sequence(wishes);
  assert.equal(events.length,maxShots);
  assert.equal(events[0].at,zero);
  assert.ok(crossing(wishes)>events.at(-1).at);
  assert.ok(crossing(wishes)+leapDuration+1<lengthOfShow(wishes));
  for(const [w,h] of [[320,548],[390,844],[1024,768],[768,1024],[844,390],[3440,1440],[3840,2160]]){
    const plate=frameFor(w/h);
    assert.ok(plate.water>.57&&plate.water<.845);
    assert.ok(plate.textY>.17&&plate.textY<plate.water-.12);
    assert.ok(Math.abs(plate.w*w/(plate.h*h)-1.5)<.0001);
    for(const {x,y} of events)assert.ok(x>=0&&x<=1&&y>=0&&y<=1);
  }
});

test('numeric scores are restricted to year-end and legacy January cards',()=>{
  const base=fresh(occasion('year-end'));
  for(const salvo of [null,'1',[],[...wishes,wishes[0]],[[1,2,0,0,1]],[[2,3,1,1]],[[0,0,0,5]],
    [[1,-1,0,0]],[[101,12,0,0]],[[1,1.5,0,0]],[[5,1,0,'*']],[[1,1,0,1],[1,1,17,1]]]){
    assert.throws(()=>encodeLetter({...base,salvo}));
  }
  assert.throws(()=>encodeLetter({...fresh(occasion('qixi')),salvo:wishes}));
});

test('one undo restores the previous fireworks and lettering together',()=>{
  const card=fresh(occasion('year-end')),history=sceneHistory(card);
  history.apply({lights:'第一场',salvo:wishes});
  history.apply({lights:'第二场',salvo:wishes.slice(0,1)});
  assert.ok(history.undo());assert.equal(card.lights,'第一场');
  assert.deepEqual(card.salvo,wishes);
  assert.ok(history.redo());assert.equal(card.salvo.length,1);
  history.reset();assert.equal(card.salvo,undefined);
});

test('replying to an older river scene passes only the new firework taps to the unified editor',()=>{
  assert.deepEqual(replyShots(replySky(wishes)),wishes);
  assert.equal(replySky([]),'#send-fireworks');
  for(const hash of ['#send-fireworks','#send-fireworks/1,2,0,2/', '#send-fireworks/8,7,,1',
    '#send-fireworks/0,0,4,1','#send-fireworks/7,7,0,2?note=abc',replySky(wishes)+'/0,0,2,2'])
    assert.equal(replyShots(hash),undefined);
});
