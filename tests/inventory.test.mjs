import test from 'node:test';
import assert from 'node:assert/strict';
import {swipesInventory, inventoryWheelDistance} from '../src/ui/interactions/inventory.js';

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
