/** Cabinets for a sunny day: the plain classic, a pool party, a candy fair and a jungle. */
import { ball, blob, bothSides, dots, eyes, fade, leaf, oval, outlined, rays, shape, star, stripes, vinyl } from './kit.js';

/** The one from the shop window in 1984: a rainbow of tape stripes. */
export const classic = {
  paint(ctx) {
    stripes(ctx, ['#ffd21f', '#ff9a1f', '#ff6a2b', '#8c0f2c'], (p) => { p.moveTo(-9.8, 0.45); p.lineTo(-2.3, 0.45); p.lineTo(-1.2, 3.95); p.lineTo(1.2, 3.95); p.lineTo(2.3, 0.45); p.lineTo(9.8, 0.45); }, 0.17);
    stripes(ctx, ['#ffd21f', '#ff9a1f', '#ff6a2b'], (p) => { p.moveTo(-9.8, -18.15); p.lineTo(9.8, -18.15); }, 0.13);
  },
};

export const pool = {
  paint(ctx) {
    fade(ctx, '#ff8f5a', '#ffd35c', '#7fe3dc', '#1fa9e0', '#0f6fc4');
    rays(ctx, 0, -15.5, ['rgb(255 255 255 / .3)', 'transparent'], { count: 36, reach: 10 });
    for (const [y, color] of [[0.35, '#ffffff'], [0.75, '#35c3f0'], [2.3, '#1a93dc'], [3.9, '#0c62b4']]) {
      ctx.fillStyle = color;
      ctx.fill(shape((p) => { p.moveTo(-9.8, 6); p.lineTo(-9.8, y); for (let x = -9.8; x < 9.8; x += 1.4) p.bezierCurveTo(x + 0.35, y - 0.55, x + 0.9, y - 0.45, x + 1.4, y); p.lineTo(9.8, 6); }));
    }
  },
  over(ctx) {
    bothSides(ctx, () => { // palms
      vinyl(ctx, blob([[5.75, 0.8], [5.35, -4], [5.6, -9.4], [5.9, -9.4], [5.85, -4], [6.2, 0.8]]), '#a9643a', { x: 5.3, y: -9.4, w: 0.9, h: 10, gloss: 0 });
      for (const [angle, long] of [[2.4, 2], [2.9, 2.2], [3.5, 1.9], [4.1, 1.7]]) leaf(ctx, 5.75, -9.4, long, angle, '#27b35a');
    });
    ctx.save(); ctx.translate(-4.45, 0.35); // a flamingo float
    vinyl(ctx, oval(0, -0.5, 1.15, 0.5), '#ff6fae', { x: -1.15, y: -1, w: 2.3, h: 1 });
    vinyl(ctx, blob([[0.35, -0.75], [0.95, -1.5], [0.6, -2.35], [0.95, -2.75], [1.4, -2.4], [1.35, -1.4], [0.85, -0.55]]), '#ff86bd', { x: 0.35, y: -2.8, w: 1.1, h: 2.2 });
    outlined(ctx, blob([[1.35, -2.6], [1.85, -2.35], [1.55, -2.05], [1.3, -2.3]]), '#2b1730', 0.04);
    ctx.fillStyle = '#170b2b'; ctx.fill(oval(1.08, -2.5, 0.08)); ctx.restore();
  },
};

