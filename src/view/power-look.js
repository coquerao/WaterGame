/** The picture and colour of every power: on the middle button, inside its bubble, and in the menus. */
import { ball, makeCanvas, oval, shape, star, tubeLine, vinyl } from './paint.js';

/** Icons are painted in a box from -1 to 1. */
const LOOKS = {
  magnet: {
    color: '#ff3b4e',
    paint(ctx) {
      const arm = shape((p) => { p.moveTo(-0.5, 0.55); p.lineTo(-0.5, -0.05); p.arc(0, -0.05, 0.5, Math.PI, 0); p.lineTo(0.5, 0.55); });
      ctx.lineCap = 'butt';
      ctx.lineWidth = 0.42; ctx.strokeStyle = '#4a0612'; ctx.stroke(arm);
      ctx.lineWidth = 0.32; ctx.strokeStyle = '#ff5162'; ctx.stroke(arm);
      ctx.fillStyle = '#eef4ff';
      for (const x of [-0.66, 0.34]) ctx.fillRect(x, 0.34, 0.32, 0.24);
    },
  },
  geyser: {
    color: '#29c5ff',
    paint(ctx) {
      for (const [x, h] of [[-0.45, 0.6], [0.45, 0.6], [0, 1]]) {
        const drop = shape((p) => { p.moveTo(x, 0.5 - h * 1.25); p.quadraticCurveTo(x + 0.34, 0.3, x, 0.62); p.quadraticCurveTo(x - 0.34, 0.3, x, 0.5 - h * 1.25); });
        vinyl(ctx, drop, '#4fd4ff', { x: x - 0.25, y: 0.5 - h * 1.25, w: 0.5, h: h * 1.3 });
      }
    },
  },
  slow: {
    color: '#9d7bff',
    paint(ctx) {
      ball(ctx, 0, 0.05, 0.66, '#f4f0ff');
      ctx.strokeStyle = '#33206b'; ctx.lineCap = 'round'; ctx.lineWidth = 0.13;
      ctx.stroke(shape((p) => { p.moveTo(0, -0.32); p.lineTo(0, 0.05); p.lineTo(0.27, 0.2); }));
    },
  },
  thunder: {
    color: '#ffd21f',
    paint(ctx) {
      const bolt = shape((p) => { p.moveTo(0.18, -0.85); p.lineTo(-0.5, 0.12); p.lineTo(-0.06, 0.12); p.lineTo(-0.22, 0.85); p.lineTo(0.5, -0.18); p.lineTo(0.06, -0.18); p.closePath(); });
      vinyl(ctx, bolt, '#ffe03d', { x: -0.5, y: -0.85, w: 1, h: 1.7, gloss: 0.4, edge: 0.09 });
    },
  },
  twins: {
    color: '#35d15f',
    paint(ctx) {
      for (const [x, y, color] of [[0.24, -0.2, '#ffc91f'], [-0.24, 0.2, '#ff3b4e']]) tubeLine(ctx, oval(x, y, 0.42, 0.34), color, 0.2);
    },
  },
  rainbow: {
    color: '#ff62b8',
    paint(ctx) {
      ['#ff3b4e', '#ffc91f', '#35d15f', '#2f9bff'].forEach((color, i) => {
        ctx.lineWidth = 0.17; ctx.strokeStyle = color; ctx.lineCap = 'butt';
        ctx.stroke(shape((p) => p.arc(0, 0.42, 0.82 - i * 0.165, Math.PI, 0)));
      });
      ctx.fillStyle = 'white';
      ctx.fill(star(0, 0.36, 0.26));
    },
  },
};

export const powerColor = (id) => LOOKS[id].color;
export const paintPower = (ctx, id) => LOOKS[id].paint(ctx);

export function powerPicture(id, size = 160) {
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.translate(size / 2, size / 2);
  ctx.scale(size * 0.44, size * 0.44);
  if (id) paintPower(ctx, id);
  return canvas;
}
