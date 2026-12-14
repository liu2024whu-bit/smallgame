import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOVIE_MS } from '../src/christmas/movie.js';
import { packMovie } from '../src/christmas/mp4.js';

// Minimal encoded payloads keep the timeline and the chunk offsets testable
// without requiring a browser's hardware codecs in CI.
const video={
  description:Uint8Array.of(1,66,0,40),
  samples:Array.from({length:240},(_,i)=>({key:i%50===0,data:Uint8Array.of(i,42)})),
};
const audio={
  description:Uint8Array.of(17,144),
  samples:Array.from({length:451},(_,i)=>({data:Uint8Array.of(78,i)})),
};
for(const music of [false,true]){
  test('Card movie uses a fixed clock and complete sample tables '+(music?'with chimes':'without audio'),async()=>{
    const file=packMovie({width:1920,height:1080,fps:25,video,audio:music?audio:null});
    const bytes=Buffer.from(await file.arrayBuffer());
    const field=(type,offset,from=0)=>bytes.readUInt32BE(bytes.indexOf(type,from)+offset);
    assert.equal(field('mvhd',16),48000);
    assert.equal(field('mvhd',20),MOVIE_MS*48);
    assert.equal(field('stts',12),240);
    assert.equal(field('stts',16),1920);
    const start=bytes.indexOf('mdat')+4;
    assert.equal(field('stco',12),start);
    assert.equal(bytes[start+478],239);
    assert.equal(bytes.length,start+480+(music?900:0));
    assert.equal(bytes.includes('mp4a'),music);
    if(!music)return;
    const second=bytes.indexOf('trak',bytes.indexOf('trak')+4);
    assert.equal(field('stco',12,second),start+480);
    assert.equal(field('stts',12,second),450);
    assert.equal(field('stts',16,second),1024);
  });
}
