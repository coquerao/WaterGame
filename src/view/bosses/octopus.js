/** Madame Octavia: headphones, lipstick, and more rhythm than bones. */
import { ball, blob, oval, shape, star, vinyl } from '../paint.js';
import { drawChain, drawEyes } from './face.js';

const PURPLE = '#d13fc9';

export const OCTOPUS_PARTS = {
  'octo-head': [[-2, -2.1, 4, 4], (ctx) => {
    vinyl(ctx, blob([[0, -1.85], [1.35, -1.3], [1.6, -0.1], [1.05, 0.75], [1.2, 1.35], [0, 1.2], [-1.2, 1.35], [-1.05, 0.75], [-1.6, -0.1], [-1.35, -1.3]]), PURPLE, { x: -1.6, y: -1.85, w: 3.2, h: 3.2 });
    ctx.fillStyle = 'rgb(255 255 255 / .22)';
    for (const [x, y, r] of [[-1, -1.05, 0.17], [-0.65, -1.4, 0.11], [1.05, -0.95, 0.15], [0.8, -1.35, 0.1]]) ctx.fill(oval(x, y, r));
    ctx.fillStyle = 'rgb(255 90 140 / .5)';
    for (const x of [-1.02, 1.02]) ctx.fill(oval(x, 0.28, 0.26, 0.16));
  }],
  'octo-phones': [[-2.1, -2.35, 4.2, 3], (ctx) => {
    ctx.lineWidth = 0.34; ctx.strokeStyle = '#211046'; ctx.stroke(shape((p) => p.arc(0, -0.35, 1.72, Math.PI * 1.02, -Math.PI * 0.02)));
    ctx.lineWidth = 0.17; ctx.strokeStyle = '#4de1ff'; ctx.stroke(shape((p) => p.arc(0, -0.38, 1.72, Math.PI * 1.02, -Math.PI * 0.02)));
    for (const x of [-1.68, 1.68]) { vinyl(ctx, oval(x, -0.25, 0.32, 0.55), '#22d3ee', { x: x - 0.32, y: -0.8, w: 0.64, h: 1.1 }); ctx.fillStyle = '#ffe14d'; ctx.fill(star(x, -0.25, 0.2)); }
  }],
  'octo-lips': [[-0.6, -0.4, 1.2, 0.8], (ctx) => {
    vinyl(ctx, blob([[-0.46, 0], [-0.2, -0.2], [0, -0.1], [0.2, -0.2], [0.46, 0], [0, 0.26]]), '#ff2d6f', { x: -0.46, y: -0.2, w: 0.92, h: 0.46 });
    ctx.fillStyle = '#5b0a35'; ctx.fill(oval(0, 0.02, 0.27, 0.06));
  }],
  'octo-arm': [[-0.7, -0.6, 1.4, 1.2], (ctx) => { // a slice of an arm
    vinyl(ctx, oval(0, 0, 0.58, 0.46), PURPLE, { x: -0.58, y: -0.46, w: 1.16, h: 0.92, edge: 0.04, gloss: 0.4 });
    ctx.fillStyle = '#ffc2f3'; ctx.fill(oval(0.22, 0.08, 0.17, 0.13));
    ctx.fillStyle = '#b02aa9'; ctx.fill(oval(0.22, 0.09, 0.08, 0.06));
  }],
  'octo-cup': [[-0.75, -0.35, 1.5, 0.75], (ctx) => vinyl(ctx, blob([[-0.62, -0.18], [0.62, -0.18], [0.42, 0.28], [-0.42, 0.28]]), '#ff8ae6', { x: -0.62, y: -0.2, w: 1.24, h: 0.5 })],
};

export function drawOctopus(stamps, boss, { gaze, flash }) {
  const { x, y, angle, seconds } = boss;
  boss.arms.forEach((arm, i) => {
    const peg = boss.pegs[i];
    const tint = arm.faint ? [0.62, 0.62, 0.75] : [1, 1, 1];
    drawChain(stamps, 'octo-arm', { x: arm.x, y: -0.4 }, { x: peg.x, y: peg.base - 0.15 }, { bend: Math.sin(seconds * 1.4 + i * 2) * 0.7, count: 15, scale: [1.05, 0.62], swing: seconds * 3 + i, options: { flash: flash * 0.6, tint } });
    stamps.add('octo-cup', peg.x, peg.base - 0.05, { tint, scaleY: peg.isHidden ? 0.6 : 1 });
  });
  const beat = 1 + Math.sin(seconds * 6.4) * 0.035 + boss.hurtLeft * 0.25;
  for (const [i, dx] of [-1.05, -0.4, 0.4, 1.05].entries()) {
    drawChain(stamps, 'octo-arm', { x: x + dx, y: y - 0.95 }, { x: x + dx * 1.7, y: y - 2.2 - Math.sin(seconds * 3.2 + i) * 0.25 }, { bend: Math.sin(seconds * 3.2 + i * 1.5) * 0.4, count: 7, scale: [0.72, 0.3], swing: seconds * 4 + i, options: { flash } });
  }
  stamps.add('octo-head', x, y, { angle, scaleX: beat, scaleY: 2 - beat, flash });
  stamps.add('octo-phones', x, y, { angle, scaleX: beat, scaleY: 2 - beat, flash });
  stamps.add('octo-lips', x + Math.sin(angle) * 0.6, y - 0.62, { angle, scale: boss.mood === 'attack' ? 1.45 : 1, scaleY: boss.mood === 'attack' ? 1.7 : 1, flash });
  drawEyes(stamps, boss, [[x - 0.52, y + 0.02, 0.86, -1], [x + 0.52, y + 0.02, 0.86, 1]], { gaze, skin: '#8d2fd0', flash });
}