export const candy = {
  paint(ctx) {
    fade(ctx, '#fff2fb', '#ffc4e4', '#ff8cc6');
    for (let i = -22; i < 20; i += 2) { ctx.fillStyle = '#ff4f9e'; ctx.fill(shape((p) => { p.moveTo(i, -20); p.lineTo(i + 1, -20); p.lineTo(i + 7, 6); p.lineTo(i + 6, 6); })); }
    ctx.fillStyle = '#ffffff';
    ctx.fill(shape((p) => { p.moveTo(-9.8, -0.5); p.lineTo(-9.8, 0.5); for (let x = -9.8; x < 9.8; x += 1) p.bezierCurveTo(x + 0.1, 1.5 + (x % 2) * 0.4, x + 0.9, 1.5 + (x % 2) * 0.4, x + 1, 0.5); p.lineTo(9.8, -0.5); }));
    for (const [x, y, c] of [[-5.3, 4.5, '#7ae7ff'], [-1.8, 4.5, '#ffe14d'], [1.8, 4.45, '#7dff9b'], [5.3, 4.5, '#ffe14d'], [-1.9, 1.75, '#7ae7ff'], [1.9, 1.75, '#ffe14d']]) ball(ctx, x, y, 0.3, c);
  },
  over(ctx) {
    for (const [x, y, r, a, b, lean] of [[-4.6, -1.7, 1, '#ff3b7f', '#ffffff', -0.12], [4.75, -1.3, 0.85, '#27c4ff', '#fff36b', 0.14], [5.2, -14.6, 0.6, '#7dff6b', '#ffffff', 0.1]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
      outlined(ctx, shape((p) => p.roundRect(-0.09, 0, 0.18, 3.2, 0.09)), '#ffffff', 0.06);
      ball(ctx, 0, 0, r, a);
      ctx.strokeStyle = b; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
      ctx.stroke(shape((p) => { for (let t = 0; t < 14; t += 0.3) p.lineTo(Math.cos(t) * t * r * 0.058, Math.sin(t) * t * r * 0.058); })); ctx.restore();
    }
  },
};

export const jungle = {
  paint(ctx, dice) {
    fade(ctx, '#0d5b3a', '#128a4c', '#0a4a35', '#04251f');
    for (let i = 0; i < 70; i++) leaf(ctx, dice(-6.3, 6.3), dice(-18, 5.2), dice(1, 2.3), dice(0, 6.3), ['#1fa65a', '#0f7a45', '#5cc93f', '#0b5b3c'][i % 4]);
    dots(ctx, 'rgb(255 230 90 / .35)', { from: 0, to: 3, size: 0.13 });
    eyes(ctx, 0, 4.45, 0.95, '#ffcc1f', 1.25);
    eyes(ctx, 0, -17.75, 0.5, '#ff6b2b', 1.4);
  },
  over(ctx) {
    bothSides(ctx, () => { for (const [y, long, angle] of [[-0.3, 2, 3.7], [0.2, 2.3, 3.4], [0.5, 1.9, 4.2], [-15.2, 1.7, 2.7], [-14.9, 1.5, 2.2]]) leaf(ctx, 5.9, y, long, angle, y < -9 ? '#1fa65a' : '#3fc04e'); });
    ctx.save(); ctx.translate(4.75, -1.65); // a toucan who watches you play
    vinyl(ctx, blob([[0.6, -0.9], [0.85, 0.3], [0.45, 1.5], [0, 0.9], [-0.35, 0], [-0.25, -0.8], [0.2, -1.15]]), '#1d1733', { x: -0.35, y: -1.15, w: 1.2, h: 2.6 });
    outlined(ctx, blob([[-0.25, -0.7], [0.15, -0.95], [0.25, -0.2], [-0.2, -0.05]]), '#fff3c9', 0.04);
    vinyl(ctx, blob([[-0.15, -0.95], [-1, -1.05], [-1.65, -0.35], [-1, -0.45], [-0.18, -0.4]]), '#ff9d1f', { x: -1.65, y: -1.05, w: 1.5, h: 0.7 });
    ctx.fillStyle = 'white'; ctx.fill(oval(0.08, -0.68, 0.17)); ctx.fillStyle = '#170b2b'; ctx.fill(oval(0.04, -0.67, 0.09)); ctx.restore();
    ctx.fillStyle = '#ff5fa2'; ctx.fill(star(-4.9, -0.7, 0.55, 0.26, 6)); ctx.fillStyle = '#ffe14d'; ctx.fill(oval(-4.9, -0.7, 0.16));
  },
};
