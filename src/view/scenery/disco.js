/** Disco Reef: a mirror ball sun, coral loudspeakers and a dance floor nobody will ever clean. */
import { ball, glow, oval, shape } from '../paint.js';
import { shade } from '../colors.js';
import { coral, haze, hills, HIGH, lightSpots, pebbles, rounded, wash, weed } from './kit.js';

function mirrorBall(ctx, x, y, r) {
  glow(ctx, x, y, r * 3, 'rgb(255 190 245 / .75)');
  ctx.strokeStyle = 'rgb(255 255 255 / .6)'; ctx.lineWidth = 0.06;
  ctx.stroke(shape((p) => { p.moveTo(x, 0); p.lineTo(x, y - r); }));
  ball(ctx, x, y, r, '#c9b8ff', { gloss: 0 });
  ctx.save();
  ctx.clip(oval(x, y, r));
  for (let row = -6; row <= 6; row++) {
    const half = Math.sqrt(Math.max(0, 1 - (row / 6.6) ** 2)) * r;
    for (let i = -6; i <= 6; i++) {
      const at = Math.sin((i / 6.6) * (Math.PI / 2)) * half;
      const tone = ['#ffffff', '#ff9df0', '#8ee9ff', '#8a6bff', '#ffe08a'][Math.abs(row * 7 + i * 3) % 5];
      ctx.fillStyle = shade(tone, -0.1 - 0.35 * ((row + 6) / 12));
      ctx.fillRect(x + at - r * 0.07, y + (row / 6.6) * r - r * 0.06, r * 0.13 * Math.max(0.25, Math.cos((i / 6.6) * 1.4)), r * 0.125);
    }
  }
  ctx.restore();
  glow(ctx, x - r * 0.4, y - r * 0.45, r * 0.6, 'white', 0.8);
}

function speaker(ctx, x, y, size) {
  const [w, h] = [size * 1.5, size * 2.5];
  const paint = ctx.createLinearGradient(x, 0, x + w, 0);
  paint.addColorStop(0, '#4b1f86'); paint.addColorStop(1, '#2a0f55');
  ctx.fillStyle = paint; ctx.fill(rounded(x, y, w, h, 0.18));
  ctx.strokeStyle = '#ff7be5'; ctx.lineWidth = 0.05; ctx.stroke(rounded(x, y, w, h, 0.18));
  for (const [dy, r] of [[0.27, 0.32], [0.68, 0.55]]) { ball(ctx, x + w / 2, y + h * dy, size * r, '#1b0a38', { gloss: 0.3 }); ball(ctx, x + w / 2, y + h * dy, size * r * 0.4, '#ff5fd0'); }
}

export function back(ctx, dice) {
  wash(ctx, ['#ff9be4', '#a247de', '#3a1679']);
  for (let i = 0; i < 9; i++) { // spotlights
    ctx.save(); ctx.translate(5, 3); ctx.rotate(i * 0.7 + 0.2);
    const beam = ctx.createLinearGradient(0, 0, 0, 13); beam.addColorStop(0, ['#fff2a8', '#8ef0ff', '#ff9df0'][i % 3]); beam.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.2; ctx.fillStyle = beam; ctx.fill(shape((p) => { p.moveTo(-0.1, 0); p.lineTo(-1.2, 13); p.lineTo(1.2, 13); p.lineTo(0.1, 0); })); ctx.restore();
  }
  mirrorBall(ctx, 5, 3, 1.35);
  hills(ctx, dice, '#7a3ac4', { y: 12.2, up: 1.6 });
  haze(ctx, '#a044d8', 0.15);
  for (const [x, size, color] of [[1.2, 3.4, '#ff6fb1'], [8.9, 3.9, '#ff9b54'], [2.9, 2.2, '#ffd166'], [7.2, 2.1, '#5ee7df']]) coral(ctx, dice, x, 14.4, size, color);
  haze(ctx, '#7c2fc0', 0.08);
  speaker(ctx, 0.1, 11.1, 1.15); speaker(ctx, 8.2, 11.1, 1.15);
  for (let row = 0; row < 3; row++) for (let i = -5; i < 6; i++) { // the dance floor
    const [y, wide] = [13.7 + row * 0.6, 0.95 + row * 0.2];
    ctx.fillStyle = ['#ff4fa3', '#ffd21f', '#35e0ff', '#8dff6b'][Math.abs(row * 2 + i) % 4];
    ctx.globalAlpha = 0.85; ctx.fill(shape((p) => { p.moveTo(5 + i * wide, y); p.lineTo(5 + (i + 0.94) * wide, y); p.lineTo(5 + (i + 0.94) * (wide + 0.2), y + 0.54); p.lineTo(5 + i * (wide + 0.2), y + 0.54); })); ctx.globalAlpha = 1;
  }
  lightSpots(ctx, dice, 'rgb(255 255 255 / .9)', 40, { size: 0.16 });
}

export function front(ctx, dice) {
  coral(ctx, dice, 0.4, HIGH + 0.2, 2.9, '#ff4f97');
  coral(ctx, dice, 9.6, HIGH + 0.2, 2.6, '#ffb03a');
  for (const [x, high] of [[1.4, 2.4], [8.6, 2.1]]) weed(ctx, x, HIGH + 0.2, high, '#37d6c0', { lean: x < 5 ? 0.3 : -0.3 });
  pebbles(ctx, dice, ['#ff7ad1', '#8f5bff', '#ffd76b'], { y: 15.1, count: 14, size: 0.36 });
}
