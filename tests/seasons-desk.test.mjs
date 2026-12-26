import assert from 'node:assert/strict';
import test from 'node:test';
import {sceneHistory} from '../src/seasons/studio/history.js';
import {theme,themeFor} from '../src/seasons/studio/design.js';
import {occasion,leaves} from '../src/seasons/catalog.js';
import {fresh,encodeLetter,decodeLetter} from '../src/seasons/letter.js';
import {linesFor} from '../src/seasons/printing.js';
import {proofFor,proofSheets} from '../src/seasons/proofs.js';
import {readFileSync} from 'node:fs';

test('seasonal proofs correspond to all prints, independent of calendar sorting',()=>{
  const seen=new Set();
  for(const item of leaves){
    const {sheet,position}=proofFor(item.id);
    const key=sheet+position;
    assert(!seen.has(key));
    seen.add(key);
  }
  for(const {ids,columns,rows,sheet} of proofSheets){
    const file=readFileSync(new URL('../'+sheet.split('?')[0],import.meta.url));
    assert.equal(file.toString('ascii',12,16),'VP8X');
    assert.equal(file.readUIntLE(24,3)+1,354*columns);
    assert.equal(file.readUIntLE(27,3)+1,236*rows);
    for(const id of ids)assert.equal(proofFor(id).size,columns*100+'% '+rows*100+'%');
    assert.equal(file.toString('ascii',8,12),'WEBP');
    assert.equal(file.readUInt32LE(4)+8,file.length);
  }
  assert.equal(seen.size,leaves.length);
  assert.equal(new Set(leaves.map(i=>proofFor(i.id).sheet)).size,6);
});
test('trying a look and undoing it keeps custom weather, words and photo positions',()=>{
  const card=fresh(occasion('qixi')),history=sceneHistory(card);
  const design={...theme(card,12),wind:2,pendant:2};
  history.apply({design});
  const prior=encodeLetter(card);
  assert(!history.apply({design:{...design}}));
  history.apply({design:theme(card,8)});
  card.pins=[[160,420]];
  card.note='画里见。';
  assert(history.undo());
  assert.deepEqual(card.design,decodeLetter(prior).design);
  assert.equal(card.note,'画里见。');
  assert.deepEqual(card.pins,[[160,420]]);
  assert(history.redo());
  assert.equal(themeFor(card),8);
  assert.equal(card.design.pendant,2);
  assert(!history.redo());
  assert(history.undo());
  history.apply({motion:'ink'});
  assert(!history.canRedo);
  assert.equal(card.motion,'ink');
});
test('one stroke of typing, reversible reset, bounded history and no changes to the base link',()=>{
  const card=fresh(occasion('spring')),h=sceneHistory(card,3);
  const link=encodeLetter(card);
  h.apply({lights:'春'},true);h.apply({lights:'春天'},true);
  assert(h.undo());assert(!h.canUndo);
  assert.equal(encodeLetter(card),link);
  h.redo();h.mark();
  h.apply({sketch:'AbCd',lights:undefined});
  assert(h.changed);h.reset();assert(!h.changed);
  assert.equal(card.lights,'春天');assert(!card.sketch);
  assert(h.undo());assert.equal(card.sketch,'AbCd');
  for(let i=1;i<7;i++)h.apply({design:theme(card,i)});
  for(let i=0;i<3;i++)assert(h.undo());
  assert(!h.undo());assert.equal(themeFor(card),3);
});

test('writing preserves intentional line breaks, whole emoji and Chinese punctuation',()=>{
  const count=s=>[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s)].length;
  const note='夜里有几颗星，想给你看。\n\n窗边那只猫🐈‍⬛还醒着。';
  const rows=linesFor(note,count,6);
  assert.equal(rows.join(''),note.replaceAll('\n',''));
  assert.equal(rows.filter(row=>!row).length,1);
  assert(rows.every(row=>count(row)<=6&&!/^[，。]/.test(row)));
  assert(rows.some(row=>row.includes('🐈‍⬛')));
  let calls=0;
  const long='这封信写给你。'.repeat(24);
  const wrapped=linesFor(long,s=>{calls++;return s.length;},18);
  assert.equal(wrapped.join(''),long);
  assert(calls<long.length/2);
});
