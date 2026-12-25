/** Paintings of everything you toss besides rings, and of the cups they belong in. A cup has a back and a front, so things really fall in between. */
import { ball, blob, glow, oval, shape, star, tubeLine, vinyl } from './paint.js';

const eye = (ctx, x, y, r) => { ctx.fillStyle = 'white'; ctx.fill(oval(x, y, r)); ctx.fillStyle = '#1b1030'; ctx.fill(oval(x + r * 0.2, y + r * 0.1, r * 0.55)); ctx.fillStyle = 'white'; ctx.fill(oval(x + r * 0.05, y - r * 0.15, r * 0.2)); };

function duckling(ctx) {
  vinyl(ctx, blob([[-0.5, -0.08], [-0.2, 0.02], [0.2, -0.05], [0.42, 0.08], [0.36, 0.36], [0, 0.45], [-0.38, 0.32]]), '#ffd21f', { x: -0.5, y: -0.08, w: 0.92, h: 0.52, edge: 0.04 });
  ball(ctx, 0.12, -0.2, 0.28, '#ffdc3a', { edge: 0.04 });
  vinyl(ctx, blob([[0.34, -0.26], [0.6, -0.16], [0.34, -0.08]]), '#ff7a1a', { x: 0.34, y: -0.26, w: 0.26, h: 0.2, gloss: 0, edge: 0.03 });
  eye(ctx, 0.2, -0.27, 0.085);
  vinyl(ctx, blob([[-0.28, 0.1], [0.08, 0.08], [0.02, 0.28], [-0.2, 0.26]]), '#ffba08', { x: -0.28, y: 0.08, w: 0.36, h: 0.2, gloss: 0, edge: 0.03 });
}

function mirrorBall(ctx) {
  ball(ctx, 0, 0, 0.43, '#b9a6ff', { edge: 0.04, gloss: 0 });
  ctx.save();
  ctx.clip(oval(0, 0, 0.41));
  for (let row = -4; row <= 4; row++) for (let i = -4; i <= 4; i++) {
    const half = Math.sqrt(Math.max(0, 1 - (row / 4.6) ** 2)) * 0.41;
    ctx.fillStyle = ['#ffffff', '#ff8ae6', '#7fe9ff', '#8a6bff', '#ffe27a'][Math.abs(row * 7 + i * 3) % 5];
    ctx.fillRect(Math.sin((i / 4.6) * (Math.PI / 2)) * half - 0.04, (row / 4.6) * 0.41 - 0.035, 0.085, 0.075);
  }
  ctx.restore();
  glow(ctx, -0.14, -0.16, 0.2, 'white', 0.9);
}

function coin(ctx) {
  ball(ctx, 0, 0, 0.43, '#ffb81f', { edge: 0.045 });
  ctx.lineWidth = 0.05; ctx.strokeStyle = '#a86400'; ctx.stroke(oval(0, 0, 0.32));
  ctx.fillStyle = '#fff1a8'; ctx.fill(star(0, 0.01, 0.23)); ctx.strokeStyle = '#a86400'; ctx.lineWidth = 0.025; ctx.stroke(star(0, 0.01, 0.23));
}

function frog(ctx) {
  for (const side of [-1, 1]) vinyl(ctx, blob([[side * 0.2, 0.2], [side * 0.52, 0.12], [side * 0.5, 0.42], [side * 0.18, 0.42]]), '#2fa836', { x: side < 0 ? -0.52 : 0.18, y: 0.12, w: 0.34, h: 0.3, gloss: 0, edge: 0.03 });
  vinyl(ctx, blob([[-0.42, 0.02], [0, -0.24], [0.42, 0.02], [0.3, 0.38], [-0.3, 0.38]]), '#4fd13f', { x: -0.42, y: -0.24, w: 0.84, h: 0.62, edge: 0.04 });
  for (const x of [-0.2, 0.2]) { ball(ctx, x, -0.25, 0.16, '#4fd13f', { edge: 0.035, gloss: 0 }); eye(ctx, x, -0.26, 0.105); }
  ctx.strokeStyle = '#14501a'; ctx.lineWidth = 0.045; ctx.lineCap = 'round'; ctx.stroke(shape((p) => p.arc(0, 0, 0.23, 0.35, Math.PI - 0.35)));
  ctx.fillStyle = 'rgb(255 120 140 / .6)'; for (const x of [-0.3, 0.3]) ctx.fill(oval(x, 0.1, 0.07, 0.045));
}

