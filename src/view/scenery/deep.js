/** Volcano Trench: a mountain that spits fire under water, rivers of lava, and mushrooms that enjoy it. */
import { blob, glow, oval, shape, vinyl } from '../paint.js';
import { shade } from '../colors.js';
import { haze, hills, HIGH, lightSpots, pebbles, rounded, wash, weed } from './kit.js';

function lava(ctx, points, wide) {
  const river = shape((p) => { p.moveTo(...points[0]); for (let i = 1; i < points.length; i++) { const [x0, y0] = points[i - 1]; const [x1, y1] = points[i]; p.bezierCurveTo(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, x1, y1); } });
  ctx.lineCap = 'round';
  for (const [size, color] of [[2.6, 'rgb(255 80 20 / .3)'], [1.6, '#e0310f'], [1, '#ff8a1a'], [0.45, '#ffe46b']]) { ctx.lineWidth = wide * size; ctx.strokeStyle = color; ctx.stroke(river); }
}

function volcano(ctx) {
  const rock = shape((p) => { p.moveTo(-0.6, HIGH); p.bezierCurveTo(2, 13, 3.4, 11.4, 3.9, 9.6); p.lineTo(4.4, 9.9); p.lineTo(5, 9.6); p.lineTo(5.7, 10); p.lineTo(6.1, 9.6); p.bezierCurveTo(6.6, 11.4, 8, 13, 10.6, HIGH); });
  const paint = ctx.createLinearGradient(0, 9.5, 0, HIGH);
  for (const [at, color] of [[0, '#8a2f5e'], [0.5, '#521a4a'], [1, '#2a0d2e']]) paint.addColorStop(at, color);
  glow(ctx, 5, 9.2, 5.2, 'rgb(255 130 40 / .85)');
  ctx.fillStyle = paint; ctx.fill(rock);
  ctx.strokeStyle = '#ff8a4a'; ctx.lineWidth = 0.07; ctx.globalAlpha = 0.7; ctx.stroke(rock); ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffd34a'; ctx.fill(oval(5, 9.8, 0.98, 0.2));
  lava(ctx, [[4.6, 9.9], [4.1, 11.6], [4.6, 13], [3.4, 15.6]], 0.26);
  lava(ctx, [[5.4, 9.9], [5.9, 11.2], [5.5, 12.6], [6.8, 15.6]], 0.2);
}

function mushroom(ctx, x, y, size, color) {
  glow(ctx, x, y - size, size * 1.9, color, 0.6);
  vinyl(ctx, rounded(x - size * 0.14, y - size, size * 0.28, size, size * 0.1), '#ffd9c4', { x: x - size * 0.14, y: y - size, w: size * 0.28, h: size, gloss: 0, edge: 0.03 });
  vinyl(ctx, shape((p) => { p.arc(x, y - size * 0.9, size * 0.6, Math.PI, 0); p.closePath(); }), color, { x: x - size * 0.6, y: y - size * 1.5, w: size * 1.2, h: size * 0.65, edge: 0.03 });
  ctx.fillStyle = 'white'; for (const [dx, dy, r] of [[-0.25, -1.1, 0.08], [0.12, -1.25, 0.1], [0.34, -1.02, 0.06]]) ctx.fill(oval(x + dx * size, y + dy * size, r * size));
}

export function back(ctx, dice) {
  wash(ctx, ['#8f3be0', '#5a1fa0', '#b32a4a', '#ff7a2f']);
  lightSpots(ctx, dice, 'rgb(255 200 120 / .95)', 70, { size: 0.17 });
  for (const [x, w, h, color] of [[-0.4, 2.2, 7.5, '#6a2a8a'], [8.4, 2.4, 8.4, '#6a2a8a'], [1.6, 1.4, 5.2, '#7d2f8f'], [7.4, 1.3, 4.6, '#7d2f8f']]) { // needles of rock
    ctx.fillStyle = color; ctx.fill(blob([[x, HIGH], [x + w * 0.2, HIGH - h * 0.6], [x + w * 0.5, HIGH - h], [x + w * 0.8, HIGH - h * 0.55], [x + w, HIGH]], 0.3));
    ctx.strokeStyle = shade(color, 0.45); ctx.lineWidth = 0.05; ctx.stroke(blob([[x, HIGH], [x + w * 0.2, HIGH - h * 0.6], [x + w * 0.5, HIGH - h], [x + w * 0.8, HIGH - h * 0.55], [x + w, HIGH]], 0.3));
  }
  haze(ctx, '#7a2fb0', 0.16);
  volcano(ctx);
  hills(ctx, dice, '#4a1540', { y: 14.8, up: 0.6 });
  for (const [x, size, color] of [[0.9, 1.3, '#ff4f97'], [1.9, 0.8, '#ffb03a'], [9.2, 1.2, '#38e0ff'], [8.3, 0.7, '#ff4f97']]) mushroom(ctx, x, 15.1, size, color);
}

export function front(ctx, dice) {
  for (const [x, high, color] of [[0.3, 3.6, '#ff5a3d'], [0.95, 2.4, '#ffb03a'], [9.65, 3.3, '#ff5a3d'], [9.05, 2.1, '#ff4f97']]) weed(ctx, x, HIGH + 0.2, high, color, { lean: x < 5 ? 0.35 : -0.35 });
  pebbles(ctx, dice, ['#8a2f5e', '#ff7a2f', '#5a1f6a'], { y: 15.1, count: 16, size: 0.4 });
}
