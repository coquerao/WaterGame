/**
 * The shooting gallery: swarms that swim through the jets, one after the other, so there is always something to shoot at.
 * To add one, add an entry: it puts its things into the round. `side` is 1 when it comes from the right.
 */
import { SWARM, TANK } from './tuning.js';

const GAP = 1.25;
const EDGE = TANK.right + 0.5;

const row = (round, { side, y, count, speed, snake = 0, start = 0 }) => {
  for (let i = 0; i < count; i++) round.addThing('jelly', { x: side * (EDGE + start + i * GAP), y, vx: -side * speed, snake });
};

const SWARMS = {
  parade: (round, side, dice) => row(round, { side, y: dice.between(7, 11.5), count: 5, speed: 3.4 }),
  snake: (round, side, dice) => row(round, { side, y: dice.between(8, 10.5), count: 7, speed: 3.1, snake: 5.5 }),
  scissors(round, side, dice) {
    const y = dice.between(6.5, 9);
    row(round, { side, y, count: 4, speed: 3 });
    row(round, { side: -side, y: y + 3, count: 4, speed: 3 });
  },
  bomb(round, side, dice) {
    const y = dice.between(8, 10.5);
    row(round, { side, y: y + 1.35, count: 3, speed: 2, start: 0.3 });
    row(round, { side, y: y - 1.35, count: 3, speed: 2, start: 0.3 });
    round.addThing('puffer', { x: side * (EDGE + 0.3 + GAP), y, vx: -side * 2, tough: 3 });
  },
  treasure(round, side, dice) {
    const y = dice.between(8.5, 11.5);
    round.addThing('chest', { x: side * EDGE, y, vx: -side * 1.5, tough: 3 });
    row(round, { side, y, count: 3, speed: 2.6, start: 1.6 });
  },
};
const ORDER = Object.keys(SWARMS);
export const SWARM_IDS = ORDER;

export class Swarms {
  #due = SWARM.first; #next = [];

  /** @param round it puts things in @param isBoss a boss leaves less room for guests */
  step(seconds, round, isBoss) {
    this.#due -= seconds;
    const left = round.things.filter(({ kind }) => kind === 'jelly' || kind === 'puffer' || kind === 'chest').length;
    if (left <= SWARM.few && !isBoss) this.#due = Math.min(this.#due, SWARM.hurry);
    if (this.#due > 0) return;
    this.#due = isBoss ? SWARM.bossRest : SWARM.rest;
    if (!this.#next.length) this.#next = this.#shuffled(round.dice);
    SWARMS[this.#next.shift()](round, round.dice.chance(0.5) ? 1 : -1, round.dice);
  }

  /** This one, now. */
  send(id, round) { SWARMS[id](round, 1, round.dice); }

  /** All of them once, in a new order every time. */
  #shuffled(dice) {
    const rest = [...ORDER];
    return ORDER.map(() => rest.splice(Math.floor(dice.between(0, rest.length - 0.001)), 1)[0]);
  }
}
