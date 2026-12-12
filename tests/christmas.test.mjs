import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, inTune, restoreWinter, ringBell } from '../src/puzzles/christmas.js';

function permutations(ids) {
  if (!ids.length) return [[]];
  return ids.flatMap(id=>permutations(ids.filter(key=>key!==id)).map(order=>[id,...order]));
}

test('The four photograph clues give one ordering and each clue matters',()=>{
  const orders=permutations(CARDS.map(card=>card.id));
  assert.equal(orders.length,24);
  assert.deepEqual(orders.filter(inTune),[['entry','desk','window','birthday']]);
  for(const omit of CARDS){
    const matches=orders.filter(order=>{
      const positions=Object.fromEntries(order.map((id,i)=>[id,i]));
      return CARDS.every(card=>card===omit||card.matches(positions));
    });
    assert.ok(matches.length>1,omit.id);
  }
});

test('A bell can be removed in place and added again without disturbing the others',()=>{
  const init=['entry','window','desk'];
  assert.deepEqual(ringBell(init,'unknown'),init);
  const correction=ringBell(init,'window');
  assert.deepEqual(correction,['entry','desk']);
  assert.ok(inTune(ringBell(ringBell(correction,'window'),'birthday')));
  assert.equal(inTune(['entry','desk','window','window']),false);
  assert.deepEqual(init,['entry','window','desk']);
});

test('Christmas resumes the correct view after reload, even with malformed storage',()=>{
  const partial=restoreWinter({order:['window','stale','window','entry'],flipped:'bad',opened:true,sound:false});
  assert.deepEqual(partial,{order:['window','entry'],flipped:[],opened:true,delivered:false,sound:false});
  const solved=restoreWinter({order:['entry','desk','window','birthday'],opened:true});
  assert.equal(solved.opened,false);
  assert.equal(solved.delivered,false);
  assert.equal(restoreWinter({...solved,delivered:true}).delivered,true);
  assert.ok(restoreWinter(null).sound);
});

test('Custom trees survive cycling in both directions and invalid settings fall back per field',async()=>{
  const { LOOKS, restoreLook, nextLook }=await import('../src/christmas/looks.js');
  const first=restoreLook(null);
  const custom=restoreLook({sky:2,scene:1,shape:999,palette:-7,ornament:'0',speed:2.5,topper:null});
  assert.deepEqual(custom,{...first,sky:2,scene:1});
  assert.deepEqual(restoreLook(nextLook(first,null,-1)),restoreLook(LOOKS.at(-1)));
  for(const delta of [-1,1]){
    let look=custom;
    const seen=new Set();
    for(let i=0;i<LOOKS.length;i++){
      look=restoreLook(nextLook(look,custom,delta));
      seen.add(look.palette);
    }
    assert.equal(seen.size,LOOKS.length);
    assert.deepEqual(nextLook(look,custom,delta),custom);
  }
});
