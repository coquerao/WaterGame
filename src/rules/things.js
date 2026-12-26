/**
 * Whatever drifts through the tank besides rings. To add one, add an entry:
 *   radius, seconds (how long it stays), swim(thing, seconds, round), touch(thing, ring, round) -> true = it is used up
 */
import { SCORE, TANK } from './tuning.js';
import { wave } from './maths.js';
import { RING } from './tuning.js';

const drift = (thing, seconds) => {
  thing.x += thing.vx * seconds;
  thing.y += thing.vy * seconds;
};

const KINDS = {
  /** A bubble with a power inside. */
  power: {
    radius: 0.62, seconds: 13,
    swim(thing, seconds) {
      thing.x += Math.cos(thing.age * 1.3 + thing.phase) * 0.8 * seconds;
      thing.y += thing.vy * seconds;
    },
    touch(thing, _, round) {
      round.givePower(thing.power);
      round.tell('power-got', { thing, power: thing.power });
      return true;
    },
  },
  /** A sea urchin: it pops rings. */
  mine: {
    radius: 0.5, seconds: 16,
    swim(thing, seconds, round) {
      const flow = round.water.flowAt(thing.x, thing.y);
      thing.x += (thing.vx + flow.x * 0.12) * seconds;
      thing.y += (thing.vy + wave(thing.age, 3, thing.phase) * 0.5 + flow.y * 0.05) * seconds;
      if (Math.abs(thing.x) > TANK.right - 0.6) thing.vx = -Math.sign(thing.x) * Math.abs(thing.vx);
    },
    touch(thing, ring, round) {
      round.popRing(ring);
      round.tell('mine', { thing, ring });
      return true;
    },
  },
  fish: {
    radius: 0.55, seconds: 9,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.y += wave(thing.age, 1.6, thing.phase) * 0.7 * seconds;
    },
    touch(thing, _, round) {
      const points = round.score.bump(SCORE.fish);
      round.tell('fish', { thing, points });
      return true;
    },
  },
  /** Ducks in a row. They do not go away when hit; they honk and tumble. */
  parade: {
    radius: 0.6, seconds: 15,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.y += wave(thing.age, 1.1, thing.x * 0.12) * 0.6 * seconds;
      thing.dizzy = Math.max(0, (thing.dizzy ?? 0) - seconds);
    },
    touch(thing, _, round) {
      if (thing.dizzy) return false;
      thing.dizzy = 1.1;
      round.tell('honk', { thing, points: round.score.bump(SCORE.honk) });
      return false;
    },
  },
  /** The duck's soap bubble: it carries a ring away for a moment. */
  trap: {
    radius: 0.85, seconds: 6,
    swim(thing, seconds) {
      drift(thing, seconds);
      const side = TANK.right - thing.radius;
      if (Math.abs(thing.x) > side) Object.assign(thing, { x: Math.sign(thing.x) * side, vx: -Math.sign(thing.x) * Math.abs(thing.vx) }); // it stays in the tank, or its ring would leave through the glass
      thing.y = Math.min(thing.y, TANK.top - thing.radius);
      if (!thing.ring) return;
      thing.held += seconds;
      Object.assign(thing.ring, { x: thing.x, y: thing.y });
    },
    touch(thing, ring, round) {
      if (thing.ring) return false;
      thing.ring = ring;
      thing.held = 0;
      ring.state = 'held';
      round.tell('trapped', { thing, ring });
      return false;
    },
    isOver: (thing) => thing.held > 1.9,
    end(thing) { if (thing.ring?.state === 'held') thing.ring.release(0, 2); },
  },
  /** A cloud of ink: it only hides things. */
  ink: {
    radius: 0, seconds: 6.5,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.vx *= Math.exp(-seconds);
      thing.vy *= Math.exp(-seconds);
    },
    touch: () => false,
  },
};

let nextId = 1;

export const makeThing = (kind, { x, y, vx = 0, vy = 0, ...more }) => ({ id: nextId++, kind, x, y, vx, vy, age: 0, phase: Math.abs(x * 0.37 + y * 0.13) % 1, radius: KINDS[kind].radius, ...more });

/** @returns whether it is still there */
export function stepThing(thing, seconds, round) {
  const { swim, touch, seconds: life, isOver = () => false, end = () => {} } = KINDS[thing.kind];
  thing.age += seconds;
  swim(thing, seconds, round);
  for (const ring of round.rings) {
    if (!ring.isFree || Math.hypot(ring.x - thing.x, ring.y - thing.y) > thing.radius + RING.radius * 0.8) continue;
    if (touch(thing, ring, round)) return false;
  }
  const gone = thing.age > (thing.life ?? life) || thing.y > TANK.top + 1 || thing.x * Math.sign(thing.vx || thing.x) > TANK.right + 2.5 || isOver(thing);
  if (gone) {
    end(thing);
    round.tell('thing-gone', { thing });
  }
  return !gone;
}

export const THING_KINDS = Object.keys(KINDS);
