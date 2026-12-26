/**
 * What makes a frog a frog. Everybody has the same head place, eyes and shoulders, so hats, faces and dances work for all of them.
 * A species is a table of painters, drawn in this order: behind, crest, body, (cape...), arms, head, eyes, mouth, (hats). The crest, head and hats move together.
 *   (0.08, -0.52) is the middle of the head, its radius 0.6; the eyes are at (-0.14, -0.6) and (0.36, -0.6); feet stand on y = 1.12.
 *   pose: see critters.js   c: the colour of this one
 */
import { ball, blob, oval, shape, tubeLine, vinyl } from './paint.js';
import { shade } from './colors.js';
import { INK, line, plain, polygon, toy } from './wears.js';

const SHOULDERS = { left: [-0.46, 0.36], right: [0.62, 0.36] };
const FACE = { left: [-0.08, -0.12], right: [0.34, -0.12] };          // where hands go to cover a mouth
const MOUTH = '#7a1030';
const TONGUE = '#ff6f8e';

/** An arm that hangs at 0, points sideways at 0.5 and cheers at 1. */
function arm(ctx, side, raise, color, cover, { long = 0.55, thick = 0.24, hand = shade(color, 0.12) } = {}) {
  const [x, y] = SHOULDERS[side];
  const sign = side === 'left' ? -1 : 1;
  const at = Math.PI * (0.42 - raise * 0.7);
  const free = [x + sign * Math.cos(at) * long, y + Math.sin(at) * long];
  const [ex, ey] = free.map((value, i) => value + (FACE[side][i] - value) * cover);
  tubeLine(ctx, shape((p) => { p.moveTo(x, y); p.quadraticCurveTo(x + sign * (0.2 + cover * 0.22), y + 0.12 - raise * 0.1 * (1 - cover), ex, ey); }), color, thick);
  ball(ctx, ex, ey, thick * 0.62, hand, { edge: 0.035, gloss: 0.3 });
}

/** A wing or flipper that turns around the shoulder. */
function wing(ctx, side, raise, color, cover, { long = 0.62, wide = 0.21 } = {}) {
  const [x, y] = SHOULDERS[side];
  const sign = side === 'left' ? -1 : 1;
  ctx.save();
  ctx.translate(x, y - 0.02);
  ctx.scale(sign, 1);
  ctx.rotate(Math.PI * ((0.36 - raise * 0.66) * (1 - cover) - 0.68 * cover));
  vinyl(ctx, blob([[-0.08, -wide * 0.7], [long * 0.55, -wide], [long, -0.02], [long * 0.55, wide], [-0.08, wide * 0.7]]), color, { x: -0.08, y: -wide, w: long, h: wide * 2, gloss: 0.25, edge: 0.045 });
  ctx.restore();
}

/** @param pose.step -1..1: which foot is up */
function feet(ctx, { step = 0 }, color, { wide = 0.26, x = 0.32 } = {}) {
  for (const side of [-1, 1]) ball(ctx, 0.04 + side * x, 1.08 - Math.max(0, side * step) * 0.2, wide, color, { edge: 0.04, gloss: 0.3, h: wide });
}
const flatFeet = (ctx, { step = 0 }, color) => { for (const side of [-1, 1]) { const y = 1.1 - Math.max(0, side * step) * 0.2; vinyl(ctx, blob([[0.04 + side * 0.18, y - 0.1], [0.04 + side * 0.32, y - 0.12], [0.04 + side * 0.32 + 0.24, y + 0.08], [0.04 + side * 0.32 - 0.2, y + 0.1]]), color, { x: side * 0.32 - 0.2, y: y - 0.12, w: 0.5, h: 0.22, gloss: 0.2, edge: 0.04 }); } };

const trunk = (ctx, color, { wide = 0.66, top = -0.05, bottom = 1.12, belly = null } = {}) => {
  vinyl(ctx, blob([[0.06 - wide * 0.62, top], [0.06 + wide * 0.62, top], [0.06 + wide, 0.62], [0.06 + wide * 0.62, bottom], [0.06 - wide * 0.62, bottom], [0.06 - wide, 0.62]]), color, { x: 0.06 - wide, y: top, w: wide * 2, h: bottom - top, edge: 0.06 });
  if (belly) plain(ctx, oval(0.1, 0.66, wide * 0.62, 0.4), belly);
};
const head = (ctx, color, rx = 0.6, ry = rx) => vinyl(ctx, oval(0.08, -0.52, rx, ry), color, { x: 0.08 - rx, y: -0.52 - ry, w: rx * 2, h: ry * 2, edge: 0.06 });

