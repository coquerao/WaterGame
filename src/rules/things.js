/**
 * Whatever drifts through the tank besides rings. To add one, add an entry:
 *   radius, seconds (how long it stays), swim(thing, seconds, round), touch(thing, ring, round) -> true = it is used up
 *   shot(thing, strength, round) -> true = it is used up: the water itself hit it; without `shot` the water does not care
 */
import { BLAST, SCORE, SHOT, TANK } from './tuning.js';
import { wave } from './maths.js';
import { RING } from './tuning.js';

const drift = (thing, seconds) => {
  thing.x += thing.vx * seconds;
  thing.y += thing.vy * seconds;
};

const takePower = (thing, round) => {
  round.givePower(thing.power);
  round.tell('power-got', { thing, power: thing.power });
  return true;
};

/** Takes a few hits. @returns whether that was the last one */
const crack = (thing, strength, round) => {
  thing.hits = (thing.hits ?? 0) + strength;
  if (thing.hits >= thing.tough) return true;
  thing.vy += 2.5;
  round.tell('crack', { thing });
  return false;
};

function tickle(thing, _, round) {
  round.tell('fish', { thing, points: round.score.bump(SCORE.fish) });
  return true;
}

function honk(thing, _, round) {
  if (thing.dizzy) return false;
  thing.dizzy = 1.1;
  round.tell('honk', { thing, points: round.score.bump(SCORE.honk) });
  return false;
}

const pop = (thing, round) => {
  round.gallery.pop(thing);
  return true;
};

const KINDS = {
  // --- the shooting gallery

  /** Small, round and fearless: one shot and it pops. */
  jelly: {
    radius: 0.6, seconds: 12,
    swim(thing, seconds) {
      drift(thing, seconds);
      if (thing.snake) thing.y += Math.cos(thing.age * 3.4 + thing.x * 0.5) * thing.snake * seconds;
    },
    touch: (thing, _, round) => pop(thing, round),
    shot: (thing, _, round) => pop(thing, round),
  },
  /** Every hit blows him up a bit more. Then: boom, and everything around him pops too. */
  puffer: {
    radius: 0.7, seconds: 14,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.vy *= Math.exp(-3 * seconds);
      thing.radius = 0.7 + (thing.hits ?? 0) * 0.16;
    },
    touch: () => false,
    shot(thing, strength, round) {
      if (!crack(thing, strength, round)) return false;
      round.gallery.explode(thing);
      return true;
    },
  },
  /** A chest on two balloons. Inside: golden things. */
  chest: {
    radius: 0.85, seconds: 14,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.vy *= Math.exp(-3 * seconds);
      thing.y += Math.cos(thing.age * 2) * 0.5 * seconds;
    },
    touch: () => false,
    shot(thing, strength, round) {
      if (!crack(thing, strength, round)) return false;
      round.gallery.openChest(thing);
      return true;
    },
  },

  // --- what else swims about

  /** A bubble with a power inside. */
  power: {
    radius: 0.62, seconds: 13,
    swim(thing, seconds) {
      thing.x += Math.cos(thing.age * 1.3 + thing.phase) * 0.8 * seconds;
      thing.y += thing.vy * seconds;
    },
    touch: (thing, _, round) => takePower(thing, round),
    shot: (thing, _, round) => takePower(thing, round),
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
    shot(thing, _, round) {
      round.tell('mine-burst', { thing, points: round.score.bump(SCORE.mine) });
      return true;
    },
  },
  fish: {
    radius: 0.55, seconds: 9,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.y += wave(thing.age, 1.6, thing.phase) * 0.7 * seconds;
    },
    touch: tickle,
    shot: tickle,
  },
  /** Ducks in a row. They do not go away when hit; they honk and tumble. */
  parade: {
    radius: 0.6, seconds: 15,
    swim(thing, seconds) {
      drift(thing, seconds);
      thing.y += wave(thing.age, 1.1, thing.x * 0.12) * 0.6 * seconds;
      thing.dizzy = Math.max(0, (thing.dizzy ?? 0) - seconds);
    },
    touch: honk,
    shot: honk,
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
  const { swim, touch, shot, seconds: life, isOver = () => false, end = () => {} } = KINDS[thing.kind];
  thing.age += seconds;
  swim(thing, seconds, round);
  if (thing.isGone) return false; // somebody next to it exploded
  if (shot && isNewShot(thing, round.water) && shot(thing, thing.isBlasted ? BLAST.seenBy : 1, round)) return false;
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

/** Every puff hits a thing only once. */
export function isNewShot(target, water, x = target.x, y = target.y) {
  if (Math.abs(x) > TANK.right) return false;
  const { puff, speed } = water.hitAt(x, y);
  if (speed < SHOT.least || target.lastPuff === puff.id) return false;
  target.lastPuff = puff.id;
  target.isBlasted = puff.isBlast;
  return true;
}

export const canBeShot = ({ kind }) => Boolean(KINDS[kind].shot);
export const THING_KINDS = Object.keys(KINDS);
