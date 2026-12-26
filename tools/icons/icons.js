/** Ideas for the app icon, painted with the characters of the game. Each one fills a square of 10 x 10 units; y points down. */
import { friendOf } from '../../src/content/friends.js';
import { drawCritter } from '../../src/view/critters.js';
import { ball, blob, glow, oval, shape, star, tubeLine, vinyl } from '../../src/view/paint.js';
import { shade } from '../../src/view/colors.js';
import { TOSS_PARTS } from '../../src/view/toss-parts.js';

const INK = '#1b1030';
const TURN = Math.PI * 2;

function sky(ctx, inner, outer, ray, { x = 5, y = 5.4, rays = 14 } = {}) {
  const paint = ctx.createRadialGradient(x, y, 0.5, x, y, 8);
  paint.addColorStop(0, inner); paint.addColorStop(1, outer);
  ctx.fillStyle = paint; ctx.fillRect(0, 0, 10, 10);
  ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = ray;
  for (let i = 0; i < rays; i++) { const at = (i / rays) * TURN; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 12, at, at + TURN / rays / 2); ctx.fill(); }
  ctx.restore();
}

function duck(ctx, id, x, y, size, mood = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size); drawCritter(ctx, friendOf(id), mood); ctx.restore();
}

function part(ctx, name, x, y, size, angle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(size, size); TOSS_PARTS[name][1](ctx); ctx.restore();
}

/** One half of a ring lying in the water: draw the back, then whoever sits in it, then the front. */
function halfRing(ctx, x, y, rx, ry, width, color, isFront) {
  const arc = (from, to) => shape((p) => p.ellipse(x, y, rx, ry, 0, from, to));
  tubeLine(ctx, isFront ? arc(-0.06, Math.PI + 0.06) : arc(Math.PI - 0.02, TURN + 0.02), color, width);
  if (!isFront) return;
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgb(255 255 255 / .85)'; ctx.lineWidth = width * 0.16;
  ctx.stroke(shape((p) => p.ellipse(x, y - width * 0.26, rx, ry, 0, Math.PI * 0.62, Math.PI * 0.86)));
}

function sea(ctx, y, light, deep) {
  const wave = shape((p) => { p.moveTo(-1, y); for (let i = 0; i < 4; i++) p.bezierCurveTo(i * 3 + 0.2, y - 0.9, i * 3 + 1, y + 0.8, i * 3 + 2, y); p.lineTo(12, 11); p.lineTo(-1, 11); p.closePath(); });
  const paint = ctx.createLinearGradient(0, y, 0, 10); paint.addColorStop(0, light); paint.addColorStop(1, deep);
  ctx.fillStyle = paint; ctx.fill(wave); ctx.lineWidth = 0.22; ctx.strokeStyle = 'rgb(255 255 255 / .8)'; ctx.stroke(wave);
}

const drops = (ctx, list, color = '#c9f6ff') => { for (const [x, y, r] of list) ball(ctx, x, y, r, color, { edge: 0.05 }); };

/** A ring seen from the front, screaming with its hole. */
function face(ctx, x, y, r, color) {
  const width = r * 0.62;
  ctx.fillStyle = '#5c0f26'; ctx.fill(oval(x, y, r * 0.8));
  ctx.save(); ctx.clip(oval(x, y, r * 0.75)); ctx.fillStyle = '#ff6f91'; ctx.fill(oval(x, y + r * 0.62, r * 0.46, r * 0.36)); ctx.restore();
  ctx.lineWidth = width * 1.16; ctx.strokeStyle = shade(color, -0.72); ctx.stroke(oval(x, y, r));
  for (let i = 0; i < 16; i++) { ctx.lineWidth = width * (1 - i / 16); ctx.strokeStyle = shade(color, -0.36 + (i / 16) * 0.72); ctx.stroke(oval(x - i * 0.012 * r, y - i * 0.017 * r, r)); }
  ctx.lineCap = 'round'; ctx.lineWidth = width * 0.2; ctx.strokeStyle = 'rgb(255 255 255 / .9)'; ctx.stroke(shape((p) => p.arc(x, y, r * 1.12, Math.PI * 1.06, Math.PI * 1.26)));
}

const eye = (ctx, x, y, r, dx = 0, dy = 0) => { ctx.fillStyle = INK; ctx.fill(oval(x, y, r * 1.12)); ctx.fillStyle = 'white'; ctx.fill(oval(x, y, r)); ctx.fillStyle = INK; ctx.fill(oval(x + dx * r, y + dy * r, r * 0.48)); ctx.fillStyle = 'white'; ctx.fill(oval(x + dx * r - r * 0.18, y + dy * r - r * 0.2, r * 0.16)); };

