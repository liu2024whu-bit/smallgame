import test from 'node:test';
import assert from 'node:assert/strict';
import {packing} from '../src/puzzles/packing.js';

test('tapping the selected piece keeps its rotation before placement and after pickup', () => {
  const rotated = packing.move(packing.create(), {type:'rotate'});
  assert.equal(packing.move(rotated, {type:'select', index:0}), rotated);
  const placed = packing.move(rotated, {type:'cell', index:4});
  assert.deepEqual(placed.placed[0], {row:0, column:4, turn:1});
  const picked = packing.move(placed, {type:'remove'});
  assert.equal(packing.move(picked, {type:'select', index:0}).turn, 1);
  assert.equal(packing.move(picked, {type:'select', index:1}).turn, 0);
});

test('tapping wood selects it for pickup without breaking the T-shaped placement around it', () => {
  const first = packing.move(packing.create(), {type:'cell', index:0});
  const rotated = packing.move(packing.move(first, {type:'select', index:1}), {type:'rotate'});
  const second = packing.move(rotated, {type:'cell', index:3});
  assert.deepEqual(second.placed[1], {row:0, column:3, turn:1});
  const selected = packing.move(second, {type:'cell', index:2});
  assert.equal(selected.selected, 0);
  assert.equal(selected.placed, second.placed);
  assert.equal(packing.move(selected, {type:'cell', index:1}), selected);
  const picked = packing.move(selected, {type:'remove'});
  assert.equal(picked.placed[0], null);
  assert.equal(picked.placed[1], second.placed[1]);
});
