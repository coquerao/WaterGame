/** Cabinets that make noise by themselves: space, neon, robots, a hot rod, a storm of koi and solid gold. */
import { ball, blob, bolt, bothSides, dots, fade, flames, gear, glow, oval, outlined, rays, shape, star, stars, stripes, vinyl } from './kit.js';

export const cosmic = {
  paint(ctx, dice) {
    fade(ctx, '#0b0730', '#2a1173', '#6b1fb0', '#120a45');
    for (const [x, y, r, color] of [[-4, -17, 3, '#ff4fd8'], [4, 2, 4, '#27b7ff'], [-3, 4, 3, '#ff7a3d'], [5, -9, 3, '#7a5cff']]) glow(ctx, x, y, r, color, 0.55);
    stars(ctx, dice, 170, ['#ffffff', '#ffe9a8', '#a8e6ff'], { size: 0.24 });
    ball(ctx, 0, 6, 2.3, '#ff9d3d'); // a planet with rings, rising between the buttons
    ctx.lineWidth = 0.22; ctx.strokeStyle = '#ffe9a8'; ctx.stroke(oval(0, 4.75, 3.4, 0.5, -0.08));
    ball(ctx, 5.35, -13.2, 0.42, '#7dff9b'); ball(ctx, -5.45, -4.4, 0.36, '#ff6fae');
  },
  over(ctx) {
    ctx.save(); ctx.translate(-4.55, -1.5); ctx.rotate(0.28); // the rocket that is always about to leave
    flames(ctx, () => 0.8, { y: 1.35, high: -1.3, colors: ['#ff5a1f', '#ffd34a'], from: -0.42, to: 0.42, wide: 0.42 });
    for (const side of [-1, 1]) outlined(ctx, blob([[side * 0.4, 0.4], [side * 1, 1.4], [side * 0.35, 1.2]]), '#ff3b4e', 0.05);
    vinyl(ctx, blob([[0, -1.9], [0.6, -0.7], [0.5, 1.25], [-0.5, 1.25], [-0.6, -0.7]]), '#f1f5ff', { x: -0.6, y: -1.9, w: 1.2, h: 3.1 });
    outlined(ctx, blob([[0, -1.9], [0.44, -1.1], [-0.44, -1.1]]), '#ff3b4e', 0.04); ball(ctx, 0, -0.35, 0.33, '#38d6ff'); ctx.restore();
    ctx.save(); ctx.translate(4.7, -14.5); vinyl(ctx, oval(0, 0.1, 1.1, 0.36), '#a9b6d6', { x: -1.1, y: -0.26, w: 2.2, h: 0.7 }); ball(ctx, 0, -0.2, 0.46, '#8dffb0', { gloss: 1 }); for (const x of [-0.7, -0.25, 0.25, 0.7]) ball(ctx, x, 0.2, 0.09, '#ffe14d', { edge: 0.02 }); ctx.restore();
  },
};

