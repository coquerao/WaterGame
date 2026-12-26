/** The two big buttons as triggers of a water cannon: a press fires at once, holding builds up pressure, and letting go blasts it out. */
import { BLAST } from './tuning.js';
import { clamp } from './maths.js';

export class Triggers {
  charge = { left: 0, right: 0 }; // 0..1: how much each side holds back
  #round; #held = new Map();

  constructor(round) { this.#round = round; }

  press(button) {
    this.#round.pump(button);
    this.#held.set(button, { side: this.#round.sideOf(button), seconds: 0 });
  }

  release(button) {
    const held = this.#held.get(button);
    if (!held) return;
    this.#held.delete(button);
    const { side } = held;
    const charge = this.charge[side];
    this.charge[side] = 0;
    if (charge < BLAST.least) return;
    this.#round.water.blast(side, charge);
    this.#round.tell('blast', { side, charge });
  }

  step(seconds) {
    for (const held of this.#held.values()) {
      const { side } = held;
      const before = this.charge[side];
      held.seconds += seconds;
      const now = this.charge[side] = clamp((held.seconds - BLAST.wait) / BLAST.seconds);
      if (!before && now) this.#round.tell('charging', { side });
      if (before < 1 && now === 1) this.#round.tell('charged', { side });
    }
  }

  clear() {
    this.#held.clear();
    this.charge = { left: 0, right: 0 };
  }
}
