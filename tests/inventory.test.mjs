import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,reduce} from '../src/core/state.js';
import {roomToolTarget,puzzleToolUse} from '../src/data/tool-uses.js';
import {renderFlowers} from '../src/ui/puzzles/flowers.js';
import {swipesInventory, inventoryWheelDistance, roomDropTarget} from '../src/ui/interactions/inventory.js';

const long = {scrollWidth: 980, clientWidth: 320};
const short = {scrollWidth: 320, clientWidth: 320};

test('only a sideways finger movement on an overflowing inventory browses items', () => {
  assert.equal(swipesInventory(long, 'touch', -50, -6), true);
  assert.equal(swipesInventory(long, 'touch', 30, 8), true);
  assert.equal(swipesInventory(long, 'touch', -45, -38), false);
  assert.equal(swipesInventory(short, 'touch', -50, 0), false);
  assert.equal(swipesInventory(null, 'touch', -50, 0), false);
  assert.equal(swipesInventory(long, 'mouse', 50, 0), false);
  assert.equal(swipesInventory(long, 'pen', 50, 0), false);
});

test('vertical wheels browse the strip without intercepting zoom or native horizontal scrolling', () => {
  const wheel = {deltaY: -2, deltaMode: 0};
  assert.equal(inventoryWheelDistance(long, wheel), -2);
  assert.equal(inventoryWheelDistance(long, {...wheel, deltaMode: 1}), -32);
  assert.equal(inventoryWheelDistance(long, {...wheel, deltaMode: 2}), -640);
  assert.equal(inventoryWheelDistance(short, wheel), 0);
  for (const extra of [{ctrlKey:true}, {shiftKey:true}, {deltaX:12}]) {
    assert.equal(inventoryWheelDistance(long, {...wheel, ...extra}), 0);
  }
});

test('a newly picked card does not intercept the ribbon puzzle or a lifted lid',()=>{
  const state=createState();
  state.scene='party';
  for(const item of ['birthdayCard','birthdayRibbon','mirror']){
    assert.equal(roomToolTarget(state,'p-ribbons',item),undefined);
  }
  state.solved.push('ribbons');
  assert.equal(roomToolTarget(state,'p-ribbons','birthdayCard'),'birthday-fit:0');
  state.progress.birthdayLock.lid=true;
  assert.equal(roomToolTarget(state,'p-ribbons','mirror'),undefined);
});

test('room drops use live fitting slots only, without routing ordinary clicks to them',()=>{
  const cases=[
    ['p-books','books',['postbox'],['borrowSlip']],
    ['p-calibration','calibration',['paper','cloud'],['transparency','mirror','bookmark']],
    ['p-calibration-lamp','calibration',['paper','cloud'],['transparency','mirror','bookmark']],
    ['p-belt','belt',['books','screen'],['thread','pulley','crank','needle']],
    ['p-paper','paperBack',['flowers'],['mirror']],
    ['p-paper-proof','paperBack',['flowers'],['mirror']],
    ['word-drawer','stitch',['album','flowers'],['thread','needle']],
  ];
  for(const [spot,id,requires,items] of cases){
    let state={...createState(),begun:true,scene:id==='stitch'?'atelier':'desk',collected:items};
    assert.equal(roomDropTarget(state,spot,items[0]),undefined);
    state.solved=requires;
    for(const [index,item] of items.entries()){
      assert.equal(roomToolTarget(state,spot,item),undefined);
      const effect=puzzleToolUse(roomDropTarget(state,spot,item));
      assert.deepEqual(effect,{id,move:{type:'fit',index}});
      state=reduce(state,{type:'move',...effect});
      assert.ok(state.progress[id].fitted[index]);
      assert.equal(roomDropTarget(state,spot,item),undefined);
    }
    state=reduce(state,{type:'reset',id});
    state.solved=[...state.solved,id];
    assert.equal(roomDropTarget(state,spot,items[0]),undefined);
  }
});

test('holding a bookmark keeps the cranks usable and only enables visible slots',()=>{
  const state={...createState(),collected:['bookmark'],selected:'bookmark'};
  const garden=view=>renderFlowers(state.progress.flowers,{state,view});
  const enabled=(html,attribute)=>[...html.matchAll(/<button [^>]+>/g)]
    .filter(([tag])=>tag.includes(attribute)&&!tag.includes('disabled')).length;
  assert.equal(enabled(garden({}),'data-garden-crank='),3);
  assert.equal(enabled(garden({}),'data-slot='),3);
  assert.equal(enabled(garden({gardenView:'middle'}),'data-slot='),1);
  state.selected=null;
  assert.equal(enabled(garden({}),'data-slot='),0);
  assert.equal((garden({gardenView:'left'}).match(/data-drop-only/g)??[]).length,1);
});

test('a side inventory scrolls vertically and leaves horizontal reaches for dragging tools',()=>{
  const column={clientHeight:300,scrollHeight:940,clientWidth:78,scrollWidth:78};
  assert.ok(swipesInventory(column,'touch',4,60));
  assert.ok(!swipesInventory(column,'touch',-60,-11));
  assert.ok(!swipesInventory(column,'touch',-48,-46));
  assert.ok(!swipesInventory(column,'mouse',-4,-60));
  assert.ok(!swipesInventory({...column,scrollHeight:300},'touch',5,60));
  assert.equal(inventoryWheelDistance(column,{deltaY:28}),0);
});
