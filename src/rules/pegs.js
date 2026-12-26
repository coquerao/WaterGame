/** Where things must go: pegs for rings, and cups for everything else. A target may move along a path, or be carried by a boss. */
import { CUP, PEG } from './tuning.js';
import { clamp, wave } from './maths.js';

const TRAVEL = 0.75;           // seconds a target needs to rise out of the sand, or to sink into it

export class Peg {
  rings = [];
  extras = 0;                  // sitting on top of a full target for a moment, for a bonus
  vx = 0; vy = 0;
  isMarked = false;            // a challenge asks for this one
  isHidden = false;
  takes = 'ring';
  #home; #path; #seconds = 0; #buried = 0; #isLeaving = false; // buried: 0 = at its place, 1 = under the sand

  /** @param holds how many fit @param color null = every ring is welcome, but none is a perfect match */
  constructor({ x, y, holds = 3, color = null, path = null, isBoss = false }) {
    Object.assign(this, { x, base: y, holds, color, isBoss });
    this.#home = { x, y };
    this.#path = path;
  }

  get height() { return PEG.spare + this.holds * PEG.slot; }
  get tip() { return this.base + this.height; }
  get isDone() { return this.rings.length >= this.holds; }
  /** Nothing gets in right now. Being full is no reason: what looks as if it had room must never say no (see `Round.#hookExtra`). */
  get isShut() { return this.isHidden || this.isTravelling || (this.isBoss && this.isDone); }
  /** It still needs something, and lets it in. */
  get isOpen() { return !this.isDone && !this.isShut; }

  get isTravelling() { return this.#isLeaving || this.#buried > 0.1; }
  get isGone() { return this.#isLeaving && this.#buried >= 1; }
  enter() { this.#buried = 1; this.step(0.0001); }
  leave() { this.#isLeaving = true; }

  step(seconds) {
    this.#seconds += seconds;
    const wasBuried = this.#buried;
    this.#buried = clamp(wasBuried + (this.#isLeaving ? seconds : -seconds) / TRAVEL);
    if (!this.#path && !wasBuried && !this.#buried) return;
    const { dx = 0, dy = 0, period = 6, phase = 0 } = this.#path ?? {};
    const swing = wave(this.#seconds, period, phase);
    const deep = this.#buried ** 2 * (this.#home.y + this.height + 1);
    this.moveTo(this.#home.x + dx * swing, this.#home.y + dy * swing - deep, seconds);
  }

  /** Where it will be in so many seconds: { x, tip, isShut }. For the bot; an experienced player feels it. */
  foresee(later) {
    if (!this.#path) return { x: this.x + this.vx * Math.min(later, 0.8), tip: this.tip + this.vy * Math.min(later, 0.8), isShut: false };
    const { dx = 0, dy = 0, period = 6, phase = 0 } = this.#path;
    const swing = wave(this.#seconds + later, period, phase);
    return { x: this.#home.x + dx * swing, tip: this.#home.y + dy * swing + this.height, isShut: false };
  }

  get seconds() { return this.#seconds; }

  moveTo(x, y, seconds) {
    this.vx = (x - this.x) / seconds;
    this.vy = (y - this.base) / seconds;
    this.x = x;
    this.base = y;
  }

  add(ring) {
    ring.hookOn(this, this.rings.length);
    this.rings.push(ring);
  }

  empty() { return this.rings.splice(0); }
}

/**
 * What each cup is like: what it takes, how wide its mouth is, how high its rim, whether you still see what is inside.
 *   opens   { period, share }: it opens and shuts by itself
 */
export const CUPS = {
  bucket: { takes: 'duckling', width: 0.86, height: 1.15, shows: true },
  hoop: { takes: 'mirrorball', width: 0.74, height: 0.75, shows: false },
  slot: { takes: 'coin', width: 0.7, height: 1.35, shows: false },
  pipe: { takes: 'frog', width: 0.78, height: 1.1, shows: false },
  clam: { takes: 'pearl', width: 0.88, height: 0.7, shows: true, opens: { period: 4.6, share: 0.7 } },
  washer: { takes: 'sock', width: 0.8, height: 1.5, shows: false, opens: { period: 5.2, share: 0.8 } },
  cannon: { takes: 'bowling', width: 0.7, height: 1.2, shows: false },
  gorilla: { takes: 'banana', width: 0.76, height: 1.25, shows: false, opens: { period: 3.8, share: 0.74 } },
  moon: { takes: 'star', width: 0.84, height: 0.95, shows: true },
};

export class Cup extends Peg {
  #plan;

  constructor({ cup, ...options }) {
    super(options);
    this.cup = cup;
    this.start = options.y; // so two of a kind do not open together
    this.#plan = CUPS[cup];
    this.takes = this.#plan.takes;
    this.width = this.#plan.width;
  }

  get height() { return this.#plan.height; }
  get shows() { return this.#plan.shows; }
  /** 0 = shut, 1 = wide open. */
  get openness() {
    if (this.isDone) return this.#plan.opens ? 0 : 1; // with its job done it stays shut, for everybody to see
    return this.#opennessIn(0);
  }

  #opennessIn(later) {
    const { opens } = this.#plan;
    if (!opens) return 1;
    const part = ((this.seconds + later + this.start) % opens.period) / opens.period;
    return Math.min(1, Math.max(0, Math.min(part, opens.share - part) * 12));
  }

  get isShut() { return super.isShut || this.openness < 0.5; }
  foresee(later) { return { ...super.foresee(later), isShut: this.#opennessIn(later) < 0.5 }; }

  /** Where the one in this place sits, seen from the middle of the bottom. */
  placeOf(slot) {
    if (!this.shows) return { x: 0, y: CUP.inside };
    const rowsAbove = Math.ceil(this.holds / 2) - 1 - Math.floor(slot / 2); // the last ones look over the rim, so a full cup looks full
    return { x: slot % 2 ? 0.34 : -0.34, y: this.height + 0.08 - rowsAbove * 0.42 + (slot % 2) * 0.1 };
  }
}

export const makeTarget = (options) => (options.cup ? new Cup(options) : new Peg(options));
