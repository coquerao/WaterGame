/** Grandma Lantern. Her tank is dark; the only good light is the lure on her head, and that is where your rings must go. She charges. */
import { Peg } from '../pegs.js';
import { approach, clamp, wave } from '../maths.js';
import { Boss } from './boss.js';

const BITE = 1.2;

export class Angler extends Boss {
  isDark = true;
  jaw = 0.2;                   // 0..1: how far her mouth is open
  #goalX = -2; #dash = 1.2;

  constructor(options) {
    super(options);
    this.x = -2;
    this.pegs = [new Peg({ x: 0, y: 9, holds: 1, isBoss: true })];
  }

  move(seconds, round) {
    if (this.mood === 'calm' || this.mood === 'dizzy') this.#goalX = wave(this.seconds, 10) * 2.3;
    this.x = approach(this.x, this.#goalX, this.#dash, seconds);
    this.y = 6.3 + wave(this.seconds, 3.7) * 0.6;
    if (this.mood === 'calm') this.facing = this.x < this.#goalX ? 1 : -1;
    this.angle = clamp((this.#goalX - this.x) * 0.05, -0.2, 0.2);
    this.jaw = approach(this.jaw, { warn: 1, attack: 0.75, dizzy: 0.45 }[this.mood] ?? 0.2, 10, seconds);
    this.bodies = [{ x: this.x, y: this.y, radius: 1.6 }];
    const swing = wave(this.seconds, this.isAngry ? 2.4 : 3.4);
    this.pegs[0].moveTo(clamp(this.x + this.facing * 1.7 + swing * 0.7, -4, 4), this.y + 2.7 + Math.abs(swing) * 0.3, seconds);
    if (this.mood === 'attack') this.#bite(round);
  }

  #bite(round) {
    const mouthX = this.x + this.facing * 1.7;
    for (const ring of round.freeRings) {
      if (Math.hypot(ring.x - mouthX, ring.y - this.y) > BITE) continue;
      round.popRing(ring);
      round.tell('bite', { boss: this, ring });
    }
  }

  * plan(round) {
    this.mood = 'calm';
    this.#dash = 1.2;
    yield this.isAngry ? 1.8 : 3;
    for (let charges = this.isAngry ? 2 : 1; charges > 0; charges--) yield* this.#charge(round);
    this.mood = 'dizzy';
    this.#dash = 0.8;
    yield 2.2;
  }

  * #charge(round) {
    this.mood = 'warn';
    this.facing = this.x > 0 ? -1 : 1;
    this.#goalX = this.x - this.facing * 0.7;
    this.#dash = 5;
    round.tell('boss-warn', { boss: this, attack: 'charge' });
    yield 0.95;
    this.mood = 'attack';
    this.#goalX = this.facing * 2.9;
    this.#dash = 7;
    round.tell('boss-attack', { boss: this, attack: 'charge' });
    yield 0.7;
  }
}
