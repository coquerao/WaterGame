/** Grandma Lantern: curlers, glasses, and far too many teeth. */
import { ball, blob, glow, oval, shape, vinyl } from '../paint.js';
import { drawChain, drawEyes } from './face.js';

const TEAL = '#2f6f9e';

const teeth = (ctx, from, to, count, long) => {
  for (let i = 0; i < count; i++) {
    const x = from[0] + ((to[0] - from[0]) * (i + 0.5)) / count;
    const y = from[1] + ((to[1] - from[1]) * (i + 0.5)) / count;
    const tooth = shape((p) => { p.moveTo(x - 0.13, y); p.lineTo(x + (i % 2 ? 0.03 : -0.03), y + long * (i % 2 ? 1 : 0.72)); p.lineTo(x + 0.13, y); });
    ctx.fillStyle = '#f6ffe9'; ctx.fill(tooth);
    ctx.strokeStyle = '#1c3a4c'; ctx.lineWidth = 0.03; ctx.stroke(tooth);
  }
};

export const ANGLER_PARTS = {
  'angler-body': [[-2.4, -2, 4.6, 3.9], (ctx) => { // looks to the right; the lower jaw is its own part
    vinyl(ctx, blob([[-1.5, 0.1], [-2.2, -0.9], [-1.9, 0.1], [-2.25, 0.9]]), '#255a86', { x: -2.2, y: -0.9, w: 0.8, h: 1.8, gloss: 0 });
    vinyl(ctx, blob([[1.75, 0.15], [1.35, -0.85], [0.2, -1.5], [-1.1, -1.15], [-1.75, 0], [-1.1, 1.25], [0.2, 1.55], [0.75, 1.2], [0.3, 0.45]]), TEAL, { x: -1.75, y: -1.5, w: 3.5, h: 3 });
    ctx.fillStyle = 'rgb(130 230 255 / .28)';
    for (const [x, y, r] of [[-1, -0.5, 0.16], [-0.6, -0.95, 0.1], [-1.25, 0.2, 0.12], [-0.7, 0.75, 0.15], [-0.3, 1.1, 0.09]]) ctx.fill(oval(x, y, r));
    ctx.fillStyle = '#200d22'; ctx.fill(blob([[1.68, 0.2], [0.35, 0.4], [0.2, 0.8], [0.7, 1.12]]));
    teeth(ctx, [0.55, 0.36], [1.65, 0.2], 5, 0.42);
  }],
  'angler-jaw': [[-0.35, -0.6, 2.4, 1.5], (ctx) => {
    teeth(ctx, [0.35, 0.04], [1.62, -0.1], 5, -0.46);
    vinyl(ctx, blob([[-0.1, -0.1], [0.9, 0.08], [1.72, -0.14], [1.5, 0.42], [0.55, 0.7], [-0.1, 0.4]]), '#285f8c', { x: -0.1, y: -0.15, w: 1.8, h: 0.85, gloss: 0.3 });
  }],
  'angler-fin': [[-1.1, -0.6, 1.4, 1.2], (ctx) => vinyl(ctx, blob([[0.1, -0.2], [-0.8, -0.42], [-0.95, 0], [-0.75, 0.42], [0.1, 0.22]]), '#3f8bbd', { x: -0.95, y: -0.42, w: 1.05, h: 0.85 })],
  'angler-curls': [[-1.5, -0.7, 3, 1.4], (ctx) => { for (const [x, y] of [[-0.95, 0.12], [-0.42, -0.14], [0.14, -0.2], [0.68, -0.05]]) { ball(ctx, x, y, 0.33, '#e9ddf5'); ctx.strokeStyle = '#a08cc0'; ctx.lineWidth = 0.05; ctx.stroke(oval(x, y, 0.16)); } }],
  'angler-glasses': [[-0.75, -0.7, 1.5, 1.4], (ctx) => { ctx.lineWidth = 0.13; ctx.strokeStyle = '#ffd86b'; ctx.stroke(oval(0, 0, 0.55)); ctx.fillStyle = 'rgb(255 255 255 / .18)'; ctx.fill(oval(0, 0, 0.5)); ctx.lineWidth = 0.05; ctx.strokeStyle = '#8a6312'; ctx.stroke(oval(0, 0, 0.62)); }],
  'angler-stalk': [[-0.2, -0.2, 0.4, 0.4], (ctx) => ball(ctx, 0, 0, 0.15, '#3f8bbd', { gloss: 0.4, edge: 0.03 })],
  'angler-lure': [[-2, -2, 4, 4], (ctx) => { glow(ctx, 0, 0, 1.95, 'rgb(150 255 226 / .7)'); }, 0.4],
};

export function drawAngler(stamps, boss, { gaze, flash }) {
  const { x, y, facing, angle, seconds, jaw } = boss;
  const [lure] = boss.pegs;
  const at = (dx, dy) => [x + facing * dx, y + dy];
  const pose = { scaleX: facing, angle: angle * 0.6, flash };
  drawChain(stamps, 'angler-stalk', { x: x + facing * 0.3, y: y + 1.3 }, { x: lure.x, y: lure.base - 0.1 }, { bend: facing * 0.7, count: 13, scale: [1.2, 0.7], swing: seconds * 2, options: { light: 0.7 } });
  stamps.add('angler-jaw', ...at(0.15, -0.72), { ...pose, angle: angle * 0.6 - facing * (jaw * 0.6 - 0.1) });
  stamps.add('angler-body', x, y, { ...pose, scaleY: 1 + Math.sin(seconds * 2.4) * 0.02 + boss.hurtLeft * 0.2 });
  stamps.add('angler-fin', ...at(-0.45, -0.35), { ...pose, angle: facing * Math.sin(seconds * 6) * 0.4 });
  stamps.add('angler-curls', ...at(0, 1.32), pose);
  const [ex, ey] = at(0.72, 0.62);
  drawEyes(stamps, boss, [[ex, ey, 0.98, facing]], { gaze, skin: '#255a86', flash });
  if (!boss.isBeaten) stamps.add('angler-glasses', ex, ey, { ...pose, light: 0.35 });
  stamps.add('angler-lure', lure.x, lure.base + 0.6, { scale: 1 + Math.sin(seconds * 5) * 0.08, light: 1, alpha: 0.9 });
}
