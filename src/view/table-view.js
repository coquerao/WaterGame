/** Draws the pinball in the water: slingshots, spinners and the letters that light the jackpot. The rules are in rules/table.js. */
import { rainbow, rgb } from './colors.js';
import { ball, glow, oval, shape, star, tubeLine, vinyl } from './paint.js';
import { STAGES } from '../content/stages.js';

const LETTERS = [...new Set(STAGES.flatMap(({ table }) => [...(table?.word ?? '')]))];
const GOLD = rgb('#ffc91f');
const WALL = 5;
const polygon = (points) => shape((p) => { for (const point of points) p.lineTo(...point); p.closePath(); });

function plate(ctx, color, mark) {
  const card = shape((p) => p.roundRect(-0.72, -0.4, 1.44, 0.8, 0.14));
  vinyl(ctx, card, color, { x: -0.72, y: -0.4, w: 1.44, h: 0.8, gloss: 0.5 });
  ctx.fillStyle = mark;
  for (const x of [-0.42, 0, 0.42]) ctx.fill(star(x, 0.02, x ? 0.15 : 0.25));
}

export const TABLE_PARTS = {
  // (0, 0) is on the right wall
  sling: [[-1.15, -1.3, 1.3, 2.2], (ctx) => {
    const body = [[-0.02, -1.18], [-0.24, -1.02], [-0.82, 0.38], [-0.62, 0.6], [-0.02, 0.74]];
    vinyl(ctx, polygon(body), '#ff4d6a', { x: -0.85, y: -1.18, w: 0.85, h: 1.9, gloss: 0.35 });
    ctx.fillStyle = '#ffe14d'; ctx.fill(star(-0.3, 0.16, 0.22));
    tubeLine(ctx, shape((p) => { p.moveTo(-0.27, -0.95); p.lineTo(-0.82, 0.34); }), '#fff3d6', 0.17);
    for (const [x, y] of [[-0.26, -0.95], [-0.82, 0.36]]) ball(ctx, x, y, 0.14, '#ffc91f', { edge: 0.03 });
  }],
  'spinner-front': [[-0.8, -0.48, 1.6, 0.96], (ctx) => plate(ctx, '#ffc91f', '#ff3b5c')],
  'spinner-back': [[-0.8, -0.48, 1.6, 0.96], (ctx) => plate(ctx, '#ff5fb0', '#ffffff')],
  'spinner-post': [[-1, -0.2, 2, 0.4], (ctx) => {
    tubeLine(ctx, shape((p) => { p.moveTo(-0.84, 0); p.lineTo(0.84, 0); }), '#c8d4e8', 0.07);
    for (const x of [-0.84, 0.84]) ball(ctx, x, 0, 0.13, '#eef4ff', { edge: 0.03 });
  }],
  'lamp-off': [[-0.62, -0.62, 1.24, 1.24], (ctx) => {
    ctx.fillStyle = 'rgb(20 8 60 / .55)'; ctx.fill(oval(0, 0, 0.52));
    ctx.strokeStyle = 'rgb(255 255 255 / .75)'; ctx.lineWidth = 0.07; ctx.stroke(oval(0, 0, 0.52));
  }],
  'lamp-on': [[-0.62, -0.62, 1.24, 1.24], (ctx) => { // white, to be tinted
    ctx.fillStyle = '#ffffff'; ctx.fill(oval(0, 0, 0.55));
    glow(ctx, -0.12, -0.16, 0.4, 'rgb(255 255 255 / .9)');
    ctx.strokeStyle = 'rgb(90 30 0 / .75)'; ctx.lineWidth = 0.06; ctx.stroke(oval(0, 0, 0.53));
  }],
  ...Object.fromEntries(LETTERS.map((letter) => [`letter-${letter}`, [[-0.5, -0.5, 1, 1], (ctx) => {
    ctx.font = '0.74px "Titan One"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 0.12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2b1746'; ctx.strokeText(letter, 0, 0.04);
    ctx.fillStyle = 'white'; ctx.fillText(letter, 0, 0.04);
  }]])),
};

function drawSling(stamps, { side, y, hitAt }, now) {
  const since = now - hitAt;
  const snap = Math.exp(-since * 7) * Math.cos(since * 38);
  stamps.add('sling', side * WALL, y, { scaleX: side * (1 + 0.28 * snap), scaleY: 1 - 0.07 * snap, flash: Math.exp(-since * 5) * 0.75, light: 0.5 });
}

function drawSpinner(stamps, sparks, { x, y, angle, speed }) {
  const turn = Math.cos(angle);
  const fast = Math.min(1, Math.abs(speed) / 12);
  if (fast > 0.1) sparks.flash('foam', x, y, 1.5, GOLD, { alpha: 0.5 * fast });
  stamps.add('spinner-post', x, y);
  stamps.add(turn > 0 ? 'spinner-front' : 'spinner-back', x, y, { scaleY: Math.max(0.07, Math.abs(turn)), flash: fast * 0.25, light: 0.5 });
}

function drawLetter(stamps, sparks, { letter, x, y, isLit, litAt }, i, { isJackpot, now, beat }) {
  const since = now - litAt;
  const pop = 1 + Math.exp(-since * 5) * Math.cos(since * 24) * 0.45;
  const size = isLit ? pop + (isJackpot ? beat * 0.16 : 0) : 1;
  const color = isJackpot ? rainbow(now * 0.9 + i * 0.2) : GOLD;
  if (isLit) sparks.flash('foam', x, y, 1.3 + beat * 0.2, color, { alpha: 0.8 });
  stamps.add(isLit ? 'lamp-on' : 'lamp-off', x, y, { scale: size, tint: isLit ? color : undefined, light: isLit ? 1 : 0.4 });
  stamps.add(`letter-${letter}`, x, y, { scale: size, alpha: isLit ? 1 : 0.6, angle: isJackpot ? Math.sin(now * 12 + i) * 0.16 : 0, light: 1 });
}

export function drawTable(stamps, sparks, { table }, beat) {
  const show = { isJackpot: table.isLit, now: table.seconds, beat };
  for (const sling of table.slings) drawSling(stamps, sling, show.now);
  for (const spinner of table.spinners) drawSpinner(stamps, sparks, spinner);
  table.letters.forEach((letter, i) => drawLetter(stamps, sparks, letter, i, show));
}
