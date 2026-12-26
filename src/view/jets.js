/** Draws every shot of water, and the two cannons it comes from. */
import { Copies, Program } from './gl/kit.js';
import { JET as FRAGMENT, JET_VERTEX } from './shaders/jet.js';
import { SIDES } from '../rules/water.js';
import { JET, TANK } from '../rules/tuning.js';
import { approach } from '../rules/maths.js';

const MOST = 14;
const LONG = 0.17;             // seconds the cannon keeps spraying; then the tail follows the head
const VISIBLE = 0.62;          // seconds until nothing is left to see
const BARREL = { x: TANK.nozzleX, y: 0.62 };

export class Jets {
  #program; #copies; #recoil = { left: 0, right: 0 }; #charge = { left: 0, right: 0 };

  constructor(gl) {
    this.#program = new Program(gl, JET_VERTEX, FRAGMENT);
    this.#copies = new Copies(gl, { rows: [4, 4], most: MOST });
  }

  step(seconds, { water, charge }) {
    for (const side of Object.keys(SIDES)) {
      const fresh = water.puffs.some(({ x, age, isBlast }) => age < 0.05 && Math.sign(x) === SIDES[side] && Math.abs(Math.abs(x) - TANK.nozzleX) < 0.01 && (this.#recoil[side] = isBlast ? 1.7 : 1));
      if (!fresh) this.#recoil[side] = approach(this.#recoil[side], 0, 13, seconds);
      this.#charge[side] = charge[side];
    }
  }

  draw(uniforms, { water }) {
    for (const { id, x, lean, power, width, age, isBlast } of water.puffs.slice(-MOST)) {
      const left = 1 - age / (VISIBLE * (isBlast ? 1.25 : 1));
      if (left <= 0) continue;
      const head = Math.min(TANK.top + 1, age * JET.front * 0.8 + 1.4, 1 + JET.reach * Math.sqrt(power) * 0.92);
      const tail = Math.max(0.5, (age - LONG * (isBlast ? 1.7 : 1)) * JET.front * 0.62);
      if (tail < head) this.#copies.add(x, lean, head, tail, (isBlast ? 0.46 : 0.5) * width, Math.min(isBlast ? 0.86 : 1, left * 1.7), isBlast ? 1 : 0, id % 13);
    }
    if (this.#copies.isEmpty) return;
    this.#program.use(uniforms);
    this.#copies.draw();
  }

  /** The cannons jump back when they fire, and tremble and glow while they are held back. */
  drawCannons(stamps, seconds, colors) {
    for (const [i, [side, sign]] of Object.entries(SIDES).entries()) {
      const charge = this.#charge[side];
      const back = this.#recoil[side];
      const shiver = charge * 0.07;
      const x = sign * BARREL.x + Math.sin(seconds * 83 + sign) * shiver;
      const y = BARREL.y - back * 0.34 - charge * 0.12 + Math.sin(seconds * 71) * shiver;
      stamps.add('cannon-barrel', x, y, { angle: sign * JET.lean, scaleX: 1 + back * 0.16 + charge * 0.14, scaleY: 1 - back * 0.13 - charge * 0.1, flash: charge * (0.3 + 0.3 * Math.sin(seconds * 34)), light: 0.5 });
      stamps.add('cannon-rim', x, y, { angle: sign * JET.lean, scaleX: 1 + back * 0.16 + charge * 0.14, scaleY: 1 - back * 0.13 - charge * 0.1, tint: colors[i], flash: charge * 0.5, light: 1 });
    }
  }
}