function flames(ctx, color, high) {
  const fire = shape((p) => { p.moveTo(-0.5, 10.5); for (let i = 0; i < 7; i++) { const x = i * 1.7 - 0.5; const top = 10 - high * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.1 + high))); p.bezierCurveTo(x, 8.4, x + 0.1, top + 1.4, x + 0.95, top); p.bezierCurveTo(x + 0.8, top + 1.7, x + 1.7, 8.2, x + 1.7, 9); } p.lineTo(12, 10.5); p.closePath(); });
  ctx.fillStyle = color; ctx.fill(fire);
}

const neon = (ctx, path, color, width = 0.3) => { ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, a] of [[5, 0.09], [3.4, 0.14], [2.2, 0.28], [1.2, 1]]) { ctx.globalAlpha = a; ctx.lineWidth = width * w; ctx.strokeStyle = color; ctx.stroke(path); } ctx.globalAlpha = 1; ctx.lineWidth = width * 0.45; ctx.strokeStyle = 'white'; ctx.stroke(path); };

export const ICONS = {
  'Bill on duty'(ctx) {
    sky(ctx, '#7ff5ee', '#0c78c9', '#ffffff');
    halfRing(ctx, 5, 7.6, 3.7, 1.15, 1.15, '#ff3b4e', false);
    duck(ctx, 'bill', 4.75, 6.1, 3.5, { mouth: 1, glance: 0.2 });
    halfRing(ctx, 5, 7.6, 3.7, 1.15, 1.15, '#ff3b4e', true);
    sea(ctx, 9.1, '#35d4ee', '#0a5fae');
    drops(ctx, [[1.1, 6, 0.3], [9.1, 5.4, 0.36], [8.7, 3.6, 0.2], [1, 3.9, 0.18]]);
  },
  'Screaming ring'(ctx) {
    sky(ctx, '#ffe45a', '#ff8a00', '#fff7c0');
    face(ctx, 5, 5.9, 2.75, '#ff2f4b');
    eye(ctx, 3.72, 3.35, 1.12, 0.3, 0.18); eye(ctx, 6.28, 3.35, 1.12, -0.3, 0.18);
    drops(ctx, [[1.1, 1.5, 0.42], [8.9, 1.3, 0.32], [9.2, 8.7, 0.42], [0.9, 8.6, 0.3]], '#7fe6ff');
  },
  'The big button'(ctx) {
    sky(ctx, '#ff66b5', '#6b1fd0', '#ffd0ee');
    ctx.fillStyle = 'rgb(20 4 50 / .45)'; ctx.fill(oval(5, 6.6, 4, 2.9));
    vinyl(ctx, oval(5, 6, 4.05, 3.15), '#dfe8f7', { x: 0.95, y: 2.85, w: 8.1, h: 6.3, gloss: 0, edge: 0.16 });
    vinyl(ctx, oval(5, 5.85, 3.3, 2.5), '#5a6482', { x: 1.7, y: 3.35, w: 6.6, h: 5, gloss: 0, edge: 0.1 });
    const dome = shape((p) => { p.moveTo(1.95, 5.9); p.bezierCurveTo(1.95, 1.1, 8.05, 1.1, 8.05, 5.9); p.bezierCurveTo(8.05, 8.4, 1.95, 8.4, 1.95, 5.9); });
    vinyl(ctx, dome, '#ff2f43', { x: 1.95, y: 2.2, w: 6.1, h: 5.7, gloss: 1, edge: 0.16 });
    eye(ctx, 4, 5.4, 0.72, 0.28, -0.1); eye(ctx, 6, 5.4, 0.72, -0.28, -0.1);
    ctx.lineCap = 'round'; ctx.lineWidth = 0.26; ctx.strokeStyle = '#7a0a1c'; ctx.stroke(shape((p) => p.arc(5, 6.1, 0.8, 0.35, Math.PI - 0.35)));
    drops(ctx, [[1.1, 3, 0.45], [2.1, 1.5, 0.3], [8.8, 2.7, 0.42], [7.8, 1.2, 0.28], [5.1, 0.95, 0.36]], '#7fe6ff');
  },
  'Feed the gorilla'(ctx) {
    sky(ctx, '#c9f25a', '#12834a', '#f4ffb8');
    ctx.save(); ctx.translate(5, 8.5); ctx.scale(3.55, 3.55); TOSS_PARTS['gorilla-back'][1](ctx); ctx.restore();
    part(ctx, 'banana', 5.1, 4.75, 3.9, -0.5);
    ctx.save(); ctx.translate(5, 8.9); ctx.scale(3.55, 3.55); TOSS_PARTS['gorilla-front'][1](ctx); ctx.restore();
  },
  'Saturday Night Feather'(ctx) {
    sky(ctx, '#ff7ad9', '#3a0f8a', '#ffe14d', { rays: 18 });
    for (const [x, y, r] of [[1.2, 1.4, 0.45], [8.9, 1.6, 0.36], [9, 6, 0.3], [0.9, 5.4, 0.28]]) { ctx.fillStyle = '#fff6b0'; ctx.fill(star(x, y, r, r * 0.25, 4)); }
    duck(ctx, 'disco', 4.75, 7.4, 3.55, { mouth: 1 });
  },
  'Hot Bill'(ctx) {
    sky(ctx, '#ff4a2e', '#24040c', '#ffb02e', { rays: 16 });
    flames(ctx, '#ff7a1a', 6.4); flames(ctx, '#ffc61f', 4.4);
    halfRing(ctx, 5, 8, 3.75, 1.1, 1.1, '#20c4ff', false);
    duck(ctx, 'pirate', 4.7, 6.7, 3.45, { mouth: 0.6, glance: 0.5 });
    halfRing(ctx, 5, 8, 3.75, 1.1, 1.1, '#20c4ff', true);
  },
  'Neon squeak'(ctx) {
    const paint = ctx.createRadialGradient(5, 5, 0.5, 5, 5, 7.4); paint.addColorStop(0, '#2b0f5e'); paint.addColorStop(1, '#07021a'); ctx.fillStyle = paint; ctx.fillRect(0, 0, 10, 10);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ff3ddb'; ctx.lineWidth = 0.05; for (let i = 0; i < 11; i++) { ctx.stroke(shape((p) => { p.moveTo(5, 6.4); p.lineTo(i * 3 - 10, 10.2); })); } for (const y of [6.9, 7.4, 8.1, 9.1]) ctx.stroke(shape((p) => { p.moveTo(0, y); p.lineTo(10, y); })); ctx.globalAlpha = 1;
    neon(ctx, shape((p) => { p.moveTo(8.55, 4.2); p.quadraticCurveTo(7.3, 3.55, 6.8, 3.6); p.bezierCurveTo(6.6, 1.2, 3.1, 1.2, 3.05, 3.8); p.bezierCurveTo(3.05, 5, 4, 5.4, 3.4, 5.6); p.bezierCurveTo(2.5, 5.8, 1.6, 5.6, 0.95, 4.9); p.bezierCurveTo(1, 7.6, 2.6, 8.7, 5, 8.7); p.bezierCurveTo(8, 8.7, 8.7, 6.6, 7, 5.5); p.quadraticCurveTo(6.6, 5.2, 6.8, 4.85); p.lineTo(8.55, 4.2); }), '#ffe14d');
    neon(ctx, oval(5.35, 3.15, 0.36), '#22e6ff', 0.24);
    neon(ctx, shape((p) => p.ellipse(4.95, 6.9, 4.05, 1.05, -0.12, 0.35, Math.PI * 1.02)), '#ff3ddb', 0.36);
  },
  'The whole family'(ctx) {
    sky(ctx, '#ffd98a', '#e2387f', '#fff3c9');
    duck(ctx, 'wizard', 2.6, 4.5, 2.15, { glance: 0.5 }); duck(ctx, 'viking', 7.3, 4.6, 2.15, { glance: -0.6 });
    duck(ctx, 'punk', 1.7, 7.7, 2.25, { glance: 0.6 }); duck(ctx, 'party', 8, 7.8, 2.2, { glance: -0.6 });
    duck(ctx, 'bill', 4.75, 7.5, 2.95, { mouth: 1, glance: 0 });
  },
  'His Moistness'(ctx) {
    sky(ctx, '#a45cff', '#2a0a66', '#ffd76b', { rays: 20 });
    glow(ctx, 5, 5, 5, 'rgb(255 215 110 / .8)', 0.7);
    duck(ctx, 'solid', 4.75, 7.3, 3.5, { mouth: 0.5, glance: 0.2 });
  },
};
