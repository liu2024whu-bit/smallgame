import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {leaves} from '../src/seasons/catalog.js';
import {songs} from '../src/seasons/songs.js';
import {selection} from '../src/seasons/soundscape.js';
import {daylight,subjectFrame} from '../src/seasons/sky/daylight.js';
import {sketches} from '../tools/score/sketches.js';
import {arrange} from '../tools/score/arrange.js';

test('every picture has its own recording, including the three winter chapters',()=>{
  const readers=leaves.map(({id})=>id);
  assert.deepEqual(new Set(sketches.map(([id])=>id)),new Set(readers.filter(id=>id!=='birthday')));
  assert.equal(new Set(readers.map(id=>selection(id).file)).size,readers.length);
  assert.equal(selection('birthday').file,'assets/audio/birthday.mp3');
  assert.equal(songs.length,sketches.length);
  const music=new Set(),recordings=new Set();
  for(const row of sketches){
    const [id,name,,,,,,,width,harmony,phrases]=row;
    assert.equal(selection(id).name,name,id);
    assert.equal(selection('birthday',id).id,id);
    assert.equal(phrases.split('|').length,8,id);
    assert.equal(harmony.length,8,id);
    for(const bar of phrases.split('|'))assert.equal(bar.length,width,id);
    music.add(phrases);
    const {notes,seconds}=arrange(row);
    assert.ok(notes.length>16,id);
    for(const {midi,t,length,gain,pan} of notes){
      assert.ok(Number.isInteger(midi)&&midi>=24&&midi<=95,id);
      assert.ok(t>=0&&t<seconds&&length>0&&gain>0&&Math.abs(pan)<=1,id);
    }
    const mp3=readFileSync(new URL('../'+selection(id).file,import.meta.url));
    assert.equal(mp3.readUInt16BE(0)&0xfffe,0xfffa,id);
    assert.ok(Math.abs(mp3.length/12000-seconds)<.25,id);
    recordings.add(mp3.subarray(8192,9216).toString('base64'));
  }
  assert.equal(music.size,sketches.length);
  assert.equal(recordings.size,sketches.length);
});

test('painted light respects the sender’s own night sky, writing and photo framing',()=>{
  const field={size:410,x:325,y:200,tall:false};
  const card={id:'equinox'};
  assert.ok(daylight(card));
  const subject=subjectFrame(card,field);
  assert.ok(subject.size<field.size&&subject.x>field.x&&subject.y>field.y);
  assert.equal(subjectFrame({...card,design:{pendant:1}},field),field);
  for(const change of [{motion:'ink'},{lights:'春光'},{sketch:'abc'},{id:'qixi'},
    ...['sky','palette','vignette','view'].map(k=>({design:{[k]:1}}))]){
    const custom={...card,...change};
    assert.equal(daylight(custom),undefined);
    assert.equal(subjectFrame(custom,field),field);
  }
  for(const {id} of leaves){
    const pos=subjectFrame({id},field);
    assert.ok(pos.size>0&&pos.size<=field.size,id);
    assert.ok(pos.x>=0&&pos.y>=0&&pos.tall===false,id);
  }
});
