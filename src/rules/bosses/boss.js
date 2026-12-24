/**
 * What every boss has in common: health, moods, pegs to hook, and round bodies that rings bonk into.
 * A boss is a `move` (where it is now) and a `plan`: a generator that does something and yields how many seconds to wait.
 */
import { BUMPER } from '../tuning.js';

const HURT_SECONDS = 0.45;
const BONK_REST = 0.3;

export class Boss {
  x = 0; y = 8; angle = 0; facing = 1;
  mood = 'calm';               // calm, warn, attack, dizzy, beaten
  seconds = 0; hurtLeft = 0;
  isDark = false;              // the lights in the tank are out
  pegs = []; bodies = [];
  #plan = null; #wait = 1.5; #bonkRest = 0;

  constructor({ id, health }) {
    this.id = id;
    this.health = this.fullHealth = health;
  }

  get isAngry() { return this.health < this.fullHealth / 2; }
  get isBeaten() { return this.health <= 0; }

  step(seconds, round) {
    this.seconds += seconds;
    this.hurtLeft = Math.max(0, this.hurtLeft - seconds);
    this.#bonkRest -= seconds;
    if (!this.isBeaten) this.#think(seconds, round);
    this.move(seconds, round);
  }

  /** Rings bounce off its bodies. @returns whether one hurt it */
  isBonkedBy(ring) {
    const isHit = this.bodies.some((body) => ring.bounceOff({ kick: BUMPER.kick * 0.8, ...body }));
    if (!isHit || this.#bonkRest > 0) return false;
    this.#bonkRest = BONK_REST;
    return true;
  }

  hurt(amount) {
    this.health = Math.max(0, this.health - amount);
    this.hurtLeft = HURT_SECONDS;
    if (this.isBeaten) this.mood = 'beaten';
  }

  move() {}
  * plan() { yield 1; }

  #think(seconds, round) {
    this.#wait -= seconds;
    while (this.#wait <= 0) {
      this.#plan ??= this.plan(round);
      const { value, done } = this.#plan.next();
      if (done) this.#plan = null;
      else this.#wait += value;
    }
  }
}
