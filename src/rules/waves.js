/**
 * A tank comes in waves: never more than two targets at a time, so you always know what goes where.
 * When a wave is full its targets sink into the sand, and the next ones rise out of it.
 */
import { makeTarget } from './pegs.js';

const sum = (targets, count) => targets.reduce((total, target) => total + count(target), 0);

export class Waves {
  index = 0;
  leaving = [];                // targets on their way out; only for the eye
  #list;

  /** @param stage { waves: [[target, target], ...] } or only { pegs } */
  constructor({ waves, pegs = [] }) {
    this.#list = (waves ?? [pegs]).map((targets) => targets.map(makeTarget));
  }

  get now() { return this.#list[this.index]; }
  get count() { return this.#list.length; }
  get isLast() { return this.index === this.count - 1; }
  /** How many things fit into this wave, and into all of them. */
  get goal() { return sum(this.now, ({ holds }) => holds); }
  get total() { return sum(this.#list.flat(), ({ holds }) => holds); }
  /** How many are still missing in the waves after this one. */
  get later() { return sum(this.#list.slice(this.index + 1).flat(), ({ holds }) => holds); }

  /** @returns the targets of the next wave */
  next() {
    for (const target of this.now) target.leave();
    this.leaving.push(...this.now);
    this.index++;
    for (const target of this.now) target.enter();
    return this.now;
  }

  step(seconds) {
    for (const target of this.leaving) target.step(seconds);
    this.leaving = this.leaving.filter(({ isGone }) => !isGone);
  }
}
