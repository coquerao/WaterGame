/**
 * Brings a friend to life: breathing, blinking, looking about, dancing to the music, being poked, and one silly trick per species.
 * An act is a small film: seconds, `at(t)` for t 0..1 -> what is different from standing still, and `cues` [[t, sound]].
 */
import { drawCritter } from '../view/critters.js';

const { PI, sin, cos, abs, max, min } = Math;
const arc = (t, high) => -high * 4 * t * (1 - t);                          // up and down again
const part = (t, from, to) => min(1, max(0, (t - from) / (to - from)));
const smooth = (t) => t * t * (3 - 2 * t);
const land = (t) => (t < 1 ? sin(t * PI * 3) * (1 - t) * 0.28 : 0);        // jelly after a jump
const squash = (amount) => ({ sx: 1 + amount, sy: 1 - amount });
const FLOOR = 1.14;            // where the feet are
const HOPS = 3;

const ACTS = {
  jump: { seconds: 0.75, at: (t) => ({ y: arc(part(t, 0.12, 0.72), 1), ...squash(t < 0.12 ? t * 2.4 : land(part(t, 0.72, 1))), arms: [0.9, 0.9], eyes: 'happy', mouth: 0.8 }) },
  cheer: { seconds: 1.5, at: (t) => ({ y: -abs(sin(t * PI * 3)) * 0.6, ...squash(0.1 * cos(t * PI * 6)), arms: [0.95, 0.95], eyes: 'stars', mouth: 0.9, step: sin(t * PI * 6) }) },
  giggle: { seconds: 0.9, at: (t) => ({ angle: sin(t * 46) * 0.055, ...squash(0.05 * sin(t * 40)), arms: [0.32, 0.32], eyes: 'happy', mouth: 0.4 + 0.4 * abs(sin(t * 24)) }) },
  boing: { seconds: 0.7, at: (t) => ({ ...squash(0.46 * cos(t * PI * 4.5) * (1 - t) ** 2), eyes: t < 0.4 ? 'wide' : 'happy', mouth: 0.5 * (1 - t), arms: [0.5, 0.5] }) },
  twirl: { seconds: 0.9, at: (t) => ({ sx: cos(smooth(t) * PI * 4) || 0.02, y: arc(t, 0.5), arms: [0.6, 0.6], eyes: 'happy', mouth: 0.7 }) },
  shock: { seconds: 0.9, at: (t) => ({ y: arc(part(t, 0, 0.3), 0.6), ...squash(t < 0.4 ? -0.16 * sin(t * 2.5 * PI) : 0), arms: [0.62, 0.62], eyes: 'wide', brows: -1, mouth: 0.8, flare: 1 }) },
  sulk: { seconds: 2.2, at: (t) => ({ sy: 0.94, arms: [0, 0], eyes: 'tired', brows: 1, mouth: 0, glance: [-0.9, 0.3], angle: -0.05 * smooth(part(t, 0, 0.2)) }) },
  love: { seconds: 1.5, at: (t) => ({ angle: sin(t * 12) * 0.08, arms: [0.3, 0.3], eyes: 'hearts', mouth: 0.4 }) },
  dizzy: { seconds: 2, at: (t) => ({ angle: sin(t * 15) * 0.16 * (1 - t), x: sin(t * 11) * 0.2, arms: [0.35, 0.6], eyes: 'dizzy', mouth: 0.3 }) },

  // one trick for every species
  duck: { seconds: 1.7, cues: [[0.05, 'honk'], [0.45, 'honk']], at: (t) => ({ x: sin(t * PI * 2) * 0.75, angle: sin(t * PI * 10) * 0.16, step: sin(t * PI * 10), arms: [0.5 + 0.4 * sin(t * 40), 0.5 - 0.4 * sin(t * 40)], mouth: abs(sin(t * 16)), eyes: 'happy' }) },
  frog: { seconds: 2.5, cues: [[0, 'ribbit'], [0.5, 'splat']], at(t) {       // hop, hop, and flat against the glass
    if (t < 0.5) { const hop = (t / 0.5) * HOPS; return { y: arc(hop % 1, 0.6 + Math.floor(hop) * 0.45), size: 1 + smooth(part(t, 0.34, 0.5)) * 0.62, arms: [0.8, 0.8], mouth: 0.6, eyes: 'wide' }; }
    const slide = part(t, 0.6, 0.9);
    return { size: 1.62 - smooth(part(t, 0.86, 1)) * 0.62, y: smooth(slide) * 0.9 * (1 - part(t, 0.88, 1)), ...squash(0.12 * (1 - part(t, 0.86, 1))), arms: [0.68, 0.68], eyes: 'dizzy', turn: 0.1, mouth: 0.2 };
  } },
  penguin: { seconds: 2.2, cues: [[0.12, 'whoosh'], [0.86, 'squawk']], at(t) { // on his belly, out on one side and in on the other
    const lie = smooth(part(t, 0, 0.14)) * (1 - smooth(part(t, 0.84, 0.96)));
    const go = part(t, 0.12, 0.84);
    return { angle: lie * PI * 0.46, y: lie * 0.42, x: go < 0.5 ? go * 9 : (go - 1) * 9, arms: [lie * 0.8, lie * 0.8], mouth: 0.7, eyes: 'happy', step: sin(t * 50) * lie };
  } },
  cat: { seconds: 2.6, cues: [[0, 'meow'], [0.1, 'twins']], at(t) {           // it has almost caught its tail
    if (t > 0.66) return ACTS.dizzy.at((t - 0.66) / 0.34);
    const round = smooth(t / 0.66) * PI * 10;
    return { sx: cos(round) || 0.02, x: sin(round * 0.4) * 0.5, tail: sin(t * 60), arms: [0.4, 0.4], eyes: 'wide', mouth: 0.4 };
  } },
  pig: { seconds: 1.9, cues: [[0, 'oink'], [0.5, 'oink']], at: (t) => ({ angle: (t < 0.5 ? smooth(t * 2) : smooth((1 - t) * 2)) * PI * 4, x: sin(t * PI) * 1.2, y: -0.12 * abs(sin(t * 20)), arms: [0.7, 0.7], eyes: 'happy', mouth: 0.8, turning: true }) },
  croc: { seconds: 1.6, cues: [[0.2, 'snap'], [0.46, 'snap'], [0.72, 'snap']], at(t) {
    const bite = (t * 3.8 + 0.2) % 1;
    return t > 0.8 ? { eyes: 'happy', mouth: 0.6, arms: [0.8, 0.8] } : { mouth: bite < 0.72 ? smooth(bite / 0.72) * 1.3 : 0, x: 0.35 * sin(t * PI * 3.8) ** 2, angle: -0.09 + bite * 0.12, brows: 1, arms: [0.55, 0.55], tail: sin(t * 20) };
  } },
  axolotl: { seconds: 1.8, cues: [[0, 'bloop'], [0.3, 'bloop'], [0.55, 'bloop']], at: (t) => ({ ...squash(0.34 * sin(t * PI * 9) * (1 - t)), flare: abs(sin(t * 14)), arms: [0.5 + 0.4 * sin(t * 22), 0.5 - 0.4 * sin(t * 22)], tail: sin(t * 26), eyes: 'happy', mouth: 0.7 }) },
  hippo: { seconds: 2.2, cues: [[0, 'toot'], [0.62, 'boom']], at(t) {         // cannonball!
    if (t < 0.62) return { y: t < 0.1 ? 0 : arc(part(t, 0.1, 0.62), 4.6), ...squash(t < 0.1 ? t * 3 : -0.08), arms: [0.95, 0.95], eyes: 'wide', mouth: 1, angle: t * 0.3 };
    return { ...squash(0.55 * cos(part(t, 0.62, 1) * PI * 5) * (1 - part(t, 0.62, 1)) ** 1.6), eyes: 'happy', mouth: 0.8, arms: [0.6, 0.6], shake: 1 - part(t, 0.62, 0.8) };
  } },
  shark: { seconds: 2.8, cues: [[0.08, 'drama'], [0.72, 'roar']], at(t) {      // only the fin is left... then: teeth
    if (t > 0.72) { const up = part(t, 0.72, 1); return { y: arc(up, 1.2), size: 1 + 0.3 * sin(up * PI), arms: [0.9, 0.9], mouth: 1.2, brows: 1 }; }
    return { y: smooth(part(t, 0, 0.14)) * 2.05, x: sin(part(t, 0.14, 0.72) * PI * 2) * 1.3, tail: sin(t * 30) };
  } },
};
const POKES = ['giggle', 'boing', 'jump', 'twirl', 'giggle', 'love'];
const TOO_MANY = 9;

