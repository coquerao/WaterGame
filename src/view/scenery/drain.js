/** Slime Factory: pipes, slime and puddles you should not step in. */
import { ball, blob, glow, oval, shape, tubeLine, vinyl } from '../paint.js';
import { shade } from '../colors.js';
import { haze, hills, HIGH, pebbles, rounded, wash, weed } from './kit.js';

function pipe(ctx, points, wide, color) {
  const line = shape((p) => { p.moveTo(...points[0]); for (let i = 1; i < points.length - 1; i++) p.arcTo(...points[i], ...points[i + 1], wide * 0.9); p.lineTo(...points.at(-1)); });
  tubeLine(ctx, line, color, wide);
  for (const [x, y] of points.slice(1, -1)) ball(ctx, x, y, wide * 0.66, shade(color, -0.12), { gloss: 0.5 });
}

function bricks(ctx) {
  for (let row = 0; row < 19; row++) for (let i = -1; i < 7; i++) {
    ctx.fillStyle = ['#2f7d5e', '#2a7257', '#37876a', '#2d7a63'][(row * 5 + i * 3 + 8) % 4];
    ctx.fill(rounded(i * 1.7 + (row % 2) * 0.85, row * 0.85, 1.62, 0.77, 0.1));
  }
}

function slime(ctx, x, wide, long) {
  const color = '#a6e22e';
  vinyl(ctx, blob([[x - wide, -0.4], [x + wide, -0.4], [x + wide * 0.8, long * 0.5], [x + wide * 0.45, long * 0.55], [x + wide * 0.2, long], [x - wide * 0.15, long * 0.98], [x - wide * 0.4, long * 0.4], [x - wide * 0.85, long * 0.55]]), color, { x: x - wide, y: 0, w: wide * 2, h: long, gloss: 0.5 });
}

export function back(ctx, dice) {
  wash(ctx, ['#cfe86a', '#2f9e6b', '#0b4a45']);
  bricks(ctx);
  glow(ctx, 5, 2, 7, 'rgb(240 255 150 / .75)');
  haze(ctx, '#4fae72', 0.16);
  pipe(ctx, [[-1, 5.2], [2.4, 5.2], [2.4, 9.6], [-1, 9.6]], 0.85, '#d08a35');
  pipe(ctx, [[11, 3.6], [7.7, 3.6], [7.7, 8], [11, 8]], 1.05, '#7f93a8');
  ball(ctx, 7.7, 5.8, 0.62, '#e23b3b'); // a valve
  ctx.lineWidth = 0.13; ctx.strokeStyle = '#ffd0c0'; for (let i = 0; i < 3; i++) ctx.stroke(shape((p) => { const at = i * Math.PI / 3; p.moveTo(7.7 - Math.cos(at) * 0.5, 5.8 - Math.sin(at) * 0.5); p.lineTo(7.7 + Math.cos(at) * 0.5, 5.8 + Math.sin(at) * 0.5); }));
  haze(ctx, '#2b8f63', 0.12);
  ball(ctx, 5, 13.2, 2.3, '#5c6f7a', { gloss: 0.2 }); ctx.fillStyle = '#04201f'; ctx.fill(oval(5, 13.2, 1.85));
  for (const x of [-0.45, 0.45]) { ctx.fillStyle = '#e8ff6b'; ctx.fill(oval(5 + x, 12.9, 0.17, 0.22)); ctx.fillStyle = '#04201f'; ctx.fill(oval(5 + x, 12.95, 0.07, 0.15)); } // somebody lives here
  hills(ctx, dice, '#2c6b4c', { y: 14.9, up: 0.7 });
  for (let i = 0; i < 9; i++) vinyl(ctx, oval(dice(0, 10), dice(14.4, 15.3), dice(0.5, 1), dice(0.12, 0.22)), '#5d9a3a', { x: 0, y: 14.2, w: 10, h: 1.2, gloss: 0.15 }); // puddles; nothing down here may look like something you can use
  haze(ctx, '#0f5a4a', 0.06);
}

export function front(ctx, dice) {
  slime(ctx, 0.9, 0.9, 2.2); slime(ctx, 9.2, 0.8, 1.7); slime(ctx, 2.7, 0.5, 0.95);
  for (const [x, high] of [[0.3, 3], [9.7, 3.4], [9, 2]]) weed(ctx, x, HIGH + 0.2, high, '#7fae2a', { lean: x < 5 ? 0.35 : -0.35 });
  pebbles(ctx, dice, ['#6f8f3a', '#c98a3b', '#4d7f6a'], { y: 15.1, count: 16, size: 0.4 });
}
