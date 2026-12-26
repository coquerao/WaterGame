/**
 * Small films of one friend: moods, what a poke does, and one silly trick for every species.
 * An act is { seconds, at(s) -> what is different from standing still, cues: [[second, sound]] }. The long comedies are in sketches.js.
 */
import { abs, between, cos, jelly, jump, leap, max, min, part, PI, sin, smooth, squash, through } from './moves.js';

const HOPS = 3;

export const ACTS = {
  jump: { seconds: 0.95, at: (s) => ({ ...jump(s, 0, 0.42, 0.95), arms: [0.9, 0.9], eyes: 'happy', mouth: 0.8 }) },
  cheer: { seconds: 1.7, at: (s) => ({ ...jump(s % 0.56, 0, 0.32, 0.55), arms: [0.88 + 0.08 * sin(s * 22), 0.88 - 0.08 * sin(s * 22)], headAngle: 0.12 * sin(s * 11), eyes: 'stars', mouth: 0.9, step: sin(s * 11) }) },
  giggle: { seconds: 1.1, at: (s) => { const fun = between(s, 0, 0.15, 0.8, 1.1); return { headAngle: sin(s * 24) * 0.07 * fun, headY: abs(sin(s * 18)) * 0.05 * fun, ...squash(0.035 * sin(s * 30) * fun), cover: fun * 0.9, arms: [0.3, 0.3], eyes: 'happy', mouth: 0.35 }; } },
  boing: { seconds: 0.95, at: (s) => ({ ...squash(through(s, [[0, 0], [0.09, 0.4]]) * (s < 0.09 ? 1 : cos((s - 0.09) * 19) * Math.exp(-(s - 0.09) * 4.4))), eyes: s < 0.35 ? 'wide' : 'happy', mouth: 0.4, arms: [0.5, 0.5] }) },
  twirl: { seconds: 1.15, at: (s) => ({ sx: cos(smooth(s / 1.05) * PI * 4) || 0.02, y: leap(s, 0.12, 0.95, 0.5), arms: [0.62, 0.62], eyes: 'happy', mouth: 0.7 }) },
  shock: { seconds: 1.15, at: (s) => ({ ...jump(s, 0, 0.26, 0.5), arms: [0.66 + 0.04 * sin(s * 50), 0.66 - 0.04 * sin(s * 50)], headY: -0.06, eyes: 'wide', brows: -1, mouth: 0.8, flare: 1, tail: 0.8 }) },
  sulk: { seconds: 2.4, at: (s) => ({ sy: 0.94, headY: 0.09, headAngle: -0.16 + sin(s * 2.4) * 0.02, arms: [0, 0], eyes: 'tired', brows: 1, look: [-0.9, 0.5], step: max(0, sin(s * 9)) * 0.5 * between(s, 0.5, 0.7, 1.9, 2.2) }) },
  love: { seconds: 1.7, at: (s) => ({ lean: sin(s * 7) * 0.1, headAngle: sin(s * 7 - 0.6) * 0.17, arms: [0.3, 0.3], cover: 0.5, eyes: 'hearts', mouth: 0.3, props: [{ kind: 'heart', x: 0.9, y: -1.2 - s * 0.5, size: between(s, 0, 0.3, 1.1, 1.6) * 0.3 }, { kind: 'heart', x: -0.9, y: -0.6 - s * 0.6, size: between(s, 0.3, 0.6, 1.2, 1.7) * 0.22 }] }) },
  dizzy: { seconds: 2.2, at: (s) => { const calm = 1 - smooth(part(s, 1.2, 2.2)); return { lean: sin(s * 6) * 0.24 * calm, headAngle: sin(s * 6 - 0.9) * 0.3 * calm, x: sin(s * 4) * 0.22 * calm, step: sin(s * 6), arms: [0.42 + 0.16 * sin(s * 6), 0.42 - 0.16 * sin(s * 6)], eyes: 'dizzy', mouth: 0.3 }; } },

  // one trick for every species
  duck: { seconds: 2, cues: [[0.15, 'honk'], [0.75, 'honk'], [1.35, 'honk']], at(s) { // three proud honks, chin first
    const honk = max(between(s, 0.05, 0.17, 0.3, 0.5), between(s, 0.65, 0.77, 0.9, 1.1), between(s, 1.25, 1.37, 1.6, 1.9));
    return { headX: honk * 0.2, headAngle: -honk * 0.16, mouth: honk, ...squash(-honk * 0.06), arms: [0.25 + honk * 0.4, 0.25 + honk * 0.4], x: sin(s * PI) * 0.25, step: sin(s * 11), tail: sin(s * 20), eyes: honk > 0.5 ? 'happy' : 'open' };
  } },
  frog: { seconds: 3.1, cues: [[0, 'ribbit'], [1.62, 'splat'], [2.45, 'bloop']], at(s) { // hop, hop, HOP, and flat against the glass
    const hop = min(HOPS - 0.001, s / 0.54);
    const high = 0.55 + Math.floor(hop) * 0.42;
    const near = through(s, [[1.1, 1], [1.62, 1.72], [2.5, 1.72], [2.95, 1]]);
    const slide = smooth(part(s, 1.85, 2.5)) * (1 - smooth(part(s, 2.5, 2.95)));
    return { ...(s < 1.62 ? jump(s % 0.54, -0.1, 0.42, high) : squash(jelly(s - 1.62, 0.24, 26, 6) + 0.1 * (1 - smooth(part(s, 2.5, 2.9))))), size: near, ...(s >= 1.62 && { y: slide * 0.85 }), arms: [0.72, 0.72], eyes: s > 1.62 && s < 2.6 ? 'dizzy' : 'wide', mouth: 0.4 };
  } },
  penguin: { seconds: 2.9, cues: [[0.3, 'whoosh'], [2.35, 'squawk']], at(s) { // on his belly, out on one side and in on the other
    const lie = smooth(part(s, 0.05, 0.4)) * (1 - smooth(part(s, 2.1, 2.5)));
    const x = s < 1.2 ? smooth(part(s, 0.3, 1.2)) ** 1.5 * 4.6 : -4.6 * (1 - smooth(part(s, 1.2, 2.2)));
    return { angle: lie * PI * 0.46, y: -lie * 0.42, x, arms: [lie * 0.85, lie * 0.85], headAngle: -lie * 0.35, mouth: 0.6, eyes: 'happy', step: sin(s * 26) * lie, ...squash(jelly(s - 2.45, 0.12)) };
  } },
  cat: { seconds: 3.2, cues: [[0, 'meow'], [0.4, 'twins']], at(s) {            // it has almost caught its tail
    if (s > 1.9) return ACTS.dizzy.at((s - 1.9) * 1.6);
    const round = smooth(s / 1.9) * PI * 8;
    return { sx: cos(round) || 0.02, x: sin(round * 0.5) * 0.4, tail: sin(s * 30), arms: [0.42, 0.42], headAngle: 0.15 * sin(round * 0.5), look: [-1, 0.6], eyes: 'wide', mouth: 0.3 };
  } },
  pig: { seconds: 2.3, cues: [[0.1, 'oink'], [1.2, 'oink']], at: (s) => ({ pivot: 0.3, angle: through(s, [[0, 0], [1.05, PI * 2], [1.2, PI * 2], [2.2, 0]]), x: through(s, [[0, 0], [1.05, 1.5], [1.2, 1.5], [2.2, 0]]), arms: [0.7, 0.7], eyes: 'happy', mouth: 0.8, ...squash(jelly(s - 1.05, 0.09) + jelly(s - 2.15, 0.09)) }) },
  croc: { seconds: 2.1, cues: [[0.42, 'snap'], [0.92, 'snap'], [1.42, 'snap']], at(s) { // snap, snap, SNAP, and very pleased with it
    const open = max(between(s, 0.05, 0.32, 0.36, 0.44), between(s, 0.55, 0.82, 0.86, 0.94), between(s, 1, 1.3, 1.36, 1.44));
    return { mouth: s > 1.55 ? 0.4 : open * 1.3, headX: 0.12 * open + 0.08 * smooth(s), headAngle: -open * 0.14, lean: -0.08 * open, brows: 1 - 2 * smooth(part(s, 1.45, 1.7)), arms: [0.3 + open * 0.3, 0.3 + open * 0.3], eyes: s > 1.55 ? 'happy' : 'open', tail: sin(s * 12) };
  } },
  axolotl: { seconds: 2.2, cues: [[0, 'bloop'], [0.5, 'bloop'], [1, 'bloop']], at: (s) => { const fun = between(s, 0, 0.3, 1.6, 2.2); return { lean: sin(s * 9) * 0.3 * fun, headAngle: sin(s * 9 - 0.9) * 0.3 * fun, flare: 0.5 + 0.5 * sin(s * 12), arms: [0.5 + 0.4 * sin(s * 9 - 1.5) * fun, 0.5 - 0.4 * sin(s * 9 - 1.5) * fun], tail: sin(s * 9 - 2), eyes: 'happy', mouth: 0.6 }; } },
  hippo: { seconds: 2.7, cues: [[0.1, 'slip'], [1.5, 'boom']], at(s) {         // cannonball!
    return { y: leap(s, 0.3, 1.5, 4.4), ...squash(between(s, 0, 0.22, 0.24, 0.36) * 0.26 - between(s, 0.32, 0.45, 1.3, 1.48) * 0.1 + between(s, 1.47, 1.56, 1.58, 1.8) * 0.45 + jelly(s - 1.75, 0.16)), arms: [0.92, 0.92], eyes: s < 1.5 ? 'wide' : 'happy', mouth: 0.9, headAngle: through(s, [[0.3, 0], [1.4, 0.14], [1.7, 0]]), shake: between(s, 1.48, 1.52, 1.6, 2) };
  } },
  shark: { seconds: 3.6, cues: [[0.5, 'dunDun'], [2.55, 'roar']], at(s) {      // only the fin is left... then: teeth
    const deep = smooth(part(s, 0, 0.5)) * (1 - smooth(part(s, 2.4, 2.65)));
    return { y: deep * 2.05 + leap(s, 2.6, 3.1, 0.7), x: sin(part(s, 0.4, 2.4) * PI * 2) * 1.25, size: 1 + 0.32 * between(s, 2.45, 2.7, 2.95, 3.4), tail: sin(s * 8), arms: [0.2 + 0.7 * smooth(part(s, 2.4, 2.65)), 0.2 + 0.7 * smooth(part(s, 2.4, 2.65))], mouth: smooth(part(s, 2.4, 2.6)) * 1.1, brows: s < 2.9 ? 1 : 0, eyes: s > 3 ? 'happy' : 'open' };
  } },
};
