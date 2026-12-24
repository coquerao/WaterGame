/** Repeatable random numbers: the same seed always plays the same round. */
export class Dice {
  #state;

  constructor(seed = 1) { this.#state = (seed * 2654435761) >>> 0 || 1; }

  /** 0 up to, but not including, 1 (mulberry32) */
  roll() {
    this.#state = (this.#state + 0x6d2b79f5) >>> 0;
    let t = this.#state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  between(low, high) { return low + (high - low) * this.roll(); }
  pick(list) { return list[Math.floor(this.roll() * list.length)]; }
  chance(probability) { return this.roll() < probability; }
}
