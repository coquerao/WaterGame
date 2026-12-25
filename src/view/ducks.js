/** Paints Bill and his relatives: one duck, many hats. Unit: about one head; (0, 0) is the middle of the neck, y points down. */
import { ball, blob, glow, oval, shape, star, tubeLine, vinyl } from './paint.js';
import { shade } from './colors.js';

const INK = '#1b1030';
export const DUCK_BOX = { left: -1.25, top: -2.05, width: 2.5, height: 3 };

const polygon = (points) => shape((p) => { for (const [x, y] of points) p.lineTo(x, y); p.closePath(); });
const box = (x, y, w, h, r) => shape((p) => p.roundRect(x, y, w, h, r));
const line = (ctx, path, color, width) => { ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(path); };
const plain = (ctx, path, color) => { ctx.fillStyle = color; ctx.fill(path); };
const toy = (ctx, path, color, x, y, w, h, more = {}) => vinyl(ctx, path, color, { x, y, w, h, edge: 0.05, gloss: 0.5, ...more });

/** Whatever is worn: `back` parts lie behind the head. (0.08, -1.05) is the top of the head, the eyes are at (-0.14, -0.6) and (0.36, -0.6). */
const WEARS = {
  chefHat(ctx) { toy(ctx, blob([[-0.45, -1.2], [-0.66, -1.62], [-0.2, -1.86], [0.1, -1.95], [0.5, -1.82], [0.78, -1.5], [0.56, -1.18]]), '#ffffff', -0.6, -1.95, 1.3, 0.8); toy(ctx, box(-0.42, -1.26, 1, 0.3, 0.08), '#e8eef8', -0.42, -1.26, 1, 0.3); },
  moustache(ctx) { for (const side of [-1, 1]) plain(ctx, blob([[0.22, -0.3], [0.22 + side * 0.3, -0.36], [0.22 + side * 0.62, -0.5], [0.22 + side * 0.52, -0.2], [0.22 + side * 0.24, -0.18]]), '#3a2016'); },
  cowboyHat(ctx) { toy(ctx, blob([[-0.95, -1.2], [-0.4, -1.02], [0.1, -0.98], [0.6, -1.02], [1.1, -1.24], [0.62, -0.9], [0.08, -0.84], [-0.5, -0.9]]), '#8a5226', -0.95, -1.24, 2, 0.4); toy(ctx, blob([[-0.42, -1.02], [-0.34, -1.5], [-0.1, -1.66], [0.08, -1.54], [0.28, -1.66], [0.52, -1.48], [0.58, -1.02]]), '#a5662f', -0.42, -1.66, 1, 0.66); line(ctx, shape((p) => p.ellipse(0.08, -1.12, 0.5, 0.08, 0, 0, Math.PI)), '#ffd21f', 0.09); },
  sailorHat(ctx) { toy(ctx, box(-0.4, -1.42, 0.98, 0.5, 0.2), '#ffffff', -0.4, -1.42, 0.98, 0.5); toy(ctx, box(-0.52, -1.16, 1.22, 0.24, 0.12), '#f4f8ff', -0.52, -1.16, 1.22, 0.24); line(ctx, shape((p) => { p.moveTo(-0.38, -1.04); p.lineTo(0.56, -1.04); }), '#2f62ff', 0.06); },
  partyHat(ctx) { const cone = polygon([[-0.3, -0.98], [0.18, -1.92], [0.5, -0.98]]); toy(ctx, cone, '#36c5ff', -0.3, -1.92, 0.8, 0.94); ctx.save(); ctx.clip(cone); for (const [x, y, c] of [[-0.05, -1.15, '#ffe14d'], [0.3, -1.2, '#ff4fa3'], [0.14, -1.5, '#ffe14d']]) plain(ctx, oval(x, y, 0.09), c); ctx.restore(); plain(ctx, star(0.18, -1.9, 0.2, 0.09), '#ff4fa3'); },
  glasses(ctx) { for (const x of [-0.14, 0.36]) { plain(ctx, oval(x, -0.6, 0.27), 'rgb(200 240 255 / .28)'); line(ctx, oval(x, -0.6, 0.27), INK, 0.075); } line(ctx, shape((p) => { p.moveTo(-0.41, -0.62); p.lineTo(-0.6, -0.7); }), INK, 0.07); },
  bowTie(ctx) { for (const side of [-1, 1]) toy(ctx, polygon([[0.1, 0.12], [0.1 + side * 0.34, -0.06], [0.1 + side * 0.34, 0.32]]), '#ff3b4e', -0.24, -0.06, 0.68, 0.38); ball(ctx, 0.1, 0.13, 0.09, '#c81e36', { edge: 0.03 }); },
  bun(ctx) { ball(ctx, 0.05, -1.36, 0.32, '#eef0f8', { edge: 0.05 }); toy(ctx, blob([[-0.5, -0.86], [-0.3, -1.14], [0.1, -1.2], [0.5, -1.1], [0.62, -0.86], [0.1, -1]]), '#eef0f8', -0.5, -1.2, 1.1, 0.34); },
  mohawk(ctx) { [[-0.46, -1.0, '#ff2f8e'], [-0.24, -1.2, '#ff5fae'], [0.04, -1.28, '#ff2f8e'], [0.32, -1.2, '#ff5fae'], [0.52, -1.02, '#ff2f8e']].forEach(([x, y, color], i) => toy(ctx, polygon([[x - 0.17, y + 0.2], [x + (i - 2) * 0.1, y - 0.52], [x + 0.17, y + 0.2]]), color, x - 0.2, y - 0.5, 0.4, 0.7, { edge: 0.035 })); line(ctx, shape((p) => p.arc(-0.42, -0.36, 0.08, 0, 7)), '#ffd21f', 0.04); },
  hardHat(ctx) { toy(ctx, shape((p) => { p.arc(0.08, -1, 0.56, Math.PI, 0); p.closePath(); }), '#ff8b2b', -0.48, -1.56, 1.12, 0.56); toy(ctx, box(-0.62, -1.08, 1.5, 0.17, 0.08), '#ff8b2b', -0.62, -1.08, 1.5, 0.17); plain(ctx, box(0, -1.56, 0.16, 0.5, 0.06), '#ffd9a0'); },
  showerCap(ctx) { toy(ctx, blob([[-0.52, -0.86], [-0.6, -1.3], [-0.2, -1.62], [0.32, -1.62], [0.74, -1.3], [0.68, -0.86], [0.08, -1]]), '#7fe0ff', -0.6, -1.62, 1.3, 0.78); for (const [x, y] of [[-0.3, -1.22], [0.1, -1.42], [0.46, -1.2], [0.08, -1.14]]) plain(ctx, oval(x, y, 0.08), '#ff6fae'); for (let i = 0; i < 7; i++) ball(ctx, -0.46 + i * 0.18, -0.93 - Math.sin((i / 6) * Math.PI) * 0.1, 0.09, '#ffffff', { edge: 0.02 }); },
  nightCap(ctx) { toy(ctx, blob([[-0.46, -0.94], [-0.3, -1.4], [0.2, -1.72], [0.8, -1.5], [1.02, -1.0], [0.84, -1.2], [0.6, -1.22], [0.62, -0.94], [0.08, -1.04]]), '#4568c9', -0.46, -1.72, 1.5, 0.8); ball(ctx, 1.02, -0.9, 0.15, '#ffffff', { edge: 0.03 }); line(ctx, shape((p) => p.ellipse(0.08, -0.98, 0.54, 0.09, 0, Math.PI, 0)), '#ffffff', 0.14); },
  sleepy(ctx, { color }) { for (const x of [-0.14, 0.36]) { plain(ctx, shape((p) => { p.arc(x, -0.6, 0.235, Math.PI, 0); p.closePath(); }), shade(color, -0.12)); line(ctx, shape((p) => { p.moveTo(x - 0.23, -0.6); p.lineTo(x + 0.23, -0.6); }), INK, 0.055); } },
  icePack(ctx) { toy(ctx, blob([[-0.4, -0.98], [-0.42, -1.3], [0, -1.46], [0.5, -1.36], [0.56, -0.98], [0.1, -1.06]]), '#5fb8ff', -0.42, -1.46, 1, 0.5); toy(ctx, box(-0.03, -1.6, 0.24, 0.2, 0.06), '#ffffff', -0.03, -1.6, 0.24, 0.2); line(ctx, shape((p) => { p.moveTo(0.66, -0.2); p.lineTo(1.0, -0.42); }), '#ffffff', 0.09); plain(ctx, oval(0.66, -0.2, 0.08), '#ff3b4e'); },
  pirateHat(ctx) { toy(ctx, blob([[-0.88, -1.02], [-0.6, -1.5], [0.08, -1.76], [0.78, -1.5], [1.04, -1.02], [0.08, -1.12]]), '#23202e', -0.88, -1.76, 1.92, 0.74); plain(ctx, oval(0.08, -1.42, 0.15, 0.13), 'white'); plain(ctx, box(0, -1.33, 0.16, 0.09, 0.02), 'white'); for (const x of [0.02, 0.14]) plain(ctx, oval(x, -1.42, 0.035), INK); line(ctx, shape((p) => { p.moveTo(-0.14, -1.2); p.lineTo(0.3, -1.28); p.moveTo(0.3, -1.2); p.lineTo(-0.14, -1.28); }), 'white', 0.05); },
  eyePatch(ctx) { line(ctx, shape((p) => { p.moveTo(-0.48, -0.95); p.lineTo(0.6, -0.42); }), INK, 0.055); plain(ctx, oval(0.36, -0.6, 0.27, 0.25), INK); },
  wizardHat(ctx) { toy(ctx, blob([[-0.44, -1], [-0.1, -1.5], [0.06, -1.98], [0.5, -1.9], [0.3, -1.7], [0.6, -1]], 0.35), '#4a2bd0', -0.44, -1.98, 1.04, 1); toy(ctx, oval(0.08, -1, 0.82, 0.15), '#5a3be8', -0.74, -1.15, 1.64, 0.3); for (const [x, y, r] of [[0.02, -1.3, 0.12], [0.34, -1.4, 0.09]]) plain(ctx, star(x, y, r), '#ffe14d'); },
  beard(ctx) { toy(ctx, blob([[-0.34, -0.12], [0.24, -0.16], [0.8, -0.14], [0.66, 0.34], [0.26, 0.82], [-0.16, 0.36]]), '#f2f4fb', -0.34, -0.16, 1.14, 0.98); },
  spaceHelmet(ctx) { toy(ctx, box(-0.62, 0.02, 1.4, 0.24, 0.12), '#cfd9ea', -0.62, 0.02, 1.4, 0.24); plain(ctx, oval(0.12, -0.58, 0.95, 0.92), 'rgb(150 220 255 / .22)'); line(ctx, oval(0.12, -0.58, 0.95, 0.92), 'rgb(240 250 255 / .95)', 0.07); line(ctx, shape((p) => p.arc(0.12, -0.58, 0.76, Math.PI * 1.08, Math.PI * 1.36)), 'white', 0.11); },
  deerstalker(ctx) { toy(ctx, shape((p) => { p.arc(0.08, -0.98, 0.55, Math.PI, 0); p.closePath(); }), '#9a6a3c', -0.47, -1.53, 1.1, 0.55); for (const x of [-0.16, 0.08, 0.32]) line(ctx, shape((p) => { p.moveTo(x, -1.46); p.lineTo(x, -1); }), 'rgb(60 30 10 / .45)', 0.05); toy(ctx, blob([[0.4, -1.04], [1.02, -0.94], [0.9, -0.84], [0.4, -0.9]]), '#7d5129', 0.4, -1.04, 0.62, 0.2); toy(ctx, blob([[-0.3, -1.04], [-0.82, -0.94], [-0.72, -0.84], [-0.3, -0.9]]), '#7d5129', -0.82, -1.04, 0.52, 0.2); ball(ctx, 0.08, -1.54, 0.08, '#7d5129', { edge: 0.03 }); },
  monocle(ctx) { plain(ctx, oval(0.36, -0.6, 0.3), 'rgb(210 245 255 / .35)'); line(ctx, oval(0.36, -0.6, 0.3), '#ffcf4a', 0.07); line(ctx, shape((p) => { p.moveTo(0.62, -0.46); p.quadraticCurveTo(0.9, 0, 0.6, 0.3); }), '#ffcf4a', 0.035); },
  widowPeak(ctx) { plain(ctx, blob([[-0.52, -0.66], [-0.46, -1.06], [0.06, -1.24], [0.6, -1.06], [0.68, -0.66], [0.44, -0.98], [0.12, -0.84], [-0.24, -0.98]]), '#1d1730'); },
  cape(ctx) { for (const side of [-1, 1]) toy(ctx, polygon([[0.06 + side * 0.16, 0.16], [0.06 + side * 0.98, -0.5], [0.06 + side * 0.92, 0.62], [0.06 + side * 0.3, 0.52]]), '#c81e36', -0.92, -0.5, 1.96, 1.1); },
  fangs(ctx) { for (const x of [0.12, 0.44]) { plain(ctx, polygon([[x - 0.055, -0.16], [x + 0.055, -0.16], [x, 0.02]]), 'white'); } },
  ninjaBand(ctx) { toy(ctx, box(-0.52, -1.02, 1.22, 0.2, 0.08), '#ff3b4e', -0.52, -1.02, 1.22, 0.2); toy(ctx, blob([[-0.5, -0.94], [-1.0, -1.16], [-0.94, -0.98], [-1.1, -0.82], [-0.52, -0.84]]), '#d61f3c', -1.1, -1.16, 0.6, 0.34); line(ctx, shape((p) => { p.moveTo(-0.36, -0.86); p.lineTo(0.02, -0.76); p.moveTo(0.58, -0.86); p.lineTo(0.22, -0.76); }), 'white', 0.07); },
  vikingHelmet(ctx) { for (const side of [-1, 1]) toy(ctx, blob([[0.08 + side * 0.44, -1.1], [0.08 + side * 0.86, -1.24], [0.08 + side * 0.92, -1.72], [0.08 + side * 0.62, -1.42], [0.08 + side * 0.42, -1.34]]), '#fff1d0', side < 0 ? -0.84 : 0.5, -1.72, 0.5, 0.6); toy(ctx, shape((p) => { p.arc(0.08, -0.96, 0.56, Math.PI, 0); p.closePath(); }), '#a9bccf', -0.48, -1.52, 1.12, 0.56); toy(ctx, box(-0.52, -1.04, 1.2, 0.17, 0.05), '#c98a2b', -0.52, -1.04, 1.2, 0.17); },
  crown(ctx) { toy(ctx, polygon([[-0.4, -0.98], [-0.5, -1.56], [-0.18, -1.28], [0.08, -1.7], [0.34, -1.28], [0.66, -1.56], [0.56, -0.98]]), '#ffc21a', -0.5, -1.7, 1.16, 0.72); for (const [x, y, c] of [[-0.16, -1.1, '#ff3b4e'], [0.08, -1.12, '#27b7ff'], [0.32, -1.1, '#35d15f']]) ball(ctx, x, y, 0.075, c, { edge: 0.02 }); },
  horn(ctx) { const horn = polygon([[-0.02, -1.0], [0.3, -1.98], [0.32, -0.98]]); toy(ctx, horn, '#ffd76b', -0.02, -1.98, 0.36, 1); ctx.save(); ctx.clip(horn); for (let i = 0; i < 5; i++) line(ctx, shape((p) => { p.moveTo(-0.1, -1.1 - i * 0.18); p.lineTo(0.46, -1.24 - i * 0.18); }), 'rgb(190 110 20 / .6)', 0.045); ctx.restore(); },
  mane(ctx) { ['#ff5fa2', '#ffb03a', '#ffe14d', '#5fe08a', '#4cc3ff', '#a56bff'].forEach((color, i) => line(ctx, shape((p) => p.arc(0.2, -0.5, 0.92 - i * 0.075, Math.PI * 0.86, Math.PI * 1.42)), color, 0.095)); },
  antenna(ctx) { line(ctx, shape((p) => { p.moveTo(0.08, -1.05); p.lineTo(0.08, -1.6); }), '#5b6b80', 0.08); ball(ctx, 0.08, -1.68, 0.15, '#ff3b4e', { edge: 0.03 }); for (const x of [-0.52, 0.66]) toy(ctx, box(x - 0.09, -0.78, 0.18, 0.36, 0.06), '#7f93ab', x - 0.09, -0.78, 0.18, 0.36); },
  visor(ctx) { toy(ctx, box(-0.42, -0.84, 1.06, 0.44, 0.16), '#14202e', -0.42, -0.84, 1.06, 0.44); for (const x of [-0.1, 0.32]) { glow(ctx, x, -0.62, 0.22, '#38f0ff'); plain(ctx, box(x - 0.1, -0.72, 0.2, 0.2, 0.04), '#8dfff0'); } },
  afro(ctx) { ctx.fillStyle = '#3a1c10'; for (let i = 0; i < 13; i++) { const at = Math.PI * (0.93 + (i / 12) * 1.14); ctx.fill(oval(0.08 + Math.cos(at) * 0.68, -0.95 + Math.sin(at) * 0.62, 0.32)); } plain(ctx, oval(0.08, -1.32, 0.66, 0.5), '#4a2616'); plain(ctx, oval(-0.12, -1.55, 0.24, 0.13, -0.4), 'rgb(255 200 150 / .25)'); },
  starShades(ctx) { for (const x of [-0.16, 0.38]) { plain(ctx, star(x, -0.6, 0.35, 0.2), '#ff2f8e'); plain(ctx, star(x, -0.6, 0.23, 0.13), '#2a0a3a'); } line(ctx, shape((p) => { p.moveTo(0.02, -0.64); p.lineTo(0.2, -0.64); }), '#ff2f8e', 0.08); },
  shine(ctx) { for (const [x, y, r] of [[-0.86, -0.9, 0.2], [0.98, -1.1, 0.24], [0.9, 0.3, 0.16], [-0.8, 0.2, 0.14]]) plain(ctx, star(x, y, r, r * 0.22, 4), '#fff6c8'); },
};
const BEHIND = new Set(['afro', 'cape', 'mane']);

