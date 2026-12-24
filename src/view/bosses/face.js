/** Eyes that look at the nearest ring, blink, get angry, dizzy or knocked out. Every boss wears them. */
import { rgb } from '../colors.js';

const BLINK_EVERY = 3.4;
const BLINK = 0.14;

/** What the eyes look at: the closest free ring. */
export function gazeOf(boss, rings) {
  const near = rings.filter(({ isFree }) => isFree).sort((a, b) => Math.hypot(a.x - boss.x, a.y - boss.y) - Math.hypot(b.x - boss.x, b.y - boss.y))[0];
  if (!near) return { x: 0, y: 0 };
  const away = Math.hypot(near.x - boss.x, near.y - boss.y) || 1;
  return { x: (near.x - boss.x) / away, y: (near.y - boss.y) / away };
}

/** @param eyes [[x, y, size, browSide], ...] @param skin the colour of the eyelids */
export function drawEyes(stamps, boss, eyes, { gaze, skin, flash }) {
  const blinks = boss.seconds % BLINK_EVERY < BLINK;
  for (const [x, y, size, side] of eyes) {
    if (boss.isBeaten) { stamps.add('cross', x, y, { scale: size * 1.25, flash }); continue; }
    if (boss.mood === 'dizzy') { stamps.add('spiral', x, y, { scale: size, angle: boss.seconds * 7 * side, flash }); continue; }
    stamps.add('eye', x, y, { scale: size, flash });
    stamps.add('pupil', x + gaze.x * 0.17 * size, y + gaze.y * 0.17 * size, { scale: size * (boss.mood === 'warn' ? 0.7 : 1), flash });
    const closed = blinks || boss.hurtLeft > 0.2 ? 1 : boss.isAngry || boss.mood === 'attack' ? 0.42 : 0;
    if (closed) stamps.add('lid', x, y + (closed === 1 ? -0.04 : 0.16) * size, { scale: size * 1.04, scaleY: size * (closed === 1 ? 1.1 : 0.72), angle: closed === 1 ? 0 : -side * 0.32, tint: rgb(skin), flash });
    const raised = boss.mood === 'warn' ? 0.24 : 0;
    stamps.add('brow', x, y + (0.5 + raised) * size, { scale: size, scaleX: -side * size, angle: side * (boss.isAngry || boss.mood === 'attack' ? 0.42 : -0.12), flash });
  }
}

/** A chain of parts along a bent line, for arms and stalks. */
export function drawChain(stamps, name, from, to, { bend = 0, count = 12, scale = [1, 0.5], swing = 0, options = {} }) {
  for (let i = 0; i < count; i++) {
    const part = i / (count - 1);
    const out = Math.sin(part * Math.PI) * bend + Math.sin(part * 6 + swing) * 0.12 * part;
    stamps.add(name, from.x + (to.x - from.x) * part + out, from.y + (to.y - from.y) * part, { scale: scale[0] + (scale[1] - scale[0]) * part, angle: Math.sin(part * 5 + swing) * 0.3, ...options });
  }
}
