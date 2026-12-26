/**
 * What the middle button can do. To add a power, add an entry here, its look in view/power-look.js and its words in content/words.js.
 *   seconds   how long it lasts (0 = at once)
 *   begin / step / end   (round, seconds)
 */
import { DAMAGE, RING, TANK } from './tuning.js';

const GEYSERS = [-3.6, -1.8, 0, 1.8, 3.6];

function nearestPeg(ring, pegs) {
  const distance = (peg) => Math.hypot(peg.x - ring.x, peg.tip - ring.y);
  return pegs.filter((peg) => peg.isOpen && peg.takes === ring.toss).sort((a, b) => distance(a) - distance(b))[0];
}

/** Pulls a ring to a spot just above the peg, then lets it fall. */
function pullOver(ring, peg, seconds) {
  const dx = peg.x - ring.x;
  const dy = peg.tip + (Math.abs(dx) > 0.3 ? 0.9 : -0.4) - ring.y;
  ring.vx += (dx * 26 - ring.vx * 5) * seconds;
  ring.vy += (dy * 20 - ring.vy * 3) * seconds;
}

export const POWERS = {
  magnet: {
    seconds: 3.5,
    step(round, seconds) { // three at a time: a present, not the whole tank
      for (const ring of round.freeRings.filter(({ toss }) => round.pegs.some(({ takes, isOpen }) => isOpen && takes === toss)).slice(0, 3)) {
        const peg = nearestPeg(ring, round.pegs);
        if (peg) pullOver(ring, peg, seconds);
      }
    },
  },
  geyser: {
    seconds: 0,
    begin(round) { for (const x of GEYSERS) round.water.addPuff({ x, power: 0.95, width: 1.7 }); },
  },
  slow: {
    seconds: 6,
    begin(round) { round.pace = 0.45; },
    end(round) { round.pace = 1; },
  },
  thunder: {
    seconds: 0,
    begin(round) {
      for (const thing of round.takeThings('mine')) round.tell('mine-burst', { thing });
      for (const ring of round.freeRings) ring.push(0, 6);
      for (const bumper of round.bumpers) round.tell('bump', { bumper, points: round.score.bump(500) });
      round.score.add(1500);
      round.hurtBoss(DAMAGE.thunder);
    },
  },
  twins: {
    seconds: 0,
    begin(round) {
      for (const { x, y, vx, vy, color, toss } of round.freeRings.slice(0, 2)) {
        const twin = round.addRing({ x: x + (x > 0 ? -1 : 1) * RING.reach, y: Math.min(y + 0.3, TANK.top - 1), color, toss });
        twin.push(-vx, vy + 5);
      }
    },
  },
  rainbow: {
    seconds: 10,
    begin(round) { round.isRainbow = true; },
    end(round) { round.isRainbow = false; },
  },
};

export const POWER_IDS = Object.keys(POWERS);
