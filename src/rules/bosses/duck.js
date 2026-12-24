/** Sir Quackalot, a wind-up rubber duck. He sails about, blows soap bubbles that carry rings away, and dive-bombs the tank. */
import { Peg } from '../pegs.js';
import { approach, wave } from '../maths.js';
import { Boss } from './boss.js';

const HOME = 8.2;

export class Duck extends Boss {
  #dive = 0; #diveGoal = 0; #sail = 0;

  constructor(options) {
    super(options);
    this.pegs = [new Peg({ x: 0, y: HOME + 2.6, holds: 1, isBoss: true })];
  }

  move(seconds) {
    const pace = this.mood === 'warn' ? 0.15 : this.isAngry ? 1.5 : 1;
    this.#sail += seconds * pace;
    this.#dive = approach(this.#dive, this.#diveGoal, this.#diveGoal ? 9 : 2.2, seconds);
    this.x = wave(this.#sail, 9) * 2.5;
    this.y = HOME + wave(this.seconds, 2.4) * 0.25 - this.#dive;
    this.facing = Math.cos((this.#sail / 9) * Math.PI * 2) > 0 ? 1 : -1;
    this.angle = wave(this.seconds, 2.4, 0.2) * 0.07 - this.facing * this.#dive * 0.03;
    const headX = this.x + this.facing * 0.75;
    this.bodies = [{ x: this.x - this.facing * 0.1, y: this.y - 0.1, radius: 1.35 }, { x: headX, y: this.y + 1.45, radius: 0.85 }];
    this.pegs[0].moveTo(headX, this.y + 2.25, seconds);
  }

  * plan(round) {
    this.mood = 'calm';
    yield this.isAngry ? 1.6 : 2.6;
    yield* this.#blowBubbles(round);
    this.mood = 'calm';
    yield this.isAngry ? 1.8 : 3;
    yield* this.#diveBomb(round);
  }

  * #blowBubbles(round) {
    this.mood = 'warn';
    round.tell('boss-warn', { boss: this, attack: 'bubbles' });
    yield 0.8;
    this.mood = 'attack';
    for (let i = 0; i < (this.isAngry ? 4 : 2); i++) {
      round.addThing('trap', { x: this.x + this.facing * 1.8, y: this.y + 1.2, vx: this.facing * round.dice.between(0.6, 1.8), vy: round.dice.between(-1.6, 0.2) });
      round.tell('boss-attack', { boss: this, attack: 'bubbles' });
      yield 0.4;
    }
  }

  * #diveBomb(round) {
    this.mood = 'warn';
    round.tell('boss-warn', { boss: this, attack: 'dive' });
    yield 0.9;
    this.mood = 'attack';
    this.#diveGoal = 5;
    yield 0.35;
    round.tell('boss-attack', { boss: this, attack: 'dive' });
    round.shove(this.x, 3, 9);
    this.#diveGoal = 0;
    this.mood = 'dizzy';
    yield 1.6;
  }
}
