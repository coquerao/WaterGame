/**
 * The comedies that friends play when they come out of their capsule. content/friends.js says who plays which (`enters`).
 *   seconds   at(s) -> pose (see moves.js)   cues [[second, sound]]   lines [[second, name]]: what it says, from SKETCH_LINES in content/jokes.js
 * The rule of every joke: calm first, then the surprise, then a moment of silence to look at you.
 * props: { kind, x, y, size, angle, alpha, on: 'body' moves along with it, isBehind }
 */
import { abs, between, cos, FLOOR, jelly, jump, leap, max, min, part, PI, sin, smooth, squash, through } from './moves.js';

const YOU = [0, 0.05];         // it looks at you
const SIDEWAYS = PI * 0.47;

export const SKETCHES = {
  /** It jumps out, very proud, and still wears half of the capsule. */
  pants: {
    seconds: 5.2, cues: [[0.1, 'nudge'], [2.35, 'tip'], [3.25, 'slip'], [3.72, 'bonk']], lines: [[1.55, 'pants'], [3.85, 'pantsOff']],
    at(s) {
      const fallen = smooth(part(s, 3.3, 3.75)) ** 2;
      const ashamed = between(s, 3.7, 3.85, 4.7, 5.1);
      const wiggle = between(s, 2.3, 2.5, 3.1, 3.3) * sin(s * 17);
      return {
        ...(s < 1.3 ? jump(s % 0.65, 0, 0.36, 0.5) : squash(jelly(s - 3.72, 0.1))), angle: wiggle * 0.12, lean: wiggle * 0.12,
        headY: through(s, [[1.2, 0], [1.6, 0.12], [2.2, 0.12], [2.4, 0]]), headAngle: through(s, [[1.2, 0], [1.6, 0.16], [2.2, 0.16], [2.4, 0]]) - wiggle * 0.1,
        arms: s < 1.2 ? [0.85, 0.85] : [0.36 + wiggle * 0.2, 0.36 - wiggle * 0.2], cover: ashamed * 0.6, look: s > 1.3 && s < 2.3 ? [0.1, 1] : YOU, eyes: s < 1.2 ? 'happy' : 'wide', brows: ashamed ? -1 : 0, mouth: s < 1.2 ? 0.8 : ashamed * 0.5,
        shake: ashamed * 0.4, props: [{ kind: 'pants', x: 0.06, y: 0.42 + fallen * 0.52, size: 0.72 + fallen * 0.12, angle: wiggle * 0.1, on: 'body' }, { kind: 'sweat', x: 1, y: -0.9 + ashamed * 0.5, size: ashamed * 0.16 }],
      };
    },
  },

  /** Wrong moment. It is in the bath, singing. */
  bath: {
    seconds: 6.4, cues: [[0.1, 'bubble'], [0.9, 'bubble'], [2.15, 'dunDun'], [2.75, 'comboLost'], [3.2, 'capsuleLand'], [4.2, 'rattle'], [5.45, 'pop']], lines: [[0.25, 'singing'], [2.5, 'caught'], [4.3, 'peek']],
    at(s) {
      const scrub = between(s, 0, 0.2, 1.7, 1.95) * sin(s * 13);
      const isShut = s >= 3.18 && s < 5.45;
      const lid = through(s, [[2.7, -5.6], [3.18, -0.25]]);
      const clean = 1 - smooth(part(s, 2.6, 3));
      return {
        isHidden: isShut, lean: scrub * 0.08, headAngle: scrub * 0.1, arms: s < 2.1 ? [0.55 + scrub * 0.2, 0.7 + scrub * 0.24] : [0.4, 0.4], cover: between(s, 2.4, 2.6, 5.4, 5.45) * 0.3,
        ...(s > 5.45 ? jump(s, 5.4, 0.4, 0.7) : s > 2.35 ? jump(s, 2.35, 0.24, 0.3) : {}), eyes: s < 1.9 ? 'happy' : s > 5.45 ? 'happy' : 'wide', brows: s > 2 && s < 5 ? -1 : 0, mouth: s < 1.9 ? 0.5 + 0.35 * sin(s * 9) : s > 2.3 && s < 3.2 ? 1 : s > 5.5 ? 0.7 : 0, look: s < 1.9 ? [0.5, -0.7] : YOU,
        props: [
          { kind: 'puff', y: -0.2, size: between(s, 5.38, 5.48, 5.55, 6) * 1.7, alpha: 1 - part(s, 5.5, 6) * 0.8 },
          { kind: 'foam', x: 0.05, y: -1.08, size: 0.62 * clean, on: 'body' }, { kind: 'foam', x: -0.5, y: 0.5, size: 0.5 * clean, on: 'body' }, { kind: 'foam', x: 0.6, y: 0.7, size: 0.56 * clean, on: 'body' },
          { kind: 'brush', x: 1.05 + scrub * 0.12, y: -0.25 - scrub * 0.15, size: 0.5 * (1 - smooth(part(s, 1.95, 2.2))), angle: 0.9 + scrub * 0.2 },
          { kind: 'note', x: -1.3, y: -1.2 - (s % 1.2) * 0.5, size: between(s % 1.2, 0, 0.3, 0.8, 1.2) * 0.34 * (s < 1.8 ? 1 : 0) }, { kind: 'note', x: 1.4, y: -1.5 - ((s + 0.6) % 1.2) * 0.5, size: between((s + 0.6) % 1.2, 0, 0.3, 0.8, 1.2) * 0.28 * (s < 1.6 ? 1 : 0) },
          ...(s > 2.7 && s < 5.45 ? [{ kind: 'capsule', y: isShut ? -0.25 + jelly(s - 3.18, 0.08) : lid, size: 1.42, gap: between(s, 4.15, 4.4, 5.2, 5.4), look: [sin((s - 4.3) * 5) * 0.9, 0], isScared: true, angle: jelly(s - 3.18, 0.12, 20) + between(s, 5.2, 5.3, 5.4, 5.45) * sin(s * 60) * 0.05 }] : []),
        ],
      };
    },
  },

  /** Ah... ah... AAAH... and then the air goes out again. */
  balloon: {
    seconds: 5.9, cues: [[0.25, 'gasp'], [0.95, 'gasp'], [1.65, 'gasp'], [2.6, 'deflate'], [4.62, 'splat'], [5.1, 'pop']], lines: [[0.2, 'ah'], [0.95, 'ahh'], [1.65, 'ahhh'], [5.15, 'excuse']],
    at(s) {
      const air = through(s, [[0.2, 0], [0.55, 0.3], [0.9, 0.26], [1.25, 0.6], [1.6, 0.56], [2.1, 1], [2.55, 1], [4.4, -0.2], [5.2, -0.2], [5.5, 0]]);
      const fly = part(s, 2.6, 4.6);
      const away = sin(fly * PI) ** 0.6 || 0;
      return {
        size: 1 + air * 0.42, sx: 1 + max(0, air) * 0.26, sy: 1 - (s > 4.6 ? between(s, 4.58, 4.66, 4.95, 5.25) * 0.5 : 0), pivot: through(s, [[2.5, FLOOR], [2.8, 0], [4.3, 0], [4.55, FLOOR]]),
        x: sin(fly * PI * 5) * 1.75 * away, y: -abs(away) * 1.5 - sin(fly * PI * 7) * 0.7 * away - max(0, air) * 0.12 * between(s, 1.9, 2.1, 2.5, 2.6), angle: fly * PI * 4 * (fly < 1 ? 1 : 0) + (fly >= 1 ? 0 : sin(fly * PI * 6) * 0.3 * away),
        arms: s < 2.6 ? [0.4 + air * 0.4, 0.4 + air * 0.4] : [0.8, 0.8], headAngle: -max(0, air) * 0.12 * (s < 2.6 ? 1 : 0), cover: between(s, 2.2, 2.35, 2.55, 2.62) * 0.4 + between(s, 5.1, 5.3, 5.6, 5.9) * 0.7,
        mouth: s < 2.1 ? 0.3 + 0.6 * abs(sin(s * 4.4)) : s < 2.6 ? 0 : s < 4.6 ? 0.5 + 0.3 * sin(s * 40) : 0, eyes: s < 2.6 ? 'wide' : s < 5 ? 'dizzy' : 'open', brows: s < 2.6 ? -1 : 0, look: YOU, shake: between(s, 2.1, 2.2, 2.55, 2.62),
      };
    },
  },

  /** Nobody comes out. Nobody at all. And then somebody does, from above. */
  late: {
    seconds: 5, cues: [[0.3, 'crickets'], [1.75, 'slip'], [2.3, 'splat'], [3.35, 'bloop']], lines: [[2.75, 'tada'], [3.7, 'late']],
    at(s) {
      const flat = between(s, 2.28, 2.36, 3.2, 3.5);
      return {
        isHidden: s < 1.6, y: s < 2.3 ? -6.5 * (1 - part(s, 1.7, 2.3) ** 1.8) : leap(s, 3.45, 3.85, 0.5), ...squash(flat * 0.62 + jelly(s - 3.4, 0.14)), sx: 1 + flat * 0.5 + jelly(s - 3.4, 0.14),
        angle: s < 2.3 ? sin(s * 9) * 0.12 : 0, arms: s < 2.3 ? [0.9, 0.9] : [0.4 + 0.5 * between(s, 2.7, 2.85, 3.3, 3.5) + sin(s * 40) * 0.03 * flat, 0.4 + 0.5 * between(s, 2.7, 2.85, 3.3, 3.5)], mouth: s < 2.3 ? 1 : s < 3.4 ? 0.3 : 0.7, eyes: s < 2.3 ? 'wide' : s < 3.5 ? 'dizzy' : 'happy',
        props: [{ kind: 'puff', x: -1.2 - part(s, 2.3, 2.9) * 0.6, y: 0.9, size: between(s, 2.28, 2.45, 2.6, 3) * 0.5 }, { kind: 'puff', x: 1.2 + part(s, 2.3, 2.9) * 0.6, y: 0.9, size: between(s, 2.28, 2.45, 2.6, 3) * 0.5 }],
      };
    },
  },

  /** Pose. Pose. POSE. Too much pose. */
  diva: {
    seconds: 5.6, cues: [[0.5, 'camera'], [1.35, 'camera'], [2.2, 'camera'], [2.85, 'slip'], [3.4, 'bonk'], [4.5, 'camera']], lines: [[0.2, 'diva'], [3.8, 'meant']],
    at(s) {
      const fall = through(s, [[2.55, 0], [2.9, 0.16], [3.05, 0.13], [3.42, 1], [4.6, 1], [5.1, 0]]);
      const click = max(between(s, 0.5, 0.53, 0.55, 0.85), between(s, 1.35, 1.38, 1.4, 1.7), between(s, 2.2, 2.23, 2.25, 2.55), between(s, 4.5, 4.53, 4.55, 4.85));
      return {
        angle: fall * SIDEWAYS, x: -fall * 0.7, y: -fall * 0.68, lean: through(s, [[0, 0], [0.4, 0.22], [0.9, 0.22], [1.25, -0.24], [1.75, -0.24], [2.1, 0.34], [2.6, 0.34], [2.9, 0]]), headAngle: through(s, [[0, 0], [0.4, -0.3], [0.9, -0.3], [1.25, 0.32], [1.75, 0.32], [2.1, -0.34], [3, -0.2], [3.8, -0.5], [4.8, -0.5], [5.2, 0]]),
        armL: through(s, [[0, 0.1], [0.4, 0.95], [0.9, 0.95], [1.25, 0.35], [2, 0.35], [2.2, 0.6], [2.9, 0.9], [3.6, 0.9], [4, 0.3], [5.4, 0.1]]), armR: through(s, [[0, 0.1], [0.4, 0.35], [0.9, 0.35], [1.25, 0.95], [1.75, 0.95], [2.1, 1], [3.6, 0.8], [4.1, 0.95], [4.9, 0.95], [5.4, 0.1]]),
        eyes: s > 2.6 && s < 3.7 ? 'wide' : 'happy', mouth: s > 2.6 && s < 3.5 ? 0.9 : 0.35, look: YOU, ...squash(jelly(s - 3.42, 0.12)),
        props: [{ kind: 'spot', isBehind: true, alpha: between(s, 0, 0.3, 4.9, 5.5), x: -fall * 0.4 }, { kind: 'flash', x: 1.6, y: -1.9, alpha: click, size: 0.75 + click * 0.25 }],
      };
    },
  },

  /** Hello? Is anybody in there? */
  glass: {
    seconds: 5.7, cues: [[1.15, 'splat'], [1.75, 'poke'], [2.05, 'poke'], [2.35, 'poke'], [2.9, 'gasp'], [3.75, 'squeak'], [4.3, 'squeak']], lines: [[1.7, 'hello'], [3.2, 'hello2']],
    at(s) {
      const near = through(s, [[0.2, 1], [1.15, 1.95], [3.6, 1.95], [5, 1]]);
      const knock = max(between(s, 1.68, 1.75, 1.77, 1.9), between(s, 1.98, 2.05, 2.07, 2.2), between(s, 2.28, 2.35, 2.37, 2.5));
      const slide = through(s, [[3.55, 0], [4.7, 0.9], [5.3, 0]]);
      return {
        size: near, y: (near - 1) * 0.5 + slide * 0.7, step: sin(s * 14) * (1 - part(s, 0.9, 1.1)), ...squash(jelly(s - 1.15, 0.12) + between(s, 1.1, 1.2, 3.5, 4.4) * 0.1), headX: through(s, [[2.5, 0], [2.9, 0.12], [3.2, 0.12], [3.6, 0]]),
        headAngle: 0.16 * sin(s * 1.9) * between(s, 1.2, 1.5, 4, 5), armL: 0.62, armR: 0.5 + knock * 0.2, cover: knock * 0.24, eyes: s < 3.9 ? 'wide' : 'dizzy', look: [sin(s * 3.2) * 0.9 * between(s, 1.3, 1.6, 2.8, 3), 0.1], mouth: between(s, 2.8, 2.95, 3.4, 3.6) * 0.8,
        props: [{ kind: 'fog', x: 0.35, y: 0.05, size: between(s, 2.9, 3.3, 3.6, 4.6) * 1.15 }],
      };
    },
  },

  /** Nobody has seen anything. */
  sneak: {
    seconds: 6.6, cues: [[0.3, 'tiptoe'], [0.95, 'tiptoe'], [1.6, 'tiptoe'], [2.25, 'dunDun'], [3.7, 'tiptoe'], [4.3, 'tiptoe']], lines: [[2.75, 'sneak'], [5, 'seen']],
    at(s) {
      const isFrozen = (s > 2.2 && s < 3.4) || (s > 4.7 && s < 5.1);
      const tip = isFrozen ? 0 : between(s, 0, 0.1, 2.1, 2.2) + between(s, 3.4, 3.5, 4.6, 4.7);
      return {
        x: through(s, [[0, -3.9], [0.65, -2.9], [0.75, -2.9], [1.35, -1.7], [1.45, -1.7], [2.15, -0.3], [3.4, -0.3], [4.7, -1.5], [5.1, -1.5], [5.7, 0]]), y: -abs(sin(s * 4.83)) * 0.28 * tip, lean: 0.16 * tip * (s < 3 ? 1 : -1),
        headAngle: isFrozen ? 0 : 0.14 * sin(s * 4.83), headY: 0.1 * tip, arms: s < 5.1 ? [0.62, 0.62] : [0.4, 0.4], step: sin(s * 4.83) * tip * 1.4, look: isFrozen || s > 5 ? YOU : s < 3 ? [1, 0] : YOU, eyes: s > 2.25 && s < 5 ? 'wide' : 'open', brows: s < 2.2 ? 0.6 : s > 5.1 ? -0.4 : 0,
        ...squash(jelly(s - 2.2, 0.06, 30, 7)),
        props: [{ kind: 'sweat', x: 0.55, y: -1.3 + part(s, 2.6, 3.4) * 0.6, size: between(s, 2.5, 2.7, 3.1, 3.4) * 0.17, on: 'body' }],
      };
    },
  },

  /** Do not wake it. You woke it. */
  snore: {
    seconds: 6, cues: [[0.3, 'snore'], [1.7, 'snore'], [3.15, 'pop'], [3.2, 'comboLost']], lines: [[3.35, 'awake'], [4.8, 'awake2']],
    at(s) {
      const breath = (1 - cos(s * PI * 1.43)) / 2;
      const up = smooth(part(s, 3.15, 3.42));
      const bubble = s < 3.15 ? 0.1 + breath * 0.2 + part(s, 0, 3.1) * 0.34 : 0;
      return {
        angle: SIDEWAYS * (1 - up), x: -0.75 * (1 - up), y: -0.72 * (1 - up) + (s < 3.1 ? 0 : leap(s, 3.17, 3.75, 1.7)), ...squash(s < 3.15 ? breath * 0.07 : jelly(s - 3.75, 0.16)), headAngle: s < 3.15 ? 0.1 + breath * 0.06 : 0, arms: s < 3.15 ? [0.12, 0.2] : s < 4.6 ? [0.8, 0.8] : [0.3, 0.3], cover: between(s, 4.7, 4.95, 5.6, 5.9) * 0.35,
        eyes: s < 3.15 ? 'shut' : s < 4.7 ? 'wide' : 'tired', mouth: s < 3.15 ? 0.12 + breath * 0.25 : s < 4 ? 1 : 0.1, look: YOU, brows: s > 3.15 && s < 4.6 ? -1 : 0,
        props: [{ kind: 'snot', x: 0.12 + bubble * 0.6, y: -0.26, size: bubble, on: 'body' }, ...[0, 1, 2].map((i) => { const age = (s * 0.7 + i / 3) % 1; return { kind: 'zzz', x: -1 + age * 0.9 + i * 0.1, y: -0.4 - age * 1.7, size: s < 3.1 ? sin(age * PI) * (0.25 + i * 0.07) : 0, angle: sin(age * 6) * 0.3 }; })],
      };
    },
  },

  /** An object. It has always been an object. */
  statue: {
    seconds: 6.3, cues: [[0.7, 'fly'], [1.9, 'fly'], [3.1, 'gasp'], [3.75, 'sneeze'], [4.25, 'dunDun']], lines: [[0.4, 'statue'], [4.5, 'statue2']],
    at(s) {
      const flies = through(s, [[0.4, 0], [2.4, 1]]);
      const sneeze = between(s, 3.68, 3.76, 3.8, 4.1);
      const itch = between(s, 2.5, 2.8, 3.6, 3.7);
      const isAway = part(s, 3.75, 4.3);
      return {
        arms: [0.5, 0.06], headAngle: 0.12 - 0.3 * between(s, 2.95, 3.55, 3.62, 3.72) + sneeze * 0.45, headY: sneeze * 0.18, headX: sneeze * 0.14, y: -sneeze * 0.25, ...squash(sneeze * 0.16 + jelly(s - 4, 0.05)), shake: itch * 0.5,
        look: s < 0.9 ? YOU : s < 2.4 ? [cos(s * 5) * 0.9, sin(s * 6) * 0.6] : s < 3.7 ? [0.1, -1] : YOU, eyes: s > 3.55 && s < 4.2 ? 'shut' : itch ? 'wide' : 'open', mouth: sneeze + between(s, 2.95, 3.4, 3.6, 3.7) * 0.5, brows: itch * -1,
        props: [{ kind: 'fly', flap: s * 60, size: s < 4.4 ? 0.26 : 0, x: 0.1 + cos(s * 4.2) * 1.5 * (1 - flies) + isAway * 4, y: -1.35 - sin(s * 5.1) * 0.8 * (1 - flies) - isAway * 2.2 + (flies < 1 ? 0 : 0.14) }],
      };
    },
  },

  /** Eek eek. A completely normal dolphin. */
  dolphin: {
    seconds: 6.7, cues: [[0.2, 'dunDun'], [1.45, 'whoosh'], [2.1, 'bubble'], [2.45, 'whoosh'], [3.1, 'bubble'], [4.45, 'roar']], lines: [[1.55, 'eek'], [2.55, 'eek2'], [4.75, 'teeth'], [5.6, 'eek3']],
    at(s) {
      const [first, second, last] = [part(s, 1.35, 2.15), part(s, 2.35, 3.15), smooth(part(s, 3.3, 3.8))];
      const isUp = (first > 0 && first < 1) || (second > 0 && second < 1);
      const x = s < 1.35 ? through(s, [[0, 0], [0.7, 1.3], [1.35, -1.9]]) : s < 2.25 ? -1.9 + first * 3.8 : s < 3.2 ? 1.9 - second * 3.8 : -1.9 * (1 - last);
      const grin = between(s, 4.4, 4.55, 5.2, 5.4);
      return {
        x, y: s < 3.3 ? 2.1 - (isUp ? 4 * 2.9 * (first < 1 ? first * (1 - first) : second * (1 - second)) : 0) : 2.1 * (1 - last) + leap(s, 3.4, 4, 0.5), pivot: 0.1,
        angle: s < 2.25 && first > 0 ? (first - 0.5) * 1.5 * between(first, 0, 0.15, 0.85, 1) : s < 3.3 && second > 0 ? -(second - 0.5) * 1.5 * between(second, 0, 0.15, 0.85, 1) : 0, tail: sin(s * 14), arms: s < 4 ? [0.75, 0.75] : [0.3, 0.3], headAngle: through(s, [[4, 0], [4.2, 0.18], [4.4, 0]]), headY: between(s, 4, 4.2, 4.25, 4.4) * 0.14,
        cover: between(s, 5.25, 5.42, 6.2, 6.6), mouth: isUp ? 0.6 : grin * 1.1, eyes: isUp || (s > 3.4 && s < 4.4) ? 'happy' : s > 5.2 ? 'wide' : 'open', brows: grin ? 0.5 : s > 5.2 ? -1 : 0, look: YOU, size: 1 + grin * 0.14, ...squash(jelly(s - 3.95, 0.12)),
        props: [{ kind: 'foam', x: -1.9 + first * 3.8, y: 1, size: between(s, 1.3, 1.45, 1.6, 2) * 0.5 }, { kind: 'foam', x: 1.9 - second * 3.8, y: 1, size: between(s, 2.3, 2.45, 2.6, 3) * 0.5 }],
      };
    },
  },

  /** The smoothest moves in the bath. And then the back. */
  moonwalk: {
    seconds: 6, cues: [[0.2, 'strut'], [2.6, 'whoosh'], [3.35, 'star'], [4, 'crack'], [4.05, 'comboLost']], lines: [[0.4, 'moves'], [4.35, 'back']],
    at(s) {
      const spin = smooth(part(s, 2.55, 3.3));
      const ouch = between(s, 3.95, 4.03, 5.3, 5.8);
      return {
        x: through(s, [[0, 1.5], [2.4, -1.4], [2.6, -1.4], [3.3, 0]]), lean: 0.12 * between(s, 0, 0.3, 2.3, 2.6) + ouch * 0.42, step: s < 2.5 ? sin(s * 9) : 0, headX: 0.09 * sin(s * 9) * (s < 2.5 ? 1 : 0), headAngle: s < 2.5 ? 0.1 * sin(s * 4.5) : -ouch * 0.2, headY: ouch * 0.12, sx: s > 2.5 && s < 3.32 ? cos(spin * PI * 4) || 0.02 : 1,
        armL: 0.3 + 0.12 * sin(s * 9) * (s < 2.5 ? 1 : 0) + ouch * 0.05, armR: through(s, [[0, 0.3], [2.5, 0.3], [3.35, 1], [3.95, 1], [4.05, 0.7], [5, 0.2]]), eyes: s < 3.9 ? 'happy' : 'wide', mouth: ouch * 0.9 + 0.25, brows: ouch * -1, look: YOU, shake: between(s, 4, 4.03, 4.3, 4.6) * 0.6,
        props: [{ kind: 'spot', isBehind: true, x: through(s, [[0, 1.5], [2.4, -1.4], [2.6, -1.4], [3.3, 0]]), alpha: between(s, 0, 0.2, 3.95, 4.02) }, { kind: 'sweat', x: 0.95, y: -1 + part(s, 4.1, 4.9) * 0.8, size: between(s, 4.1, 4.3, 4.7, 5) * 0.18 }],
      };
    },
  },

  /** Abraca... oops. */
  magic: {
    seconds: 6.2, cues: [[0.3, 'drama'], [1.6, 'magic'], [2.6, 'poke'], [3.6, 'bloop'], [4.1, 'bloop'], [4.6, 'bloop']], lines: [[0.3, 'spell'], [2.3, 'tiny'], [5, 'fine']],
    at(s) {
      const cast = between(s, 0.2, 0.5, 1.4, 1.6);
      const isTiny = s >= 1.72 && s < 3.6;
      const size = s < 1.72 ? 1 : through(s, [[1.72, 0.3], [3.6, 0.3], [3.78, 0.6], [4.1, 0.52], [4.28, 0.88], [4.6, 0.78], [4.8, 1.06], [5, 1]]);
      return {
        isHidden: s > 1.66 && s < 1.78, size, arms: [0.6 + cast * 0.3 * sin(s * 9), 0.6 - cast * 0.3 * sin(s * 9)], headAngle: cast * 0.08 * sin(s * 9), lean: cast * 0.08 * sin(s * 4.5), brows: s < 1.6 ? 1 : isTiny ? -1 : 0, eyes: s < 1.6 ? 'open' : s < 4.6 ? 'wide' : 'happy', mouth: cast * (0.4 + 0.3 * sin(s * 12)) + (isTiny ? 0.5 : 0),
        ...(isTiny ? { y: -abs(sin(s * 10)) * 0.16 * between(s, 2.2, 2.4, 3.3, 3.6) } : {}), look: isTiny ? [sin(s * 4) * 0.9, -0.8] : YOU, step: isTiny ? sin(s * 14) : 0,
        props: [{ kind: 'puff', y: -0.1, size: between(s, 1.55, 1.7, 1.85, 2.4) * 2.1, alpha: 1 - part(s, 1.9, 2.4) * 0.6 }, ...[0, 1, 2, 3].map((i) => ({ kind: 'note', x: cos(s * 4 + i * PI / 2) * 1.5, y: -0.4 + sin(s * 4 + i * PI / 2) * 1.2, size: cast * 0.2 }))],
      };
    },
  },

  /** Hic. */
  hiccup: {
    seconds: 5.6, cues: [[0.6, 'hiccup'], [1.5, 'hiccup'], [2.1, 'hiccup'], [3.75, 'hiccup'], [4.2, 'splat']], lines: [[0.15, 'proud'], [2.7, 'over'], [4.35, 'notOver']],
    at(s) {
      const hic = (at, high) => { const j = jump(s, at - 0.1, 0.24 + high * 0.13, high); return s > at - 0.1 && s < at + 0.9 ? j : null; };
      const now = hic(3.75, 2.2) ?? hic(2.1, 0.8) ?? hic(1.5, 0.5) ?? hic(0.6, 0.3) ?? {};
      const up = now.y ? min(1, -now.y) : 0;
      const wait = between(s, 2.6, 2.9, 3.5, 3.65);
      return {
        ...now, arms: [0.12 + up * 0.7, 0.12 + up * 0.7], cover: between(s, 2.45, 2.6, 2.75, 2.95) * 0.7 + between(s, 4.4, 4.6, 5, 5.3) * 0.7, mouth: up * 0.9, eyes: up > 0.1 ? 'wide' : wait > 0.5 ? 'happy' : 'open', brows: wait ? 0 : -0.7, look: s > 2.4 && s < 3.6 ? [sin(s * 5) * 0.9, 0] : YOU, headAngle: up * -0.12,
        props: [0.6, 1.5, 2.1, 3.75].map((at, i) => ({ kind: 'snot', x: 0.5 + (i % 2) * 0.5, y: -0.6 - part(s, at, at + 1) * 1.8, size: between(s, at, at + 0.15, at + 0.6, at + 1) * 0.2 })),
      };
    },
  },
};

