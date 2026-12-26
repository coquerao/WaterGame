/** The shooting gallery of a round: who swims through, what happens when the water hits it, and how many you hit in a row. */
import { Swarms } from './swarms.js';
import { canBeShot, isNewShot } from './things.js';
import { BLAST, SCORE, SHOT, TANK } from './tuning.js';

const NEAR = 4;                // how far a pufferfish reaches when he bursts

export class Gallery {
  #round; #swarms = new Swarms(); #chain = 0; #chainLeft = 0;

  constructor(round) { this.#round = round; }

  step(seconds) {
    const round = this.#round;
    if (this.#chain && (this.#chainLeft -= seconds) <= 0) this.#chain = 0;
    if (round.isZen || round.isOver) return;
    this.#swarms.step(seconds, round, Boolean(round.boss));
    if (round.isPlaying) this.#shootBoss();
  }

  /** Calls one of the swarms (see swarms.js). */
  send(id) { this.#swarms.send(id, this.#round); }

  /** Something small popped. */
  pop(thing) {
    this.#chain = Math.min(SHOT.mostChain, this.#chain + 1);
    this.#chainLeft = SHOT.chainSeconds;
    this.#round.tell('shot', { thing, chain: this.#chain, points: this.#round.score.shoot(SCORE.shot, this.#chain) });
  }

  /** A pufferfish had enough: every jelly near him pops, and whatever you toss flies. */
  explode(thing) {
    const round = this.#round;
    round.tell('burst', { thing, points: round.score.shoot(SCORE.burst, 1) });
    round.shove(thing.x, thing.y, 15);
    for (const other of round.things) {
      if (other.kind !== 'jelly' || other.isGone || !canBeShot(other) || Math.hypot(other.x - thing.x, other.y - thing.y) > NEAR) continue;
      other.isGone = true;
      this.pop(other);
    }
  }

  openChest(thing) {
    const round = this.#round;
    round.tell('treasure', { thing, points: round.score.shoot(SCORE.treasure, 1) });
    for (const side of [-1, 1]) round.addRing({ x: thing.x + side * 0.6, y: Math.min(thing.y, TANK.top - 1.5), kind: 'gold', color: 'gold' }).push(side * 3, 9);
  }

  /** The water hits the boss himself: a tickle, but a blast is a punch. */
  #shootBoss() {
    const { boss, water } = this.#round;
    if (!boss || boss.isBeaten) return;
    const body = boss.bodies.find(({ x, y, radius }) => isNewShot(boss, water, x, y - radius * 0.7));
    if (!body) return;
    const strength = boss.isBlasted ? BLAST.seenBy * 1.4 : 1;
    this.#round.hurtBoss(boss.fullHealth * SHOT.boss * strength, { x: body.x, y: body.y - body.radius * 0.7 });
  }
}
