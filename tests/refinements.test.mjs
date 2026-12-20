import test from 'node:test';
import assert from 'node:assert/strict';
import {balanceDropSlot,balanceSlotPoint} from '../src/data/balance-apparatus.js';
import {letterCode,readLetter} from '../src/christmas/letter-code.js';
import {LOOKS} from '../src/christmas/looks.js';
import {parseDirect,receiveDirect} from '../src/christmas/direct.js';

test('balance uses live pan positions and never crosses over to the other side',()=>{
 for(const lean of [-8,0,8]){
  const points=Array.from({length:12},(_,slot)=>balanceSlotPoint(slot,lean,-lean));
  for(const mid of [7,10]){
   const places=[mid,mid-1,2,3,4,5];
   assert.equal(balanceDropSlot(points,places,0,points[mid]),mid);
   assert.equal(balanceDropSlot(points,places,2,points[mid]),mid+1);
   places[2]=mid+1;
   assert.equal(balanceDropSlot(points,places,5,points[mid]),mid);
   assert.equal(balanceDropSlot(points,places,2,points[0]),0);
  }
  assert.equal(balanceDropSlot(points,[0,1,2,3,4,5],2,[0,0]),-1);
 }
});

test('snow and lighting survive compact letters, including old presets',()=>{
 for(const look of LOOKS){
  const saved=readLetter(letterCode({look,fields:{}})).look;
  assert.equal(saved.sky,look.sky);
  assert.equal(saved.rhythm,look.rhythm??0);
 }
 const lake=LOOKS.find(look=>look.sky===4&&look.rhythm===4);
 assert.ok(lake);
});

test('mobile delivery accepts only intact references and rejects expired mail before a request',async()=>{
 const expires=1700000000000;
 const hash='#d'+(expires/1000).toString(36).padStart(7,'0')+'.01234567-ab.'+'A'.repeat(43)+'d';
 assert.equal(parseDirect(hash,expires-1).expires,expires);
 for(const invalid of [hash.slice(0,-1),hash+'/',hash.replace('-ab','/ab'),hash.replace('0123','xyz0')]){
  assert.throws(()=>parseDirect(invalid,expires-1),/没收全/);
 }
 assert.throws(()=>parseDirect(hash,expires),/到期/);
 await assert.rejects(receiveDirect(hash),/到期/);
});
