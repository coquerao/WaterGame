/**
 * Paints one friend from the bath gang in any mood. Unit: about one head; (0, 0) is the middle of the neck, y points down.
 * The pose is plain data, and `ui/puppet.js` makes it move:
 *   mouth 0..1   isBlinking   glance [x, y] -1..1   eyes: open, happy, wide, hearts, stars, dizzy, tired
 *   (also: shut)   brows -1 (worried) .. 1 (cross)   arms [left, right] 0..1 up   cover 0..1: both hands before the mouth   step -1..1   tail -1..1
 *   flare 0..1   turn: seconds, for dizzy eyes   headX, headY, headAngle: the head moves on its neck   hatY, hatAngle: and the hat on the head
 */
import { shade } from './colors.js';
import { oval, shape, star } from './paint.js';
import { SPECIES } from './species.js';
import { BEHIND, HATS, INK, line, NECK, plain, WEARS } from './wears.js';

export const CRITTER_BOX = { left: -1.3, top: -2.05, width: 2.6, height: 3.4 };
const EYES = [-0.14, 0.36];
const CALM = { mouth: 0, isBlinking: false, glance: [0.3, 0], eyes: 'open', brows: 0, arms: [0, 0], cover: 0, step: 0, tail: 0, flare: 0, turn: 0, headX: 0, headY: 0, headAngle: 0, hatY: 0, hatAngle: 0 };
const NECK_AT = [0.08, 0.04];
const CROWN_AT = [0.08, -1];

const heart = (x, y, r) => shape((p) => { p.moveTo(x, y + r); p.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.4, x, y - r * 0.4); p.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.1, x, y + r); });

const LOOKS = {
  open(ctx, x, { glance: [gx, gy] }) { round(ctx, x, 0.215, 0.115, gx * 0.09, gy * 0.08); },
  wide(ctx, x, { glance: [gx, gy] }) { round(ctx, x, 0.27, 0.075, gx * 0.1, gy * 0.1); },
  tired(ctx, x, pose, color) { LOOKS.open(ctx, x, pose); plain(ctx, shape((p) => { p.arc(x, -0.6, 0.235, Math.PI, 0); p.closePath(); }), shade(color, -0.14)); line(ctx, shape((p) => { p.moveTo(x - 0.23, -0.6); p.lineTo(x + 0.23, -0.6); }), INK, 0.055); },
  happy(ctx, x) { plain(ctx, oval(x, -0.6, 0.22), 'white'); line(ctx, shape((p) => p.arc(x, -0.52, 0.15, Math.PI * 1.08, Math.PI * 1.92)), INK, 0.085); },
  hearts(ctx, x, { turn }) { plain(ctx, oval(x, -0.6, 0.24), 'white'); plain(ctx, heart(x, -0.6, 0.15 + Math.sin(turn * 12) * 0.025), '#ff2f5e'); },
  stars(ctx, x, { turn }) { plain(ctx, oval(x, -0.6, 0.24), 'white'); plain(ctx, star(x, -0.6, 0.2, 0.09, 5, turn * 3), '#ffb400'); },
  dizzy(ctx, x, { turn }) { plain(ctx, oval(x, -0.6, 0.23), 'white'); line(ctx, shape((p) => { for (let t = 0; t < 13; t += 0.4) p.lineTo(x + Math.cos(t + turn * 9) * t * 0.0145, -0.6 + Math.sin(t + turn * 9) * t * 0.0145); }), INK, 0.045); },
};

function round(ctx, x, white, black, gx, gy) {
  plain(ctx, oval(x, -0.6, white + 0.025), INK);
  plain(ctx, oval(x, -0.6, white), 'white');
  plain(ctx, oval(x + gx, -0.58 + gy, black), INK);
  plain(ctx, oval(x + gx - 0.04, -0.63 + gy, black * 0.35), 'white');
}

function drawEyes(ctx, color, pose) {
  for (const x of EYES) {
    if (pose.eyes === 'shut' || (pose.isBlinking && pose.eyes !== 'dizzy')) { plain(ctx, oval(x, -0.6, 0.24), INK); plain(ctx, oval(x, -0.6, 0.215), shade(color, -0.12)); line(ctx, shape((p) => p.arc(x, -0.64, 0.17, 0.3, Math.PI - 0.3)), INK, 0.05); continue; }
    if (pose.eyes !== 'open' && pose.eyes !== 'wide') plain(ctx, oval(x, -0.6, 0.245), INK);
    LOOKS[pose.eyes](ctx, x, pose, color);
  }
  if (!pose.brows) return;
  for (const [side, x] of [[-1, EYES[0]], [1, EYES[1]]]) line(ctx, shape((p) => { p.moveTo(x + side * 0.2, -0.9 - pose.brows * 0.08); p.lineTo(x - side * 0.16, -0.9 + pose.brows * 0.1); }), INK, 0.085);
}

/** @param friend one of content/friends.js */
export function drawCritter(ctx, { species = 'duck', color, wears }, pose = {}) {
  const now = { ...CALM, ...pose };
  if (typeof now.glance === 'number') now.glance = [now.glance, 0];
  if (wears.includes('sleepy') && now.eyes === 'open') now.eyes = 'tired';
  const kind = SPECIES[species];
  const wear = (fits) => { for (const name of wears) if (fits(name)) WEARS[name](ctx, { color }); };
  const arms = () => { for (const [i, side] of ['left', 'right'].entries()) kind.arm(ctx, side, now.arms[i], color, now.cover); };
  const onHead = (paint) => around(ctx, NECK_AT, now.headX, now.headY, now.headAngle, paint);
  kind.behind(ctx, color, now);
  onHead(() => { kind.crest?.(ctx, color, now); wear((name) => BEHIND.has(name) && !NECK.has(name)); });
  kind.body(ctx, color, now);
  wear((name) => BEHIND.has(name) && NECK.has(name));
  if (now.cover < 0.02) arms();                            // behind the head, always: an arm that changes sides would flicker
  onHead(() => {
    kind.head(ctx, color, now);
    drawEyes(ctx, kind.lids ?? color, now);
    kind.mouth(ctx, color, now);
  });
  wear((name) => !BEHIND.has(name) && NECK.has(name));
  onHead(() => {
    wear((name) => !BEHIND.has(name) && !NECK.has(name) && !HATS.has(name));
    around(ctx, CROWN_AT, 0, -now.hatY, now.hatAngle, () => wear((name) => HATS.has(name)));
  });
  if (now.cover >= 0.02) arms();
}

function around(ctx, [x, y], dx, dy, angle, paint) {
  ctx.save();
  ctx.translate(x + dx, y + dy);
  ctx.rotate(angle);
  ctx.translate(-x, -y);
  paint();
  ctx.restore();
}

/** Somebody you have not met yet: only a shadow. */
export function drawMystery(ctx, friend) {
  drawCritter(ctx, friend);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = '#2a1658';
  ctx.fillRect(-4, -4, 8, 8);
  ctx.globalCompositeOperation = 'source-over';
}
