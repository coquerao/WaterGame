/** Paintings of everything that drifts, and of the faces that all bosses share. */
import { POWER_IDS } from '../rules/powers.js';
import { ball, blob, glow, oval, shape, star, vinyl } from './paint.js';
import { paintPower } from './power-look.js';

const SPINES = 14;

function urchin(ctx) {
  for (let i = 0; i < SPINES; i++) {
    const at = (i / SPINES) * Math.PI * 2;
    const long = i % 2 ? 0.76 : 0.66;
    const spine = shape((p) => {
      p.moveTo(Math.cos(at - 0.2) * 0.38, Math.sin(at - 0.2) * 0.38);
      p.lineTo(Math.cos(at) * long, Math.sin(at) * long);
      p.lineTo(Math.cos(at + 0.2) * 0.38, Math.sin(at + 0.2) * 0.38);
    });
    ctx.fillStyle = '#26123f'; ctx.fill(spine);
    ctx.fillStyle = '#c04cff'; ctx.fill(oval(Math.cos(at) * long * 0.93, Math.sin(at) * long * 0.93, 0.05));
  }
  ball(ctx, 0, 0, 0.44, '#6a35a8');
  for (const x of [-0.15, 0.15]) {
    ctx.fillStyle = 'white'; ctx.fill(oval(x, 0.02, 0.115, 0.13));
    ctx.fillStyle = '#1c0a2e'; ctx.fill(oval(x * 0.8, 0.05, 0.05));
    ctx.strokeStyle = '#1c0a2e'; ctx.lineWidth = 0.06;
    ctx.stroke(shape((p) => { p.moveTo(x * 1.8, -0.17); p.lineTo(x * 0.4, -0.08); }));
  }
}

function fish(ctx) { // white-ish, so it can be tinted; swims to the right
  vinyl(ctx, blob([[-0.35, 0], [-0.85, -0.36], [-0.74, 0], [-0.85, 0.36]]), '#f0f0f0', { x: -0.85, y: -0.4, w: 0.5, h: 0.8, gloss: 0 });
  vinyl(ctx, blob([[-0.1, -0.3], [-0.2, -0.62], [0.3, -0.34]]), '#e4e4e4', { x: -0.2, y: -0.6, w: 0.5, h: 0.3, gloss: 0 });
  vinyl(ctx, oval(0.08, 0, 0.6, 0.4), '#ffffff', { x: -0.52, y: -0.4, w: 1.2, h: 0.8 });
  ctx.fillStyle = 'rgb(0 0 0 / .16)';
  for (const x of [-0.18, 0.06]) ctx.fill(oval(x, 0, 0.055, 0.32));
  ctx.fillStyle = 'white'; ctx.fill(oval(0.4, -0.08, 0.15));
  ctx.fillStyle = '#16203a'; ctx.fill(oval(0.44, -0.07, 0.08));
  ctx.strokeStyle = '#16203a'; ctx.lineWidth = 0.045; ctx.lineCap = 'round';
  ctx.stroke(shape((p) => p.arc(0.5, 0.1, 0.09, 0.4, 2.3)));
}

function bubble(ctx) {
  const skin = ctx.createRadialGradient(-0.2, -0.25, 0.1, 0, 0, 1);
  for (const [at, color] of [[0, 'rgb(255 255 255 / .05)'], [0.72, 'rgb(190 240 255 / .14)'], [0.92, 'rgb(255 255 255 / .62)'], [0.97, 'rgb(255 200 250 / .8)'], [1, 'transparent']]) skin.addColorStop(at, color);
  ctx.fillStyle = skin; ctx.fill(oval(0, 0, 1));
  ctx.fillStyle = 'rgb(255 255 255 / .9)';
  ctx.fill(oval(-0.44, -0.5, 0.22, 0.11, -0.75));
  ctx.fill(oval(0.5, 0.52, 0.09, 0.05, -0.75));
}

