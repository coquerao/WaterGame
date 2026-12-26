/**
 * A player made of rules. It imagines what happens after pressing left, right or nothing, and picks the best future.
 * It proves that every tank can be beaten, and it plays behind the title and in the demo video.
 */
import { Dice } from './dice.js';
import { BODY, HOPS, RING, TANK } from './tuning.js';
import { clamp } from './maths.js';
import { floorAt } from './water.js';

const THINK_EVERY = 0.12;
const LOOK_AHEAD = 2.6;        // seconds
const BLINK = 1 / 24;          // how finely it imagines
const PRESS_COST = 0.12;
const HOPELESS = 4;
const CARES_ABOUT = 3;         // rings at once

export class Bot {
  #dice; #rest = 0; #powerRest = 1.5; #skill;

  /** @param skill 0..1: how often it thinks, and how sharp its eyes are */
  constructor({ seed = 7, skill = 0.8 } = {}) {
    this.#dice = new Dice(seed);
    this.#skill = skill;
  }

  /** @returns 'left', 'right', 'power' or null */
  decide(round, seconds) {
    this.#rest -= seconds;
    this.#powerRest = round.power ? this.#powerRest - seconds : this.#dice.between(0.6, 2);
    if (this.#powerRest <= 0 && round.isPlaying) return 'power';
    if (this.#rest > 0) return null;
    this.#rest = THINK_EVERY + (1 - this.#skill) * this.#dice.between(0.1, 0.5);
    const open = round.pegs.filter(({ isDone, isHidden, isTravelling, isBoss, isOpen }) => (isBoss ? isOpen : !isDone && !isHidden && !isTravelling)); // a lid that is shut opens again
    if (!open.length) return null;
    const costs = [null, 'left', 'right'].map((choice) => ({ choice, cost: this.#imagine(round, open, choice) }));
    const { choice } = costs.reduce((best, plan) => (plan.cost < best.cost ? plan : best));
    return choice && round.sideOf(choice);
  }

  #imagine({ water, freeRings }, pegs, choice) {
    const future = water.copy();
    if (choice) {
      if (future.bellows[choice] < 0.5) return Infinity;
      future.pump(choice);
    }
    const rings = freeRings.map(({ x, y, vx, vy, toss, age, twist, shape, spin }) => ({ x, y, vx, vy, toss, age, twist, shape, spin, cost: null }));
    const blur = (1 - this.#skill) * 0.5;
    for (let t = 0; t < LOOK_AHEAD; t += BLINK) {
      future.step(BLINK);
      for (const ring of rings) if (ring.cost === null) this.#moveOn(ring, future, pegs, t, blur);
    }
    const costs = rings.map((ring) => ring.cost ?? HOPELESS - clamp(ring.y / TANK.top)).sort((a, b) => a - b);
    return costs.slice(0, CARES_ABOUT).reduce((sum, cost, i) => sum + cost / (i + 1), choice ? PRESS_COST : 0);
  }

  #moveOn(ring, water, pegs, t, blur) {
    const flow = water.flowAt(ring.x, ring.y);
    const before = ring.y;
    const { heavy, flutter, hop, curve } = ring.shape;
    ring.age += BLINK;
    ring.vx += ((flow.x - ring.vx) * BODY.drag + (ring.vy < 0 ? Math.cos(ring.age * 4.2 + ring.twist) * flutter : 0) - ring.spin * curve * Math.exp(-0.7 * t)) * BLINK;
    if (hop && Math.floor(ring.age * HOPS) !== Math.floor((ring.age - BLINK) * HOPS)) { ring.vx += ring.twist * 2.4; ring.vy += 6.5; }
    ring.vy += (((flow.y - ring.vy) * BODY.drag) / Math.sqrt(heavy) - BODY.sink * heavy) * BLINK;
    ring.x = clamp(ring.x + ring.vx * BLINK, TANK.left + RING.reach, TANK.right - RING.reach);
    ring.y = clamp(ring.y + ring.vy * BLINK, floorAt(ring.x) + 0.2, TANK.top - 0.5);
    for (const peg of pegs) {
      if (peg.takes !== ring.toss) continue;
      const { x, tip, isShut } = peg.foresee(t);
      if (isShut || before < tip || ring.y >= tip) continue;
      const miss = Math.abs(ring.x - x) + this.#dice.between(0, blur);
      if (miss < 0.6) ring.cost = miss * 2.6 + t * 0.3;
    }
  }
}
