/**
 * How everybody dances. `p` counts the beats of the music, so p = 2.5 is in the middle of the third one. Two beats are one sway.
 * All of it is waves: no steps, no corners. Every eighth beat somebody cannot hold back any longer (`star`).
 */
import { abs, between, cos, max, PI, sin, smooth, squash } from './moves.js';

const dip = (p) => (1 - cos(p * PI * 2)) / 2;           // down on every beat
const sway = (p) => sin(p * PI);                        // left on one, right on two
/** 0..1..0 during the last beats of every phrase */
const star = (p, phrase = 8, beats = 3) => between(p % phrase, phrase - beats, phrase - beats + 0.5, phrase - 0.6, phrase - 0.05);

export const DANCES = {
  /** The waddle: all hips, and a head that is always late. */
  duck(p) {
    const s = sway(p);
    const flap = star(p);
    return { x: s * 0.13, angle: s * 0.1, lean: s * 0.08, headAngle: -sway(p - 0.35) * 0.16, headX: sin((p - 0.2) * PI * 2) * 0.05, ...squash(dip(p) * 0.05), step: s, tail: s, arms: [0.32 + s * 0.16 + flap * (0.2 + 0.22 * sin(p * PI * 4)), 0.32 - s * 0.16 + flap * (0.2 - 0.22 * sin(p * PI * 4))], mouth: flap * 0.6, eyes: flap > 0.5 ? 'happy' : 'open' };
  },
  /** Deep knees, and one arm after the other to the sky. */
  frog(p) {
    const s = sway(p);
    return { ...squash(dip(p) * 0.13), headY: dip(p - 0.12) * 0.05, headAngle: s * 0.13, lean: s * 0.06, arms: [0.55 + s * 0.38, 0.55 - s * 0.38], step: s * 0.4, mouth: 0.25 + star(p) * 0.6, eyes: star(p) > 0.5 ? 'happy' : 'open' };
  },
  /** He is a gentleman: nothing bends. Only the whole penguin tilts, while his face pretends nothing is going on. */
  penguin(p) {
    const s = sway(p / 1);
    const spin = star(p, 16, 2.4);
    return { angle: s * 0.17, x: s * 0.1, headAngle: -s * 0.17, step: s, arms: [0.4 + spin * 0.5, 0.4 + spin * 0.5], sx: spin ? cos(smooth(((p % 16) - 13.6) / 2.4) * PI * 2) || 0.02 : 1, brows: 0.35, look: [0, 0], tail: s };
  },
  /** Far too cool. Half as fast as everybody else. */
  cat(p) {
    const s = sway(p / 2);
    const snap = dip(p) ** 3;
    return { x: s * 0.17, lean: s * 0.13, headAngle: s * 0.12, headY: dip(p) * 0.035, arms: [0.3 + max(0, s) * 0.18 * snap, 0.3 + max(0, -s) * 0.18 * snap], step: s * 0.5, tail: sway(p / 2 - 0.3) * 1.1, eyes: star(p) > 0.4 ? 'happy' : 'tired' };
  },
  /** The belly leads. The pig follows. */
  pig(p) {
    const s = sway(p);
    const turn = star(p, 12, 3);
    return { ...squash(0.075 * sin(p * PI * 2)), x: s * 0.08, angle: -s * 0.05, headAngle: s * 0.14, arms: [0.2 + turn * 0.6, 0.2 + turn * 0.6], step: s, tail: sin(p * PI * 2), mouth: 0.2 + turn * 0.5, eyes: turn > 0.4 ? 'happy' : 'open', y: -turn * abs(sin(p * PI)) * 0.3 };
  },
  /** Forward with the chin, and bite the beat. */
  croc(p) {
    const s = sway(p);
    return { headX: 0.05 + sin(p * PI * 2) * 0.08, headAngle: -0.05 + dip(p) * 0.09, mouth: 0.1 + dip(p - 0.15) * (0.28 + star(p) * 0.5), lean: s * 0.09, ...squash(dip(p) * 0.04), arms: [0.3 - s * 0.14, 0.3 + s * 0.14], step: s, tail: sway(p - 0.4), brows: 0.3 };
  },
  /** Seaweed with a face: a wave goes in at the feet and comes out of the arms. */
  axolotl(p) {
    const wave = (late) => sway(p - late);
    return { lean: wave(0) * 0.16, headAngle: wave(0.35) * 0.22, headX: wave(0.35) * 0.05, arms: [0.5 + wave(0.6) * 0.36, 0.5 - wave(0.85) * 0.36], flare: 0.5 + wave(0.5) * 0.5, tail: wave(0.7), step: wave(0) * 0.4, mouth: 0.25, eyes: star(p) > 0.4 ? 'happy' : 'open' };
  },
  /** Ballet. In her head she weighs nothing. */
  hippo(p) {
    const s = sway(p / 2);
    const thump = between(p % 8, 6.62, 7.02, 7.1, 7.9);
    return { angle: s * 0.09, x: s * 0.12, headAngle: -s * 0.18, arms: [0.72 + s * 0.24, 0.72 - s * 0.24], step: s * 1.3, y: -between(p % 8, 5.8, 6.35, 6.4, 6.98) * 0.4, ...squash(thump * 0.13), eyes: thump > 0.3 ? 'wide' : 'happy', brows: -0.3 };
  },
  /** Somebody's father at a wedding: elbows, hips, and then the finger that points at the ceiling. */
  shark(p) {
    const s = sway(p);
    const point = star(p, 8, 3.6);
    const side = sway(p / 2);
    return { x: s * 0.11, lean: -s * 0.12, headAngle: s * 0.12, headX: sin(p * PI * 2 - 0.7) * 0.035, ...squash(dip(p) * 0.055), step: s, tail: sway(p - 0.3), arms: [0.36 + s * 0.1 + point * max(0, side) * 0.55, 0.36 - s * 0.1 + point * max(0, -side) * 0.55], mouth: point * 0.5, eyes: point > 0.5 ? 'happy' : 'open' };
  },
};