function pearl(ctx) {
  glow(ctx, 0, 0, 0.6, 'rgb(190 255 250 / .8)', 0.7);
  ball(ctx, 0, 0, 0.42, '#dff3ff', { edge: 0.03 });
  ctx.fillStyle = 'rgb(255 160 230 / .35)'; ctx.fill(oval(0.1, 0.14, 0.24, 0.18, -0.5));
  ctx.fillStyle = 'white'; ctx.fill(oval(-0.15, -0.17, 0.11, 0.08, -0.6));
}

function sock(ctx) { // somebody is still looking for it
  const leg = blob([[-0.34, -0.5], [0.04, -0.52], [0.06, -0.06], [0.4, 0.08], [0.46, 0.34], [0.2, 0.46], [-0.24, 0.32], [-0.34, 0]]);
  vinyl(ctx, leg, '#ff5a6e', { x: -0.34, y: -0.52, w: 0.8, h: 0.98, edge: 0.045, gloss: 0.4 });
  ctx.save(); ctx.clip(leg); ctx.fillStyle = '#fff3d6'; for (const y of [-0.3, -0.06, 0.18]) ctx.fillRect(-0.5, y, 0.62, 0.11); ctx.fill(oval(0.42, 0.28, 0.17, 0.24)); ctx.restore();
  vinyl(ctx, shape((p) => p.roundRect(-0.38, -0.58, 0.46, 0.17, 0.06)), '#fff3d6', { x: -0.38, y: -0.58, w: 0.46, h: 0.17, gloss: 0, edge: 0.035 });
  eye(ctx, -0.17, -0.2, 0.09); eye(ctx, 0.03, -0.2, 0.09);
}

function bowlingBall(ctx) {
  ball(ctx, 0, 0, 0.45, '#3a48e0', { edge: 0.045 });
  ctx.fillStyle = 'rgb(255 255 255 / .16)'; ctx.fill(blob([[-0.3, 0.1], [0.1, 0.2], [0.34, 0.02], [0.1, 0.32], [-0.2, 0.28]]));
  ctx.fillStyle = '#0a0d3a'; for (const [x, y] of [[0.02, -0.24], [0.2, -0.2], [0.12, -0.04]]) ctx.fill(oval(x, y, 0.062)); // two eyes and a very surprised mouth
}

function banana(ctx) {
  vinyl(ctx, blob([[-0.5, -0.3], [-0.38, -0.34], [-0.16, 0], [0.18, 0.1], [0.46, -0.06], [0.52, 0.06], [0.24, 0.38], [-0.2, 0.36], [-0.46, 0.06]]), '#ffdc2e', { x: -0.5, y: -0.34, w: 1.02, h: 0.72, edge: 0.045, gloss: 0.6 });
  ctx.fillStyle = '#6b4a12'; ctx.fill(oval(-0.45, -0.34, 0.07, 0.06, 0.5)); ctx.fill(oval(0.5, -0.02, 0.05, 0.06));
  ctx.strokeStyle = 'rgb(150 100 10 / .6)'; ctx.lineWidth = 0.035; ctx.stroke(shape((p) => { p.moveTo(-0.4, -0.1); p.quadraticCurveTo(-0.1, 0.28, 0.4, 0.1); }));
  eye(ctx, -0.1, 0.13, 0.085); eye(ctx, 0.11, 0.17, 0.085);
}

