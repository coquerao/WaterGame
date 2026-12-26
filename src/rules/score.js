/** Points, combos and the fever meter: the pinball half of the game. */
import { SCORE } from './tuning.js';
import { clamp } from './maths.js';

export class Score {
  points = 0;
  combo = 0; bestCombo = 0; comboLeft = 0;
  fever = 0; feverLeft = 0;
  hooks = 0;
  #feverWanted = false;

  get inFever() { return this.feverLeft > 0; }
  get multiplier() { return Math.max(1, this.combo) * (this.inFever ? SCORE.feverBonus : 1); }

  /** @param stack how many rings are on the peg now @returns { points, combo, isMatch } */
  hook({ isMatch, isGold, bonus = 1 }) {
    this.combo = Math.min(SCORE.mostCombo, this.combo + 1);
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.comboLeft = SCORE.comboSeconds;
    this.hooks++;
    const points = this.add(SCORE.hook * (isMatch ? SCORE.match : 1) * (isGold ? SCORE.gold : 1) * bonus);
    this.#warm(SCORE.feverHook * (isMatch ? 1.4 : 1));
    return { points, combo: this.combo, isMatch };
  }

  bump(points = SCORE.bump) {
    this.#warm(SCORE.feverBump);
    if (this.combo) this.comboLeft = Math.min(SCORE.comboSeconds, this.comboLeft + 0.25);
    return this.add(points);
  }

  /** The water hit something. @param chain how many in a row */
  shoot(points, chain) {
    this.#warm(SCORE.feverShot);
    if (this.combo) this.comboLeft = SCORE.comboSeconds; // shooting keeps the combo alive
    return this.add(points * chain);
  }

  add(points) {
    const worth = Math.round(points * this.multiplier);
    this.points += worth;
    return worth;
  }

  breakCombo() { this.combo = this.comboLeft = 0; }

  /** Fever, now. */
  wantFever() { this.#feverWanted = true; }

  /** @returns true once, when the meter is full */
  takeFever() {
    if (!this.#feverWanted) return false;
    this.#feverWanted = false;
    this.fever = 0;
    this.feverLeft = SCORE.feverSeconds;
    return true;
  }

  /** @returns 'combo-lost' or 'fever-end' when that happens now */
  step(seconds) {
    if (this.feverLeft > 0) {
      this.feverLeft -= seconds;
      if (this.feverLeft <= 0) return 'fever-end';
    }
    if (this.combo && (this.comboLeft -= seconds) <= 0) {
      const lost = this.combo > 1;
      this.breakCombo();
      return lost ? 'combo-lost' : null;
    }
    return null;
  }

  #warm(amount) {
    if (this.inFever) return;
    this.fever = clamp(this.fever + amount);
    if (this.fever >= 1) this.#feverWanted = true;
  }
}
