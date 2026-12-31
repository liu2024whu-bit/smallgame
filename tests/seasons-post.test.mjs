import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inscription} from '../src/seasons/export/sky-letter.js';
import {fresh} from '../src/seasons/letter.js';
import {leaves} from '../src/seasons/catalog.js';
import {hasStage} from '../src/seasons/sky/view.js';
import {coverFrame} from '../src/seasons/sky/cover.js';

const measure=(s,pt)=>[...s].length*pt;
const studio=leaves.filter(item=>hasStage(item.id));
const content=plan=>plan.rows.filter(row=>row.align==='body').map(row=>row.line).join('');

test('all seasonal letters fit both output orientations without dropping lines',()=>{
  assert.equal(studio.length,45);
  for(const item of studio)for(const warmer of [false,true])for(const wide of [true,false]){
    const card=fresh(item,warmer);
    const plan=inscription(card,wide,measure);
    assert.equal(content(plan),card.note.trim().replaceAll('\n',''),item.id);
    assert.equal(plan.width,wide?1920:1080,item.id);
    assert.equal(plan.height,wide?1080:1920,item.id);
    assert.ok(plan.top>=0&&plan.top+plan.extent<=plan.height,item.id);
    for(const row of plan.rows)assert.ok(row.y>0&&row.y<plan.height,item.id);
  }
});

test('a long letter and six photographs stay whole in a still and scroll in a film',()=>{
  const card={...fresh(studio[0]),note:'晚安\n'.repeat(45),to:'收信人',from:'落款'};
  const photos=Array.from({length:6},(_,i)=>({x:180+180*(i%3),y:82+153*Math.floor(i/3),radius:59}));
  const still=inscription(card,true,measure,photos);
  const film=inscription(card,true,measure,photos,true);
  assert.ok(still.extended&&!still.wide&&still.height>1920);
  assert.ok(film.wide&&film.height===1080&&film.extent>film.height);
  for(const plan of [still,film]){
    assert.equal(content(plan),'晚安'.repeat(45));
    assert.equal(plan.mounts.length,6);
    assert.ok(plan.mounts.every(m=>m.y-m.radius>plan.rows.at(-1).y));
  }
  assert.ok(still.mounts.every(m=>m.y+m.radius<still.height));
});

test('calendar artwork keeps a clear margin on phones, tablets and desktops',()=>{
  for(const [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1366,768],[2560,1080]]){
    const {x,y,size}=coverFrame(w,h);
    assert.ok(size>0&&x-size/2>0&&y-size/2>0&&x+size/2<w&&y+size/2<h);
  }
  for(const id of ['christmas','spring','year-end']){
    const file=readFileSync(new URL('../assets/seasons/proofs/scene-'+id+'.webp',import.meta.url));
    assert.equal(file.toString('ascii',12,16),'VP8X');
    assert.equal(file.readUIntLE(24,3)+1,1620);
    assert.equal(file.readUIntLE(27,3)+1,1080);
  }
});
