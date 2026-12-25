/** Cabinets with teeth: a dragon, a haunted house, dinosaurs and a pirate's treasure. */
import { ball, blob, bolt, bothSides, dots, eyes, fade, flames, glow, oval, outlined, rays, shade, shape, stars, vinyl } from './kit.js';

const teeth = (ctx, points, color = '#fff6d8') => { for (const [x, y, w, h] of points) outlined(ctx, shape((p) => { p.moveTo(x - w, y); p.lineTo(x, y + h); p.lineTo(x + w, y); p.closePath(); }), color, 0.035); };

export const dragon = {
  paint(ctx, dice) {
    fade(ctx, '#2a0614', '#7a0d1c', '#c8231a', '#3a0510');
    rays(ctx, 0, 0.3, ['rgb(255 140 30 / .4)', 'transparent'], { count: 32 });
    flames(ctx, dice, { y: 5.6, high: 5.6, colors: ['#c81e12', '#ff6a13', '#ffc02b'], wide: 1.3 });
    dots(ctx, 'rgb(60 5 10 / .45)', { from: 0.1, to: 3, size: 0.13 });
    flames(ctx, dice, { y: -15.7, high: 2.5, colors: ['#c81e12', '#ff7a1a', '#ffd34a'], wide: 0.8 });
    bothSides(ctx, () => { ctx.save(); ctx.rotate(-Math.PI / 2); flames(ctx, dice, { y: 5.95, high: 1, colors: ['#ff5a12', '#ffb52b'], from: 0, to: 15.5, wide: 1.1 }); ctx.restore(); });
  },
  over(ctx) {
    const scale = '#19a86b';
    vinyl(ctx, blob([[6.3, 1.4], [5.4, 0.6], [4.6, -0.5], [5, -2.2], [5.9, -3.6], [5.5, -5.4], [6.2, -6.8], [6.6, -3]]), scale, { x: 4.6, y: -6.8, w: 1.8, h: 8 }); // the neck
    for (const [x, y] of [[4.65, -0.6], [4.85, -1.7], [5.4, -2.8], [5.6, -4], [5.45, -5.2]]) outlined(ctx, shape((p) => { p.moveTo(x + 0.25, y - 0.35); p.lineTo(x - 0.4, y - 0.1); p.lineTo(x + 0.25, y + 0.35); }), '#ffd21f', 0.04);
    ctx.save(); ctx.translate(4.35, -0.3); // the head, over the corner of the glass
    vinyl(ctx, blob([[1.3, -0.5], [0.6, -1.05], [-0.4, -0.75], [-1.5, -0.35], [-1.55, 0.05], [-0.3, 0.2], [0.9, 0.55]]), scale, { x: -1.55, y: -1.05, w: 2.9, h: 1.6 });
    vinyl(ctx, blob([[1, 0.5], [-0.3, 0.42], [-1.25, 0.4], [-0.9, 0.78], [0.4, 0.95], [1.2, 0.8]]), shade(scale, -0.15), { x: -1.25, y: 0.4, w: 2.4, h: 0.55, gloss: 0.3 });
    teeth(ctx, [[-1.3, 0.02, 0.11, 0.3], [-0.9, 0.06, 0.1, 0.26], [-0.5, 0.12, 0.1, 0.24], [-0.1, 0.18, 0.09, 0.2]]);
    for (const [x, y, dx] of [[0.7, -0.95, 0.9], [0.3, -0.98, 0.65]]) outlined(ctx, shape((p) => { p.moveTo(x - 0.14, y); p.quadraticCurveTo(x + 0.15, y - 0.75, x + dx, y - 0.95); p.quadraticCurveTo(x + 0.45, y - 0.4, x + 0.2, y + 0.1); }), '#ffe9a8', 0.04);
    glow(ctx, -0.05, -0.5, 0.45, '#ffef5a', 0.8); outlined(ctx, blob([[-0.3, -0.5], [0, -0.68], [0.25, -0.45], [0, -0.38]]), '#ffef5a', 0.04); ctx.fillStyle = '#170b2b'; ctx.fill(oval(-0.02, -0.52, 0.05, 0.12)); ctx.restore();
  },
};

