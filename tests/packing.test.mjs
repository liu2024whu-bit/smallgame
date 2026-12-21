import test from 'node:test';
import assert from 'node:assert/strict';
import {packing, pieceTiles, fitsPiece} from '../src/puzzles/packing.js';

import {packingDrop, nearestWood} from '../src/ui/interactions/packing.js';

test('the rim catches slight slips without moving a piece past an obstruction', () => {
  const box = {left:100, top:50, right:300, bottom:210, width:200};
  const grip = {grabColumn:0, grabRow:0, u:.5, v:.5, turn:0};
  assert.deepEqual(packingDrop(box, grip, 96, 46), {column:0, row:0, turn:0});
  assert.deepEqual(packingDrop(box, {...grip, grabColumn:3}, 304, 214), {column:1, row:3, turn:0});
  assert.equal(packingDrop(box, grip, 66, 60), null);
  assert.equal(fitsPiece(packing.create().placed, 0, packingDrop(box, grip, 304, 60)), false);
  const occupied = packing.move(packing.create(), {type:'cell', index:0});
  assert.equal(fitsPiece(occupied.placed, 1, packingDrop(box, grip, 96, 60)), false);
});

test('a grip beside a miniature follows the nearest painted cell, even after turning', () => {
  assert.equal(nearestWood(pieceTiles(0), 3.5, 1.08).column, 3);
  for (let turn = 0; turn < 4; turn++) {
    const tiles = pieceTiles(1, turn);
    for (const tile of tiles) assert.equal(nearestWood(tiles, tile.column + .5, tile.row + .5), tile);
  }
});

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
