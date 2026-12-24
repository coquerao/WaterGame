/** Watches how fast the pictures come. When a phone cannot keep up, the tank is drawn with fewer pixels. */
const STEPS = [1, 0.78, 0.6, 0.45];
const SLOW = 1 / 42;           // seconds per picture
const WATCH = 50;              // pictures
const IGNORE = 0.2;            // longer than this was not slowness but an interruption

export class Pace {
  #step = 0; #sum = 0; #count = 0; #onChange;

  constructor({ onChange }) { this.#onChange = onChange; }

  get quality() { return STEPS[this.#step]; }

  feel(seconds) {
    if (seconds > IGNORE) return;
    this.#sum += seconds;
    if (++this.#count < WATCH) return;
    const isSlow = this.#sum / this.#count > SLOW;
    this.#sum = this.#count = 0;
    if (!isSlow || this.#step === STEPS.length - 1) return;
    this.#step++;
    this.#onChange();
  }
}
