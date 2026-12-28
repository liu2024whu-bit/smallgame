import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leaves,occasion} from '../src/seasons/catalog.js';
import {dayOf} from '../src/seasons/calendar.js';
import {gesture,touches} from '../src/seasons/opening.js';
import {landmarks} from '../src/seasons/studio/ritual.js';
import {inscriptions,rituals} from '../src/seasons/studio/rituals.js';
import {midnight} from '../src/seasons/gallery/score.js';
import {CLOCK,LAMP} from '../src/christmas/looks.js';
import {placeLambs} from '../src/christmas/festival.js';
import {hasBrushGlyphs} from '../src/christmas/lettering.js';
import {springEdition} from '../src/christmas/spring-edition.js';
import {festivals,wishes,HEADINGS} from '../src/christmas/stationery.js';

test('each topic keeps the original 3:2 painting at desktop resolution',()=>{
  for(const {id,art} of leaves){
    const data=readFileSync(new URL('../'+art,import.meta.url));
    const i=data.indexOf('VP8 ');
    assert.ok(i>=12,id);
    const w=data.readUInt16LE(i+14)&0x3fff,h=data.readUInt16LE(i+16)&0x3fff;
    assert.ok(w>=1536&&h>=1024&&2*w===3*h,id);
  }
});

test('the 47 painted rituals use the same objects as their letters and can be inscribed',()=>{
  const expected=leaves.filter(i=>!midnight(i.id)).map(i=>i.id).sort();
  assert.deepEqual(Object.keys(rituals).sort(),expected);
  for(const id of expected){
    const steps=landmarks(occasion(id)),[names,answer,clue]=rituals[id];
    assert.ok(steps.length===1||steps.length===2,id);
    assert.ok(answer&&(steps.length===1||clue),id);
    assert.ok(inscriptions[id]&&inscriptions[id].length<=7,id);
    for(const [i,s] of steps.entries()){
      assert.equal(s?.[4],names[i],id);
      assert.ok(touches(s,s[1],s[2]),id);
    }
  }
  assert.ok(touches(gesture(occasion('white-dew'))[2],.769,.879));
});

test('the countdown, New Year dawn and lunar New Year have distinct scenes',()=>{
  assert.deepEqual(leaves.filter(i=>midnight(i.id)).map(i=>i.id),['year-end']);
  assert.deepEqual(landmarks(occasion('newyear')).map(s=>s[4]),['金色倒影','朝阳']);
  for(const [name,{leaf}] of Object.entries(festivals)){
    const url=name==='christmas'?'christmas.html':'christmas.html#'+name;
    assert.equal(occasion(leaf).chapter[1],url);
  }
  assert.equal(dayOf('spring',springEdition.year),springEdition.firstDay);
  assert.equal(dayOf('lantern',2027),'0220');
  assert.equal(wishes[0],inscriptions.spring);
  assert.equal(new Set(wishes).size,6);
  assert.equal(HEADINGS[7][0],'羊年大吉');
  for(const wish of wishes)assert.ok(hasBrushGlyphs(wish),wish);
});

test('only the spring lamp bearing 三阳开泰 makes room for the gilded sheep',()=>{
  const marks=[.25,.4,0,-.25,-.4,1],samples=marks.slice();
  assert.equal(placeLambs(samples,CLOCK,wishes[0]),false);
  for(const word of wishes.slice(1))assert.equal(placeLambs(samples,LAMP,word),false);
  assert.deepEqual(samples,marks);
  assert.ok(placeLambs(samples,LAMP,wishes[0]));
  assert.ok(samples[1]<.05&&samples[4]>-.60);
  assert.equal(samples[2],0);
  assert.equal(samples[5],1);
});
