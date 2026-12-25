/** Saving, touching and tilting. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buttonAt } from '../src/app/input.js';
import { leanOf } from '../src/app/motion.js';
import { Save } from '../src/app/save.js';
import { GAME } from '../src/content/names.js';
import { BUTTONS, Layout, TOY } from '../src/view/layout.js';

const memory = (text = null) => ({ text, getItem() { return this.text; }, setItem(key, value) { assert.equal(key, GAME.saveKey); this.text = value; } });

test('a save survives a reload, and keeps the best of every try', () => {
  const storage = memory();
  const save = new Save(storage);
  save.addResult('a', { stars: { won: true, combo: false, quick: true }, points: 500 });
  assert.deepEqual(save.addResult('a', { stars: { won: true, combo: true, quick: false }, points: 300 }), { best: 500, isRecord: false });
  assert.equal(new Save(storage).starCount, 3);
});

test('damaged saves are repaired', () => {
  for (const text of ['', 'null', '[]', '{"results":7,"settings":[]}', '{"results":{"a":{"points":"x"}},"toy":3}', '{oops']) {
    const save = new Save(memory(text));
    assert.equal(save.starCount, 0);
    assert.equal(save.get('toy'), 'classic');
    assert.equal(save.get('settings').effects, 1);
  }
});

test('no storage, no problem', () => {
  const broken = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  const save = new Save(broken);
  save.setting('music', 0.2);
  assert.equal(save.get('settings').music, 0.2);
});

test('thumbs find their button, even when they miss it a little', () => {
  assert.equal(buttonAt(BUTTONS.left), 'left');
  assert.equal(buttonAt(BUTTONS.right), 'right');
  assert.equal(buttonAt(BUTTONS.power), 'power');
  assert.equal(buttonAt({ x: -5, y: -5 }), 'left');
  assert.equal(buttonAt({ x: 2, y: 8 }), 'right');
});

test('tilting works in every direction the phone is held', () => {
  assert.equal(leanOf({ beta: 45, gamma: 1 }), 0);
  assert.ok(leanOf({ beta: 45, gamma: 20 }) > 0.5);
  assert.equal(leanOf({ beta: 0, gamma: -80 }), -1);
  assert.ok(leanOf({ beta: 20, gamma: 0 }, 1) > 0.5);
  assert.ok(leanOf({ beta: 20, gamma: 0 }, 3) < -0.5);
});

test('the whole toy fits on every screen, and touches land where they look', () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1024, 768], [1920, 1080]]) {
    const layout = new Layout({ width, height, inset: { top: 40, bottom: 20 }, sharpness: 3 });
    const top = layout.toScreen(TOY.left, TOY.top);
    const bottom = layout.toScreen(TOY.right, TOY.bottom);
    assert.ok(top.x >= -0.01 && top.y >= 39.9 && bottom.x <= width + 0.01 && bottom.y <= height - 19.9, `${width}x${height}`);
    const spot = layout.toTank(bottom.x, bottom.y);
    assert.ok(Math.abs(spot.x - TOY.right) < 1e-6 && Math.abs(spot.y - TOY.bottom) < 1e-6);
  }
});

test('DEV mode never touches the real progress', () => {
  const storage = memory();
  const save = new Save(storage);
  save.set('coins', 12);
  const written = storage.text;
  save.pretend({ coins: 9999 });
  save.pretend({});
  save.set('coins', 5);
  save.addResult('a', { stars: { won: true }, points: 500 });
  assert.equal(storage.text, written);
  save.stopPretending();
  assert.equal(save.get('coins'), 12);
  assert.equal(save.starCount, 0);
  save.set('coins', 13);
  assert.equal(new Save(storage).get('coins'), 13);
});

test('progress from before the game was renamed is still there', () => {
  const shelf = new Map([[GAME.oldSaveKey, JSON.stringify({ coins: 385, ducks: ['bill', 'chef'] })]]);
  const storage = { getItem: (key) => shelf.get(key) ?? null, setItem: (key, value) => shelf.set(key, value) };
  const save = new Save(storage);
  assert.equal(save.get('coins'), 385);
  save.set('coins', 400);
  assert.equal(new Save(storage).get('coins'), 400);
  assert.equal(GAME.logo.join('').toLowerCase(), GAME.name.toLowerCase());
});
