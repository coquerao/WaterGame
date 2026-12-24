/** Sunken Arcade: a neon sun, a grid that never ends and cabinets that still want your coins. */
import { ball, glow, oval, shape, star, vinyl } from '../paint.js';
import { haze, HIGH, lightSpots, pebbles, rounded, wash, weed, WIDE } from './kit.js';

const NEON = ['#ff4fd8', '#38e8ff', '#ffe14d', '#7dff6b'];

function sun(ctx) {
  glow(ctx, 5, 6.6, 6, 'rgb(255 80 200 / .55)');
  const paint = ctx.createLinearGradient(0, 3.6, 0, 9.4);
  paint.addColorStop(0, '#ffe96b'); paint.addColorStop(0.5, '#ff7a59'); paint.addColorStop(1, '#ff2fb3');
  ctx.save();
  ctx.clip(oval(5, 6.6, 2.9));
  ctx.fillStyle = paint; ctx.fillRect(2, 3.6, 6, 6);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 7; i++) ctx.fillRect(2, 6.4 + i * 0.48, 6, 0.07 + i * 0.035);
  ctx.restore();
}

function grid(ctx) {
  const floor = ctx.createLinearGradient(0, 9.4, 0, HIGH); floor.addColorStop(0, '#2a1172'); floor.addColorStop(1, '#0d0633');
  ctx.fillStyle = floor; ctx.fillRect(0, 9.6, WIDE, 6);
  ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 0.035; ctx.globalAlpha = 0.75;
  for (let i = -14; i <= 14; i++) ctx.stroke(shape((p) => { p.moveTo(5 + i * 0.42, 9.6); p.lineTo(5 + i * 2.1, HIGH); }));
  for (let i = 0; i < 10; i++) ctx.stroke(shape((p) => { const y = 9.6 + (i / 9) ** 2.1 * 6; p.moveTo(0, y); p.lineTo(WIDE, y); }));
  ctx.globalAlpha = 1;
}

function cabinet(ctx, x, y, size, color, screen, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(size, size);
  vinyl(ctx, shape((p) => { p.moveTo(-0.95, 0); p.lineTo(-0.95, -3.4); p.lineTo(-0.7, -3.85); p.lineTo(0.7, -3.85); p.lineTo(0.95, -3.4); p.lineTo(0.95, 0); p.closePath(); }), color, { x: -0.95, y: -3.85, w: 1.9, h: 3.85, gloss: 0.2 });
  ctx.fillStyle = '#0a0524'; ctx.fill(rounded(-0.75, -2.95, 1.5, 1.3, 0.12));
  glow(ctx, 0, -2.3, 1.4, screen, 0.55);
  ctx.fillStyle = screen;
  for (const [px, py] of [[-1, 0], [0, 0], [1, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-2, 2], [0, 2], [2, 2], [-1, 3], [1, 3]]) ctx.fillRect(px * 0.17 - 0.08, -2.65 + py * 0.17, 0.16, 0.16);
  ctx.fillStyle = '#fff4c2'; ctx.fill(rounded(-0.72, -3.62, 1.44, 0.42, 0.08));
  ball(ctx, -0.35, -1.36, 0.13, '#ff3b4e'); for (const bx of [0.15, 0.45]) ball(ctx, bx, -1.33, 0.1, '#ffe14d');
  ctx.fillStyle = '#0a0524'; ctx.fill(rounded(-0.3, -0.9, 0.6, 0.5, 0.05));
  ctx.restore();
}

export function back(ctx, dice) {
  wash(ctx, ['#4a2bd0', '#2c1a94', '#140a4a']);
  lightSpots(ctx, dice, 'rgb(255 255 255 / .95)', 60, { to: 9, size: 0.12 });
  sun(ctx);
  grid(ctx);
  haze(ctx, '#2747c9', 0.16);
  cabinet(ctx, 1.05, 14.3, 1.25, '#e0398f', '#7dff6b', -0.07);
  cabinet(ctx, 8.95, 14.5, 1.32, '#2f9bff', '#ffe14d', 0.09);
  cabinet(ctx, 2.95, 13.1, 0.8, '#7b3fe0', '#38e8ff', 0.03);
  cabinet(ctx, 7.15, 13.1, 0.8, '#ff8b2b', '#ff4fd8', -0.03);
  haze(ctx, '#1b2f9c', 0.14);
  for (let i = 0; i < 16; i++) { const [x, y] = [dice(0.3, 9.7), dice(14.3, 15.3)]; ball(ctx, x, y, 0.2, '#ffcf3a', { edge: 0.03 }); ctx.fillStyle = '#b87400'; ctx.fill(star(x, y, 0.1)); }
}

export function front(ctx, dice) {
  for (const [x, high, color] of [[0.3, 3.4, NEON[0]], [0.95, 2.2, NEON[1]], [9.65, 3.1, NEON[1]], [9.1, 2, NEON[0]]]) weed(ctx, x, HIGH + 0.2, high, color, { lean: x < 5 ? 0.3 : -0.3, wide: 0.2 });
  pebbles(ctx, dice, ['#5b3ce0', '#ff4fd8', '#38e8ff'], { y: 15.15, count: 14, size: 0.32 });
}
