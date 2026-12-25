/** Where things must go: pegs for rings, and cups for everything else. A target may move along a path, or be carried by a boss. */
import { CUP, PEG } from './tuning.js';
import { wave } from './maths.js';

export class Peg {
  rings = [];
  extras = 0;                  // sitting on top of a full target for a moment, for a bonus
  vx = 0; vy = 0;
  isMarked = false;            // a challenge asks for this one
  isHidden = false;
  takes = 'ring';
  #home; #path; #seconds = 0;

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
  get isShut() { return this.isHidden || (this.isBoss && this.isDone); }
  /** It still needs something, and lets it in. */
  get isOpen() { return !this.isDone && !this.isShut; }

  step(seconds) {
    this.#seconds += seconds;
    if (!this.#path) return;
    const { dx = 0, dy = 0, period = 6, phase = 0 } = this.#path;
    const swing = wave(this.#seconds, period, phase);
    this.moveTo(this.#home.x + dx * swing, this.#home.y + dy * swing, seconds);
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
  slot: { takes: 'coin', width: 0.62, height: 1.35, shows: false },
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
    this.#plan = CUPS[cup];
    this.takes = this.#plan.takes;
    this.width = this.#plan.width;
  }

  get height() { return this.#plan.height; }
  get shows() { return this.#plan.shows; }
  /** 0 = shut, 1 = wide open. */
  get openness() {
    const { opens } = this.#plan;
    if (!opens || this.isDone) return opens ? 0 : 1; // with its job done it stays shut, for everybody to see
    const part = ((this.seconds + this.base) % opens.period) / opens.period;
    return Math.min(1, Math.max(0, Math.min(part, opens.share - part) * 12));
  }

  get isShut() { return super.isShut || this.openness < 0.5; }

  /** Where the one in this place sits, seen from the middle of the bottom. */
  placeOf(slot) {
    if (!this.shows) return { x: 0, y: CUP.inside };
    const rowsAbove = Math.ceil(this.holds / 2) - 1 - Math.floor(slot / 2); // the last ones look over the rim, so a full cup looks full
    return { x: slot % 2 ? 0.34 : -0.34, y: this.height + 0.08 - rowsAbove * 0.42 + (slot % 2) * 0.1 };
  }
}

export const makeTarget = (options) => (options.cup ? new Cup(options) : new Peg(options));