function shootingStar(ctx) {
  glow(ctx, 0, 0, 0.62, 'rgb(255 220 90 / .8)', 0.7);
  const points = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.27 : 0.52; const at = -Math.PI / 2 + (i / 10) * Math.PI * 2; return [Math.cos(at) * r, Math.sin(at) * r]; });
  vinyl(ctx, blob(points, 0.35), '#ffc21a', { x: -0.5, y: -0.52, w: 1, h: 1, edge: 0.05, gloss: 0.5 });
  eye(ctx, -0.12, -0.02, 0.09); eye(ctx, 0.12, -0.02, 0.09);
  ctx.strokeStyle = '#7a3c00'; ctx.lineWidth = 0.04; ctx.lineCap = 'round'; ctx.stroke(shape((p) => p.arc(0, 0.07, 0.1, 0.25, Math.PI - 0.25)));
}

const bucketBody = [[-0.92, -1.12], [0.92, -1.12], [0.66, 0.02], [0, 0.1], [-0.66, 0.02]];
const polygon = (points) => shape((p) => { for (const [x, y] of points) p.lineTo(x, y); p.closePath(); });

export const TOSS_PARTS = {
  duckling: [[-0.62, -0.58, 1.3, 1.12], duckling, 1.15],
  mirrorball: [[-0.55, -0.55, 1.1, 1.1], mirrorBall, 1.15],
  coin: [[-0.55, -0.55, 1.1, 1.1], coin, 1.15],
  frog: [[-0.62, -0.5, 1.24, 1], frog, 1.15],
  pearl: [[-0.65, -0.65, 1.3, 1.3], pearl, 1.1],
  sock: [[-0.6, -0.65, 1.2, 1.25], sock, 1.15],
  bowling: [[-0.55, -0.55, 1.1, 1.1], bowlingBall, 1.15],
  banana: [[-0.62, -0.5, 1.28, 1], banana, 1.15],
  star: [[-0.65, -0.65, 1.3, 1.3], shootingStar, 1.1],

  'bucket-back': [[-1.1, -1.95, 2.2, 1.2], (ctx) => {
    ctx.lineWidth = 0.1; ctx.strokeStyle = '#7d1022'; ctx.stroke(shape((p) => p.ellipse(0, -1.1, 0.95, 0.72, 0, Math.PI, 0))); ctx.lineWidth = 0.055; ctx.strokeStyle = '#ffd9d0'; ctx.stroke(shape((p) => p.ellipse(0, -1.11, 0.95, 0.72, 0, Math.PI, 0)));
    ctx.fillStyle = '#5e0a1b'; ctx.fill(oval(0, -1.12, 0.92, 0.24));
  }],
  'bucket-front': [[-1.1, -1.25, 2.2, 1.5], (ctx) => {
    vinyl(ctx, polygon(bucketBody), '#ff4358', { x: -0.92, y: -1.12, w: 1.84, h: 1.2, gloss: 0.5 });
    ctx.save(); ctx.clip(polygon(bucketBody)); ctx.fillStyle = '#ffe14d'; ctx.fillRect(-1, -0.78, 2, 0.3); ctx.fillStyle = 'white'; for (const x of [-0.6, 0, 0.6]) ctx.fill(star(x, -0.63, 0.12)); ctx.restore();
    tubeLine(ctx, shape((p) => p.ellipse(0, -1.12, 0.92, 0.2, 0, 0, Math.PI)), '#ff8a94', 0.11);
  }],
  'hoop-back': [[-1.25, -2.05, 2.5, 2.1], (ctx) => { // a dance-floor backboard with a rim
    vinyl(ctx, shape((p) => p.roundRect(-1.02, -1.9, 2.04, 1.35, 0.2)), '#5b2bb5', { x: -1.02, y: -1.9, w: 2.04, h: 1.35, gloss: 0.4 });
    ctx.lineWidth = 0.07; ctx.strokeStyle = '#4de1ff'; ctx.stroke(shape((p) => p.roundRect(-0.86, -1.75, 1.72, 1.04, 0.12))); ctx.fillStyle = '#ff5fd0'; ctx.fill(star(0, -1.24, 0.36)); ctx.fillStyle = '#fff36b'; ctx.fill(star(0, -1.24, 0.17));
    tubeLine(ctx, shape((p) => p.ellipse(0, -0.75, 0.8, 0.2, 0, Math.PI, 0)), '#ff8b2b', 0.12);
  }],
  'hoop-front': [[-1.05, -0.95, 2.1, 1.15], (ctx) => {
    ctx.lineWidth = 0.045; ctx.strokeStyle = 'rgb(255 255 255 / .92)';
    for (let i = -4; i <= 4; i++) { const [a, b] = [i * 0.19, i * 0.1]; ctx.stroke(shape((p) => { p.moveTo(a, -0.6); p.quadraticCurveTo(b * 1.4, -0.25, b, 0.12); })); }
    for (const [y, r] of [[-0.42, 0.68], [-0.2, 0.55], [0.02, 0.45]]) ctx.stroke(shape((p) => p.ellipse(0, y, r, 0.1, 0, 0, Math.PI)));
    tubeLine(ctx, shape((p) => p.ellipse(0, -0.75, 0.8, 0.2, 0, 0, Math.PI)), '#ff8b2b', 0.12);
  }],
  'slot-back': [[-0.95, -1.65, 1.9, 0.8], (ctx) => { vinyl(ctx, shape((p) => p.roundRect(-0.82, -1.55, 1.64, 0.6, 0.12)), '#1a1a4a', { x: -0.82, y: -1.55, w: 1.64, h: 0.6, gloss: 0 }); ctx.fillStyle = '#050514'; ctx.fill(shape((p) => p.roundRect(-0.62, -1.46, 1.24, 0.3, 0.1))); }],
  'slot-front': [[-1.05, -1.4, 2.1, 1.65], (ctx) => { // a one-armed machine with a hungry face
    vinyl(ctx, polygon([[-0.85, -1.22], [0.85, -1.22], [0.95, 0.12], [-0.95, 0.12]]), '#2f62ff', { x: -0.95, y: -1.22, w: 1.9, h: 1.34, gloss: 0.4 });
    ctx.fillStyle = '#ffe14d'; ctx.fill(shape((p) => p.roundRect(-0.86, -1.3, 1.72, 0.2, 0.09)));
    ctx.fillStyle = '#0b0b2a'; ctx.fill(shape((p) => p.roundRect(-0.68, -0.98, 1.36, 0.46, 0.1)));
    ['#ff3b4e', '#ffe14d', '#7dff6b'].forEach((color, i) => { ctx.fillStyle = 'white'; ctx.fillRect(-0.6 + i * 0.42, -0.92, 0.36, 0.34); ctx.fillStyle = color; ctx.fill(i === 1 ? star(-0.42 + i * 0.42, -0.75, 0.15) : oval(-0.42 + i * 0.42, -0.75, 0.12)); });
    ctx.fillStyle = '#ff4fd8'; ctx.fill(shape((p) => p.roundRect(-0.5, -0.28, 1, 0.2, 0.1)));
  }],
  'pipe-back': [[-1, -1.45, 2, 0.7], (ctx) => { vinyl(ctx, oval(0, -1.1, 0.9, 0.26), '#a34a16', { x: -0.9, y: -1.36, w: 1.8, h: 0.52, gloss: 0 }); ctx.fillStyle = '#2a0e04'; ctx.fill(oval(0, -1.1, 0.76, 0.19)); }],
  'pipe-front': [[-1.05, -1.25, 2.1, 1.55], (ctx) => { // a copper funnel with rivets, overflowing with slime
    vinyl(ctx, polygon([[-0.9, -1.08], [0.9, -1.08], [0.42, -0.35], [0.42, 0.16], [-0.42, 0.16], [-0.42, -0.35]]), '#e07a35', { x: -0.9, y: -1.08, w: 1.8, h: 1.24, gloss: 0.4 });
    for (const [x, y] of [[-0.6, -0.82], [-0.2, -0.76], [0.2, -0.76], [0.6, -0.82]]) ball(ctx, x, y, 0.06, '#ffd9a0', { edge: 0.02 });
    tubeLine(ctx, shape((p) => p.ellipse(0, -1.08, 0.9, 0.2, 0, 0, Math.PI)), '#ffb066', 0.11);
    vinyl(ctx, blob([[-0.88, -1.02], [-0.5, -0.9], [-0.35, -0.95], [-0.42, -0.5], [-0.6, -0.42], [-0.68, -0.72]]), '#b6f23a', { x: -0.9, y: -1.02, w: 0.55, h: 0.6, gloss: 0.6, edge: 0.03 });
    vinyl(ctx, blob([[0.3, -0.92], [0.8, -1.02], [0.66, -0.62], [0.5, -0.68]]), '#b6f23a', { x: 0.3, y: -1.02, w: 0.5, h: 0.4, gloss: 0.6, edge: 0.03 });
  }],
  'clam-back': [[-1.15, -1.35, 2.3, 1.45], (ctx) => { // the upper shell; it turns around its lower edge
    const shell = blob([[-0.98, -0.05], [-0.95, -0.62], [-0.45, -1.12], [0, -1.22], [0.45, -1.12], [0.95, -0.62], [0.98, -0.05]]);
    vinyl(ctx, shell, '#ff7ad0', { x: -1, y: -1.22, w: 2, h: 1.2, gloss: 0.4 });
    ctx.save(); ctx.clip(shell); ctx.strokeStyle = 'rgb(140 20 100 / .5)'; ctx.lineWidth = 0.06; for (let i = -3; i <= 3; i++) ctx.stroke(shape((p) => { p.moveTo(0, 0.1); p.lineTo(i * 0.42, -1.4); })); ctx.restore();
    eye(ctx, -0.32, -0.78, 0.17); eye(ctx, 0.32, -0.78, 0.17);
  }],
  'clam-front': [[-1.15, -0.85, 2.3, 1.1], (ctx) => {
    ctx.fillStyle = '#7d1258'; ctx.fill(oval(0, -0.6, 0.94, 0.16));
    const shell = blob([[-1, -0.62], [-0.5, -0.5], [0, -0.46], [0.5, -0.5], [1, -0.62], [0.72, -0.05], [0, 0.14], [-0.72, -0.05]]);
    vinyl(ctx, shell, '#ff5fc0', { x: -1, y: -0.62, w: 2, h: 0.75, gloss: 0.3 });
    ctx.save(); ctx.clip(shell); ctx.strokeStyle = 'rgb(140 20 100 / .5)'; ctx.lineWidth = 0.06; for (let i = -3; i <= 3; i++) ctx.stroke(shape((p) => { p.moveTo(i * 0.4, -0.7); p.lineTo(i * 0.12, 0.2); })); ctx.restore();
  }],
  'washer-back': [[-1.05, -1.75, 2.1, 0.6], (ctx) => { // open at the top, like grandma's
    vinyl(ctx, shape((p) => p.roundRect(-0.94, -1.66, 1.88, 0.42, 0.14)), '#dfe9f7', { x: -0.94, y: -1.66, w: 1.88, h: 0.42, gloss: 0 });
    ctx.fillStyle = '#16324f'; ctx.fill(oval(0, -1.45, 0.76, 0.14));
  }],
  'washer-lid': [[-0.95, -0.95, 1.9, 1], (ctx) => vinyl(ctx, shape((p) => p.roundRect(-0.84, -0.86, 1.68, 0.86, 0.16)), '#b9d3f0', { x: -0.84, y: -0.86, w: 1.68, h: 0.86, gloss: 0.5 })],
  'washer-front': [[-1.1, -1.55, 2.2, 1.8], (ctx) => {
    vinyl(ctx, shape((p) => p.roundRect(-0.98, -1.42, 1.96, 1.56, 0.18)), '#f4f8ff', { x: -0.98, y: -1.42, w: 1.96, h: 1.56, gloss: 0.3 });
    ball(ctx, 0, -0.56, 0.52, '#9fb6d2', { edge: 0.05, gloss: 0 }); ball(ctx, 0, -0.56, 0.39, '#2a86d8', { edge: 0.04 });
    ctx.fillStyle = 'rgb(255 255 255 / .85)'; for (const [x, y, r] of [[-0.16, -0.42, 0.09], [0.04, -0.36, 0.12], [0.2, -0.46, 0.08]]) ctx.fill(oval(x, y, r));
    for (const x of [-0.72, -0.5]) ball(ctx, x, -1.2, 0.085, '#ff5a6e', { edge: 0.025 });
    ctx.fillStyle = '#16324f'; ctx.fill(shape((p) => p.roundRect(0.18, -1.3, 0.62, 0.2, 0.05))); ctx.fillStyle = '#7dffb0'; ctx.fillRect(0.24, -1.24, 0.3, 0.08);
  }],
  'cannon-back': [[-0.95, -1.5, 1.9, 0.6], (ctx) => { vinyl(ctx, oval(0, -1.2, 0.84, 0.24), '#6c7486', { x: -0.84, y: -1.44, w: 1.68, h: 0.48, gloss: 0 }); ctx.fillStyle = '#0b0d16'; ctx.fill(oval(0, -1.2, 0.66, 0.16)); }],
  'cannon-front': [[-1.15, -1.35, 2.3, 1.65], (ctx) => {
    vinyl(ctx, polygon([[-0.84, -1.2], [0.84, -1.2], [0.7, -0.1], [-0.7, -0.1]]), '#454c60', { x: -0.84, y: -1.2, w: 1.68, h: 1.1, gloss: 0.5 });
    for (const y of [-0.92, -0.42]) { ctx.fillStyle = '#ffc21a'; ctx.fillRect(-0.76 + (y + 1.2) * 0.1, y, 1.52 - (y + 1.2) * 0.2, 0.13); }
    tubeLine(ctx, shape((p) => p.ellipse(0, -1.2, 0.84, 0.18, 0, 0, Math.PI)), '#8c95a9', 0.12);
    for (const x of [-0.62, 0.62]) { ball(ctx, x, -0.06, 0.33, '#a5602c', { edge: 0.05, gloss: 0.3 }); ball(ctx, x, -0.06, 0.1, '#ffc21a', { edge: 0.03 }); }
    eye(ctx, -0.2, -0.66, 0.15); eye(ctx, 0.2, -0.66, 0.15);
  }],
  'gorilla-back': [[-1.35, -2.25, 2.7, 1.9], (ctx) => { // he leans back when he opens up
    for (const x of [-1.02, 1.02]) { ball(ctx, x, -1.25, 0.26, '#4a3a5c', { gloss: 0.2 }); ball(ctx, x, -1.25, 0.13, '#c79a86', { edge: 0.03, gloss: 0 }); }
    vinyl(ctx, blob([[-0.98, -0.75], [-1, -1.4], [-0.55, -2.05], [0, -2.15], [0.55, -2.05], [1, -1.4], [0.98, -0.75]]), '#4a3a5c', { x: -1, y: -2.15, w: 2, h: 1.4, gloss: 0.4 });
    vinyl(ctx, blob([[-0.72, -1.2], [-0.68, -1.66], [-0.28, -1.78], [0, -1.68], [0.28, -1.78], [0.68, -1.66], [0.72, -1.2], [0, -1.05]]), '#c79a86', { x: -0.72, y: -1.78, w: 1.44, h: 0.7, gloss: 0, edge: 0.035 });
    eye(ctx, -0.28, -1.5, 0.19); eye(ctx, 0.28, -1.5, 0.19);
    ctx.strokeStyle = '#2a1e36'; ctx.lineWidth = 0.1; ctx.lineCap = 'round'; ctx.stroke(shape((p) => { p.moveTo(-0.52, -1.82); p.lineTo(-0.12, -1.7); p.moveTo(0.52, -1.82); p.lineTo(0.12, -1.7); }));
    ctx.fillStyle = '#5c0f26'; ctx.fill(oval(0, -1.05, 0.72, 0.24)); ctx.fillStyle = 'white'; for (const x of [-0.42, -0.16, 0.16, 0.42]) ctx.fillRect(x - 0.1, -1.26, 0.2, 0.13);
  }],
  'gorilla-front': [[-1.25, -1.3, 2.5, 1.55], (ctx) => {
    vinyl(ctx, blob([[-0.92, -1.06], [-0.4, -0.9], [0, -0.86], [0.4, -0.9], [0.92, -1.06], [1, -0.4], [0.6, 0.1], [-0.6, 0.1], [-1, -0.4]]), '#c79a86', { x: -1, y: -1.06, w: 2, h: 1.16, gloss: 0.2 });
    ctx.fillStyle = 'white'; for (const x of [-0.5, 0.5]) ctx.fill(polygon([[x - 0.12, -0.93], [x + 0.12, -0.93], [x, -1.2]]));
    ctx.strokeStyle = 'rgb(80 30 40 / .55)'; ctx.lineWidth = 0.055; ctx.lineCap = 'round'; ctx.stroke(shape((p) => p.arc(0, -0.7, 0.5, 0.5, Math.PI - 0.5)));
  }],
  'moon-back': [[-1.2, -1.5, 2.4, 1.3], (ctx) => { glow(ctx, 0, -0.6, 1.2, 'rgb(200 220 255 / .6)', 0.7); ctx.fillStyle = '#4a5788'; ctx.fill(oval(0, -0.78, 0.9, 0.26)); }],
  'moon-front': [[-1.35, -1.6, 2.7, 1.85], (ctx) => { // a crescent lying on its back, sound asleep
    vinyl(ctx, shape((p) => { p.moveTo(-1.1, -1.25); p.bezierCurveTo(-1.5, 0.55, 1.5, 0.55, 1.1, -1.25); p.bezierCurveTo(0.95, -0.4, -0.95, -0.4, -1.1, -1.25); p.closePath(); }), '#dbe6ff', { x: -1.2, y: -1.25, w: 2.4, h: 1.4, gloss: 0.2 });
    ctx.fillStyle = 'rgb(120 140 200 / .45)'; for (const [x, y, r] of [[-0.72, -0.46, 0.1], [0.7, -0.4, 0.13], [0.48, -0.12, 0.07]]) ctx.fill(oval(x, y, r));
    ctx.strokeStyle = '#3a4676'; ctx.lineWidth = 0.055; ctx.lineCap = 'round'; for (const x of [-0.24, 0.24]) ctx.stroke(shape((p) => p.arc(x, -0.36, 0.1, 0.2, Math.PI - 0.2))); ctx.stroke(shape((p) => p.arc(0, -0.2, 0.09, 0.1, Math.PI - 0.1)));
  }],
  'count-on': [[-0.14, -0.14, 0.28, 0.28], (ctx) => { glow(ctx, 0, 0, 0.14, '#ffe14d'); ctx.fillStyle = '#fff6c0'; ctx.fill(oval(0, 0, 0.085)); }, 1.4],
  'count-done': [[-0.4, -0.4, 0.8, 0.8], (ctx) => { ball(ctx, 0, 0, 0.3, '#2fc65c', { edge: 0.05 }); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 0.1; ctx.strokeStyle = 'white'; ctx.stroke(shape((p) => { p.moveTo(-0.14, 0.01); p.lineTo(-0.03, 0.12); p.lineTo(0.16, -0.11); })); }, 1.5],
  'count-off': [[-0.14, -0.14, 0.28, 0.28], (ctx) => { ctx.fillStyle = 'rgb(12 6 36 / .75)'; ctx.fill(oval(0, 0, 0.1)); ctx.lineWidth = 0.025; ctx.strokeStyle = 'white'; ctx.stroke(oval(0, 0, 0.1)); }, 1.4],
};
