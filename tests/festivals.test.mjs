import test from 'node:test';
import assert from 'node:assert/strict';
import { clockTime, festivalMounts, festivalPin } from '../src/christmas/festival.js';
import { countdown } from '../src/christmas/midnight.js';
import { cardSeason, festivals, HEADINGS } from '../src/christmas/stationery.js';
import { clockLook, springLook, festivalRoute, newYearLook } from '../src/christmas/looks.js';
import { letterCode, readLetter } from '../src/christmas/letter-code.js';

test('countdown winds the clock to midnight, stops and waits there',()=>{
  const initial=clockTime(-1);
  assert.equal(initial.second,null);
  assert.ok(initial.minute<clockTime(0).minute);
  for(const hand of ['hour','minute','second']){
    assert.ok(clockTime(0)[hand]<clockTime(countdown-.25)[hand]);
    assert.equal(Math.abs(clockTime(countdown)[hand]),0);
    assert.deepEqual(clockTime(countdown+60),clockTime(countdown));
  }
});

test('six pictures stay on distinct points of the ring, preserving a chosen spot and sizes',()=>{
  const mounts=festivalMounts(Array(6).fill(null),1);
  assert.deepEqual(festivalMounts(mounts,0),mounts);
  const pins=mounts.map(m=>festivalPin(m.pin/1000));
  for(const [i,p] of pins.entries()){
    assert.ok(Math.abs(Math.hypot(p.x,p.y)-1)<1e-6);
    for(const other of pins.slice(0,i))assert.ok(Math.hypot(p.x-other.x,p.y-other.y)>.9);
  }
  const first={pin:422,level:0};
  const fixed=festivalMounts([first,{...first,level:2},null],1);
  assert.deepEqual(fixed[0],first);
  assert.equal(fixed[1].level,2);
  assert.equal(new Set(fixed.map(m=>m.pin)).size,3);
});

test('old New Year cards keep their tree and new letters retain the clock or lantern and their chosen greeting',()=>{
  for(const [season,look,heading] of [['newyear',newYearLook,4],['newyear',clockLook,5],
    ['spring',springLook,6],['spring',springLook,7],['spring',springLook,8]]){
    const fields={heading,wish:'常常见面',mounts:festivalMounts([null,null],1)};
    const card=readLetter(letterCode({fields,look,layout:[10,12],note:'一盏小灯。'}));
    assert.ok(HEADINGS[heading]);
    assert.equal(card.fields.heading,heading);
    assert.equal(cardSeason(card.fields),season);
    assert.equal(festivalRoute(festivals[season].route),season);
    assert.equal(card.look.shape,look.shape);
    assert.deepEqual(card.fields.mounts,fields.mounts);
    assert.deepEqual(card.layout,[10,12]);
  }
});
