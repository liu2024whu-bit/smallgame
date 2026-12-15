import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createStore} from '../src/core/store.js';
import {createSaveShelf} from '../src/services/save-shelf.js';
import {createSaveShelfFlow} from '../src/services/save-shelf-flow.js';
import {parseSave} from '../src/core/storage.js';
import {encodeSave} from '../src/services/save-file.js';

function memory(){
 const entries=new Map();
 return {
  getItem:key=>entries.get(key)??null,
  setItem:(key,value)=>entries.set(key,value),
  removeItem:key=>entries.delete(key),
 };
}

function library(t){
 const mirror=memory();
 async function open(session=memory()){
  const saves=await createSaveShelf({mirror,session});
  t.after(()=>saves.dispose());
  return {saves,store:createStore(saves.storage)};
 }
 return {mirror,open};
}

test('selecting the current card notices another tab saving after the list opened',async t=>{
 const {open}=library(t);
 const writer=await open(),reader=await open();
 const {active}=await reader.saves.refresh();
 let entered=0,reloaded=0;
 const {actions}=createSaveShelfFlow({
  ...reader,root:new EventTarget(),panel:()=>null,closeAllPanels:()=>{},
  enter:()=>entered++,reload:()=>reloaded++,
 });
 const select=()=>actions['save-select']({dataset:{id:active}});
 await select();
 assert.equal(entered,1);
 writer.store.dispatch({type:'start'});
 await writer.saves.flush();
 await select();
 assert.equal(reloaded,1);
 assert.equal(entered,1);
 assert.equal(reader.saves.consumeResume(),true);
 assert.equal((await open()).store.get().begun,true);
});

test('reading an updated save with only a backup keeps its progress after reload',async t=>{
 const {open,mirror}=library(t);
 const {saves,store}=await open(),other=await open();
 store.dispatch({type:'start'});
 await saves.flush();
 store.dispatch({type:'pickup',id:'bookmark'});
 await saves.flush();
 const key='smallgame:bookmark:'+saves.summary().active;
 const record=JSON.parse(mirror.getItem(key));
 delete record.data;
 mirror.setItem(key,JSON.stringify(record));
 other.store.dispatch({type:'start'});
 other.store.dispatch({type:'pickup',id:'thread'});
 await other.saves.storage.flush();
 assert.equal(other.saves.storage.summary().phase,'conflict');
 const restored=await other.saves.storage.reload();
 assert.equal(restored.begun,true);
 assert.deepEqual(other.saves.storage.recovered().collected,['thread']);
 await other.saves.flush();
 assert.equal(parseSave(JSON.parse(mirror.getItem(key)).data).begun,true);
 assert.equal((await open()).store.get().begun,true);
});

test('imports use separate named slots and archived names are disambiguated on restore',async t=>{
 const {open}=library(t);
 const {saves,store}=await open();
 const {active}=saves.summary();
 store.dispatch({type:'start'});
 const backup=encodeSave(store.get());
 store.dispatch({type:'pickup',id:'bookmark'});
 await saves.rename(active,'窗台');
 const copy=await saves.create('窗台',parseSave(backup));
 const second=await open();
 assert.equal(second.saves.summary().active,copy);
 assert.deepEqual(second.store.get().collected,[]);
 await second.saves.remove(active);
 await second.saves.rename(copy,'窗台');
 await second.saves.restore(active);
 const restored=second.saves.summary().slots.find(s=>s.id===active);
 assert.equal(restored.name,'窗台（2）');
 assert.equal(restored.summary.items,1);
});
