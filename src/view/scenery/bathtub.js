/** Bathtub Rumble: tiles, a water slide with a loop, a sponge castle and somebody's toes. */
import { ball, blob, oval, shape, tubeLine, vinyl } from '../paint.js';
import { shade } from '../colors.js';
import { haze, hills, HIGH, pebbles, rounded, wash, weed, WIDE } from './kit.js';

function tiles(ctx) {
  for (let row = 0; row < 11; row++) for (let column = 0; column < 7; column++) {
    const light = 0.06 + 0.05 * ((row * 3 + column * 5) % 4);
    ctx.fillStyle = `rgb(255 255 255 / ${light})`;
    ctx.fill(rounded(column * 1.5 - 0.2, row * 1.5 - 0.3, 1.38, 1.38, 0.14));
  }
}

function toes(ctx) { // the joke: the owner of the bath
  const skin = '#ffb38a';
  for (const [x, r] of [[7.1, 0.62], [8.05, 0.46], [8.75, 0.4], [9.35, 0.35], [9.85, 0.3]]) {
    vinyl(ctx, rounded(x - r, 11.2 + (0.62 - r) * 1.4, r * 2, 4, r), skin, { x: x - r, y: 11.2, w: r * 2, h: 3, gloss: 0.4 });
    ctx.fillStyle = '#ff5d7e';
    ctx.fill(rounded(x - r * 0.6, 11.36 + (0.62 - r) * 1.4, r * 1.2, r * 1.05, r * 0.5));
  }
}

function spongeCastle(ctx, dice) {
  const yellow = '#ffd34d';
  for (const [x, y, w, h] of [[0.5, 10.4, 3.4, 5], [0.3, 8.6, 1.1, 6], [3, 9.1, 1.1, 6]]) {
    vinyl(ctx, rounded(x, y, w, h, 0.18), yellow, { x, y, w, h, gloss: 0 });
    for (let i = 0; i < w * 9; i++) { ctx.fillStyle = shade(yellow, -0.3); ctx.fill(oval(x + dice(0.15, w - 0.15), y + dice(0.2, h), dice(0.04, 0.13), dice(0.04, 0.1))); }
  }
  for (const [x, y] of [[0.85, 8.6], [3.55, 9.1]]) vinyl(ctx, shape((p) => { p.moveTo(x - 0.75, y); p.lineTo(x, y - 1.5); p.lineTo(x + 0.75, y); p.closePath(); }), '#ff6b57', { x: x - 0.75, y: y - 1.5, w: 1.5, h: 1.5, gloss: 0.4 });
  ctx.fillStyle = shade(yellow, -0.62);
  ctx.fill(shape((p) => { p.moveTo(1.6, 15.5); p.lineTo(1.6, 12.6); p.arc(2.2, 12.6, 0.6, Math.PI, 0); p.lineTo(2.8, 15.5); }));
}

/** A water slide with a loop: somebody has been building all night. */
function slide(ctx) {
  const track = shape((p) => { p.moveTo(10.4, 1.2); p.bezierCurveTo(8.4, 2.4, 9.4, 5.2, 7.6, 6.4); p.bezierCurveTo(5.6, 7.7, 4.4, 5.8, 5.6, 4.9); p.bezierCurveTo(7, 4, 7.4, 6.6, 5.4, 8.3); p.bezierCurveTo(4.2, 9.4, 5.4, 11, 7.2, 11.4); });
  tubeLine(ctx, track, '#ff4f9a', 0.95);
  ctx.setLineDash([0.32, 0.42]);
  ctx.lineWidth = 0.3; ctx.strokeStyle = 'rgb(255 255 255 / .75)'; ctx.stroke(track);
  ctx.setLineDash([]);
}

export function back(ctx, dice) {
  wash(ctx, ['#a9fff4', '#3fd0e2', '#1583c4']);
  tiles(ctx);
  haze(ctx, '#4fd6e6', 0.20);
  slide(ctx);
  toes(ctx);
  haze(ctx, '#38c2dd', 0.11);
  hills(ctx, dice, '#49c8b4', { y: 13.4, up: 0.9 });
  spongeCastle(ctx, dice);
  haze(ctx, '#28b5d6', 0.08);
  hills(ctx, dice, '#ffe2a0', { y: 14.6, up: 0.5 });
  pebbles(ctx, dice, ['#ff8f7a', '#ffd76b', '#7ee0d2', '#ffffff'], { y: 14.6, count: 46 });
}

export function front(ctx, dice) {
  for (const [x, high, color] of [[0.35, 4.2, '#22b573'], [0.95, 2.9, '#5fd068'], [9.6, 3.6, '#22b573'], [9.05, 2.3, '#8be04e']]) weed(ctx, x, HIGH + 0.2, high, color, { lean: x < WIDE / 2 ? 0.35 : -0.35 });
  vinyl(ctx, blob([[0.1, 15.6], [0.5, 14.9], [1.3, 15], [1.7, 15.6]]), '#ff7d9c', { x: 0.1, y: 14.9, w: 1.6, h: 0.7 });
  pebbles(ctx, dice, ['#ff8f7a', '#ffd76b', '#7ee0d2'], { y: 15.1, count: 16, size: 0.4 });
}
