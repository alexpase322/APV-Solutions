import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoTileIndex, isKit } from '../src/site/shop/grid.js';

const single = { contents: [{ type: 'card', qty: 1 }] };
const kit = { contents: [{ type: 'card', qty: 1 }, { type: 'bracelet', qty: 1 }] };

test('a kit is anything with more than one product inside', () => {
  assert.equal(isKit(single), false);
  assert.equal(isKit(kit), true);
  assert.equal(isKit({ contents: [{ type: 'card', qty: 2 }] }), true);
});

test('the demo tile goes in the first empty cell of the two-column grid', () => {
  assert.equal(demoTileIndex([single, single, single, kit]), 3, 'before the kit, next to the third product');
  assert.equal(demoTileIndex([single, kit, single]), 1);
  assert.equal(demoTileIndex([kit, single]), 2, 'at the end');
  assert.equal(demoTileIndex([single]), 1);
});

test('without empty cells there is no tile', () => {
  assert.equal(demoTileIndex([single, single, kit]), -1);
  assert.equal(demoTileIndex([kit]), -1);
  assert.equal(demoTileIndex([]), -1);
});