/** A wide mouth: a smile that opens. */
function grin(ctx, { mouth, sad = 0 }, { x = 0.12, y = -0.2, wide = 0.36, teeth = 0 } = {}) {
  if (mouth > 0.05) {
    const open = shape((p) => { p.moveTo(x - wide, y - 0.04); p.quadraticCurveTo(x, y + 0.02, x + wide, y - 0.04); p.quadraticCurveTo(x + wide * 0.8, y + 0.12 + mouth * 0.42, x, y + 0.1 + mouth * 0.44); p.quadraticCurveTo(x - wide * 0.8, y + 0.12 + mouth * 0.42, x - wide, y - 0.04); });
    plain(ctx, open, MOUTH);
    ctx.save(); ctx.clip(open);
    plain(ctx, oval(x, y + 0.16 + mouth * 0.34, wide * 0.6, 0.15), TONGUE);
    if (teeth) sawteeth(ctx, x - wide, x + wide, y - 0.05, teeth, 0.12);
    ctx.restore();
    line(ctx, open, INK, 0.05);
  } else {
    const bend = sad ? -0.14 : 0.16;
    line(ctx, shape((p) => { p.moveTo(x - wide, y - bend * 0.3); p.quadraticCurveTo(x, y + bend, x + wide, y - bend * 0.3); }), INK, 0.055);
  }
}
const sawteeth = (ctx, from, to, y, count, long) => { const step = (to - from) / count; for (let i = 0; i < count; i++) plain(ctx, polygon([[from + i * step, y], [from + (i + 1) * step, y], [from + (i + 0.5) * step, y + long]]), 'white'); };

