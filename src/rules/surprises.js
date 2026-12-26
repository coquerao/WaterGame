/**
 * What suddenly happens in a tank: fever, a power in a bubble, an urchin, a challenge. Never two at a time that ask for your eyes:
 * the game must stay readable, so everything here waits for a quiet moment.
 */
import { Challenge, fittingChallenges } from './challenges.js';
import { POWER_IDS } from './powers.js';
import { CLOCK, SCORE, TANK } from './tuning.js';

const FIRST_CHALLENGE = 13;
const CHALLENGE_REST = 17;
const FIRST_POWER = 9;
const POWER_REST = [15, 23];

export class Surprises {
  challenge = null;
  #round; #nextChallenge = FIRST_CHALLENGE; #nextPower = FIRST_POWER; #mineDue = 4; #last = null;

  constructor(round) { this.#round = round; }

  /** @param isBusy a wave is turning */
  step(seconds, isBusy) {
    const round = this.#round;
    if (round.score.takeFever()) this.#beginFever();
    this.#offerPower(seconds);
    this.#offerMine(seconds);
    this.#runChallenge(seconds, isBusy);
  }

  /** Something else needs the eyes now: no challenge for so many seconds. */
  wait(seconds) { this.#nextChallenge = Math.max(this.#nextChallenge, seconds); }

  stop() {
    this.challenge?.stop();
    this.challenge = null;
  }

  start(id) {
    this.challenge?.stop();
    this.#last = id;
    this.#round.tell('challenge', { id });
    this.challenge = new Challenge(id, this.#round, this.#round.patience);
  }

  #beginFever() {
    const round = this.#round;
    round.tell('fever');
    for (let i = 0; i < SCORE.feverRings; i++) round.after(0.2 + i * 0.22, () => round.addRing({ x: -2.5 + i * 2.5, y: TANK.top - 0.8, color: 'gold', kind: 'gold' }));
  }

  #offerPower(seconds) {
    const { dice, power, things, stage } = this.#round;
    this.#nextPower -= seconds;
    if (this.#nextPower > 0) return;
    this.#nextPower = dice.between(...POWER_REST);
    if (power || things.some(({ kind }) => kind === 'power')) return;
    this.#round.addThing('power', { power: dice.pick(stage.powers ?? POWER_IDS), x: dice.between(-3.5, 3.5), y: 1.5, vy: 1.25 });
  }

  #offerMine(seconds) {
    const { dice, things, stage } = this.#round;
    if (!stage.mines) return;
    this.#mineDue -= seconds;
    if (this.#mineDue > 0) return;
    this.#mineDue = stage.mines;
    if (this.challenge || things.some(({ kind }) => kind === 'mine')) return; // one danger at a time
    const side = dice.chance(0.5) ? 1 : -1;
    this.#round.addThing('mine', { x: side * 4.2, y: dice.between(5, 13), vx: -side * 0.7 });
  }

  #runChallenge(seconds, isBusy) {
    const round = this.#round;
    if (this.challenge) {
      this.challenge.step(seconds);
      if (this.challenge.isOver) this.#end();
      return;
    }
    if (round.score.inFever || round.table.isLit || isBusy || (this.#nextChallenge -= seconds) > 0) return;
    this.#nextChallenge = CHALLENGE_REST;
    const fitting = fittingChallenges(round.stage.challenges ?? [], round).filter((id) => id !== this.#last);
    if (fitting.length) this.start(round.dice.pick(fitting));
  }

  #end() {
    const round = this.#round;
    const { isWon, reward, id } = this.challenge;
    this.challenge = null;
    if (!isWon) return round.tell('challenge-lost', { id });
    round.addTime(CLOCK.challengeBonus);
    if (!round.power) round.givePower(round.dice.pick(round.stage.powers ?? POWER_IDS));
    round.tell('challenge-won', { id, points: round.score.add(reward) });
  }
}
