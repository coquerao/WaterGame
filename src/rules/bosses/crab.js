/** Captain Pinch, the claw machine that got bored. He grabs your rings, throws them away and hides his peg behind his claws. */
import { Peg } from '../pegs.js';
import { approach, wave } from '../maths.js';
import { Boss } from './boss.js';

const CLAWS = [-1, 1];
const GRAB = 1.25;

export class Crab extends Boss {
  claws = CLAWS.map((side) => ({ side, x: side * 2.6, y: 6, open: 0.3, openGoal: 0.3, ring: null }));
  guard = 0;                   // 0..1: claws in front of the peg
  #guardGoal = 0; #walk = 0; #isGrabbing = false;

  constructor(options) {
    super(options);
    this.pegs = [new Peg({ x: 0, y: 5.6, holds: 1, isBoss: true })];
  }

  move(seconds) {
    this.#walk += seconds * (this.mood === 'warn' ? 0.2 : this.isAngry ? 1.5 : 1);
    this.x = wave(this.#walk, 8) * 1.9;
    this.y = 4.3 + Math.abs(wave(this.#walk, 1)) * 0.22;
    this.angle = wave(this.#walk, 1) * 0.05;
    this.guard = approach(this.guard, this.#guardGoal, 7, seconds);
    this.bodies = [{ x: this.x, y: this.y, radius: 1.35 }];
    this.pegs[0].moveTo(this.x, this.y + 1.25, seconds);
    this.pegs[0].isHidden = this.guard > 0.5;
    for (const claw of this.claws) this.#moveClaw(claw, seconds);
  }

  #moveClaw(claw, seconds) {
    const wide = 2.7 - this.guard * 2.1;
    claw.x = this.x + claw.side * wide;
    claw.y = this.y + 1.7 + this.guard * 0.9 + wave(this.seconds, 1.7, claw.side * 0.25) * 0.25;
    claw.open = approach(claw.open, claw.ring ? 0.12 : claw.openGoal, 14, seconds);
    if (claw.ring) Object.assign(claw.ring, { x: claw.x, y: claw.y + 0.6 });
  }

  * plan(round) {
    this.mood = 'calm';
    yield this.isAngry ? 1.8 : 3;
    yield* this.#grab(round);
    this.mood = 'calm';
    yield 1.5;
    yield* this.#throwMines(round);
    this.mood = 'calm';
    yield this.isAngry ? 1.4 : 2.4;
    this.#guardGoal = 1;
    round.tell('boss-warn', { boss: this, attack: 'guard' });
    yield 2.2;
    this.#guardGoal = 0;
  }

  * #grab(round) {
    this.mood = 'warn';
    for (const claw of this.claws) claw.openGoal = 1;
    round.tell('boss-warn', { boss: this, attack: 'grab' });
    yield 0.9;
    this.mood = 'attack';
    for (const claw of this.claws) {
      claw.openGoal = 0.15;
      claw.ring = round.freeRings.find((ring) => Math.hypot(ring.x - claw.x, ring.y - claw.y) < GRAB) ?? null;
      if (claw.ring) claw.ring.state = 'held';
    }
    round.tell('boss-attack', { boss: this, attack: 'grab', caught: this.claws.some(({ ring }) => ring) });
    yield 1.1;
    this.#letGo();
    for (const claw of this.claws) claw.openGoal = 0.3;
  }

  * #throwMines(round) {
    this.mood = 'attack';
    for (let i = 0; i < (this.isAngry ? 3 : 2); i++) {
      round.addThing('mine', { x: this.x, y: this.y + 2.5, vx: round.dice.between(-2, 2), vy: 0.9 });
      round.tell('boss-attack', { boss: this, attack: 'mine' });
      yield 0.35;
    }
  }

  hurt(amount) {
    super.hurt(amount);
    if (this.isBeaten) this.#letGo();
  }

  #letGo() {
    for (const claw of this.claws) {
      if (claw.ring?.state === 'held') claw.ring.release(claw.side * 6, 9);
      claw.ring = null;
    }
  }
}