export const neon = {
  paint(ctx) {
    fade(ctx, '#12062e', '#2b0f5e', '#5a1191', '#0a0420');
    ctx.save(); ctx.shadowBlur = 14; ctx.lineWidth = 0.05;
    ctx.strokeStyle = ctx.shadowColor = '#22e6ff';
    for (let i = -14; i <= 14; i++) ctx.stroke(shape((p) => { p.moveTo(i * 0.42, 0.2); p.lineTo(i * 1.3, 5.6); }));
    for (let i = 0; i < 9; i++) ctx.stroke(shape((p) => { const y = 0.2 + (i / 8) ** 1.7 * 5.2; p.moveTo(-9.8, y); p.lineTo(9.8, y); }));
    ctx.strokeStyle = ctx.shadowColor = '#ff3ddb'; ctx.lineWidth = 0.12;
    ctx.stroke(shape((p) => { for (const [x, y] of [[-6, -15.8], [-5.5, -17.9], [-3.4, -17.9], [-3, -16.05], [3, -16.05], [3.4, -17.9], [5.5, -17.9], [6, -15.8]]) p.lineTo(x, y); }));
    bothSides(ctx, () => { for (let y = -14.4; y < 0; y += 2.4) ctx.stroke(shape((p) => { p.moveTo(5.9, y); p.lineTo(5.25, y + 0.7); p.lineTo(5.9, y + 1.4); })); });
    ctx.restore();
    dots(ctx, 'rgb(255 61 219 / .5)', { from: 0.1, to: 2.4, size: 0.12 });
  },
  over(ctx) {
    ctx.save(); ctx.shadowBlur = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; // neon tubes: a palm and a cocktail
    const tube = (color, wide, draw) => { ctx.strokeStyle = ctx.shadowColor = color; ctx.lineWidth = wide; ctx.stroke(shape(draw)); ctx.strokeStyle = 'white'; ctx.lineWidth = wide * 0.3; ctx.stroke(shape(draw)); };
    tube('#ff8a2b', 0.13, (p) => { p.moveTo(-4.6, 0.1); p.quadraticCurveTo(-5, -1.4, -4.4, -2.9); });
    for (const [x, y] of [[-3.3, -2.5], [-3.6, -3.5], [-5.3, -3.6], [-5.6, -2.6]]) tube('#3dff9b', 0.12, (p) => { p.moveTo(-4.4, -2.9); p.quadraticCurveTo((x - 4.4) / 2, y - 0.9, x, y); });
    tube('#22e6ff', 0.12, (p) => { p.moveTo(3.7, -2.4); p.lineTo(5.6, -2.4); p.lineTo(4.65, -1.2); p.closePath(); p.moveTo(4.65, -1.2); p.lineTo(4.65, -0.2); p.moveTo(4.1, -0.15); p.lineTo(5.2, -0.15); });
    tube('#ff3ddb', 0.1, (p) => { p.moveTo(4.9, -1.9); p.lineTo(5.5, -3.2); }); tube('#ffe14d', 0.1, (p) => p.arc(4.4, -2.6, 0.24, 0, 6.3)); ctx.restore();
  },
};

export const robot = {
  paint(ctx, dice) {
    fade(ctx, '#9fb0c4', '#5d6f88', '#34435a', '#1b2536');
    for (let y = -20.3; y < 5; y += 2.3) for (let x = -8.4; x < 8.4; x += 2.4) { ctx.fillStyle = `rgb(255 255 255 / ${dice(0.02, 0.12)})`; ctx.fill(shape((p) => p.roundRect(x + 0.04, y + 0.04, 2.32, 2.22, 0.12))); ctx.strokeStyle = 'rgb(10 18 30 / .55)'; ctx.lineWidth = 0.05; ctx.stroke(shape((p) => p.roundRect(x + 0.04, y + 0.04, 2.32, 2.22, 0.12))); for (const [dx, dy] of [[0.25, 0.25], [2.15, 0.25], [0.25, 2.05], [2.15, 2.05]]) ball(ctx, x + dx, y + dy, 0.075, '#dfe7f2', { edge: 0.02 }); }
    for (let x = -9.8; x < 9.8; x += 0.7) { ctx.fillStyle = Math.round(x / 0.7) % 2 ? '#ffc21f' : '#1a1a22'; for (const y of [0.28, 4.72]) ctx.fill(shape((p) => { p.moveTo(x, y); p.lineTo(x + 0.7, y); p.lineTo(x + 0.45, y + 0.42); p.lineTo(x - 0.25, y + 0.42); })); }
    gear(ctx, -1.8, 4.1, 0.62, '#ffb52b'); gear(ctx, 1.85, 4.15, 0.5, '#ff6a3d', 8); gear(ctx, 1.95, 1.5, 0.38, '#7de0ff', 8); gear(ctx, -1.95, 1.5, 0.34, '#ffb52b', 8);
  },
  over(ctx) {
    ctx.save(); ctx.translate(4.6, -1); // a robot hanging on to the frame
    ctx.strokeStyle = '#1a2436'; ctx.lineWidth = 0.1; ctx.stroke(shape((p) => { p.moveTo(0, -1.2); p.lineTo(0, -1.9); })); ball(ctx, 0, -2, 0.2, '#ff3b4e');
    vinyl(ctx, shape((p) => p.roundRect(-1.05, -1.25, 2.1, 1.7, 0.4)), '#c9d6e8', { x: -1.05, y: -1.25, w: 2.1, h: 1.7 });
    outlined(ctx, shape((p) => p.roundRect(-0.82, -0.98, 1.64, 0.72, 0.3)), '#0d1626', 0.04);
    for (const x of [-0.38, 0.38]) { glow(ctx, x, -0.62, 0.5, '#38f0ff', 0.7); ctx.fillStyle = '#a8fbff'; ctx.fill(oval(x, -0.62, 0.19)); }
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#5b6b84' : '#2b3850'; ctx.fillRect(-0.5 + i * 0.2, 0, 0.18, 0.25); }
    vinyl(ctx, shape((p) => p.roundRect(-0.8, 0.52, 1.6, 1.4, 0.3)), '#ff8b2b', { x: -0.8, y: 0.52, w: 1.6, h: 1.4 }); ctx.restore();
    gear(ctx, -5, -0.4, 0.95, '#ffb52b', 11); gear(ctx, -4, -1.05, 0.55, '#9fb0c4', 8); gear(ctx, -5.2, -14.8, 0.75, '#7de0ff', 10);
  },
};

