/** Players that are not as clever as the bot: they see what is there, not what will be. For `balance.mjs` and `fuzz.mjs`. */
import { Dice } from '../../src/rules/dice.js';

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

/** An ordinary person: waits while something falls towards its target, otherwise presses the side where most lies on the floor. Looks two or three times a second. */
export function human(seed) {
  const dice = new Dice(seed + 9);
  let wait = 0;
  let powerWait = 0;
  return { decide(round, seconds) {
    wait -= seconds;
    if (round.power && (powerWait += seconds) > 1.5) { powerWait = 0; return 'power'; }
    if (wait > 0) return null;
    wait = dice.between(0.3, 0.7);
    const open = round.pegs.filter(({ isOpen }) => isOpen);
    const homes = ({ toss }) => open.filter(({ takes }) => takes === toss);
    const useful = round.freeRings.filter((ring) => homes(ring).length);
    const isFalling = (ring) => ring.vy < 0 && homes(ring).some(({ x, tip }) => ring.y > tip && ring.y < tip + 3 && Math.abs(ring.x - x) < 1);
    const low = useful.filter(({ y }) => y < LOW);
    if (!low.length || useful.some(isFalling)) return null;
    const right = low.filter(({ x }) => x > 0).length * 2;
    return round.sideOf(right === low.length ? dice.pick(['left', 'right']) : right > low.length ? 'right' : 'left');
  } };
}
