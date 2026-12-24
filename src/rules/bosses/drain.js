/** Gurgle, the drain that is always hungry. He sucks rings into his mouth. After a big meal he burps, and that is the moment. */
import { Peg } from '../pegs.js';
import { wave } from '../maths.js';
import { Boss } from './boss.js';

const PEGS = 3;
const ORBIT = { x: 3.35, y: 3.1 };

export class Drain extends Boss {
  suction = 0;                 // 0..1
  #orbit = 0; #vortex = { x: 0, y: 8, pull: 0, turn: 0, radius: 5 };

  constructor(options) {
    super(options);
    this.pegs = Array.from({ length: PEGS }, () => new Peg({ x: 0, y: 8, holds: 1, isBoss: true }));
  }

  move(seconds, round) {
    this.x = wave(this.seconds, 11) * 0.5;
    this.y = 7.6 + wave(this.seconds, 5) * 0.3;
    const goal = this.mood === 'attack' ? 1 : 0;
    this.suction += (goal - this.suction) * Math.min(1, 4 * seconds);
    this.angle += seconds * (0.3 + this.suction * 5);
    Object.assign(this.#vortex, { x: this.x, y: this.y, pull: this.suction * 13, turn: this.suction * 11 });
    if (!this.isBeaten) round.water.addVortex(this.#vortex);
    this.#orbit += seconds * (this.isAngry ? 0.85 : 0.6) * (this.mood === 'dizzy' ? 0.35 : 1);
    this.pegs.forEach((peg, i) => {
      const around = this.#orbit + (i / PEGS) * Math.PI * 2;
      peg.moveTo(this.x + Math.cos(around) * ORBIT.x, this.y - 0.6 + Math.sin(around) * ORBIT.y, seconds);
    });
    this.bodies = this.mood === 'attack' ? [] : [{ x: this.x, y: this.y, radius: 1.35 }];
    if (this.suction > 0.5) this.#swallow(round);
  }

  #swallow(round) {
    for (const ring of round.freeRings) {
      if (Math.hypot(ring.x - this.x, ring.y - this.y) > 0.9) continue;
      round.popRing(ring);
      round.tell('swallow', { boss: this, ring });
    }
  }

  * plan(round) {
    this.mood = 'calm';
    yield this.isAngry ? 2 : 3;
    this.mood = 'warn';
    round.tell('boss-warn', { boss: this, attack: 'suck' });
    yield 0.9;
    this.mood = 'attack';
    round.tell('boss-attack', { boss: this, attack: 'suck' });
    yield this.isAngry ? 3.4 : 2.8;
    this.mood = 'dizzy';
    round.tell('boss-attack', { boss: this, attack: 'burp' });
    round.shove(this.x, this.y, 7);
    round.addThing('mine', { x: this.x, y: this.y + 1, vx: round.dice.between(-2, 2), vy: 1.4 });
    yield 3;
  }
}