function ink(ctx) {
  for (const [x, y, r] of [[0, 0, 1.1], [-0.8, 0.2, 0.8], [0.8, 0.1, 0.85], [0.2, -0.7, 0.75], [-0.4, 0.75, 0.7], [0.6, 0.7, 0.65]]) glow(ctx, x, y, r, '#1a0730', 0.9);
}

const spiral = (ctx) => {
  ball(ctx, 0, 0, 0.4, '#ffffff', { gloss: 0.3 });
  ctx.strokeStyle = '#2b1746'; ctx.lineWidth = 0.075; ctx.lineCap = 'round';
  ctx.stroke(shape((p) => { for (let t = 0; t < 15; t += 0.3) p.lineTo(Math.cos(t) * t * 0.021, Math.sin(t) * t * 0.021); }));
};

const cross = (ctx) => {
  ctx.strokeStyle = '#2b1746'; ctx.lineWidth = 0.17; ctx.lineCap = 'round';
  ctx.stroke(shape((p) => { p.moveTo(-0.26, -0.26); p.lineTo(0.26, 0.26); p.moveTo(0.26, -0.26); p.lineTo(-0.26, 0.26); }));
};

export const THING_PARTS = {
  mine: [[-0.85, -0.85, 1.7, 1.7], urchin],
  fish: [[-1, -0.75, 1.9, 1.5], fish],
  bubble: [[-1.05, -1.05, 2.1, 2.1], bubble],
  ink: [[-2, -2, 4, 4], ink, 0.4],
  star: [[-0.6, -0.6, 1.2, 1.2], (ctx) => vinyl(ctx, star(0, 0, 0.5), '#ffd21f', { x: -0.5, y: -0.5, w: 1, h: 1, gloss: 0.5 })],
  target: [[-1.1, -1.1, 2.2, 2.2], (ctx) => {
    ctx.strokeStyle = 'white';
    for (const [r, width] of [[0.95, 0.1], [0.62, 0.07]]) { ctx.lineWidth = width; ctx.stroke(oval(0, 0, r)); }
    ctx.lineWidth = 0.12;
    for (let i = 0; i < 4; i++) ctx.stroke(shape((p) => { const at = i * Math.PI / 2; p.moveTo(Math.cos(at) * 0.78, Math.sin(at) * 0.78); p.lineTo(Math.cos(at) * 1.08, Math.sin(at) * 1.08); }));
  }],
  ...Object.fromEntries(POWER_IDS.map((id) => [`power-${id}`, [[-1, -1, 2, 2], (ctx) => paintPower(ctx, id), 0.8]])),

  eye: [[-0.5, -0.5, 1, 1], (ctx) => ball(ctx, 0, 0, 0.44, '#ffffff', { gloss: 0 })],
  pupil: [[-0.3, -0.3, 0.6, 0.6], (ctx) => {
    ctx.fillStyle = '#1b1030'; ctx.fill(oval(0, 0, 0.23));
    ctx.fillStyle = 'white'; ctx.fill(oval(-0.08, -0.09, 0.075)); ctx.fill(oval(0.08, 0.08, 0.035));
  }],
  brow: [[-0.6, -0.25, 1.2, 0.5], (ctx) => vinyl(ctx, blob([[-0.48, -0.06], [0, -0.14], [0.48, 0.04], [0.44, 0.14], [0, 0.06], [-0.46, 0.08]]), '#2b1746', { x: -0.5, y: -0.15, w: 1, h: 0.3, gloss: 0.3, edge: 0 })],
  lid: [[-0.55, -0.55, 1.1, 0.7], (ctx) => { // white, to be tinted in the colour of the face
    ctx.fillStyle = '#ffffff'; ctx.fill(shape((p) => { p.arc(0, 0, 0.47, Math.PI, 0); p.closePath(); }));
    ctx.fillStyle = 'rgb(0 0 0 / .35)'; ctx.fillRect(-0.47, -0.05, 0.94, 0.07);
  }],
  spiral: [[-0.5, -0.5, 1, 1], spiral],
  cross: [[-0.45, -0.45, 0.9, 0.9], cross],
};
