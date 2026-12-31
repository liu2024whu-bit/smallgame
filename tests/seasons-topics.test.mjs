import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leaves,occasion} from '../src/seasons/catalog.js';
import {dayOf} from '../src/seasons/calendar.js';
import {gesture,touches} from '../src/seasons/opening.js';
import {lightVerse} from '../src/seasons/sky/verses.js';
import {fresh} from '../src/seasons/letter.js';
import {inscriptions} from '../src/seasons/studio/rituals.js';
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

test('each light scene has a matching invitation, a distinct answer and a playable optional letter',()=>{
  const replies=new Set(),actions=new Set(),titles=new Set();
  for(const item of leaves.filter(i=>!i.chapter)){
    const {id}=item;
    const {title,first,second,action,response}=lightVerse(item);
    assert.equal(fresh(item).title,title,id);
    assert.ok(first&&second&&action&&response&&!replies.has(response),id);
    replies.add(response);actions.add(action);titles.add(title);
    assert.equal(fresh(item).play,false,id);
    assert.ok(inscriptions[id]&&inscriptions[id].length<=7,id);
    const steps=gesture(item);
    assert.ok(steps?.length,id);
    for(const s of steps)assert.ok(touches(s,s[1],s[2]),id+' '+s[4]);
  }
  for(const values of [replies,actions,titles])assert.equal(values.size,45);
  assert.ok(touches(gesture(occasion('white-dew'))[2],.769,.879));
});

test('the countdown, New Year dawn and lunar New Year have distinct scenes',()=>{
  assert.deepEqual(leaves.filter(i=>midnight(i.id)).map(i=>i.id),['year-end']);
  assert.deepEqual(gesture(occasion('newyear')).map(s=>s[4]),['渡船','朝阳','金色倒影']);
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
