import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves,occasion} from '../src/seasons/catalog.js';
import {fresh,encodeLetter,decodeLetter} from '../src/seasons/letter.js';
import {background,designString,neutral,theme} from '../src/seasons/studio/design.js';
import {looksFor,studyDesign,studyIndex} from '../src/seasons/studio/studies.js';
import {sceneHistory} from '../src/seasons/studio/history.js';

test('each painting keeps its landscape and touch action through all eight light and detail studies',()=>{
  for(const {id,scene} of leaves){
    const studies=looksFor(id);
    assert.equal(studies.length,9,id);
    assert.equal(studies[0].name,scene.name);
    assert.deepEqual(studies[0].settings,neutral);
    assert.equal(new Set(studies.map(s=>s.name)).size,9,id);
    const visible=new Set();
    for(const [i,{name,x,y,settings}] of studies.entries()){
      if(i){
        assert.ok(name.length<=4,id);
        assert.ok(x>0&&x<1&&y>0&&y<1,id);
      }
      assert.equal(background({id,design:settings}),scene.view,id);
      assert.equal(settings.path,0,id);
      visible.add(designString({...settings,wind:0,speed:1,spark:0}));
    }
    assert.equal(visible.size,studies.length,id);
  }
});

test('a saved study carries only the chosen settings, even with a mounted photo',()=>{
  for(const item of leaves){
    const draft=fresh(item);
    draft.design={...neutral,pendant:2};
    draft.pins=[[420,311]];
    draft.mounts=[[330,220,1]];
    for(const [i] of looksFor(item.id).entries()){
      draft.design=studyDesign(draft,i);
      const read=decodeLetter(encodeLetter(draft));
      assert.equal(studyIndex(read),i,item.id);
      assert.equal(read.design.pendant,2);
      assert.deepEqual(read.mounts,draft.mounts);
      assert.deepEqual(read.pins,draft.pins);
      assert.deepEqual(read.design,draft.design);
    }
  }
});

test('a personal backdrop is restorable but never mislabelled as a suggested study',()=>{
  const card=fresh(occasion('qixi'));
  card.design=theme(card,7);
  const link=encodeLetter(card),history=sceneHistory(card);
  assert.equal(studyIndex(card),-1);
  history.apply({design:studyDesign(card,3)});
  assert.equal(studyIndex(card),3);
  assert.ok(history.undo());
  assert.equal(encodeLetter(card),link);
  assert.equal(studyIndex(card),-1);
  assert.ok(history.redo());
  assert.equal(studyIndex(card),3);
});

test('the first morning, the last night and the two lantern festivals stay distinct',()=>{
  const morning=looksFor('newyear'),night=looksFor('year-end');
  const spring=looksFor('spring'),lantern=looksFor('lantern');
  assert(!morning.some(s=>night.some(n=>s.name===n.name)));
  assert(!morning.some(s=>[1,2,3,4,5,9].includes(s.settings.sky)));
  assert(!spring.some(s=>lantern.some(n=>s.name===n.name)));
  assert(spring.some(s=>s.name.includes('羊')));
  assert(lantern.some(s=>s.name.includes('兔')));
  assert(!looksFor('qingming').some(s=>s.settings.sky||s.settings.flies));
  assert(!looksFor('qixi').some(s=>s.settings.sky===5||s.settings.sky===9));
});
