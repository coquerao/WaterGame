/**
 * The crazy life behind the pegs: speedboats, lasers, pixel squadrons, slime and lava. Nothing here can be touched; it is only there for the show.
 * Every world has a list of acts. An act draws itself from the time, the beat and how wild the game is (0..1).
 */
import { blob, glow, oval, shape, star, vinyl } from './paint.js';
import { rainbow, rgb } from './colors.js';

const around = (value, size) => ((value % size) + size) % size;
/** Runs from one side to the other, again and again. @returns x from -span to span */
const cross = (seconds, speed, shift, span = 7.5) => around(seconds * speed + shift, span * 2) - span;

export const ACTOR_PARTS = {
  'act-sub': [[-1.4, -1.1, 2.9, 1.9], (ctx) => { // a wind-up submarine
    vinyl(ctx, oval(0, 0.05, 1.2, 0.58), '#ffcf1f', { x: -1.2, y: -0.53, w: 2.4, h: 1.16 });
    vinyl(ctx, shape((p) => p.roundRect(-0.35, -0.86, 0.75, 0.5, 0.15)), '#ff5a3a', { x: -0.35, y: -0.86, w: 0.75, h: 0.5 });
    for (const x of [-0.45, 0.15, 0.7]) { ctx.fillStyle = '#7a3a00'; ctx.fill(oval(x, 0, 0.23)); ctx.fillStyle = '#a5f2ff'; ctx.fill(oval(x, 0, 0.16)); }
    ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 0.1; ctx.stroke(shape((p) => { p.moveTo(0.1, -0.86); p.lineTo(0.1, -1.05); p.lineTo(0.35, -1.05); }));
  }, 0.75],
  'act-boat': [[-1.3, -0.9, 2.7, 1.5], (ctx) => { // a speedboat on its way to somewhere better
    vinyl(ctx, blob([[-1.15, -0.05], [0.4, -0.15], [1.25, -0.3], [0.8, 0.42], [-0.95, 0.42]], 0.3), '#ff3b5c', { x: -1.15, y: -0.3, w: 2.4, h: 0.72 });
    ctx.fillStyle = 'white'; ctx.fillRect(-1, 0.12, 1.9, 0.1); vinyl(ctx, blob([[-0.35, -0.12], [0.05, -0.6], [0.35, -0.6], [0.45, -0.16]], 0.2), '#a5f2ff', { x: -0.35, y: -0.6, w: 0.8, h: 0.45 });
    ctx.fillStyle = '#ffe14d'; ctx.fill(star(-0.7, 0.16, 0.2));
  }, 0.75],
  'act-pixel-duck': [[-0.75, -0.65, 1.5, 1.3], (ctx) => { // duck squadron
    ctx.fillStyle = 'white';
    ['..111....', '.11.1....', '11111....', '..111..11', '.11111111', '.11111111', '..111111.', '...1..1..'].forEach((row, y) => [...row].forEach((pixel, x) => { if (pixel === '1') ctx.fillRect(-0.68 + x * 0.151, -0.6 + y * 0.15, 0.155, 0.155); }));
  }, 0.7],
  'act-pixel-fish': [[-0.75, -0.65, 1.5, 1.3], (ctx) => {
    ctx.fillStyle = 'white';
    ['...11....', '..1111..1', '.1111111.', '11.111111', '111111111', '.1111111.', '..1111..1', '...11....'].forEach((row, y) => [...row].forEach((pixel, x) => { if (pixel === '1') ctx.fillRect(-0.68 + x * 0.151, -0.6 + y * 0.15, 0.155, 0.155); }));
  }, 0.7],
  'act-bar': [[-0.4, -0.5, 0.8, 1], (ctx) => { const paint = ctx.createLinearGradient(0, -0.5, 0, 0.5); paint.addColorStop(0, '#ffffff'); paint.addColorStop(1, 'rgb(255 255 255 / .35)'); ctx.fillStyle = paint; ctx.fillRect(-0.36, -0.5, 0.72, 1); }, 0.4],
  'act-beam': [[-0.6, -4, 1.2, 8], (ctx) => { const paint = ctx.createLinearGradient(-0.6, 0, 0.6, 0); for (const [at, a] of [[0, 0], [0.42, 0.5], [0.5, 1], [0.58, 0.5], [1, 0]]) paint.addColorStop(at, `rgb(255 255 255 / ${a})`); ctx.fillStyle = paint; ctx.fillRect(-0.6, -4, 1.2, 8); }, 0.35],
  'act-slime': [[-0.95, -0.8, 1.9, 1.6], (ctx) => { vinyl(ctx, blob([[-0.8, 0.4], [-0.62, -0.3], [0, -0.68], [0.62, -0.3], [0.8, 0.4], [0, 0.62]]), '#b6f23a', { x: -0.8, y: -0.68, w: 1.6, h: 1.3 }); ctx.fillStyle = 'white'; for (const x of [-0.24, 0.24]) ctx.fill(oval(x, -0.1, 0.17, 0.21)); ctx.fillStyle = '#1b3a10'; for (const x of [-0.2, 0.28]) ctx.fill(oval(x, -0.06, 0.08)); ctx.lineWidth = 0.06; ctx.strokeStyle = '#1b3a10'; ctx.stroke(shape((p) => p.arc(0, 0.12, 0.2, 0.2, Math.PI - 0.2))); }, 0.75],
  'act-rock': [[-0.6, -0.6, 1.2, 1.2], (ctx) => { glow(ctx, 0, 0, 0.6, 'rgb(255 140 30 / .9)'); vinyl(ctx, blob([[-0.34, 0], [-0.18, -0.32], [0.2, -0.3], [0.36, 0.04], [0.14, 0.33], [-0.22, 0.28]]), '#8a2a12', { x: -0.36, y: -0.33, w: 0.72, h: 0.66, gloss: 0 }); ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 0.07; ctx.stroke(shape((p) => { p.moveTo(-0.2, -0.1); p.lineTo(0.02, 0.05); p.lineTo(0.2, -0.08); })); }, 0.8],
  'act-squid': [[-1.3, -1.7, 2.6, 3.6], (ctx) => { vinyl(ctx, blob([[0, -1.55], [0.85, -0.5], [0.55, 0.35], [-0.55, 0.35], [-0.85, -0.5]]), '#ff5a7a', { x: -0.85, y: -1.55, w: 1.7, h: 1.9 }); ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.lineWidth = 0.22; ctx.strokeStyle = '#d8335a'; ctx.stroke(shape((p) => { p.moveTo(i * 0.22, 0.3); p.quadraticCurveTo(i * 0.5, 0.9, i * 0.3, 1.6); })); } ctx.fillStyle = 'white'; for (const x of [-0.27, 0.27]) ctx.fill(oval(x, -0.1, 0.2)); ctx.fillStyle = '#1b1030'; for (const x of [-0.22, 0.32]) ctx.fill(oval(x, -0.08, 0.1)); }, 0.7],
};

