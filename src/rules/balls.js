/** Everything that is not a ring: ducklings, coins, socks, bananas... It falls into a cup between its two rims, or bounces off one of them. How it swims is written in SHAPES (tuning.js). */
import { clamp } from './maths.js';
import { Swimmer } from './swimmer.js';
import { BALL, CUP, PEG } from './tuning.js';

const HOPS = 0.45;              // how often a frog jumps by itself, per second

export class Ball extends Swimmer {
  get reach() { return BALL.radius + 0.08; }
  get girth() { return BALL.radius; }

  tumble(seconds, slipX, slipY) {
    const { upright, curve, hop } = this.shape;
    this.spin += (-this.angle * 5 * upright - this.spin * (curve ? 0.7 : 1.6) - slipX * 0.7) * seconds;
    if (curve) this.spin += this.twist * Math.max(0, slipY - 4) * 1.6 * seconds; // a jet makes it whirl
    if (hop && !this.aiming && Math.floor(this.age * HOPS) !== Math.floor((this.age - seconds) * HOPS)) this.push(this.twist * 2.4, 6.5);
  }

  aim(targets, world) {
    const near = (cup, more = 0) => Math.abs(this.x - cup.x) < cup.width + 0.55 + more && this.y > cup.tip - 0.25 && this.y < cup.tip + PEG.engageHeight + more;
    if (this.aiming && (this.aiming.isHidden || !near(this.aiming, 0.25))) Object.assign(this, { aiming: null, touched: false });
    if (!this.aiming && this.vy < 0.5) this.aiming = targets.find((cup) => cup.takes === this.toss && !cup.isShut && this.y > cup.tip && near(cup)) ?? null;
    if (!this.aiming) this.#knock(targets, world);
  }

  /** A lid that is shut for a moment is a lid: you bounce off it and may try again. (One that closes over your head waits for you.) */
  #knock(targets, { tell }) {
    if (this.vy > -0.5) return;
    const cup = targets.find(({ takes, isShut, isDone, x, tip, width }) => takes === this.toss && isShut && !isDone && Math.abs(this.x - x) < width + 0.3 && this.y < tip + BALL.radius && this.y > tip - 0.2);
    if (!cup) return;
    this.vy = 0;
    this.push(this.twist * 0.6, 4.6 + this.shape.bounce * 2);
    tell('knock', { ring: this, peg: cup });
  }

  fall(seconds, { assist, tell }) {
    const cup = this.aiming;
    this.vx += ((cup.x - this.x) * PEG.assist * 0.8 * assist + (cup.vx - this.vx) * 0.8 * assist) * seconds;
    for (const side of [-1, 1]) if (this.#touchRim(cup.x + side * cup.width, cup)) {
      if (!this.touched) tell('tip', { ring: this, peg: cup });
      this.touched = true;
    }
    if (this.y > cup.tip - 0.12) return;
    if (Math.abs(this.x - cup.x) < cup.width) tell('hook', { ring: this, peg: cup, isClean: !this.touched });
    else {
      if (this.touched) tell('near-miss', { ring: this, peg: cup });
      Object.assign(this, { aiming: null, touched: false });
    }
  }

  #touchRim(rimX, cup) {
    const dx = this.x - rimX;
    const dy = this.y - clamp(this.y, cup.base, cup.tip);
    const distance = Math.hypot(dx, dy) || 0.001;
    const depth = BALL.radius + CUP.rim - distance;
    if (depth <= 0) return false;
    const [nx, ny] = [dx / distance, dy / distance];
    this.x += nx * depth;
    this.y += ny * depth;
    const speed = (this.vx - cup.vx) * nx + (this.vy - cup.vy) * ny;
    if (speed < 0) this.push(-(1 + this.shape.bounce) * speed * nx, -(1 + this.shape.bounce) * speed * ny);
    this.spin -= nx * 3;
    return true;
  }

  /** Ducklings and pearls stay where you can see them; everything else disappears inside. */
  settle(seconds) {
    const calm = Math.exp(-9 * seconds);
    const { x, y } = this.peg.placeOf(this.slot);
    this.x = this.peg.x + x + (this.x - this.peg.x - x) * calm;
    this.y = this.peg.base + y + (this.y - this.peg.base - y) * Math.exp(-7 * seconds);
    this.angle *= calm;
    this.depth *= calm;
  }
}
