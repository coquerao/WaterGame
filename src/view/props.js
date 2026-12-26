/** Things that friends need for their comedies: painted around (0, 0), about one head big. The pose of a puppet says which, where and how big (ui/sketches.js). */
import { ball, blob, oval, shape } from './paint.js';
import { drawCapsule, drawHalf } from './capsule.js';
import { box, INK, line, plain, toy } from './wears.js';

/** White light. Its edge fades to clear white: to plain `transparent` it would turn grey on the way. */
export function shine(ctx, radius) {
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, 'white');
  light.addColorStop(1, 'rgb(255 255 255 / 0)');
  plain(ctx, oval(0, 0, radius), light);
}

/** @param prop { ...whatever it needs } @param quality of the capsule it came in */
export const PROPS = {
  heart(ctx) { plain(ctx, shape((p) => { p.moveTo(0, 1); p.bezierCurveTo(-1.7, -0.1, -0.8, -1.4, 0, -0.4); p.bezierCurveTo(0.8, -1.4, 1.7, -0.1, 0, 1); }), '#ff3b6b'); },
  /** The lower half of the capsule, worn as trousers. */
  pants(ctx, prop, quality) { drawHalf(ctx, quality, 'bottom'); },
  /** The whole capsule, shut again. `gap` 0..1 lifts the lid; somebody looks out. */
  capsule(ctx, { gap = 0, look = [0, 0], isScared = false }, quality) { drawCapsule(ctx, { kind: quality, cracks: 0, light: '#ffffff', strength: 0, gap, glance: look, isBlinking: false, isScared }); },
  zzz(ctx) { ctx.font = '1.2px "Titan One"'; ctx.textAlign = 'center'; ctx.lineWidth = 0.22; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText('Z', 0, 0.4); ctx.fillStyle = '#bfe6ff'; ctx.fillText('Z', 0, 0.4); },
  /** What grows out of a sleeping nose. */
  snot(ctx) { plain(ctx, oval(0, 0, 1), 'rgb(190 235 255 / .5)'); line(ctx, oval(0, 0, 1), 'rgb(255 255 255 / .85)', 0.09); plain(ctx, oval(-0.35, -0.4, 0.24, 0.13, -0.6), 'white'); },
  foam(ctx) { for (const [x, y, r] of [[0, 0, 0.5], [0.5, 0.2, 0.34], [-0.48, 0.16, 0.38], [0.12, -0.42, 0.3], [-0.3, -0.34, 0.24]]) { plain(ctx, oval(x, y, r), 'rgb(255 255 255 / .92)'); line(ctx, oval(x, y, r), 'rgb(120 190 230 / .5)', 0.05); plain(ctx, oval(x - r * 0.3, y - r * 0.35, r * 0.25), 'white'); } },
  brush(ctx) { toy(ctx, box(-0.9, -0.12, 1.1, 0.24, 0.12), '#c98a4a', -0.9, -0.12, 1.1, 0.24); toy(ctx, box(0.1, -0.24, 0.8, 0.3, 0.12), '#c98a4a', 0.1, -0.24, 0.8, 0.3); for (let i = 0; i < 6; i++) line(ctx, shape((p) => { p.moveTo(0.18 + i * 0.13, 0.05); p.lineTo(0.18 + i * 0.13, 0.32); }), '#fff3d6', 0.07); },
  /** Somebody takes a picture. */
  flash(ctx) { shine(ctx, 3.4); shine(ctx, 1.6); },
  spot(ctx) { const cone = shape((p) => { p.moveTo(-0.25, -4.6); p.lineTo(0.25, -4.6); p.lineTo(1.7, 1.15); p.lineTo(-1.7, 1.15); p.closePath(); }); plain(ctx, cone, 'rgb(255 246 190 / .28)'); plain(ctx, oval(0, 1.15, 1.7, 0.24), 'rgb(255 246 190 / .4)'); },
  /** Breath on the inside of the glass. */
  fog(ctx) { for (const r of [1, 0.75, 0.5]) plain(ctx, oval(0, 0, r, r * 0.7), 'rgb(235 250 255 / .3)'); },
  fly(ctx, { flap = 0 }) { for (const side of [-1, 1]) plain(ctx, oval(side * 0.4, -0.42, 0.42, 0.2 + Math.abs(Math.sin(flap)) * 0.2, side * -0.5), 'rgb(225 245 255 / .85)'); ball(ctx, 0, 0, 0.42, '#3a3348', { edge: 0.08 }); for (const side of [-1, 1]) { plain(ctx, oval(side * 0.22, -0.2, 0.2), 'white'); plain(ctx, oval(side * 0.22, -0.18, 0.09), INK); } },
  puff(ctx) { for (const [x, y, r, color] of [[-0.5, 0.1, 0.55, '#d9c8ff'], [0.5, 0.05, 0.6, '#f3eaff'], [0, -0.45, 0.6, '#ffffff'], [0, 0.35, 0.55, '#e6d9ff']]) plain(ctx, oval(x, y, r), color); },
  sweat(ctx) { toy(ctx, blob([[0, -1], [0.55, 0.3], [0, 0.85], [-0.55, 0.3]]), '#6fd0ff', -0.55, -1, 1.1, 1.85, { edge: 0.12 }); },
  note(ctx) { for (const [x, y] of [[-0.4, 0.5], [0.4, 0.34]]) plain(ctx, oval(x, y, 0.26, 0.19, -0.3), INK); line(ctx, shape((p) => { p.moveTo(-0.17, 0.45); p.lineTo(-0.17, -0.6); p.lineTo(0.63, -0.76); p.lineTo(0.63, 0.3); }), INK, 0.14); },
};

export function drawProp(ctx, { kind, x = 0, y = 0, size = 1, angle = 0, alpha = 1, ...prop }, quality = 'plain') {
  if (size <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.globalAlpha *= alpha;
  PROPS[kind](ctx, prop, quality);
  ctx.restore();
}
