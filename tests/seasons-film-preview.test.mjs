import test from 'node:test';
import assert from 'node:assert/strict';
import {videoSettings} from '../src/christmas/encoding.js';
import {previewFormat,previewClock,framing} from '../src/seasons/export/film.js';
import {sizes,edges} from '../src/seasons/export/still.js';

test('a small preview preserves the selected output and the timing of long letters',()=>{
  const layout={width:720,height:2664};
  for(const wide of [true,false])for(const edge of edges)for(const compact of [true,false]){
    for(const style of ['paper','sky','view'])for(const intro of [true,false]){
      const format=Object.freeze({edge,wide,style,intro});
      const proof=previewFormat(format,compact);
      assert.deepEqual(proof,{...format,edge:compact?960:1280});
      const {width,height}=sizes(proof.edge,wide);
      assert.equal(width/height,wide?16/9:9/16);
      const saved=framing(layout,edge,wide,true),shown=framing(layout,proof.edge,wide,true);
      assert.equal(saved.duration,shown.duration);
      for(const t of [0,shown.duration/2,shown.duration])
        assert.ok(Math.abs(saved.y(t)/edge-shown.y(t)/proof.edge)<1e-8);
    }
  }
});

test('preview skips duplicate or late frames and ends on the last encoded frame without codecs',()=>{
  const film=sizes(960,false),duration=9.38;
  const {framerate:fps}=videoSettings(film.width,film.height);
  const count=Math.round(duration*fps),frames=[];
  const scene={film,duration,draw:(dt,t)=>frames.push([dt,t])};
  const advance=previewClock(scene);
  for(const elapsed of [-1,0,5,12,30,1000,1001])assert.ok(advance(elapsed)<1);
  assert.equal(advance(12000),1);
  assert.equal(advance(13000),1);
  assert.deepEqual(frames,[[0,0],[1/fps,1],[1/fps,(count-1)/fps]]);
  assert.equal(previewClock(scene)(0),0);
  assert.deepEqual(frames.at(-1),[0,0]);
});