export class Puppet {
  x = 0;                       // where it stands, in heads
  size = 1; dances = false;
  /** Tells what should be heard: (name) */
  onCue = () => {};
  #time = Math.random() * 9; #act = null; #age = 0; #blink = 1; #gaze = [0.3, 0]; #goal = [0.3, 0]; #gazeLeft = 0; #talk = 0; #pokes = 0; #arms = [0, 0]; #cue = 0; #queue = [];

  constructor(friend) { this.friend = friend; }

  get isBusy() { return Boolean(this.#act); }

  /** @param name of an act, or 'trick' for what this species does best; several play one after the other */
  play(name, ...then) {
    this.#act = ACTS[name === 'trick' ? this.friend.species : name];
    this.#age = this.#cue = 0;
    this.#queue = then;
  }

  /** @returns how it takes it: 'fine' or 'enough' */
  poke() {
    this.#pokes++;
    if (this.#pokes >= TOO_MANY) { this.#pokes = 0; this.play('dizzy', 'sulk'); return 'enough'; }
    if (this.#pokes % 4 === 0) this.play('trick');
    else this.play(POKES[(this.#pokes + Math.floor(Math.random() * 2)) % POKES.length]);
    return 'fine';
  }

  talk(seconds) { this.#talk = seconds; }

  /** Follows a finger. @param x, y -1..1 from its own eyes */
  watch(x, y) {
    this.#goal = [max(-1, min(1, x)), max(-1, min(1, y))];
    this.#gazeLeft = 1.6;
  }

  /** @param beat 1 on the beat, falling to 0 */
  step(seconds, beat = 0) {
    this.#time += seconds;
    this.#talk = max(0, this.#talk - seconds);
    this.beat = beat;
    if ((this.#blink -= seconds) < -0.13) this.#blink = 1.2 + Math.random() * 3;
    if ((this.#gazeLeft -= seconds) < 0) { this.#gazeLeft = 0.8 + Math.random() * 2; this.#goal = [Math.random() * 1.8 - 0.9, Math.random() * 0.9 - 0.4]; }
    const fast = 1 - Math.exp(-14 * seconds);
    this.#gaze = this.#gaze.map((value, i) => value + (this.#goal[i] - value) * fast);
    const pose = this.#poseNow();
    this.#arms = this.#arms.map((value, i) => value + ((pose.arms ?? [0.06, 0.06])[i] - value) * (1 - Math.exp(-18 * seconds)));
    if (!this.#act) return;
    this.#age += seconds;
    const { cues = [], seconds: life } = this.#act;
    while (this.#cue < cues.length && this.#age / life >= cues[this.#cue][0]) this.onCue(cues[this.#cue++][1]);
    if (this.#age < life) return;
    this.#act = null;
    if (this.#queue.length) this.play(...this.#queue);
  }

  #poseNow() {
    if (this.#act) return this.#act.at(min(1, this.#age / this.#act.seconds));
    const t = this.#time;
    const calm = { ...squash(sin(t * 2.3) * 0.018), arms: [0.06 + sin(t * 1.7) * 0.05, 0.06 - sin(t * 1.7) * 0.05], tail: sin(t * 2.6), flare: 0.3 + sin(t * 2) * 0.3 };
    if (!this.dances) return calm;
    const side = sin(t * 4.4);
    return { ...calm, y: -this.beat * 0.16, ...squash(-this.beat * 0.07), angle: side * 0.09, step: side, arms: [0.4 + side * 0.32, 0.4 - side * 0.32], tail: side, eyes: Math.floor(t / 3) % 3 ? 'open' : 'happy' };
  }

  /** @param ctx whose (0, 0) is where its neck would be if it stood still */
  draw(ctx) {
    const { x = 0, y = 0, angle = 0, sx = 1, sy = 1, size = 1, turning, shake = 0, mouth = 0, ...pose } = this.#poseNow();
    const big = this.size * size;
    ctx.save();
    ctx.translate(this.x + x + sin(this.#time * 90) * shake * 0.05, FLOOR);
    this.#shadow(ctx, y, big);
    ctx.translate(0, y * this.size);
    ctx.scale(big, big);
    if (turning) { ctx.translate(0, -FLOOR); ctx.rotate(angle); ctx.scale(sx, sy); } // rolls around its middle, everybody else around the feet
    else { ctx.rotate(angle); ctx.scale(sx, sy); ctx.translate(0, -FLOOR); }
    const talking = this.#talk ? Math.round(abs(sin(this.#talk * 27)) * 2) / 2 : 0;
    drawCritter(ctx, this.friend, { glance: this.#gaze, isBlinking: this.#blink < 0, turn: this.#time, ...pose, arms: this.#arms, mouth: max(mouth, talking) });
    ctx.restore();
  }

  #shadow(ctx, y, big) {
    const near = max(0.2, 1 + min(0, y) * 0.22) * big;
    if (y > 0.5) return;
    ctx.fillStyle = `rgb(10 4 40 / ${0.3 * near})`;
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.8 * near, 0.13 * near, 0, 0, PI * 2);
    ctx.fill();
  }
}

export const ACT_NAMES = Object.keys(ACTS);
