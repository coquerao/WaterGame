/** The prize capsule: half colour, half glass, and somebody inside who looks back. (0, 0) is its middle, its radius is 1.2; y points down. */
import { glow, oval, shape, star, vinyl } from './paint.js';
import { shade } from './colors.js';
import { INK, line, plain, polygon } from './wears.js';

const R = 1.2;
const LOOKS = {
  plain: { color: '#ff3b5c', glass: 'rgb(190 235 255 / .5)' },
  shiny: { color: '#1f9bff', glass: 'rgb(200 250 255 / .55)', badge: (ctx) => { for (const [x, y, r] of [[-0.6, 0.45, 0.2], [0, 0.62, 0.28], [0.6, 0.45, 0.2]]) plain(ctx, star(x, y, r), '#ffe14d'); } },
  boss: { color: '#ffb400', glass: 'rgb(255 240 190 / .55)', badge: (ctx) => { plain(ctx, polygon([[-0.42, 0.78], [-0.5, 0.34], [-0.22, 0.54], [0, 0.24], [0.22, 0.54], [0.5, 0.34], [0.42, 0.78]]), '#e0243b'); line(ctx, polygon([[-0.42, 0.78], [-0.5, 0.34], [-0.22, 0.54], [0, 0.24], [0.22, 0.54], [0.5, 0.34], [0.42, 0.78]]), INK, 0.045); } },
};
/** What shines through the cracks, and how strongly. */
export const RARITY_LIGHT = { common: '#ffffff', rare: '#4fd2ff', legendary: '#ffc21a' };
const CRACKS = [[[-0.2, -1.1], [0.05, -0.75], [-0.18, -0.5], [0.12, -0.16]], [[1.05, -0.3], [0.7, -0.22], [0.6, 0.12], [0.28, 0.24]], [[-1.0, 0.3], [-0.72, 0.42], [-0.5, 0.26], [-0.3, 0.6]], [[0.5, 1.0], [0.36, 0.74], [0.1, 0.8], [-0.02, 0.5]], [[-0.9, -0.55], [-0.6, -0.4], [-0.55, -0.1], [-0.2, 0.02]]];

const half = (top) => shape((p) => { p.arc(0, 0, R, top ? Math.PI : 0, top ? 0 : Math.PI); p.closePath(); });

/** @param side 'top' or 'bottom' */
export function drawHalf(ctx, kind, side) {
  const { color, glass, badge } = LOOKS[kind];
  const path = half(side === 'top');
  if (side === 'top') { plain(ctx, path, glass); line(ctx, path, shade(color, -0.4), 0.05); plain(ctx, oval(-0.45, -0.72, 0.32, 0.13, -0.6), 'rgb(255 255 255 / .85)'); plain(ctx, oval(-0.86, -0.36, 0.08), 'rgb(255 255 255 / .8)'); }
  else { vinyl(ctx, path, color, { x: -R, y: -0.5, w: R * 2, h: R + 0.5, gloss: 0, edge: 0.07 }); badge?.(ctx); }
  vinyl(ctx, shape((p) => p.roundRect(-R - 0.05, side === 'top' ? -0.13 : -0.02, R * 2 + 0.1, 0.16, 0.07)), shade(color, 0.35), { x: -R, y: -0.13, w: R * 2, h: 0.16, gloss: 0, edge: 0.04 });
}

/**
 * @param state { kind, cracks: how many, light: a colour, strength 0..1, gap 0..1: how far the lid is lifted, glance [x, y], isBlinking, isScared }
 */
export function drawCapsule(ctx, { kind, cracks, light, strength, gap, glance: [gx, gy], isBlinking, isScared }) {
  if (strength) glow(ctx, 0, 0, 1.5 + strength * 0.75, light, strength * 0.75);
  plain(ctx, oval(0, 0, R * 0.97), 'rgb(22 8 58 / .82)');
  const white = isScared ? 0.3 : 0.24;
  for (const x of [-0.3, 0.3]) {
    if (isBlinking) { line(ctx, shape((p) => { p.moveTo(x - 0.17, -0.36); p.lineTo(x + 0.17, -0.36); }), 'white', 0.07); continue; }
    plain(ctx, oval(x, -0.36, white), 'white');
    plain(ctx, oval(x + gx * 0.1, -0.34 + gy * 0.1, isScared ? 0.08 : 0.12), INK);
  }
  drawHalf(ctx, kind, 'bottom');
  ctx.save();
  ctx.translate(0, -gap * 0.36);
  ctx.rotate(gap * 0.12);
  drawHalf(ctx, kind, 'top');
  ctx.restore();
  for (const crack of CRACKS.slice(0, cracks)) {
    const path = shape((p) => { for (const [x, y] of crack) p.lineTo(x, y); });
    line(ctx, path, INK, 0.13);
    line(ctx, path, light, 0.065);
  }
}
