/**
 * How everything painted looks: shiny vinyl toys. A part is a shape with a soft light from above, a dark edge, light
 * coming back from below and a wet highlight. Unit: tank units; y points DOWN while painting.
 */
import { shade } from './colors.js';

const TURN = Math.PI * 2;
const VEILS = 9;

/** Builds a shape: `shape((p) => p.ellipse(...))` */
export function shape(draw) {
  const path = new Path2D();
  draw(path);
  return path;
}

export const oval = (x, y, rx, ry = rx, angle = 0) => shape((p) => p.ellipse(x, y, rx, ry, angle, 0, TURN));

/** A closed soft line through points: [[x, y], ...] */
export function blob(points, tension = 0.5) {
  return shape((p) => {
    const at = (i) => points[(i + points.length) % points.length];
    p.moveTo(...at(0));
    points.forEach((_, i) => {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const k = tension / 3 * 2;
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2, p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2, ...p2);
    });
    p.closePath();
  });
}

/** @param box { x, y, w, h } around the shape, for the lights @param gloss 0..1 */
export function vinyl(ctx, path, color, { x, y, w, h, gloss = 1, edge = 0.05 }) {
  ctx.save();
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, shade(color, 0.28));
  body.addColorStop(0.42, color);
  body.addColorStop(1, shade(color, -0.42));
  ctx.fillStyle = body;
  ctx.fill(path);
  ctx.clip(path);

  const back = ctx.createRadialGradient(x + w * 0.62, y + h * 1.02, 0, x + w * 0.62, y + h * 1.02, w * 0.62);
  back.addColorStop(0, shade(color, 0.35));
  back.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h * 1.1);

  ctx.strokeStyle = shade(color, -0.72); // a soft shadow along the edge: many thin veils, because Safari cannot blur a canvas
  ctx.globalAlpha = 0.52 / VEILS;
  for (let i = 1; i <= VEILS; i++) {
    ctx.lineWidth = Math.min(w, h) * 0.36 * (i / VEILS);
    ctx.stroke(path);
  }

  if (gloss) {
    const shine = ctx.createLinearGradient(0, y, 0, y + h * 0.42);
    shine.addColorStop(0, 'rgb(255 255 255 / .82)');
    shine.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.globalAlpha = 0.75 * gloss;
    ctx.fillStyle = shine;
    ctx.fill(oval(x + w * 0.42, y + h * 0.2, w * 0.27, h * 0.13, -0.18));
    ctx.globalAlpha = 0.9 * gloss;
    ctx.fillStyle = 'white';
    ctx.fill(oval(x + w * 0.24, y + h * 0.27, w * 0.045, h * 0.045));
  }
  ctx.restore();
  if (!edge) return;
  ctx.strokeStyle = shade(color, -0.78);
  ctx.lineWidth = edge;
  ctx.lineJoin = 'round';
  ctx.stroke(path);
}

export const ball = (ctx, x, y, r, color, options = {}) => vinyl(ctx, oval(x, y, r), color, { x: x - r, y: y - r, w: r * 2, h: r * 2, ...options });

/** A line as thick as a toy. */
export function tubeLine(ctx, path, color, width) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [thickness, tone, shift] of [[1.24, -0.7, 0], [1, 0, 0], [0.45, 0.45, -0.18]]) {
    ctx.save();
    ctx.translate(shift * width * 0.4, shift * width);
    ctx.lineWidth = width * thickness;
    ctx.strokeStyle = tone ? shade(color, tone) : color;
    ctx.globalAlpha = tone > 0 ? 0.75 : 1;
    ctx.stroke(path);
    ctx.restore();
  }
}

export function star(x, y, outer, inner = outer * 0.48, points = 5, turn = -Math.PI / 2) {
  return shape((p) => {
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? inner : outer;
      const at = turn + (i / (points * 2)) * TURN;
      p.lineTo(x + Math.cos(at) * r, y + Math.sin(at) * r);
    }
    p.closePath();
  });
}

export function glow(ctx, x, y, r, color, strength = 1) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Repeatable random numbers for painting, so a scene looks the same every time. */
export function painterDice(seed) {
  let state = seed;
  return (low = 0, high = 1) => {
    state = (state * 16807) % 2147483647;
    return low + (high - low) * (state / 2147483647);
  };
}

export function makeCanvas(width, height, unit = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext('2d');
  ctx.scale(unit, unit);
  return { canvas, ctx };
}
