/**
 * The brushes for cabinet art: bold, bright and a bit too much, like the side of a pinball machine.
 * (0, 0) is the middle of the lower edge of the glass; x -5.4..5.4 is always visible, up to -8.8..8.8 on wide phones;
 * y points DOWN: the lid is at -17..-15.5, the buttons at 0..5.
 * Whatever is painted outside the glass is printed on the plastic; whatever reaches over the glass sticks out in front of it.
 */
import { ball, blob, glow, makeCanvas, oval, painterDice, shape, star, vinyl } from '../paint.js';
import { shade } from '../colors.js';

export const LEFT = -8.8;
export const TOP = -19.8;
export const WIDE = 17.6;
export const HIGH = 25.4;
const UNIT = 64;
const SQUASH = 0.79;           // the art was drawn for a taller base; below the glass everything moves closer

/** @param paint (ctx, dice) for the plastic @param over (ctx, dice) for what sticks out over the glass */
export function caseSheet(paint, over) {
  const { canvas, ctx } = makeCanvas(WIDE * UNIT, HIGH * UNIT, UNIT);
  ctx.translate(-LEFT, -TOP);
  for (const [from, high, squash] of [[TOP, -TOP, 1], [0, 8, SQUASH]]) { // above and below the lower edge of the glass
    ctx.save();
    ctx.scale(1, squash);
    ctx.beginPath();
    ctx.rect(LEFT, from, WIDE, high);
    ctx.clip();
    paint(ctx, painterDice(1986));
    ctx.restore();
  }
  ctx.clearRect(-4.95, -15.45, 9.9, 15.4); // the glass
  over?.(ctx, painterDice(1987));
  return canvas;
}

/** From the lid down to the feet. */
export function fade(ctx, ...colors) {
  const paint = ctx.createLinearGradient(0, TOP, 0, TOP + HIGH);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  ctx.fillStyle = paint;
  ctx.fillRect(LEFT, TOP, WIDE, HIGH);
}

export function rays(ctx, x, y, colors, { count = 28, reach = 26 } = {}) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, reach, (i / count) * Math.PI * 2, ((i + 1.02) / count) * Math.PI * 2);
    ctx.fill();
  }
}

/** Comic-book dots that get smaller. */
export function dots(ctx, color, { from, to, gap = 0.36, size = 0.15 }) {
  ctx.fillStyle = color;
  for (let row = 0, y = from; y < to; y += gap, row++) for (let x = LEFT + (row % 2) * gap * 0.5; x < -LEFT; x += gap) ctx.fill(oval(x, y, size * (1 - (y - from) / (to - from))));
}

export function stripes(ctx, colors, path, wide = 0.34) {
  colors.forEach((color, i) => {
    ctx.save();
    ctx.translate(0, i * wide);
    ctx.lineWidth = wide * 1.04;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.stroke(shape(path));
    ctx.restore();
  });
}

/** A row of flames, growing up from y. */
export function flames(ctx, dice, { y, high, colors, from = LEFT, to = -LEFT, wide = 0.95, deep = 6 }) {
  colors.forEach((color, layer) => {
    const size = high * (1 - layer * 0.28);
    ctx.fillStyle = color;
    ctx.fill(shape((p) => {
      p.moveTo(from, y + deep);
      p.lineTo(from, y);
      for (let x = from; x < to; x += wide) {
        const tip = size * dice(0.55, 1);
        const bend = dice(-0.2, 0.55) * wide;
        p.bezierCurveTo(x + wide * 0.1, y - tip * 0.45, x + bend, y - tip * 0.6, x + wide * 0.45 + bend, y - tip);
        p.bezierCurveTo(x + wide * 0.35 + bend, y - tip * 0.45, x + wide * 0.95, y - tip * 0.4, x + wide, y);
      }
      p.lineTo(to, y + deep);
    }));
  });
}

/** Flames, leaves or waves up both sides of the frame. */
export function bothSides(ctx, draw) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    draw(ctx, side);
    ctx.restore();
  }
}

export function bolt(ctx, x, y, size, color, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  const path = shape((p) => { for (const [px, py] of [[0.2, -1], [-0.5, 0.12], [-0.06, 0.12], [-0.24, 1], [0.52, -0.2], [0.08, -0.2]]) p.lineTo(px, py); p.closePath(); });
  outlined(ctx, path, color, 0.16);
  ctx.restore();
}

/** Flat comic colour with a thick dark line. */
export function outlined(ctx, path, color, line = 0.1, ink = '#170b2b') {
  ctx.lineJoin = 'round';
  ctx.lineWidth = line * 2;
  ctx.strokeStyle = ink;
  ctx.stroke(path);
  ctx.fillStyle = color;
  ctx.fill(path);
}

export function stars(ctx, dice, count, colors = ['#ffffff'], { from = TOP, to = TOP + HIGH, size = 0.2 } = {}) {
  for (let i = 0; i < count; i++) {
    const r = dice(size * 0.25, size);
    ctx.fillStyle = colors[Math.floor(dice(0, colors.length))];
    ctx.fill(dice() < 0.4 ? star(dice(LEFT, -LEFT), dice(from, to), r, r * 0.28, 4) : oval(dice(LEFT, -LEFT), dice(from, to), r * 0.32));
  }
}

export function leaf(ctx, x, y, long, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  vinyl(ctx, blob([[0, 0.05], [long * 0.35, -long * 0.17], [long, 0], [long * 0.35, long * 0.17]]), color, { x: 0, y: -long * 0.17, w: long, h: long * 0.34, gloss: 0.25, edge: 0.05 });
  ctx.strokeStyle = shade(color, -0.45);
  ctx.lineWidth = 0.05;
  ctx.stroke(shape((p) => { p.moveTo(0.1, 0); p.lineTo(long * 0.85, 0); }));
  ctx.restore();
}

export function gear(ctx, x, y, r, color, teeth = 10) {
  const path = shape((p) => {
    for (let i = 0; i < teeth * 4; i++) {
      const at = (i / (teeth * 4)) * Math.PI * 2;
      const reach = i % 4 < 2 ? r : r * 0.8;
      p.lineTo(x + Math.cos(at) * reach, y + Math.sin(at) * reach);
    }
    p.closePath();
  });
  vinyl(ctx, path, color, { x: x - r, y: y - r, w: r * 2, h: r * 2, gloss: 0.4 });
  ball(ctx, x, y, r * 0.38, shade(color, -0.45), { gloss: 0.3 });
}

export function eyes(ctx, x, y, size, color = '#ffe14d', gap = 1.1) {
  for (const side of [-1, 1]) {
    glow(ctx, x + side * size * gap * 0.5, y, size * 0.9, color, 0.55);
    outlined(ctx, blob([[x + side * size * gap * 0.5 - size * 0.4, y - side * size * 0.12], [x + side * size * gap * 0.5, y - size * 0.24], [x + side * size * gap * 0.5 + size * 0.4, y + side * size * 0.12], [x + side * size * gap * 0.5, y + size * 0.26]]), color, 0.06);
    ctx.fillStyle = '#170b2b';
    ctx.fill(oval(x + side * size * gap * 0.5, y, size * 0.08, size * 0.22));
  }
}

export { ball, blob, glow, oval, shade, shape, star, vinyl };
