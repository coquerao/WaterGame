/** The Deep End: a whale asleep, a tiny house with its light on, jellyfish and mushrooms that glow. */
import { ball, blob, glow, oval, shape, vinyl } from '../paint.js';
import { haze, hills, HIGH, lightSpots, pebbles, rounded, wash, weed } from './kit.js';

function jelly(ctx, x, y, r, color) {
  glow(ctx, x, y, r * 2.6, color, 0.5);
  ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.globalAlpha = 0.6; ctx.lineWidth = r * 0.1;
  for (let i = -2; i <= 2; i++) ctx.stroke(shape((p) => { p.moveTo(x + i * r * 0.35, y); p.bezierCurveTo(x + i * r * 0.5 + 0.2, y + r, x + i * r * 0.3 - 0.25, y + r * 1.7, x + i * r * 0.45, y + r * 2.6); }));
  ctx.globalAlpha = 0.85;
  vinyl(ctx, shape((p) => { p.arc(x, y, r, Math.PI, 0); p.quadraticCurveTo(x + r * 0.6, y + r * 0.35, x, y + r * 0.12); p.quadraticCurveTo(x - r * 0.6, y + r * 0.35, x - r, y); }), color, { x: x - r, y: y - r, w: r * 2, h: r * 1.2, edge: 0.02 });
  ctx.globalAlpha = 1;
}

function mushroom(ctx, x, y, size, color) {
  glow(ctx, x, y - size, size * 1.9, color, 0.65);
  vinyl(ctx, rounded(x - size * 0.14, y - size, size * 0.28, size, size * 0.1), '#9fc3d8', { x: x - size * 0.14, y: y - size, w: size * 0.28, h: size, gloss: 0, edge: 0.03 });
  vinyl(ctx, shape((p) => { p.arc(x, y - size * 0.9, size * 0.6, Math.PI, 0); p.closePath(); }), color, { x: x - size * 0.6, y: y - size * 1.5, w: size * 1.2, h: size * 0.65, edge: 0.03 });
}

export function back(ctx, dice) {
  wash(ctx, ['#2f73d6', '#0d3077', '#040b22']);
  lightSpots(ctx, dice, 'rgb(150 230 255 / .9)', 60, { size: 0.14 });
  const whale = blob([[0.2, 4.6], [2, 3.3], [5, 3], [7.4, 3.8], [8.8, 4.3], [9.8, 3.2], [9.7, 4.7], [10.1, 5.7], [8.6, 5.1], [6.6, 5.7], [3.4, 6.1], [1, 5.8]]);
  ctx.fillStyle = '#1c4f9c'; ctx.fill(whale); ctx.strokeStyle = 'rgb(140 200 255 / .45)'; ctx.lineWidth = 0.06; ctx.stroke(whale);
  ctx.strokeStyle = 'rgb(180 225 255 / .7)'; ctx.lineWidth = 0.07; ctx.stroke(shape((p) => p.arc(1.7, 4.7, 0.2, 0.2, 2.9))); // it sleeps
  haze(ctx, '#0f3682', 0.32);
  hills(ctx, dice, '#123c78', { y: 12.4, up: 2.2 });
  jelly(ctx, 8.4, 8.2, 0.62, '#ff7ad9'); jelly(ctx, 1.4, 9.2, 0.5, '#7afcff'); jelly(ctx, 6.6, 6.9, 0.32, '#c79bff');
  hills(ctx, dice, '#0c2a58', { y: 13.8, up: 1.1 });
  ctx.fillStyle = '#07162f'; ctx.fill(shape((p) => { p.moveTo(6.8, 13.6); p.lineTo(6.8, 12.6); p.lineTo(7.4, 12); p.lineTo(8, 12.6); p.lineTo(8, 13.6); })); // somebody is still up
  glow(ctx, 7.4, 13, 1.3, 'rgb(255 214 110 / .95)'); ctx.fillStyle = '#ffd86b'; ctx.fill(rounded(7.2, 12.78, 0.4, 0.42, 0.05));
  for (const [x, size, color] of [[0.9, 1.3, '#58ffd2'], [2, 0.85, '#7ad7ff'], [3.1, 0.6, '#58ffd2'], [9.3, 1.1, '#c79bff'], [5.2, 0.5, '#ff9bdc']]) mushroom(ctx, x, 15, size, color);
}

export function front(ctx, dice) {
  for (const [x, high, color] of [[0.3, 4, '#1f7fae'], [0.95, 2.6, '#37e0c0'], [9.65, 3.7, '#1f7fae'], [9.05, 2.3, '#8f7bff']]) weed(ctx, x, HIGH + 0.2, high, color, { lean: x < 5 ? 0.35 : -0.35 });
  pebbles(ctx, dice, ['#1c4678', '#2a6a96', '#40388a'], { y: 15.1, count: 16, size: 0.4 });
}