export const SPECIES = {
  duck: {
    behind(ctx, c, pose) { flatFeet(ctx, pose, '#ff7a1a'); },
    body(ctx, c) { vinyl(ctx, blob([[-1.0, 0.24], [-0.62, 0.34], [-0.2, 0.02], [0.4, 0.02], [0.82, 0.42], [0.72, 0.96], [-0.1, 1.1], [-0.86, 0.9]]), c, { x: -1, y: 0, w: 1.85, h: 1.1, edge: 0.06 }); },
    head(ctx, c) { ball(ctx, 0.08, -0.52, 0.6, c, { edge: 0.06 }); },
    arm: (ctx, side, raise, c, cover) => wing(ctx, side, raise, shade(c, -0.1), cover),
    mouth(ctx, c, { mouth }) {
      if (mouth > 0.05) plain(ctx, oval(0.28, -0.16, 0.27, 0.1 + mouth * 0.17), MOUTH);
      vinyl(ctx, blob([[-0.1, -0.22], [0.26, -0.4], [0.68, -0.24], [0.3, -0.12]]), '#ff7a1a', { x: -0.1, y: -0.4, w: 0.78, h: 0.28, gloss: 0.6, edge: 0.045 });
      vinyl(ctx, blob([[0.02, -0.12 + mouth * 0.24], [0.28, -0.1 + mouth * 0.26], [0.54, -0.13 + mouth * 0.24], [0.28, 0.02 + mouth * 0.28]]), '#e85f0c', { x: 0, y: -0.12 + mouth * 0.24, w: 0.56, h: 0.15, gloss: 0, edge: 0.04 });
    },
  },

  frog: {
    behind(ctx, c, pose) {
      for (const side of [-1, 1]) vinyl(ctx, oval(0.06 + side * 0.56, 0.82, 0.34, 0.27, side * 0.5), shade(c, -0.1), { x: 0.06 + side * 0.56 - 0.34, y: 0.55, w: 0.68, h: 0.54, gloss: 0.3, edge: 0.05 });
      flatFeet(ctx, pose, shade(c, -0.05));
    },
    body(ctx, c) { trunk(ctx, c, { wide: 0.6, belly: shade(c, 0.55) }); },
    head(ctx, c) { for (const x of [-0.16, 0.38]) ball(ctx, x, -0.72, 0.33, c, { edge: 0.06, gloss: 0.4 }); vinyl(ctx, oval(0.1, -0.36, 0.74, 0.46), c, { x: -0.64, y: -0.82, w: 1.48, h: 0.92, edge: 0.06, gloss: 0 }); for (const x of [-0.16, 0.38]) plain(ctx, oval(x, -0.66, 0.29), c); for (const x of [-0.46, 0.66]) plain(ctx, oval(x, -0.26, 0.12, 0.09), 'rgb(255 120 140 / .55)'); },
    arm: (ctx, side, raise, c, cover) => arm(ctx, side, raise, c, cover, { thick: 0.17, long: 0.6, hand: shade(c, 0.35) }),
    mouth(ctx, c, pose) { grin(ctx, pose, { x: 0.11, y: -0.2, wide: 0.5 }); for (const x of [0.06, 0.18]) plain(ctx, oval(x, -0.36, 0.028), INK); },
  },

  penguin: {
    lids: '#e3e9f6',                                                               // its eyes are in the white part of the face
    behind(ctx, c, pose) { flatFeet(ctx, pose, '#ff9a1f'); },
    body(ctx, c) { trunk(ctx, c, { wide: 0.64, belly: null }); plain(ctx, oval(0.12, 0.6, 0.47, 0.5), '#ffffff'); },
    head(ctx, c) { ball(ctx, 0.08, -0.52, 0.6, c, { edge: 0.06 }); for (const x of [-0.12, 0.34]) plain(ctx, oval(x, -0.5, 0.31, 0.36), '#ffffff'); plain(ctx, oval(0.11, -0.22, 0.4, 0.2), '#ffffff'); for (const x of [-0.34, 0.56]) plain(ctx, oval(x, -0.26, 0.11, 0.08), 'rgb(255 130 150 / .6)'); },
    arm: (ctx, side, raise, c, cover) => wing(ctx, side, raise, c, cover, { long: 0.68, wide: 0.16 }),
    mouth(ctx, c, { mouth }) { if (mouth > 0.05) plain(ctx, oval(0.13, -0.18, 0.16, 0.07 + mouth * 0.15), MOUTH); vinyl(ctx, polygon([[-0.05, -0.32], [0.31, -0.32], [0.14, -0.13]]), '#ffa01f', { x: -0.05, y: -0.32, w: 0.36, h: 0.2, gloss: 0.4, edge: 0.04 }); if (mouth > 0.05) vinyl(ctx, polygon([[0.03, -0.1 + mouth * 0.13], [0.23, -0.1 + mouth * 0.13], [0.13, 0.0 + mouth * 0.17]]), '#e87a0c', { x: 0, y: -0.1, w: 0.25, h: 0.2, gloss: 0, edge: 0.03 }); },
  },

  cat: {
    behind(ctx, c, { tail = 0 }) { tubeLine(ctx, shape((p) => { p.moveTo(-0.4, 0.92); p.bezierCurveTo(-1.05, 0.95, -1.1 + tail * 0.2, 0.3, -0.92 + tail * 0.42, -0.1); }), c, 0.2); },
    body(ctx, c, pose) { trunk(ctx, c, { wide: 0.56, belly: shade(c, 0.6) }); feet(ctx, pose, shade(c, 0.5), { wide: 0.2, x: 0.28 }); },
    head(ctx, c) {
      for (const [side, x] of [[-1, -0.3], [1, 0.46]]) { vinyl(ctx, polygon([[x - 0.24, -0.84], [x + side * 0.14, -1.4], [x + 0.26, -0.84]]), c, { x: x - 0.24, y: -1.4, w: 0.5, h: 0.56, gloss: 0, edge: 0.06 }); plain(ctx, polygon([[x - 0.11, -0.94], [x + side * 0.09, -1.23], [x + 0.13, -0.94]]), '#ff9ab5'); }
      head(ctx, c, 0.64, 0.56);
      for (const x of [-0.1, 0.08, 0.26]) line(ctx, shape((p) => { p.moveTo(x, -1.04); p.lineTo(x * 0.9 + 0.01, -0.9); }), shade(c, -0.4), 0.06);
    },
    arm: (ctx, side, raise, c, cover) => arm(ctx, side, raise, c, cover, { thick: 0.2, long: 0.5, hand: shade(c, 0.5) }),
    mouth(ctx, c, pose) {
      for (const side of [-1, 1]) for (const y of [-0.3, -0.2]) line(ctx, shape((p) => { p.moveTo(0.11 + side * 0.34, y + 0.02); p.lineTo(0.11 + side * 0.82, y - 0.05 + (y + 0.25) * 1.2); }), 'rgb(255 255 255 / .85)', 0.03);
      if (pose.mouth > 0.05) grin(ctx, pose, { x: 0.11, y: -0.18, wide: 0.17 });
      else line(ctx, shape((p) => { p.moveTo(-0.07, -0.18); p.quadraticCurveTo(0.03, -0.06, 0.11, -0.2); p.quadraticCurveTo(0.19, -0.06, 0.29, -0.18); }), INK, 0.05);
      plain(ctx, polygon([[0.03, -0.31], [0.19, -0.31], [0.11, -0.21]]), '#ff6f9a');
    },
  },

  pig: {
    behind(ctx, c, { tail = 0 }) { line(ctx, shape((p) => { for (let t = 0; t < 9; t += 0.3) p.lineTo(-0.62 - t * 0.045, 0.72 + Math.sin(t + tail * 3) * 0.11); }), shade(c, -0.15), 0.09); },
    body(ctx, c, pose) { trunk(ctx, c, { wide: 0.68, belly: shade(c, 0.35) }); feet(ctx, pose, shade(c, -0.35), { wide: 0.18 }); },
    head(ctx, c) { for (const [side, x] of [[-1, -0.34], [1, 0.5]]) vinyl(ctx, blob([[x - 0.2, -0.92], [x + side * 0.16, -1.24], [x + side * 0.34, -0.8], [x + side * 0.12, -0.72]]), shade(c, -0.12), { x: x - 0.34, y: -1.24, w: 0.68, h: 0.52, gloss: 0.2, edge: 0.05 }); head(ctx, c, 0.64, 0.58); for (const x of [-0.36, 0.62]) plain(ctx, oval(x, -0.26, 0.13, 0.09), 'rgb(255 70 110 / .35)'); },
    arm: (ctx, side, raise, c, cover) => arm(ctx, side, raise, c, cover, { thick: 0.22, long: 0.46, hand: shade(c, -0.35) }),
    mouth(ctx, c, pose) { if (pose.mouth > 0.05) grin(ctx, pose, { x: 0.13, y: -0.12, wide: 0.26 }); else line(ctx, shape((p) => { p.moveTo(-0.08, -0.1); p.quadraticCurveTo(0.13, 0.04, 0.34, -0.1); }), INK, 0.05); vinyl(ctx, oval(0.13, -0.3, 0.27, 0.19), shade(c, -0.12), { x: -0.14, y: -0.49, w: 0.54, h: 0.38, gloss: 0.5, edge: 0.05 }); for (const x of [0.04, 0.22]) plain(ctx, oval(x, -0.3, 0.05, 0.075), shade(c, -0.65)); },
  },

  croc: {
    behind(ctx, c, { tail = 0 }) { vinyl(ctx, blob([[-0.3, 0.6], [-0.9, 0.7 + tail * 0.1], [-1.24, 0.3 + tail * 0.3], [-1.0, 0.92 + tail * 0.1], [-0.3, 1.1]]), c, { x: -1.24, y: 0.3, w: 1, h: 0.8, gloss: 0, edge: 0.055 }); for (const [x, y] of [[-0.44, 0.1], [-0.58, 0.36], [-0.78, 0.6]]) toy(ctx, polygon([[x - 0.06, y + 0.14], [x - 0.24, y - 0.1], [x + 0.12, y - 0.06]]), shade(c, -0.25), x - 0.24, y - 0.1, 0.36, 0.24, { gloss: 0 }); },
    body(ctx, c, pose) { trunk(ctx, c, { wide: 0.58, belly: '#ffe9a8' }); for (const y of [0.44, 0.62, 0.8]) line(ctx, shape((p) => { p.moveTo(-0.2, y); p.quadraticCurveTo(0.1, y + 0.05, 0.4, y); }), 'rgb(180 130 30 / .5)', 0.035); feet(ctx, pose, c, { wide: 0.2 }); },
    head(ctx, c) { for (const x of [-0.16, 0.38]) ball(ctx, x, -0.74, 0.31, c, { edge: 0.055, gloss: 0.3 }); head(ctx, c, 0.56, 0.46); for (const x of [-0.16, 0.38]) plain(ctx, oval(x, -0.66, 0.27), c); },
    arm: (ctx, side, raise, c, cover) => arm(ctx, side, raise, c, cover, { thick: 0.19, long: 0.48 }),
    mouth(ctx, c, { mouth }) {                                                     // the longest nose in the bath, and it really snaps
      const jaw = mouth * 0.5;
      vinyl(ctx, blob([[-0.36, -0.2 + jaw * 0.3], [0.4, -0.16 + jaw * 0.8], [0.98, -0.18 + jaw], [0.92, 0.02 + jaw], [0.2, 0.1 + jaw * 0.6], [-0.3, 0]]), shade(c, -0.14), { x: -0.36, y: -0.2, w: 1.34, h: 0.4 + jaw, gloss: 0, edge: 0.05 });
      if (mouth > 0.05) { plain(ctx, blob([[-0.2, -0.22], [0.5, -0.2], [0.94, -0.2], [0.9, -0.16 + jaw], [0.3, -0.14 + jaw * 0.8]]), MOUTH); for (let i = 0; i < 4; i++) plain(ctx, polygon([[0.22 + i * 0.17, -0.12 + jaw * 0.82], [0.36 + i * 0.17, -0.12 + jaw * 0.86], [0.29 + i * 0.17, -0.28 + jaw * 0.84]]), 'white'); }
      vinyl(ctx, blob([[-0.38, -0.34], [0.1, -0.5], [0.62, -0.42], [1.02, -0.44], [1.08, -0.24], [0.9, -0.14], [0.2, -0.14], [-0.3, -0.16]]), c, { x: -0.38, y: -0.5, w: 1.46, h: 0.36, gloss: 0.4, edge: 0.05 });
      sawteeth(ctx, -0.02, 1.0, -0.16, 6, 0.12);
      for (const x of [0.86, 0.98]) plain(ctx, oval(x, -0.38, 0.03), INK);
    },
  },

  axolotl: {
    behind(ctx, c, { tail = 0 }) {
      vinyl(ctx, blob([[-0.3, 0.7], [-1.0, 0.4 + tail * 0.25], [-1.2, 0.66 + tail * 0.3], [-0.86, 0.96 + tail * 0.1], [-0.3, 1.08]]), shade(c, 0.15), { x: -1.2, y: 0.4, w: 0.9, h: 0.7, gloss: 0.2, edge: 0.05 });
    },
    crest(ctx, c, { tail = 0, flare = 0 }) {
      for (const side of [-1, 1]) for (const [i, at] of [-0.62, -0.14, 0.34].entries()) { // the feathers behind its ears: they breathe
        ctx.save();
        ctx.translate(0.08 + side * 0.52, -0.52 + i * 0.16);
        ctx.scale(side, 1);
        ctx.rotate(at - flare * 0.35 * (1 - i) + tail * 0.12);
        const long = 0.52 + flare * 0.16;
        line(ctx, shape((p) => { p.moveTo(0, 0); p.lineTo(long, 0); }), INK, 0.2);
        for (let k = 0; k < 4; k++) for (const up of [-1, 1]) line(ctx, shape((p) => { p.moveTo(0.14 + k * 0.1, 0); p.lineTo(0.24 + k * 0.1, up * 0.13); }), '#ff4f8a', 0.075);
        line(ctx, shape((p) => { p.moveTo(0, 0); p.lineTo(long, 0); }), '#ff7fae', 0.1);
        ctx.restore();
      }
    },
    body(ctx, c, pose) { trunk(ctx, c, { wide: 0.52, belly: shade(c, 0.6) }); feet(ctx, pose, shade(c, 0.1), { wide: 0.18, x: 0.28 }); },
    head(ctx, c) { head(ctx, c, 0.72, 0.52); for (const x of [-0.44, 0.6]) plain(ctx, oval(x, -0.36, 0.13, 0.08), 'rgb(255 60 120 / .45)'); for (const [x, y] of [[-0.02, -0.92], [0.18, -0.94], [0.1, -0.84]]) plain(ctx, oval(x, y, 0.03), shade(c, -0.35)); },
    arm: (ctx, side, raise, c, cover) => arm(ctx, side, raise, c, cover, { thick: 0.16, long: 0.46 }),
    mouth(ctx, c, pose) { grin(ctx, pose, { x: 0.1, y: -0.24, wide: 0.34 }); },
  },

  hippo: {
    behind() {},
    body(ctx, c, pose) { trunk(ctx, c, { wide: 0.78, belly: shade(c, 0.3) }); feet(ctx, pose, shade(c, -0.1), { wide: 0.26, x: 0.38 }); },
    head(ctx, c) { for (const x of [-0.36, 0.52]) { ball(ctx, x, -0.98, 0.17, c, { edge: 0.05, gloss: 0 }); plain(ctx, oval(x, -0.97, 0.08), '#ff9ab5'); } head(ctx, c, 0.6, 0.54); },
    arm: (ctx, side, raise, c, cover) => arm(ctx, side, raise, c, cover, { thick: 0.29, long: 0.5 }),
    mouth(ctx, c, { mouth }) {
      if (mouth > 0.05) { vinyl(ctx, oval(0.14, 0.0 + mouth * 0.2, 0.54, 0.24), shade(c, -0.12), { x: -0.4, y: -0.2, w: 1.08, h: 0.5, gloss: 0, edge: 0.05 }); plain(ctx, oval(0.14, -0.08 + mouth * 0.12, 0.47, 0.12 + mouth * 0.14), MOUTH); plain(ctx, oval(0.14, 0.02 + mouth * 0.2, 0.26, 0.1), TONGUE); for (const x of [-0.14, 0.34]) toy(ctx, shape((p) => p.roundRect(x, -0.02 + mouth * 0.16, 0.13, 0.17, 0.04)), '#fff8e0', x, -0.02, 0.13, 0.17, { edge: 0.03, gloss: 0 }); }
      vinyl(ctx, oval(0.14, -0.24, 0.66, 0.3), shade(c, 0.1), { x: -0.52, y: -0.54, w: 1.32, h: 0.6, gloss: 0.5, edge: 0.055 });
      for (const x of [-0.12, 0.4]) plain(ctx, oval(x, -0.34, 0.07, 0.055), shade(c, -0.6));
      if (mouth <= 0.05) line(ctx, shape((p) => { p.moveTo(-0.24, -0.12); p.quadraticCurveTo(0.14, 0.02, 0.52, -0.12); }), INK, 0.05);
    },
  },

  shark: {
    behind(ctx, c, { tail = 0 }) {
      vinyl(ctx, blob([[-0.36, 0.72], [-0.92, 0.52 + tail * 0.2], [-1.2, 0.06 + tail * 0.25], [-1.02, 0.6 + tail * 0.2], [-1.24, 1.04 + tail * 0.1], [-0.36, 1.02]], 0.35), c, { x: -1.24, y: 0.06, w: 0.9, h: 1, gloss: 0, edge: 0.055 });
    },
    crest(ctx, c) {
      vinyl(ctx, blob([[-0.3, -0.66], [-0.66, -1.42], [-0.02, -1.0], [0.16, -0.8]], 0.3), shade(c, -0.12), { x: -0.66, y: -1.42, w: 0.8, h: 0.8, gloss: 0, edge: 0.055 });
    },
    body(ctx, c, pose) { trunk(ctx, c, { wide: 0.6 }); plain(ctx, oval(0.14, 0.62, 0.42, 0.46), '#ffffff'); feet(ctx, pose, shade(c, -0.12), { wide: 0.19 }); },
    head(ctx, c) { vinyl(ctx, blob([[-0.56, -0.42], [-0.34, -0.98], [0.2, -1.12], [0.62, -0.86], [0.92, -0.5], [0.6, -0.04], [0.06, 0.06], [-0.42, -0.06]]), c, { x: -0.56, y: -1.12, w: 1.48, h: 1.18, edge: 0.06 }); plain(ctx, blob([[-0.36, -0.24], [0.2, -0.36], [0.78, -0.34], [0.56, -0.04], [0.06, 0.03], [-0.32, -0.08]]), '#ffffff'); for (const x of [-0.46, -0.38]) line(ctx, shape((p) => { p.moveTo(x, -0.46); p.lineTo(x + 0.03, -0.24); }), shade(c, -0.45), 0.035); },
    arm: (ctx, side, raise, c, cover) => wing(ctx, side, raise, shade(c, -0.06), cover, { long: 0.66, wide: 0.19 }),
    mouth(ctx, c, pose) { if (pose.mouth > 0.05) grin(ctx, pose, { x: 0.2, y: -0.24, wide: 0.44, teeth: 7 }); else { line(ctx, shape((p) => { p.moveTo(-0.24, -0.26); p.quadraticCurveTo(0.2, 0.02, 0.62, -0.3); }), INK, 0.055); sawteeth(ctx, -0.06, 0.46, -0.13, 5, 0.09); } },
  },
};
