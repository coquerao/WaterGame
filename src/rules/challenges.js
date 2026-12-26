/**
 * Challenges that appear in the middle of a round. To add one, add an entry here and its words in content/words.js.
 *   seconds, need    how long you have, and how often it must happen
 *   fits(round)      whether it makes sense now
 *   begin(round)     sets it up; may return a function that cleans up
 *   counts(event, data)   which events bring you closer
 */
import { TANK } from './tuning.js';

const FISH = 7;
const PARADE = 9;

export const CHALLENGES = {
  golden: {
    seconds: 16, need: 1, reward: 10000,
    fits: ({ boss, pegs }) => !boss && pegs.some((peg) => peg.takes === 'ring' && peg.isOpen),
    begin(round) { round.addRing({ x: 0, y: TANK.top - 1, kind: 'gold', color: 'gold', toss: 'ring' }); },
    counts: (event, { ring }) => event === 'hook' && ring.kind === 'gold',
  },
  target: {
    seconds: 15, need: 1, reward: 6000,
    fits: ({ boss, pegs }) => !boss && pegs.length > 1 && pegs.every(({ isDone, holds, rings }) => !isDone && holds - rings.length > 1),
    begin(round) {
      const peg = round.dice.pick(round.pegs);
      peg.isMarked = true;
      return () => { peg.isMarked = false; };
    },
    counts: (event, { peg }) => event === 'hook' && peg.isMarked,
  },
  boing: {
    seconds: 13, need: 8, reward: 5000,
    fits: ({ bumpers, table }) => bumpers.length + table.slings.length > 1,
    counts: (event, { ring }) => (event === 'bump' || event === 'sling') && Boolean(ring),
  },
  fish: {
    seconds: 13, need: 4, reward: 6000,
    fits: () => true,
    begin(round) {
      for (let i = 0; i < FISH; i++) {
        const side = i % 2 ? 1 : -1;
        round.addThing('fish', { x: side * (TANK.right + 0.6 + i * 0.25), y: round.dice.between(4, 12.5), vx: -side * round.dice.between(1.1, 1.9), life: 13 });
      }
      return () => round.takeThings('fish');
    },
    counts: (event) => event === 'fish',
  },
  speed: {
    seconds: 14, need: 3, reward: 7000,
    fits: ({ boss, left }) => !boss && left >= 3,
    counts: (event) => event === 'hook',
  },
  storm: {
    seconds: 13, need: 2, reward: 8000,
    fits: ({ boss, left }) => !boss && left >= 2,
    begin(round) {
      const current = { x: 0, y: 0 };
      const endCurrent = round.water.addCurrent(current);
      const endSwing = round.everyStep((age) => { current.x = Math.sin(age * 1.7) * 3; });
      return () => { endCurrent(); endSwing(); };
    },
    counts: (event) => event === 'hook',
  },
  /** The water itself jumps up, anywhere, at the worst moment. */
  hiccup: {
    seconds: 15, need: 2, reward: 8000,
    fits: ({ boss, left }) => !boss && left >= 2,
    begin(round) {
      let next = 0.6;
      return round.everyStep((age, seconds) => {
        if ((next -= seconds) > 0) return;
        next = round.dice.between(0.9, 1.7);
        const x = round.dice.between(-4, 4);
        round.water.addPuff({ x, power: 0.62, width: 1.3 });
        round.tell('hiccup', { x });
      });
    },
    counts: (event) => event === 'hook',
  },
  /** Somebody wired the buttons the wrong way round. */
  opposite: {
    seconds: 14, need: 2, reward: 9000,
    fits: ({ boss, left }) => !boss && left >= 2,
    begin(round) {
      round.isSwapped = true;
      return () => { round.isSwapped = false; };
    },
    counts: (event) => event === 'hook',
  },
  /** A family of ducks marches through, and every one of them honks when you hit it. */
  parade: {
    seconds: 15, need: 5, reward: 7000,
    fits: () => true,
    begin(round) {
      const side = round.dice.chance(0.5) ? 1 : -1;
      const y = round.dice.between(5, 9.5);
      for (let i = 0; i < PARADE; i++) round.addThing('parade', { x: side * (TANK.right + 0.8 + i * 1.35), y, vx: -side * 1.45, isMother: i === 0, life: 15 });
      return () => round.takeThings('parade');
    },
    counts: (event) => event === 'honk',
  },
};

/** One challenge while it lasts. */
export class Challenge {
  count = 0;
  isOver = false;
  #plan; #cleanUp;

  /** @param more seconds */
  constructor(id, round, more = 0) {
    this.id = id;
    this.#plan = CHALLENGES[id];
    this.left = this.seconds = this.#plan.seconds + more;
    this.#cleanUp = this.#plan.begin?.(round) ?? (() => {});
  }

  get need() { return this.#plan.need; }
  get reward() { return this.#plan.reward; }
  get isWon() { return this.count >= this.need; }

  hear(event, data) { if (!this.isOver && this.#plan.counts(event, data)) this.count++; }

  step(seconds) {
    this.left -= seconds;
    if (this.left > 0 && !this.isWon) return;
    this.stop();
  }

  stop() {
    this.isOver = true;
    this.#cleanUp();
  }
}

export const fittingChallenges = (ids, round) => ids.filter((id) => CHALLENGES[id].fits(round));
