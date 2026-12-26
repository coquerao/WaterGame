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

/** A jelly with a face, white, to be tinted. */
function jelly(ctx) {
  ctx.lineCap = 'round';
  for (const [x, long] of [[-0.36, 0.34], [-0.12, 0.5], [0.13, 0.42], [0.37, 0.32]]) {
    for (const [width, color] of [[0.2, 'rgb(20 10 50 / .75)'], [0.12, '#ffffff']]) {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.stroke(shape((p) => { p.moveTo(x, 0.12); p.quadraticCurveTo(x + 0.12, 0.12 + long * 0.5, x - 0.03, 0.14 + long); }));
    }
  }
  vinyl(ctx, blob([[-0.6, 0.16], [-0.56, -0.26], [0, -0.62], [0.56, -0.26], [0.6, 0.16], [0.3, 0.1], [0, 0.22], [-0.3, 0.1]]), '#f4f4f4', { x: -0.6, y: -0.62, w: 1.2, h: 0.85 });
  for (const x of [-0.21, 0.21]) {
    ctx.fillStyle = 'white'; ctx.fill(oval(x, -0.13, 0.15, 0.17));
    ctx.fillStyle = '#1b1030'; ctx.fill(oval(x * 0.9, -0.1, 0.08, 0.1));
    ctx.fillStyle = 'white'; ctx.fill(oval(x * 0.9 - 0.03, -0.14, 0.03));
  }
  ctx.fillStyle = '#1b1030'; ctx.fill(oval(0, 0.06, 0.06, 0.045));
}

function puffer(ctx) {
  for (let i = 0; i < 16; i++) {
    const at = (i / 16) * Math.PI * 2;
    vinyl(ctx, shape((p) => { p.moveTo(Math.cos(at - 0.13) * 0.56, Math.sin(at - 0.13) * 0.56); p.lineTo(Math.cos(at) * 0.84, Math.sin(at) * 0.84); p.lineTo(Math.cos(at + 0.13) * 0.56, Math.sin(at + 0.13) * 0.56); p.closePath(); }), '#ffe08a', { x: -0.8, y: -0.8, w: 1.6, h: 1.6, gloss: 0, edge: 0.03 });
  }
  ball(ctx, 0, 0, 0.62, '#ff8a1f');
  ctx.fillStyle = '#fff3c9'; ctx.fill(shape((p) => { p.ellipse(0, 0.2, 0.46, 0.34, 0, 0, Math.PI); p.closePath(); }));
  for (const x of [-0.25, 0.25]) {
    ctx.fillStyle = 'white'; ctx.fill(oval(x, -0.13, 0.2));
    ctx.strokeStyle = '#4a1d00'; ctx.lineWidth = 0.035; ctx.stroke(oval(x, -0.13, 0.2));
    ctx.fillStyle = '#1b1030'; ctx.fill(oval(x * 0.86, -0.11, 0.085));
    ctx.lineWidth = 0.07; ctx.lineCap = 'round'; ctx.stroke(shape((p) => { p.moveTo(x * 1.75, -0.33); p.lineTo(x * 0.5, -0.4 + 0.1); }));
  }
  ctx.fillStyle = '#7a1420'; ctx.fill(oval(0, 0.2, 0.12, 0.09));
}

function chest(ctx) {
  for (const [x, color] of [[-0.42, '#ff4d6d'], [0.42, '#38c7ff']]) {
    ctx.strokeStyle = 'rgb(255 255 255 / .8)'; ctx.lineWidth = 0.035;
    ctx.stroke(shape((p) => { p.moveTo(x * 0.9, 0); p.lineTo(x, -0.62); }));
    ball(ctx, x, -0.95, 0.38, color);
  }
  const box = { x: -0.75, y: -0.1, w: 1.5, h: 0.85 };
  vinyl(ctx, shape((p) => p.roundRect(-0.72, 0.18, 1.44, 0.62, 0.1)), '#a4541c', { ...box, gloss: 0 });
  vinyl(ctx, shape((p) => p.roundRect(-0.76, -0.2, 1.52, 0.46, [0.3, 0.3, 0.06, 0.06])), '#c76b24', { ...box, y: -0.2, h: 0.5, gloss: 0.5 });
  ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#6b4300'; ctx.lineWidth = 0.03;
  for (const x of [-0.56, 0.42]) { ctx.fillRect(x, -0.19, 0.14, 0.98); ctx.strokeRect(x, -0.19, 0.14, 0.98); }
  vinyl(ctx, shape((p) => p.roundRect(-0.16, 0.08, 0.32, 0.36, 0.07)), '#ffd23a', { x: -0.16, y: 0.08, w: 0.32, h: 0.36, gloss: 0.6, edge: 0.035 });
  ctx.fillStyle = '#5a3500'; ctx.fill(oval(0, 0.23, 0.055)); ctx.fillRect(-0.025, 0.24, 0.05, 0.12);
}

/** The muzzle of a water cannon, chrome and brass. */
function barrel(ctx) {
  vinyl(ctx, shape((p) => { p.moveTo(-0.46, 0.7); p.lineTo(-0.52, -0.2); p.lineTo(0.52, -0.2); p.lineTo(0.46, 0.7); p.closePath(); }), '#8fa3c7', { x: -0.52, y: -0.2, w: 1.04, h: 0.9, gloss: 0 });
  for (const [x, a] of [[-0.3, 0.75], [-0.14, 0.25], [0.34, 0.3]]) { ctx.fillStyle = `rgb(255 255 255 / ${a})`; ctx.fillRect(x, -0.18, 0.09, 0.86); }
}

/** Its rim, white, to be tinted like the button that fires it. */
function barrelRim(ctx) {
  vinyl(ctx, shape((p) => p.roundRect(-0.7, -0.48, 1.4, 0.38, 0.17)), '#f2f2f2', { x: -0.7, y: -0.48, w: 1.4, h: 0.38, gloss: 0.8 });
  vinyl(ctx, shape((p) => p.roundRect(-0.6, 0.28, 1.2, 0.2, 0.09)), '#e6e6e6', { x: -0.6, y: 0.28, w: 1.2, h: 0.2, gloss: 0.5 });
  ctx.fillStyle = '#0d2036'; ctx.fill(oval(0, -0.4, 0.5, 0.09));
  ctx.fillStyle = 'rgb(120 230 255 / .75)'; ctx.fill(oval(0, -0.38, 0.36, 0.05));
}

export const THING_PARTS = {
  jelly: [[-0.75, -0.75, 1.5, 1.5], jelly],
  puffer: [[-0.95, -0.95, 1.9, 1.9], puffer],
  chest: [[-0.9, -1.45, 1.8, 2.35], chest],
  'cannon-barrel': [[-0.8, -0.6, 1.6, 1.4], barrel],
  'cannon-rim': [[-0.8, -0.6, 1.6, 1.4], barrelRim],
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