/**
 * @param look one of content/ducks.js @param mood { mouth 0..1, isBlinking, glance -1..1 }
 */
export function drawDuck(ctx, { color, wears }, { mouth = 0, isBlinking = false, glance = 0.3 } = {}) {
  const wear = (isBehind) => { for (const name of wears) if (BEHIND.has(name) === isBehind) WEARS[name](ctx, { color }); };
  vinyl(ctx, blob([[-1.0, 0.28], [-0.62, 0.36], [-0.2, 0.02], [0.4, 0.02], [0.82, 0.42], [0.72, 1.0], [-0.1, 1.15], [-0.86, 0.94]]), color, { x: -1, y: 0, w: 1.85, h: 1.1, edge: 0.06 });
  wear(true);
  ball(ctx, 0.08, -0.52, 0.6, color, { edge: 0.06 });
  vinyl(ctx, blob([[-0.66, 0.42], [-0.12, 0.34], [-0.04, 0.72], [-0.44, 0.86]]), shade(color, -0.1), { x: -0.66, y: 0.34, w: 0.62, h: 0.5, gloss: 0, edge: 0.04 });
  for (const x of [-0.14, 0.36]) {
    plain(ctx, oval(x, -0.6, 0.24), INK);
    if (isBlinking) { plain(ctx, oval(x, -0.6, 0.215), shade(color, -0.12)); line(ctx, shape((p) => p.arc(x, -0.64, 0.17, 0.3, Math.PI - 0.3)), INK, 0.05); continue; }
    plain(ctx, oval(x, -0.6, 0.215), 'white');
    plain(ctx, oval(x + glance * 0.09, -0.57, 0.115), INK);
    plain(ctx, oval(x + glance * 0.09 - 0.04, -0.62, 0.04), 'white');
  }
  if (mouth > 0.05) plain(ctx, oval(0.28, -0.16, 0.27, 0.1 + mouth * 0.17), '#7a1030');
  vinyl(ctx, blob([[-0.1, -0.22], [0.26, -0.4], [0.68, -0.24], [0.3, -0.12]]), '#ff7a1a', { x: -0.1, y: -0.4, w: 0.78, h: 0.28, gloss: 0.6, edge: 0.045 });
  vinyl(ctx, blob([[0.02, -0.12 + mouth * 0.24], [0.28, -0.1 + mouth * 0.26], [0.54, -0.13 + mouth * 0.24], [0.28, 0.02 + mouth * 0.28]]), '#e85f0c', { x: 0, y: -0.12 + mouth * 0.24, w: 0.56, h: 0.15, gloss: 0, edge: 0.04 });
  wear(false);
}

/** A duck you do not have yet: only its shadow. */
export function drawMystery(ctx, look) {
  drawDuck(ctx, look);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = '#2a1658';
  ctx.fillRect(-3, -3, 6, 6);
  ctx.globalCompositeOperation = 'source-over';
}