/** Two of the same: the one on the right copies everything. Almost everything. @param isCopy the late one */
export const mirror = (isCopy) => ({
  seconds: 5.4, cues: isCopy ? [] : [[0.5, 'tip'], [1.4, 'tip'], [2.3, 'tip'], [3.35, 'dunDun'], [4.3, 'twins']], lines: isCopy ? [] : [[3.5, 'mirror']],
  at(s) {
    const t = max(0, s - (isCopy ? (s > 2.2 && s < 3.2 ? 0.55 : 0.05) : 0));
    const wave = through(t, [[0.3, 0.1], [0.6, 0.95], [1, 0.95], [1.25, 0.1]]);
    const nod = through(t, [[1.3, 0], [1.5, 0.3], [1.9, 0.3], [2.1, 0]]);
    const quick = through(t, [[2.2, 0.1], [2.32, 0.95], [2.45, 0.1], [2.58, 0.95], [2.7, 0.1]]);
    const stare = between(s, 3.1, 3.3, 4.1, 4.4);
    const side = isCopy ? -1 : 1;
    const inner = max(wave, quick);
    return { armL: isCopy ? 0.1 : inner, armR: isCopy ? inner : 0.1, headAngle: side * (nod + stare * 0.12), lean: side * stare * 0.08, look: stare > 0.3 ? [side, 0] : YOU, eyes: stare > 0.3 ? 'wide' : s > 4.3 ? 'happy' : 'open', brows: stare ? 0.8 : 0, ...(s > 4.2 ? jump(s, 4.25 + (isCopy ? 0.12 : 0), 0.4, 0.7) : {}), mouth: s > 4.3 ? 0.8 : 0 };
  },
});
