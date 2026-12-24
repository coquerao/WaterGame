/** Sir Quackalot: a rubber duck with a monocle's worth of pride and a key in his back. */
import { blob, oval, shape, vinyl, ball } from '../paint.js';
import { drawEyes } from './face.js';

const YELLOW = '#ffcf1a';
const ORANGE = '#ff7a1a';

export const DUCK_PARTS = {
  'duck-body': [[-2.2, -1.7, 4.3, 3.2], (ctx) => {
    vinyl(ctx, blob([[-2, -0.95], [-1.15, -0.5], [0.2, -0.95], [1.45, -0.6], [1.85, 0.25], [1.1, 1.15], [-0.6, 1.25], [-1.75, 0.6]]), YELLOW, { x: -2, y: -1, w: 3.9, h: 2.3 });
  }],
  'duck-wing': [[-1, -0.65, 2.1, 1.4], (ctx) => {
    vinyl(ctx, blob([[0.9, -0.3], [0.2, -0.5], [-0.8, -0.35], [-0.85, 0.05], [-0.45, 0.15], [-0.5, 0.42], [0, 0.42], [0.65, 0.4]]), '#ffba08', { x: -0.9, y: -0.5, w: 1.8, h: 1 });
  }],
  'duck-head': [[-1.1, -1.15, 2.2, 2.2], (ctx) => ball(ctx, 0, 0, 0.98, YELLOW)],
  'duck-beak-top': [[-0.2, -0.45, 1.3, 0.7], (ctx) => vinyl(ctx, blob([[-0.1, -0.1], [0.3, -0.33], [0.95, -0.08], [0.95, 0.08], [0.3, 0.14], [-0.08, 0.15]]), ORANGE, { x: -0.1, y: -0.33, w: 1.05, h: 0.5 })],
  'duck-beak-low': [[-0.2, -0.2, 1.1, 0.6], (ctx) => vinyl(ctx, blob([[-0.08, -0.08], [0.75, -0.06], [0.72, 0.1], [0.3, 0.26], [-0.05, 0.14]]), '#e85d04', { x: -0.1, y: -0.1, w: 0.85, h: 0.4, gloss: 0 })],
  'duck-key': [[-0.8, -0.9, 1.6, 1.4], (ctx) => {
    ctx.fillStyle = '#7d8698'; ctx.fillRect(-0.09, -0.2, 0.18, 0.65);
    for (const x of [-0.36, 0.36]) { ctx.lineWidth = 0.2; ctx.strokeStyle = '#5b6478'; ctx.stroke(oval(x, -0.42, 0.26, 0.3)); ctx.lineWidth = 0.12; ctx.strokeStyle = '#c8d2e4'; ctx.stroke(oval(x, -0.42, 0.26, 0.3)); }
  }],
  'duck-bow': [[-0.7, -0.4, 1.4, 0.8], (ctx) => {
    for (const side of [-1, 1]) vinyl(ctx, blob([[0, 0], [side * 0.6, -0.32], [side * 0.55, 0.3]]), '#e0243b', { x: side < 0 ? -0.6 : 0, y: -0.3, w: 0.6, h: 0.6 });
    ball(ctx, 0, 0, 0.14, '#ff5268');
  }],
};

export function drawDuck(stamps, boss, { gaze, flash }) {
  const { x, y, facing, angle, seconds } = boss;
  const squash = 1 + Math.sin(seconds * 5.2) * 0.025 + boss.hurtLeft * 0.3;
  const at = (dx, dy) => [x + facing * dx * Math.cos(angle) - dy * Math.sin(angle), y + dy * Math.cos(angle) + facing * dx * Math.sin(angle)];
  const pose = { scaleX: facing * squash, scaleY: 1 / squash, angle, flash };
  const key = Math.cos(seconds * (boss.isAngry ? 16 : 7));
  stamps.add('duck-key', ...at(-0.8, 1.05), { ...pose, scaleX: key, angle: angle + facing * 0.35 });
  stamps.add('duck-body', ...at(-0.1, -0.1), pose);
  stamps.add('duck-wing', ...at(-0.45, 0), { ...pose, angle: angle + facing * Math.sin(seconds * (boss.mood === 'attack' ? 22 : 4)) * (boss.mood === 'attack' ? 0.5 : 0.1) });
  stamps.add('duck-head', ...at(0.75, 1.45), pose);
  const quack = boss.mood === 'attack' || boss.hurtLeft ? 0.34 : 0.05;
  stamps.add('duck-beak-low', ...at(1.4, 1.2), { ...pose, angle: angle - facing * quack });
  stamps.add('duck-beak-top', ...at(1.4, 1.3), { ...pose, angle: angle + facing * quack * 0.7 });
  stamps.add('duck-bow', ...at(0.75, 0.62), pose);
  const [ex, ey] = at(0.62, 1.68);
  const [fx, fy] = at(1.2, 1.72);
  drawEyes(stamps, boss, [[ex, ey, 0.72, -facing], [fx, fy, 0.56, facing]], { gaze, skin: '#ffba08', flash });
}
