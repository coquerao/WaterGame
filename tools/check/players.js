/** Players that are not as clever as the bot: they see what is there, not what will be. For `balance.mjs` and `fuzz.mjs`. */
import { Dice } from '../../src/rules/dice.js';
import { canBeShot } from '../../src/rules/things.js';
import { JET, TANK } from '../../src/rules/tuning.js';

const LOW = 3.5;               // what lies lower than this needs a push

/** Only mashes the buttons. */
export function masher(seed) {
  const dice = new Dice(seed + 50);
  let wait = 0;
  return { decide(round, seconds) {
    wait -= seconds;
    if (round.power) return 'power';
    if (wait > 0) return null;
    wait = dice.between(0.25, 0.8);
    return dice.chance(0.5) ? 'left' : 'right';
  } };
}

/**
 * An ordinary person: shoots at whatever swims through a jet, waits while something falls towards its target, otherwise presses the side where most lies on the floor.
 * Looks about three times a second, and now and then holds a button for a big blast.
 */
export function human(seed) {
  const dice = new Dice(seed + 9);
  let wait = 0;
  let powerWait = 0;
  let holding = null;          // { button, left }
  const tap = (round, side) => {
    const button = round.sideOf(side);
    if (dice.chance(0.12)) holding = { button, left: dice.between(0.4, 0.8) };
    return button;
  };
  return {
    /** @returns 'left', 'right', 'power' or null; `lets go` of a held button by itself */
    decide(round, seconds) {
      wait -= seconds;
      if (holding) {
        if (!holding.isDown) { round.press(holding.button); holding.isDown = true; }
        if ((holding.left -= seconds) > 0) return null;
        round.release(holding.button);
        holding = null;
      }
      if (round.power && (powerWait += seconds) > 1.5) { powerWait = 0; return 'power'; }
      if (wait > 0) return null;
      wait = dice.between(0.2, 0.5);
      const open = round.pegs.filter(({ isOpen }) => isOpen);
      const homes = ({ toss }) => open.filter(({ takes }) => takes === toss);
      const useful = round.freeRings.filter((ring) => homes(ring).length);
      const isFalling = (ring) => ring.vy < 0 && homes(ring).some(({ x, tip }) => ring.y > tip && ring.y < tip + 3 && Math.abs(ring.x - x) < 1);
      if (useful.some(isFalling)) return null;
      const prey = round.things.find((thing) => canBeShot(thing) && Math.abs(Math.abs(thing.x) - (TANK.nozzleX - thing.y * JET.lean)) < 0.9);
      if (prey) return tap(round, prey.x > 0 ? 'right' : 'left');
      const low = useful.filter(({ y }) => y < LOW);
      if (!low.length) return null;
      const right = low.filter(({ x }) => x > 0).length * 2;
      return tap(round, right === low.length ? dice.pick(['left', 'right']) : right > low.length ? 'right' : 'left');
    },
  };
}