export const hotrod = {
  paint(ctx, dice) {
    fade(ctx, '#111118', '#1c1c2a', '#0b0b12');
    for (let row = 0; row < 3; row++) for (let i = -14; i < 15; i++) { ctx.fillStyle = (row + i) % 2 ? '#f4f4f8' : '#101018'; ctx.fillRect(i * 0.7, 3.75 + row * 0.55, 0.7, 0.55); }
    flames(ctx, dice, { y: 2.4, high: 2.3, colors: ['#d3120f', '#ff6a13', '#ffc52e'], wide: 1.15, deep: 0.5 });
    ctx.fillStyle = '#d3120f'; ctx.fillRect(-9.8, 2.3, 19.6, 1.4); stripes(ctx, ['#ffc52e', '#ffffff'], (p) => { p.moveTo(-9.8, 3.55); p.lineTo(9.8, 3.55); }, 0.13);
    bothSides(ctx, () => { ctx.save(); ctx.rotate(-Math.PI / 2); flames(ctx, dice, { y: 5.95, high: 0.95, colors: ['#ff4a12', '#ffb52b'], from: 0, to: 15.5, wide: 1.4 }); ctx.restore(); });
    flames(ctx, dice, { y: -15.75, high: 2, colors: ['#d3120f', '#ff8a1a', '#ffd34a'], wide: 1 });
  },
  over(ctx) {
    for (const [x, y, flip] of [[-4.6, -0.2, 1], [4.6, -0.2, -1]]) { // exhaust pipes and an eight ball
      ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
      for (const i of [0, 1, 2]) vinyl(ctx, blob([[-1.4, 0.9 - i * 0.45], [-0.2, 0.7 - i * 0.55], [0.5, -0.1 - i * 0.6], [0.95, 0.05 - i * 0.6], [0.2, 1.05 - i * 0.55], [-1.4, 1.3 - i * 0.45]]), '#cfd8e6', { x: -1.4, y: -0.8 - i * 0.4, w: 2.4, h: 1.9 }); ctx.restore();
    }
    ball(ctx, -4.95, -2, 0.75, '#1a1a22'); ctx.fillStyle = 'white'; ctx.fill(oval(-4.95, -2, 0.36)); ctx.lineWidth = 0.09; ctx.strokeStyle = '#1a1a22'; ctx.stroke(oval(-4.95, -2.13, 0.1)); ctx.stroke(oval(-4.95, -1.87, 0.13));
    for (const [x, c] of [[4.6, '#ff3b4e'], [5.2, '#ffffff']]) { ctx.save(); ctx.translate(x, -1.6 - (x - 4.6)); ctx.rotate(0.3); vinyl(ctx, shape((p) => p.roundRect(-0.42, -0.42, 0.84, 0.84, 0.16)), c, { x: -0.42, y: -0.42, w: 0.84, h: 0.84 }); ctx.fillStyle = c === '#ffffff' ? '#1a1a22' : 'white'; for (const [dx, dy] of [[-0.2, -0.2], [0.2, 0.2], [0, 0]]) ctx.fill(oval(dx, dy, 0.08)); ctx.restore(); }
  },
};