export const haunted = {
  paint(ctx, dice) {
    fade(ctx, '#140a35', '#3b1c74', '#6a2fa0', '#170b3a');
    stars(ctx, dice, 60, ['#fff6c9', '#c9b3ff'], { to: 1 });
    ctx.fillStyle = '#0c0524';
    ctx.fill(shape((p) => { p.moveTo(-9.8, 6); p.lineTo(-9.8, 1.4); p.lineTo(-2.4, 0.9); for (const [x, y] of [[-2.2, 4.3], [-1.5, 4.3], [-1.5, 3.8], [1.5, 3.8], [1.5, 4.3], [2.2, 4.3], [2.4, 0.9], [9.8, 1.4], [9.8, 6]]) p.lineTo(x, y); }));
    for (const [x, y] of [[-5.4, 4.55], [5.4, 4.55], [-2, 4.75], [2, 4.75], [0, 4.55]]) { glow(ctx, x, y, 0.7, '#ffb52b', 0.8); ctx.fillStyle = '#ffd35c'; ctx.fill(shape((p) => p.roundRect(x - 0.17, y - 0.28, 0.34, 0.5, 0.16))); }
    for (const [x, y, s] of [[-3, -16.5, 0.8], [3.1, -17.4, 0.6], [0.6, 0.35, 0.5], [-1.9, 1.2, 0.45], [5.4, -8, 0.4], [-5.45, -11, 0.4]]) { // bats
      ctx.fillStyle = '#0a0420'; ctx.fill(shape((p) => { p.moveTo(x, y + 0.3 * s); p.quadraticCurveTo(x + 0.4 * s, y - 0.1 * s, x + 0.7 * s, y + 0.25 * s); p.quadraticCurveTo(x + 0.9 * s, y, x + 1.4 * s, y + 0.1 * s); p.quadraticCurveTo(x + 1 * s, y - 0.7 * s, x + 0.2 * s, y - 0.3 * s); p.lineTo(x, y - 0.12 * s); p.lineTo(x - 0.2 * s, y - 0.3 * s); p.quadraticCurveTo(x - 1 * s, y - 0.7 * s, x - 1.4 * s, y + 0.1 * s); p.quadraticCurveTo(x - 0.9 * s, y, x - 0.7 * s, y + 0.25 * s); p.quadraticCurveTo(x - 0.4 * s, y - 0.1 * s, x, y + 0.3 * s); }));
    }
  },
  over(ctx) {
    glow(ctx, -4.3, -14.3, 2.2, '#fff3b0', 0.45); ball(ctx, -4.75, -14.7, 1, '#fff0b8', { gloss: 0 }); ctx.fillStyle = 'rgb(200 160 90 / .4)'; for (const [x, y, r] of [[-5, -14.9, 0.22], [-4.4, -14.4, 0.15], [-4.7, -15.2, 0.12]]) ctx.fill(oval(x, y, r));
    for (const [x, y, s, flip] of [[4.7, -1.1, 1.05, 1], [-4.75, -0.75, 0.85, -1]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.globalAlpha = 0.95;
      vinyl(ctx, shape((p) => { p.moveTo(-0.8, 1.6); p.bezierCurveTo(-0.95, -0.6, -0.75, -1.4, 0, -1.4); p.bezierCurveTo(0.8, -1.4, 0.95, -0.5, 0.9, 1.6); p.quadraticCurveTo(0.6, 1.1, 0.35, 1.5); p.quadraticCurveTo(0.05, 1.1, -0.2, 1.5); p.quadraticCurveTo(-0.5, 1.1, -0.8, 1.6); }), '#e9f3ff', { x: -0.9, y: -1.4, w: 1.8, h: 3 });
      ctx.fillStyle = '#1b0f3a'; for (const ex of [-0.38, 0.12]) ctx.fill(oval(ex, -0.6, 0.13, 0.2)); ctx.fill(oval(-0.12, -0.1, 0.17, 0.24)); ctx.restore();
    }
  },
};

export const dino = {
  paint(ctx, dice) {
    fade(ctx, '#ffb347', '#ff6a3d', '#a7302b', '#33120f');
    rays(ctx, 0, -8, ['rgb(255 230 120 / .35)', 'transparent'], { count: 30 });
    outlined(ctx, shape((p) => { p.moveTo(-4.6, 6); p.lineTo(-1.2, 0.35); p.lineTo(1.2, 0.35); p.lineTo(4.6, 6); }), '#5a231c', 0.1);
    for (const [x, w] of [[-0.7, 0.35], [0.15, 0.5], [0.85, 0.25]]) { ctx.fillStyle = '#ffcf3a'; ctx.fill(shape((p) => { p.moveTo(x - w, 0.35); p.bezierCurveTo(x - w * 1.6, 2, x + w, 3, x * 1.9, 5.4); p.bezierCurveTo(x + w * 2.2, 3, x + w * 0.4, 1.6, x + w, 0.35); })); }
    flames(ctx, dice, { y: 5.4, high: 1.4, colors: ['#ff7a1a', '#ffd34a'] });
    bothSides(ctx, () => { ctx.fillStyle = '#2a0f0c'; for (let y = -14; y < 0; y += 2.8) ctx.fill(shape((p) => { p.moveTo(6.2, y - 1); p.lineTo(5.15, y); p.lineTo(6.2, y + 0.5); })); });
    dots(ctx, 'rgb(90 20 20 / .5)', { from: -18.2, to: -15.6, size: 0.16 });
  },
  over(ctx) {
    ctx.save(); ctx.translate(-4.3, -0.95); // a rex with a big smile
    const green = '#58b83a';
    vinyl(ctx, blob([[-2, -1.5], [-0.6, -1.75], [0.6, -1.3], [1.55, -0.85], [1.6, -0.35], [0.2, -0.15], [-0.6, 0.3], [-1.1, 2], [-2.4, 2]]), green, { x: -2.4, y: -1.75, w: 4, h: 3.7 });
    ctx.fillStyle = '#4a0f16'; ctx.fill(blob([[1.4, -0.32], [0.1, -0.15], [-0.35, 0.25], [1.05, 0.2]]));
    vinyl(ctx, blob([[-0.6, 0.2], [0.4, 0.22], [1.3, 0.1], [1.2, 0.5], [0.2, 0.75], [-0.7, 0.8]]), shade(green, -0.1), { x: -0.7, y: 0.1, w: 2, h: 0.7, gloss: 0.3 });
    teeth(ctx, [[0.2, -0.17, 0.1, 0.24], [0.52, -0.22, 0.1, 0.26], [0.85, -0.26, 0.1, 0.26], [1.18, -0.3, 0.1, 0.26]]);
    teeth(ctx, [[0.4, 0.22, 0.08, -0.2], [0.75, 0.2, 0.08, -0.2], [1.05, 0.16, 0.08, -0.2]]);
    ctx.fillStyle = '#fff2b0'; ctx.fill(oval(-0.15, -1.05, 0.21)); ctx.fillStyle = '#170b2b'; ctx.fill(oval(-0.08, -1.05, 0.09, 0.15));
    ctx.fillStyle = shade(green, -0.35); for (const [x, y] of [[-1.5, -1.2], [-1.2, -0.6], [-1.7, 0], [-1.4, 0.7]]) ctx.fill(oval(x, y, 0.17, 0.11, 0.4)); ctx.restore();
    for (const [x, y, r] of [[4.9, -0.45, 0.62], [4.1, -0.1, 0.42]]) { vinyl(ctx, oval(x, y, r * 0.8, r), '#ffe9c4', { x: x - r, y: y - r, w: r * 2, h: r * 2 }); ctx.fillStyle = '#c98a5a'; for (const [dx, dy] of [[-0.2, -0.3], [0.25, 0], [-0.1, 0.35]]) ctx.fill(oval(x + dx * r, y + dy * r, r * 0.13)); }
  },
};

export const pirate = {
  paint(ctx, dice) {
    fade(ctx, '#0b3350', '#0f5b78', '#083047', '#04161f');
    for (let y = -19.6; y < 6; y += 0.85) { ctx.fillStyle = ['#6b3d20', '#7a4826', '#5d3319'][Math.floor(dice(0, 3))]; ctx.fillRect(-9, y, 18, 0.79); ctx.strokeStyle = 'rgb(30 12 5 / .4)'; ctx.lineWidth = 0.035; ctx.stroke(shape((p) => { p.moveTo(-6.2, y + 0.3); p.bezierCurveTo(-2, y + dice(0.1, 0.6), 2, y + dice(0.1, 0.6), 6.2, y + 0.4); })); }
    outlined(ctx, blob([[-2.05, 0.2], [2.05, 0.35], [2.2, 1.2], [1.95, 4.9], [-1.9, 4.75], [-2.2, 1.4]], 0.2), '#e8c98a', 0.08); // the map
    ctx.strokeStyle = '#a0461f'; ctx.lineWidth = 0.1; ctx.setLineDash([0.25, 0.18]); ctx.stroke(shape((p) => { p.moveTo(-1.7, 4.4); p.bezierCurveTo(-1, 3.9, -1.8, 2, -1.2, 1.5); })); ctx.setLineDash([]);
    ctx.lineWidth = 0.16; ctx.strokeStyle = '#d3222b'; ctx.stroke(shape((p) => { p.moveTo(1.35, 4.2); p.lineTo(1.75, 4.6); p.moveTo(1.75, 4.2); p.lineTo(1.35, 4.6); }));
    for (let i = 0; i < 34; i++) ball(ctx, (i % 2 ? 1 : -1) * dice(4.1, 6), dice(4.3, 5.2), 0.24, '#ffc52e', { edge: 0.04 });
    bothSides(ctx, () => { for (let y = -15; y < 0; y += 1.7) ball(ctx, 5.5, y, 0.15, '#ffcf4a', { edge: 0.03 }); });
  },
  over(ctx) {
    ctx.save(); ctx.translate(-4.55, -0.85); // the skull of the last champion
    for (const angle of [0.6, -0.6]) { ctx.save(); ctx.rotate(angle); outlined(ctx, shape((p) => p.roundRect(-1.5, 0.5, 3, 0.24, 0.12)), '#fff3d6', 0.06); ctx.restore(); }
    vinyl(ctx, blob([[-0.95, -0.4], [0, -1.2], [0.95, -0.4], [0.6, 0.4], [0.5, 0.85], [-0.5, 0.85], [-0.6, 0.4]]), '#fff3d6', { x: -0.95, y: -1.2, w: 1.9, h: 2 });
    ctx.fillStyle = '#1b0f20'; for (const x of [-0.38, 0.38]) ctx.fill(oval(x, -0.1, 0.25, 0.27)); ctx.fill(shape((p) => { p.moveTo(0, 0.15); p.lineTo(-0.11, 0.38); p.lineTo(0.11, 0.38); })); ctx.fillRect(-0.3, 0.55, 0.05, 0.25); ctx.fillRect(-0.03, 0.55, 0.05, 0.25); ctx.fillRect(0.24, 0.55, 0.05, 0.25);
    vinyl(ctx, blob([[-1.1, -0.55], [0, -1.55], [1.1, -0.55], [0, -0.75]]), '#d3222b', { x: -1.1, y: -1.55, w: 2.2, h: 1 }); ctx.restore();
    bothSides(ctx, (_, side) => { if (side < 0) return; for (let i = 0; i < 14; i++) { const t = i / 13; ball(ctx, 6 - Math.sin(t * 2.6) * 1.5, 1.1 - t * 6, 0.55 * (1 - t * 0.7), '#8a3fc2', { gloss: 0.6, edge: 0.04 }); ctx.fillStyle = '#ffb3e6'; ctx.fill(oval(5.8 - Math.sin(t * 2.6) * 1.5, 1.15 - t * 6, 0.16 * (1 - t * 0.6))); } });
    eyes(ctx, 0, -17.8, 0.42, '#ffd21f', 1.5); bolt(ctx, -5.45, -14.4, 0.5, '#ffd21f', 0.2);
  },
};
