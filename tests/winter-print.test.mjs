import test from 'node:test';
import assert from 'node:assert/strict';
import {printSize} from '../src/christmas/print.js';
import {letterPage} from '../src/christmas/night-letter.js';

test('a winter print uses the chosen long edge and keeps the original composition',()=>{
  const size=(w,h,edge)=>{
    const {width,height}=printSize(w,h,edge);
    return [width,height];
  };
  assert.deepEqual(size(960,540,3840),[3840,2160]);
  assert.deepEqual(size(540,960,3840),[2160,3840]);
  assert.deepEqual(size(1920,1080,2560),[2560,1440]);
  assert.deepEqual(size(390,844,1920),[887,1920]);
  assert.deepEqual(size(1024,768,9999),[1920,1440]);
});

test('the folded page can be viewed offline and respects the card options',()=>{
  const cover='data:image/jpeg;base64,AAAA',inside='data:image/jpeg;base64,BBBB';
  const tracks=[[100,200,300,400,5]];
  const letter=letterPage(cover,inside,{vertical:true,moving:false,bells:true,trails:tracks});
  assert.match(letter,/default-src 'none'; img-src data:/);
  assert.equal((letter.match(/<img src=|<img class="still" src=/g)||[]).length,2);
  assert.match(letter,/<input[^>]*data-bells/);
  assert.match(letter,/<canvas[^>]*data-still/);
  assert.ok(letter.includes('data-trails="'+JSON.stringify(tracks)+'"'));
  assert.doesNotMatch(letter,/\b(?:src|href)="(?:https?:|blob:|file:)/);
  const quiet=letterPage(cover,inside,{trails:[[1,2,3,4,'invalid']]});
  assert.doesNotMatch(quiet,/<input[^>]*data-bells/);
  assert.match(quiet,/data-trails="\[\]"/);
  assert.throws(()=>letterPage('file:cover.jpg',inside,{}));
  assert.throws(()=>letterPage(cover,inside+'" onload="x',{}));
});
