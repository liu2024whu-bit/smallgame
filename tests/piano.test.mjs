import test from 'node:test';
import assert from 'node:assert/strict';
import {PIANO_KEY_CODES,PIANO_ORDER,PIANO_FRAGMENTS,PIANO_RESPONSE,PIANO_TOUCH_CAMERAS} from '../src/data/piano.js';
import {piano} from '../src/puzzles/piano.js';
import {pianoKeyLayout,renderPiano} from '../src/ui/puzzles/piano.js';
import {pianoStrings} from '../src/services/piano-voice.js';
import {rememberNote,replayNotes,BIRTHDAY_TUNE} from '../src/services/piano-playback.js';

test('25 chromatic keys follow their painted octave and have unique keyboard positions',()=>{
 const keys=pianoKeyLayout();
 assert.equal(keys.length,25);
 assert.equal(new Set(PIANO_KEY_CODES).size,keys.length);
 for(const [i,key] of keys.entries()){
  assert.equal(key.note,i);
  const partials=pianoStrings(i);
  assert.ok(Math.abs(partials[0].frequency-440*2**((i-9)/12))<.00001);
  for(const {level,tail,frequency} of partials){
   assert.ok(level>0&&level<.2);
   assert.ok(tail>.08&&tail<=3.2);
   assert.ok(frequency>260&&frequency<11000);
  }
 }
 for(const [name,[x,y,w,h]] of Object.entries(PIANO_TOUCH_CAMERAS)){
  const state={solved:[]};
  const html=renderPiano(piano.create(),{state,view:{pianoCamera:name}});
  const visible=[...html.matchAll(/data-piano-note="(\d+)"/g)].map(match=>Number(match[1]));
  for(const key of keys){
   const inFrame=key.polygon.some(([a,b])=>a>x&&a<x+w&&b>y&&b<y+h);
   assert.equal(visible.includes(key.note),inFrame);
  }
  if(name!=='low')assert.ok(PIANO_RESPONSE.every(n=>visible.includes(n)));
  assert.deepEqual(visible,keys.map(k=>k.note).filter(n=>name==='whole'||(name==='low'?n<12:n>=12)));
  if(name==='whole')assert.ok(BIRTHDAY_TUNE.every(([n])=>visible.includes(n)));
 }
});

test('the joins and the octave reversal still both matter',()=>{
 let s=piano.create();
 const move=(type,extra={})=>s=piano.move(s,{type,...extra});
 for(const note of PIANO_RESPONSE)move('play',{note});
 move('submit');assert.equal(s.opened,false);
 for(const [to,id] of PIANO_ORDER.entries()){
  move('reorder',{from:s.order.indexOf(id),to});
  if(PIANO_FRAGMENTS[id].face)move('flip',{index:id});
 }
 move('clear');for(const note of PIANO_RESPONSE)move('play',{note:note-12});
 move('submit');assert.equal(s.opened,false);
 for(const note of PIANO_RESPONSE)move('play',{note});
 move('submit');assert.equal(s.opened,true);assert.equal(piano.valid(s),true);
});

test('the encore preserves chords, lifts, pauses and order without appending its own notes',()=>{
 const take=[];
 const releaseA=rememberNote(take,7,2000);
 const releaseB=rememberNote(take,12,2000);
 releaseB(2350);releaseA(2470);
 rememberNote(take,9,2650)(2656);
 const snapshot=replayNotes(take);
 assert.deepEqual(snapshot,[{note:7,at:0,duration:470},{note:12,at:0,duration:350},{note:9,at:650,duration:85}]);
 rememberNote(take,24,8000)(8130);
 assert.equal(snapshot.length,3);
 assert.deepEqual(replayNotes(take),[{note:24,at:0,duration:130}]);
 for(let i=0;i<90;i++)rememberNote(take,i%25,8400+100*i)(8450+100*i);
 assert.equal(take.length,64);
 assert.equal(replayNotes(take)[0].at,0);
 assert.equal(replayNotes(take).at(-1).at,6300);
});
