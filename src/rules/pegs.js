/** A peg to hook rings on. It may move along a path, or be carried by a boss. */
import { PEG } from './tuning.js';
import { wave } from './maths.js';

export class Peg {
  rings = [];
  vx = 0; vy = 0;
  isMarked = false;            // a challenge asks for this one
  isHidden = false;
  #home; #path; #seconds = 0;

  /** @param holds how many rings fit @param color null = every ring is welcome, but none is a perfect match */
  constructor({ x, y, holds = 3, color = null, path = null, isBoss = false }) {
    Object.assign(this, { x, base: y, holds, color, isBoss });
    this.#home = { x, y };
    this.#path = path;
  }

  get height() { return 0.75 + this.holds * PEG.slot; }
  get tip() { return this.base + this.height; }
  get isFull() { return this.isHidden || this.rings.length >= this.holds; }

  step(seconds) {
    if (!this.#path) return;
    this.#seconds += seconds;
    const { dx = 0, dy = 0, period = 6, phase = 0 } = this.#path;
    const swing = wave(this.#seconds, period, phase);
    this.moveTo(this.#home.x + dx * swing, this.#home.y + dy * swing, seconds);
  }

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
