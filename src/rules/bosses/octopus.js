/** Madame Octavia, the disco queen. Three arms rise from the floor with a peg on each; hook one and it faints. She squirts ink. */
import { Peg } from '../pegs.js';
import { approach, wave } from '../maths.js';
import { Boss } from './boss.js';

const ARMS = [-3.3, 0, 3.3];
const FAINT_SECONDS = 4.5;

export class Octopus extends Boss {
  arms = ARMS.map((x, i) => ({ x, reach: 0.3, goal: 0.6, faint: 0, phase: i / ARMS.length }));

  constructor(options) {
    super(options);
    this.y = 11.6;
    this.pegs = ARMS.map((x) => new Peg({ x, y: 2, holds: 1, isBoss: true }));
  }

  move(seconds) {
    this.x = wave(this.seconds, 7) * 1.1;
    this.y = 11.6 + wave(this.seconds, 2) * 0.3;
    this.angle = wave(this.seconds, 4) * 0.1;
    this.bodies = [{ x: this.x, y: this.y, radius: 1.5 }];
    this.arms.forEach((arm, i) => {
      arm.faint = Math.max(0, arm.faint - seconds);
      const dance = wave(this.seconds, this.isAngry ? 3 : 4.4, arm.phase);
      arm.reach = approach(arm.reach, arm.faint ? 0 : arm.goal, 3, seconds);
      const peg = this.pegs[i];
      peg.moveTo(arm.x + dance * 0.55 * arm.reach, 1.1 + arm.reach * 5.4 + dance * 0.5 * arm.reach, seconds);
      peg.isHidden = arm.faint > 0 || arm.reach < 0.3;
    });
  }

  /** The round tells her which peg was hooked. */
  lose(peg) { this.arms[this.pegs.indexOf(peg)].faint = FAINT_SECONDS; }

  * plan(round) {
    this.mood = 'calm';
    this.arms.forEach((arm) => { arm.goal = round.dice.between(0.55, 0.95); });
    yield this.isAngry ? 2 : 3;
    this.mood = 'warn';
    round.tell('boss-warn', { boss: this, attack: 'ink' });
    yield 0.8;
    this.mood = 'attack';
    for (let i = 0; i < (this.isAngry ? 5 : 3); i++) {
      round.addThing('ink', { x: this.x, y: this.y - 1, vx: round.dice.between(-4, 4), vy: round.dice.between(-6, -2) });
    }
    round.tell('boss-attack', { boss: this, attack: 'ink' });
    yield 1.4;
    this.mood = 'calm';
    yield 1.6;
    yield* this.#slap(round);
  }

  /** The whole tank leans to one side for a moment. */
  * #slap(round) {
    this.mood = 'warn';
    const side = round.dice.chance(0.5) ? 1 : -1;
    round.tell('boss-warn', { boss: this, attack: 'slap' });
    yield 0.7;
    this.mood = 'attack';
    round.tell('boss-attack', { boss: this, attack: 'slap', side });
    round.water.sway = side * 5;
    this.arms.forEach((arm) => { arm.goal = 0.35; });
    yield 1.2;
  }
}