export const koi = {
  paint(ctx) {
    fade(ctx, '#fff1d6', '#ffd9a8', '#3aa0c9', '#0c3f73');
    rays(ctx, 0, -13, ['rgb(226 48 48 / .55)', 'transparent'], { count: 32 });
    for (let row = 0; row < 8; row++) for (let i = -9; i < 10; i++) for (const [r, color] of [[0.72, '#f5fbff'], [0.6, '#0f5b9c'], [0.44, '#f5fbff'], [0.3, '#1c7ac2']]) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(i * 1.4 + (row % 2) * 0.7, 1.1 + row * 0.62, r, Math.PI, 0); ctx.fill(); }
  },
  over(ctx) {
    for (const [x, y, flip, body] of [[4.55, -1.5, 1, '#ff5a2b'], [-4.6, -1.1, -1, '#ffffff']]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.rotate(-0.5);
      vinyl(ctx, blob([[0.8, 1.2], [1.5, 1.6], [1.25, 2.3], [0.55, 1.75], [0, 2.2], [0.1, 1.4]]), body, { x: 0, y: 1.2, w: 1.5, h: 1.1, gloss: 0.2 });
      vinyl(ctx, blob([[-0.6, -1.5], [0.1, -1.75], [0.65, -0.9], [0.75, 0.3], [0.5, 1.4], [0.1, 1.2], [-0.5, 0.2], [-0.85, -0.8]]), body, { x: -0.85, y: -1.75, w: 1.6, h: 3.1 });
      ctx.fillStyle = body === '#ffffff' ? '#ff4a2b' : '#fff6ea'; for (const [px, py, r] of [[-0.1, -0.9, 0.36], [0.25, 0.1, 0.3], [0.35, 0.85, 0.2]]) ctx.fill(oval(px, py, r, r * 0.75, 0.6));
      ctx.fillStyle = '#170b2b'; ctx.fill(oval(-0.42, -1.2, 0.1)); ctx.strokeStyle = '#170b2b'; ctx.lineWidth = 0.05; ctx.stroke(shape((p) => { p.moveTo(-0.6, -1.45); p.quadraticCurveTo(-1.1, -1.6, -1.15, -1.2); })); ctx.restore();
    }
    bolt(ctx, 4.9, -14.3, 0.75, '#ffd21f', 0.25); bolt(ctx, -5.1, -14.1, 0.6, '#ffd21f', -0.2);
  },
};

export const gold = {
  paint(ctx, dice) {
    fade(ctx, '#fff2b0', '#ffc52e', '#d98d0f', '#8a4f06');
    rays(ctx, 0, 1, ['rgb(255 255 255 / .28)', 'transparent'], { count: 40 });
    ctx.strokeStyle = '#8a4f06'; ctx.lineWidth = 0.07;
    bothSides(ctx, () => { for (let y = -14.6; y < 0; y += 1.6) ctx.stroke(shape((p) => { p.moveTo(5.3, y); p.bezierCurveTo(6.2, y + 0.2, 6, y + 1.2, 5.5, y + 1); p.bezierCurveTo(5.2, y + 0.8, 5.6, y + 0.5, 5.7, y + 0.8); })); for (const [x, y] of [[1.7, 1.4], [5.2, 0.7], [1.75, 4.6], [5.2, 4.7]]) ctx.stroke(shape((p) => { p.arc(x, y, 0.42, 0, 5); p.arc(x + 0.1, y + 0.05, 0.2, 5, 1, true); })); });
    stars(ctx, dice, 60, ['#ffffff', '#fff6cf'], { size: 0.3 });
    for (const [x, y, c] of [[-1.9, 3, '#e0243b'], [1.9, 3, '#27b7ff'], [0, 4.6, '#35d15f'], [-5.4, 2.6, '#8b5cf6'], [5.4, 2.6, '#8b5cf6']]) ball(ctx, x, y, 0.27, c);
  },
  over(ctx) {
    ctx.save(); ctx.translate(-4.5, -1.2); ctx.rotate(-0.12); // the crown of the champion
    vinyl(ctx, shape((p) => { for (const [x, y] of [[-1.15, 0.8], [-1.35, -0.8], [-0.6, 0], [0, -1.25], [0.6, 0], [1.35, -0.8], [1.15, 0.8]]) p.lineTo(x, y); p.closePath(); }), '#ffd23a', { x: -1.35, y: -1.25, w: 2.7, h: 2.1 });
    for (const [x, y, r, c] of [[-1.35, -0.85, 0.2, '#ff3b6a'], [0, -1.32, 0.24, '#38d6ff'], [1.35, -0.85, 0.2, '#ff3b6a'], [-0.6, 0.48, 0.17, '#35d15f'], [0, 0.48, 0.2, '#ff3b4e'], [0.6, 0.48, 0.17, '#35d15f']]) ball(ctx, x, y, r, c); ctx.restore();
    for (const [x, y, r] of [[4.9, -0.7, 0.7], [4.1, -0.25, 0.5], [5, -14.7, 0.5]]) { ball(ctx, x, y, r, '#ffcf2e'); ctx.fillStyle = '#b06a00'; ctx.fill(star(x, y, r * 0.6)); }
  },
};
