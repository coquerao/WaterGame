/** Every cabinet has art, colours and a price somebody can reach. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TOYS } from '../src/content/toys.js';

const art = /const ART = \{([^}]+)\}/.exec(readFileSync(new URL('../src/view/cases/index.js', import.meta.url), 'utf8'))[1].split(',').map((name) => name.trim());

test('names and art belong together', () => {
  assert.deepEqual(TOYS.map(({ id }) => id).toSorted(), art.toSorted());
  assert.equal(new Set(TOYS.map(({ name }) => name)).size, TOYS.length);
});

test('there is plenty to choose from the start, and always something to play for', () => {
  assert.ok(TOYS.filter(({ stars }) => stars === 0).length >= 6);
  TOYS.reduce((before, { stars, id }) => { assert.ok(stars >= before, `${id} is out of order`); return stars; }, 0);
});

test('colours are colours', () => {
  for (const { id, case: plastic, dark, trim, buttons, letters, lamps, corners } of TOYS) {
    for (const color of [plastic, dark, trim, ...buttons, letters, ...lamps]) assert.match(color, /^#[0-9a-f]{6}$/, id);
    assert.equal(corners.length, 2);
  }
});
