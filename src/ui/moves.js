/**
 * Curves and poses for everybody who moves. A pose is plain numbers, so any two of them can melt into each other.
 *   x, y       where it is, in heads (y: up is negative)      angle, pivot   how it leans, and around which height (FLOOR = its feet)
 *   sx, sy     stretch and squash        size                 lean           the body bends sideways, the feet stay
 *   headX, headY, headAngle              arms [left, right] 0 hangs, 0.5 points sideways, 1 cheers      cover  0..1: hands before the mouth
 *   mouth, brows, step, tail, flare      see view/critters.js                shake  trembling
 *   and what can not be half: eyes, look [x, y], props (see view/props.js), isHidden
 */
export const { PI, sin, cos, abs, max, min } = Math;
export const FLOOR = 1.14;            // where the feet are

export const REST = { x: 0, y: 0, angle: 0, pivot: FLOOR, sx: 1, sy: 1, size: 1, lean: 0, headX: 0, headY: 0, headAngle: 0, armL: 0.06, armR: 0.06, cover: 0, mouth: 0, brows: 0, step: 0, tail: 0, flare: 0.3, shake: 0 };
export const CHANNELS = Object.keys(REST);

export const smooth = (t) => { const s = min(1, max(0, t)); return s * s * (3 - 2 * s); };
export const part = (t, from, to) => min(1, max(0, (t - from) / (to - from)));
/** 0 -> 1 between a and b, stays, and back to 0 between c and d. */
export const between = (t, a, b, c, d) => smooth(part(t, a, b)) * (1 - smooth(part(t, c, d)));
/** Smoothly through [time, value] points: nothing that uses this can snap. */
export function through(t, points) {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (t < points[i][0]) return points[i - 1][1] + (points[i][1] - points[i - 1][1]) * smooth(part(t, points[i - 1][0], points[i][0]));
  return points.at(-1)[1];
}
export const squash = (amount) => ({ sx: 1 + amount, sy: 1 - amount });
/** Jelly: a wobble that dies away, beginning at zero. */
export const jelly = (t, strength = 0.2, speed = 15, calm = 4.5) => (t <= 0 ? 0 : strength * sin(t * speed) * Math.exp(-t * calm));
/** Up and down again. @param from, to when it leaves the floor and lands */
export const leap = (t, from, to, high) => { const p = part(t, from, to); return -high * 4 * p * (1 - p); };
/** A whole jump: crouch, stretch, fly, land, wobble. */
export function jump(t, start, seconds, high) {
  const [up, down] = [start + 0.14, start + 0.14 + seconds];
  const crouch = between(t, start, start + 0.1, start + 0.1, up + 0.05) * 0.2;
  const fly = between(t, up, up + 0.08, down - 0.1, down) * 0.12;
  return { y: leap(t, up, down, high), ...squash(crouch - fly + between(t, down - 0.02, down + 0.05, down + 0.05, down + 0.16) * min(0.3, 0.12 + high * 0.07) + jelly(t - down - 0.12, 0.07)) };
}

/** Two halves of `arms` become two channels, and whatever is not mentioned is at rest. */
export const whole = ({ arms, ...pose }) => ({ ...REST, ...(arms && { armL: arms[0], armR: arms[1] }), ...pose });

/** @param share 0 = the first, 1 = the second */
export function melt(first, second, share) {
  if (share >= 1) return second;
  const pose = { ...second };
  for (const name of CHANNELS) pose[name] = first[name] + (second[name] - first[name]) * share;
  return pose;
}
