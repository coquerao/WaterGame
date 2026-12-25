/** Googly eyes on the rings. They look where they are going, blink, panic while falling, and are very proud once they sit on a peg. */
import { oval, shape } from './paint.js';

const INK = '#1b1030';
const EYE = 0.17;
const GAP = 0.165;

export const FACE_PARTS = {
  'eye-white': [[-0.2, -0.2, 0.4, 0.4], (ctx) => { ctx.fillStyle = INK; ctx.fill(oval(0, 0, 0.19)); ctx.fillStyle = 'white'; ctx.fill(oval(0, 0, 0.158)); }, 1.6],
  'eye-pupil': [[-0.1, -0.1, 0.2, 0.2], (ctx) => { ctx.fillStyle = INK; ctx.fill(oval(0, 0, 0.09)); ctx.fillStyle = 'white'; ctx.fill(oval(-0.03, -0.03, 0.03)); }, 1.8],
  'eye-happy': [[-0.2, -0.2, 0.4, 0.4], (ctx) => { ctx.lineCap = 'round'; for (const [width, color] of [[0.12, INK], [0.055, 'white']]) { ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(shape((p) => p.arc(0, 0.07, 0.12, Math.PI * 1.08, Math.PI * 1.92))); } }, 1.6],
};

function drawFace(stamps, ring, seconds) {
  const panic = Math.min(1, Math.max(0, -ring.vy - 2.6) / 2.5) * (ring.state === 'free' ? 1 : 0);
  const size = Math.min(1, ring.age * 5) * (1 + panic * 0.35);
  const isProud = ring.state === 'hooked';
  const isBlinking = (seconds + ring.id * 0.71) % 2.9 > 2.78;
  const c = Math.cos(ring.angle);
  const s = Math.sin(ring.angle);
  const front = -0.3 * Math.sin(ring.lean) - 0.02; // the lower edge of a ring that leans towards you is the front
  for (const side of [-1, 1]) {
    const x = ring.x + side * GAP * c - front * s;
    const y = ring.y + side * GAP * s + front * c;
    const pose = { angle: ring.angle * 0.5, light: 0.8 };
    if (isProud || isBlinking) { stamps.add('eye-happy', x, y, { ...pose, scale: size * (EYE / 0.17), scaleY: isProud ? size : size * 0.35 }); continue; }
    stamps.add('eye-white', x, y, { ...pose, scaleX: size, scaleY: size * (1 + panic * 0.25) });
    const look = Math.hypot(ring.vx, ring.vy) || 1;
    const far = Math.min(0.06, look * 0.02);
    stamps.add('eye-pupil', x + (ring.vx / look) * far, y + (ring.vy / look) * far, { ...pose, scale: size * (1 - panic * 0.35) });
  }
}

export function drawFaces(stamps, round, seconds) {
  for (const ring of round.rings) if (ring.toss === 'ring' && ring.state !== 'gone' && Math.abs(Math.sin(ring.angle)) < 0.85) drawFace(stamps, ring, seconds);
}
