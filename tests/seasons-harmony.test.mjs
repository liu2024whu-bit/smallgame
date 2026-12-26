import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {sceneOf,views} from '../src/seasons/scenes.js';
import {invitationFor} from '../src/seasons/studio/invitations.js';
import {encodeLetter,decodeLetter,fresh} from '../src/seasons/letter.js';
import {palette,weather} from '../src/seasons/gallery/palette.js';
import {theme,themes,background,neutral,designString} from '../src/seasons/studio/design.js';

test('each painting has room for its own sky and the original setting keeps the photo placement',()=>{
  for(const {id} of leaves){
    const {left,right,horizon,wind}=palette(id);
    assert.ok(left>=0&&right<=1&&right>left&&horizon>0&&horizon<1,id);
    const card={id,design:{...neutral,pendant:2}};
    assert.deepEqual(theme(card,0),card.design);
    const backdrops=new Set();
    for(const [i] of themes.entries()){
      const design=theme(card,i);
      assert.equal(design.pendant,2);
      if(i)assert.equal(design.wind,wind);
      const view=background({id,design});
      assert.ok(views.includes(view));
      backdrops.add(view);
    }
    assert.ok(backdrops.size>=5,id);
  }
  for(let i=1;i<themes.length;i++){
    assert.ok(new Set(leaves.map(card=>designString(theme(card,i)))).size>1,themes[i][0]);
  }
});

test('seasonal weather yields to the chosen sky, falling material or pause',()=>{
  const rain=sceneOf('qingming').view,pine=sceneOf('laba').view;
  assert.equal(weather(rain,neutral),'rain');
  assert.equal(weather(pine,neutral),'snow');
  for(const view of [rain,pine]){
    for(const change of [{sky:6},{fall:2},{density:0},{flies:2}])
      assert.equal(weather(view,{...neutral,...change}),'');
  }
  for(const [i] of themes.entries()){
    const design=theme({id:'qingming'},i);
    assert.equal(weather(rain,design),i?'':'rain');
  }
});

test('the autumn gold theme uses the leaves from each painting',()=>{
  assert.equal(theme({id:'autumn'},4).fall,4);
  assert.equal(theme({id:'national'},4).fall,5);
  assert.equal(theme({id:'chongyang'},4).fall,3);
});

test('every invitation has a short performance and the correct watercolour cell',()=>{
  for(const {id} of leaves){
    const {first,second,script,action,motif}=invitationFor(id);
    assert.ok(first&&second&&script&&action,id);
    assert.ok(Math.max(first.length,second.length)<=17,id);
    assert.ok(Number.isInteger(motif)&&motif>=0&&motif<16,id);
  }
});

test('when a scene travels by letter only the chosen design and the letter travel with it',()=>{
  for(const item of leaves){
    const draft=fresh(item);
    draft.note='风从窗台吹过。';
    for(const [i] of themes.entries()){
      draft.design=theme(draft,i);
      const received=decodeLetter(encodeLetter(draft));
      assert.equal(received.id,item.id);
      assert.equal(received.note,draft.note);
      assert.equal(received.play,draft.play);
      assert.deepEqual(received.design,draft.design);
      for(const field of ['first','second','action','script','motif'])assert.ok(!(field in received));
    }
  }
});
