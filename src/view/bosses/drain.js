/** Gurgle: a plughole with teeth and a terrible diet. */
import { ball, oval, shape, vinyl } from '../paint.js';
import { drawEyes } from './face.js';

const SLIME = '#54c23a';
const TEETH = 10;

export const DRAIN_PARTS = {
  'drain-rim': [[-2, -2, 4, 4], (ctx) => {
    ball(ctx, 0, 0, 1.78, '#aab6c8', { gloss: 0.5 });
    ctx.fillStyle = '#5b6579';
    for (let i = 0; i < 8; i++) ctx.fill(oval(Math.cos(i * Math.PI / 4 + 0.3) * 1.56, Math.sin(i * Math.PI / 4 + 0.3) * 1.56, 0.11));
    ball(ctx, 0, 0, 1.34, SLIME, { gloss: 0 });
    ctx.fillStyle = '#0a2418'; ctx.fill(oval(0, 0, 1.08));
  }],
  'drain-swirl': [[-1.1, -1.1, 2.2, 2.2], (ctx) => {
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 4; arm++) {
      ctx.strokeStyle = arm % 2 ? '#8dff6b' : '#1f8f5a'; ctx.lineWidth = 0.16; ctx.globalAlpha = 0.85;
      ctx.stroke(shape((p) => { for (let t = 0; t <= 1; t += 0.05) { const at = arm * Math.PI / 2 + t * 4; p.lineTo(Math.cos(at) * t, Math.sin(at) * t); } }));
    }
  }],
  'drain-teeth': [[-1.25, -1.25, 2.5, 2.5], (ctx) => {
    for (let i = 0; i < TEETH; i++) {
      const at = (i / TEETH) * Math.PI * 2;
      const tooth = shape((p) => { p.moveTo(Math.cos(at - 0.2) * 1.12, Math.sin(at - 0.2) * 1.12); p.lineTo(Math.cos(at) * 0.68, Math.sin(at) * 0.68); p.lineTo(Math.cos(at + 0.2) * 1.12, Math.sin(at + 0.2) * 1.12); });
      ctx.fillStyle = '#fff6d8'; ctx.fill(tooth); ctx.strokeStyle = '#6b5a2a'; ctx.lineWidth = 0.035; ctx.stroke(tooth);
    }
  }],
  'drain-drip': [[-0.5, -0.4, 1, 1.5], (ctx) => vinyl(ctx, shape((p) => { p.moveTo(-0.32, -0.3); p.quadraticCurveTo(-0.2, 0.3, -0.16, 0.7); p.arc(0, 0.72, 0.17, Math.PI, 0, true); p.quadraticCurveTo(0.2, 0.3, 0.32, -0.3); }), SLIME, { x: -0.3, y: -0.3, w: 0.6, h: 1.2, gloss: 0.4 })],
  'drain-hand': [[-0.75, -0.35, 1.5, 0.75], (ctx) => { for (const x of [-0.42, 0, 0.42]) ball(ctx, x, 0, 0.24, SLIME, { gloss: 0.5 }); }],
};

export function drawDrain(stamps, boss, { gaze, flash }) {
  const { x, y, angle, seconds, suction } = boss;
  for (const peg of boss.pegs) stamps.add('drain-hand', peg.x, peg.base - 0.16, { angle: Math.sin(seconds * 3 + peg.x) * 0.1 });
  const size = 1 + Math.sin(seconds * 3) * 0.02 + boss.hurtLeft * 0.2 - suction * 0.04 * Math.sin(seconds * 40);
  for (const [i, dx] of [-1.15, -0.35, 0.6, 1.3].entries()) stamps.add('drain-drip', x + dx, y - 1.25 + Math.abs(dx) * 0.35, { scaleY: 0.8 + Math.sin(seconds * 2 + i) * 0.25, flash });
  stamps.add('drain-rim', x, y, { scale: size, flash });
  stamps.add('drain-swirl', x, y, { scale: size, angle: -angle, alpha: 0.5 + suction * 0.5, flash });
  const bite = boss.mood === 'attack' ? 1.02 : boss.mood === 'dizzy' ? 1.06 : 0.86 + Math.sin(seconds * 5) * 0.05;
  stamps.add('drain-teeth', x, y, { scale: size * bite, angle: angle * 0.25, flash });
  drawEyes(stamps, boss, [[x - 0.8, y + 1.75, 0.92, -1], [x + 0.8, y + 1.75, 0.92, 1]], { gaze, skin: '#3da327', flash });
}