const PARTY = ['#ff4fd8', '#38e8ff', '#ffe14d', '#7dff6b'].map(rgb);

const ACTS = {
  bathtub(stamps, sparks, { seconds, beat, wild }) {
    const speed = 2.6 + wild * 5;
    const subX = -cross(seconds, speed * 0.7, 3);
    stamps.add('act-sub', subX, 11.8 + Math.sin(seconds * 2) * 0.4, { scale: 0.9, scaleX: -0.9, angle: Math.sin(seconds * 2) * 0.12, alpha: 0.92 });
    const boatX = cross(seconds, speed * 1.6, 0, 9);
    stamps.add('act-boat', boatX, 13.7 + Math.sin(seconds * 9) * 0.12, { scale: 0.85 + beat * 0.05, angle: 0.12 + Math.sin(seconds * 9) * 0.05, alpha: 0.95 });
    for (let i = 0; i < 5; i++) sparks.flash('foam', boatX - 1.2 - i * 0.55, 13.4 + Math.sin(seconds * 20 + i) * 0.14, 0.55 + i * 0.1, [1, 1, 1], { alpha: 0.55 - i * 0.09 });
    for (let i = 0; i < 4; i++) stamps.add('fish', cross(seconds, 2.2 + wild * 3, i * 0.95), 9.6 + Math.sin(seconds * 3 + i) * 0.5, { scale: 0.42, angle: Math.sin(seconds * 9 + i) * 0.14, tint: PARTY[i], alpha: 0.85 });
  },

  disco(stamps, sparks, { seconds, beat, wild }) {
    for (let i = 0; i < 6; i++) { // lasers from the mirror ball
      const angle = Math.sin(seconds * (0.7 + wild) + i * 1.05) * 1.25;
      stamps.add('act-beam', Math.sin(angle) * 6.4, 12.5 - Math.cos(angle) * 6.4, { angle, scaleX: 0.5 + beat * 0.45, scaleY: 1.65, tint: PARTY[i % 4], alpha: 0.32 + beat * 0.32 + wild * 0.2 });
    }
    for (let i = 0; i < 14; i++) { // the equalizer
      const high = 0.5 + Math.abs(Math.sin(seconds * (3 + (i % 5)) + i * 2)) * (1.4 + beat * 1.7 + wild * 1.5);
      stamps.add('act-bar', -4.7 + i * 0.72, 0.3 + high / 2, { scaleX: 0.85, scaleY: high, tint: rainbow(i / 14 + seconds * 0.25), alpha: 0.62 });
    }
  },

  arcade(stamps, sparks, { seconds, beat, wild }) {
    const step = Math.floor(seconds * (2 + wild * 3)) * 0.42;
    const march = around(step, 6) < 3 ? around(step, 6) : 6 - around(step, 6);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
      stamps.add(row === 1 ? 'act-pixel-fish' : 'act-pixel-duck', -3.6 + march - 1.5 + i * 1.5 + 0.4, 13.9 - row * 1.15, { scale: 0.5 + beat * 0.06, tint: PARTY[(row + 1) % 4], alpha: 0.8, light: 1 });
    }
    for (let i = 0; i < 5; i++) { // neon meteors
      const fall = around(seconds * (6 + i + wild * 8) + i * 7, 24);
      sparks.flash('bolt', 5.5 - fall * 0.55 + i * 0.9 - 2, 16 - fall, 0.1, PARTY[i % 4], { angle: -0.5, stretch: 11, alpha: 0.8 });
    }
  },

  drain(stamps, sparks, { seconds, beat, wild }) {
    for (let i = 0; i < 5; i++) { // bouncing slime
      const hop = Math.abs(Math.sin(seconds * (2.4 + wild * 2) + i * 1.3));
      const squash = 1 + (1 - hop) * 0.22;
      stamps.add('act-slime', cross(seconds, (i % 2 ? 1 : -1) * (1 + i * 0.25), i * 3.1, 6), 1.2 + hop * (2.2 + (i % 3) * 1.1), { scaleX: 0.55 * squash, scaleY: 0.55 * (2 - squash), alpha: 0.95, tint: i % 2 ? [1, 1, 1] : [0.75, 1, 1.2] });
    }
    for (let i = 0; i < 9; i++) { const rise = around(seconds * (1.6 + (i % 3)) + i * 2.3, 16); sparks.flash('bubble', -4.4 + i * 1.1 + Math.sin(rise + i) * 0.3, rise, 0.16 + (i % 3) * 0.12 + beat * 0.03, [0.75, 1, 0.3], { alpha: 0.85 }); }
  },

  deep(stamps, sparks, { seconds, beat, wild }) {
    for (let i = 0; i < 7; i++) { // the volcano spits
      const time = around(seconds * (0.55 + wild * 0.4) + i * 0.33, 2.3);
      const side = ((i * 37) % 11) / 5.5 - 1;
      const y = 3.4 + time * 11 - time * time * 5.2;
      stamps.add('act-rock', side * time * 3.4, y, { scale: 0.45 + (i % 3) * 0.12, angle: seconds * 4 + i, light: 1, alpha: Math.min(1, time * 6) });
      for (let k = 1; k < 4; k++) sparks.flash('spark', side * (time - k * 0.05) * 3.4, 3.4 + (time - k * 0.05) * 11 - (time - k * 0.05) ** 2 * 5.2, 0.3 - k * 0.05, [1, 0.5, 0.12], { alpha: 0.8 - k * 0.2 });
    }
    sparks.flash('foam', 0, 3.4, 2.6 + beat * 0.9, [1, 0.42, 0.08], { alpha: 0.85 });
    const swim = around(seconds * 0.35, 2);
    stamps.add('act-squid', -3 + Math.sin(seconds * 0.5) * 1.5, 10.5 + Math.sin(swim * Math.PI) * 1.8, { scaleX: 0.75 * (1 + Math.sin(seconds * 4) * 0.08), scaleY: 0.75 * (1 - Math.sin(seconds * 4) * 0.12), angle: Math.sin(seconds) * 0.25, alpha: 0.75 });
  },
};

export function drawActors(world, stamps, sparks, show) { ACTS[world.scenery](stamps, sparks, show); }
