/** What all scenes are painted with. A scene paints on a sheet of 10 x 15.5 units; x 0..10, y DOWN from the surface. */
import { blob, glow, makeCanvas, oval, painterDice, shape } from '../paint.js';
import { shade } from '../colors.js';

export const WIDE = 10;
export const HIGH = 15.5;
const UNIT = 84;

export function sheet(paint, seed) {
  const { canvas, ctx } = makeCanvas(WIDE * UNIT, HIGH * UNIT, UNIT);
  paint(ctx, painterDice(seed));
  return canvas;
}

export function wash(ctx, stops) {
  const paint = ctx.createLinearGradient(0, 0, 0, HIGH);
  stops.forEach((color, i) => paint.addColorStop(i / (stops.length - 1), color));
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, WIDE, HIGH);
}

/** Fades what is behind into the water: call it between two depths. */
export function haze(ctx, color, strength) {
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, WIDE, HIGH);
  ctx.restore();
}

/** Rolling ground from the left to the right. */
export function hills(ctx, dice, color, { y, up = 1, steps = 6 }) {
  const points = Array.from({ length: steps + 1 }, (_, i) => [(i / steps) * WIDE, y - dice(0, up)]);
  const ground = shape((p) => {
    p.moveTo(0, HIGH);
    p.lineTo(...points[0]);
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      p.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1);
    }
    p.lineTo(WIDE, HIGH);
  });
  const paint = ctx.createLinearGradient(0, y - up, 0, HIGH);
  paint.addColorStop(0, shade(color, 0.22));
  paint.addColorStop(0.35, color);
  paint.addColorStop(1, shade(color, -0.45));
  ctx.fillStyle = paint;
  ctx.fill(ground);
  ctx.strokeStyle = shade(color, 0.5);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 0.06;
  ctx.stroke(ground);
  ctx.globalAlpha = 1;
}

/** A ribbon of seaweed. */
export function weed(ctx, x, y, high, color, { lean = 0.4, wide = 0.28, bends = 3 } = {}) {
  const spine = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [x + Math.sin(t * bends * Math.PI) * lean * t + lean * t * 0.5, y - high * t, wide * (1 - t * 0.85)]; });
  const leaf = blob([...spine.map(([px, py, w]) => [px - w, py]), ...spine.reverse().map(([px, py, w]) => [px + w, py])], 0.4);
  const paint = ctx.createLinearGradient(0, y - high, 0, y);
  paint.addColorStop(0, shade(color, 0.35));
  paint.addColorStop(1, shade(color, -0.35));
  ctx.fillStyle = paint;
  ctx.fill(leaf);
  ctx.strokeStyle = shade(color, 0.5);
  ctx.lineWidth = 0.035;
  ctx.globalAlpha = 0.5;
  ctx.stroke(leaf);
  ctx.globalAlpha = 1;
}

/** Round coral with fingers. */
export function coral(ctx, dice, x, y, size, color) {
  const grow = (px, py, angle, long, wide, depth) => {
    const ex = px + Math.sin(angle) * long;
    const ey = py - Math.cos(angle) * long;
    for (const [w, tone] of [[1.25, -0.5], [1, 0], [0.4, 0.4]]) {
      ctx.lineCap = 'round';
      ctx.lineWidth = wide * w;
      ctx.strokeStyle = shade(color, tone);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    if (depth) for (const side of [-1, 1]) grow(ex, ey, angle + side * dice(0.3, 0.7), long * dice(0.6, 0.85), wide * 0.72, depth - 1);
  };
  grow(x, y, dice(-0.15, 0.15), size * 0.42, size * 0.2, 3);
}

export function pebbles(ctx, dice, colors, { y, count = 40, size = 0.34 }) {
  for (let i = 0; i < count; i++) {
    const r = dice(size * 0.35, size);
    const x = dice(0, WIDE);
    const color = colors[Math.floor(dice(0, colors.length))];
    const top = y + dice(-0.1, 0.9);
    ctx.fillStyle = shade(color, -0.35);
    ctx.fill(oval(x, top + r * 0.12, r, r * 0.68));
    ctx.fillStyle = color;
    ctx.fill(oval(x, top, r * 0.94, r * 0.6));
    ctx.fillStyle = 'rgb(255 255 255 / .4)';
    ctx.fill(oval(x - r * 0.3, top - r * 0.22, r * 0.3, r * 0.12));
  }
}

export function lightSpots(ctx, dice, color, count, { from = 0, to = HIGH, size = 0.5 } = {}) {
  for (let i = 0; i < count; i++) glow(ctx, dice(0, WIDE), dice(from, to), dice(size * 0.3, size), color, dice(0.3, 0.9));
}

export function rounded(x, y, w, h, r) { return shape((p) => p.roundRect(x, y, w, h, r)); }
