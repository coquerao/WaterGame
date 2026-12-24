/** Captain Pinch: half pirate, half claw machine. */
import { ball, blob, oval, shape, star, vinyl } from '../paint.js';
import { drawEyes } from './face.js';

const RED = '#ff4b2b';

export const CRAB_PARTS = {
  'crab-shell': [[-2, -1.4, 4, 2.6], (ctx) => {
    vinyl(ctx, blob([[-1.75, -0.25], [-1.1, -1.05], [0, -1.22], [1.1, -1.05], [1.75, -0.25], [1.25, 0.75], [0, 1], [-1.25, 0.75]]), RED, { x: -1.75, y: -1.2, w: 3.5, h: 2.2 });
    ctx.fillStyle = 'rgb(255 220 120 / .5)';
    for (const [x, y, r] of [[-1.05, -0.5, 0.15], [1.05, -0.5, 0.15], [-0.72, -0.82, 0.09], [0.72, -0.82, 0.09]]) ctx.fill(oval(x, y, r));
    vinyl(ctx, blob([[-0.85, 0.42], [0, 0.3], [0.85, 0.42], [0.5, 0.86], [-0.5, 0.86]]), '#ffd9a8', { x: -0.85, y: 0.3, w: 1.7, h: 0.56, gloss: 0 });
  }],
  'crab-mouth': [[-0.6, -0.35, 1.2, 0.8], (ctx) => {
    ctx.fillStyle = '#4a0d12'; ctx.fill(shape((p) => { p.moveTo(-0.45, -0.1); p.quadraticCurveTo(0, 0.5, 0.45, -0.1); p.quadraticCurveTo(0, 0.08, -0.45, -0.1); }));
    ctx.fillStyle = 'white'; ctx.fillRect(-0.2, -0.02, 0.14, 0.13);
    ctx.fillStyle = '#ffd21f'; ctx.fillRect(0.06, -0.02, 0.14, 0.13);
  }],
  'crab-leg': [[-0.2, -0.3, 1.5, 1.5], (ctx) => vinyl(ctx, blob([[0, -0.18], [0.7, -0.14], [1.15, 1.05], [0.62, 0.3], [0, 0.18]]), '#e63a1c', { x: 0, y: -0.2, w: 1.2, h: 1.2, gloss: 0.4 })],
  'crab-stalk': [[-0.2, -0.75, 0.4, 0.9], (ctx) => vinyl(ctx, blob([[-0.1, 0.1], [-0.08, -0.65], [0.08, -0.65], [0.1, 0.1]]), '#e63a1c', { x: -0.1, y: -0.65, w: 0.2, h: 0.75, gloss: 0 })],
  'crab-claw-big': [[-0.75, -1.5, 1.6, 2], (ctx) => vinyl(ctx, blob([[-0.35, 0.3], [-0.55, -0.45], [-0.1, -1.35], [0.12, -0.8], [0.3, -0.45], [0.28, 0.2]]), RED, { x: -0.55, y: -1.35, w: 0.9, h: 1.65 })],
  'crab-claw-small': [[-0.3, -1.3, 1.1, 1.7], (ctx) => vinyl(ctx, blob([[-0.1, 0.25], [0.02, -0.4], [0.28, -1.12], [0.5, -0.5], [0.4, 0.1]]), '#ff6a3d', { x: -0.1, y: -1.1, w: 0.6, h: 1.35 })],
  'crab-arm': [[-0.35, -0.35, 0.7, 0.7], (ctx) => ball(ctx, 0, 0, 0.29, '#e63a1c')],
  'crab-patch': [[-0.7, -0.6, 1.4, 1.2], (ctx) => { ctx.strokeStyle = '#1c1330'; ctx.lineWidth = 0.09; ctx.stroke(shape((p) => { p.moveTo(-0.62, -0.42); p.lineTo(0.62, 0.05); })); ball(ctx, 0, 0, 0.42, '#2a1d47', { gloss: 0.5 }); ctx.fillStyle = 'white'; ctx.fill(star(0, 0.02, 0.18)); }],
};

export function drawCrab(stamps, boss, { gaze, flash }) {
  const { x, y, angle, seconds, claws } = boss;
  const pace = seconds * (boss.isAngry ? 13 : 8);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    stamps.add('crab-leg', x + side * (0.95 + i * 0.18), y - 0.45 - i * 0.12, { scaleX: side, angle: side * (-0.55 + i * 0.4 + Math.sin(pace + i * 2) * 0.16), flash });
  }
  for (const claw of claws) for (let i = 0; i < 4; i++) {
    const part = (i + 0.5) / 4;
    stamps.add('crab-arm', x + claw.side * 1.35 + (claw.x - x - claw.side * 1.35) * part, y + (claw.y - 0.3 - y) * part - Math.sin(part * Math.PI) * 0.3, { flash });
  }
  const squash = 1 + Math.sin(pace) * 0.02 + boss.hurtLeft * 0.25;
  const eyes = [-0.62, 0.62].map((dx) => [x + dx, y + 1.6 + Math.sin(seconds * 4 + dx) * 0.05]);
  for (const [ex] of eyes) stamps.add('crab-stalk', ex, y + 0.85, { flash });
  stamps.add('crab-shell', x, y, { angle, scaleX: squash, scaleY: 2 - squash, flash });
  stamps.add('crab-mouth', x, y - 0.05, { angle, scale: boss.mood === 'attack' ? 1.35 : 1.1, flash });
  drawEyes(stamps, boss, [[...eyes[0], 0.68, -1]], { gaze, skin: '#e63a1c', flash });
  stamps.add('crab-patch', eyes[1][0], eyes[1][1], { scale: 0.82, flash });
  const [ex, ey] = eyes[1];
  if (boss.isBeaten) stamps.add('cross', ex, ey, { scale: 0.8 });
  for (const { x: cx, y: cy, side, open } of claws) {
    stamps.add('crab-claw-small', cx, cy, { scale: 1.12, scaleX: -side * 1.12, angle: -side * (-0.12 - open * 0.55), flash });
    stamps.add('crab-claw-big', cx, cy, { scale: 1.2, scaleX: -side * 1.2, angle: -side * (0.1 + open * 0.5), flash });
  }
}
