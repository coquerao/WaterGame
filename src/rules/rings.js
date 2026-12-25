/**
 * A ring. Seen from the side it is two circles (where its tube is cut) on a stick, so a peg fits between them:
 * it really falls over a peg, or really bounces off its tip. While a ring rises it passes in front of the pegs.
 */
import { clamp } from './maths.js';
import { Swimmer } from './swimmer.js';
import { BODY, PEG, RING } from './tuning.js';

export class Ring extends Swimmer {
  lean = 0.45; leanSpin = 0;   // towards you; only for the eye

  constructor(options) { super({ toss: 'ring', ...options }); }

  get reach() { return RING.reach; }

  tumble(seconds, slipX, slipY) {
    this.spin += (-BODY.righting * Math.sin(2 * this.angle) * 0.5 - this.spin * BODY.spinDrag - slipX * 0.5) * seconds;
    this.spin += this.twist * Math.max(0, slipY - 6) * 0.9 * seconds; // a jet makes it tumble
    this.leanSpin += (-14 * Math.sin(this.lean - 0.45) - this.leanSpin * 1.9 + Math.max(0, slipY - 5) * 2.2) * seconds;
    this.lean += this.leanSpin * seconds;
  }

  aim(targets) {
    const near = (peg) => peg.takes === 'ring' && Math.abs(this.x - peg.x) < PEG.engageWidth && this.y > peg.tip - 0.02 && this.y < peg.tip + PEG.engageHeight;
    if (this.aiming) {
      const lost = this.aiming.isShut || Math.abs(this.x - this.aiming.x) > PEG.engageWidth + 0.15 || this.y > this.aiming.tip + PEG.engageHeight + 0.3;
      if (lost) this.#giveUp();
    }
    if (!this.aiming && this.vy < 0.5) this.aiming = targets.find((peg) => !peg.isShut && near(peg)) ?? null;
  }

  #giveUp() { Object.assign(this, { aiming: null, touched: false }); }

  fall(seconds, { assist, tell }) {
    const peg = this.aiming;
    this.vx += ((peg.x - this.x) * PEG.assist * assist + (peg.vx - this.vx) * 0.8 * assist) * seconds;
    this.spin -= Math.sin(2 * this.angle) * BODY.righting * assist * seconds;
    for (const side of [-1, 1]) if (this.#touchPeg(side, peg)) {
      if (!this.touched) tell('tip', { ring: this, peg });
      this.touched = true;
    }
    if (this.y > peg.tip - 0.1) return;
    const along = (peg.x - this.x) * Math.cos(this.angle) + (peg.tip - this.y) * Math.sin(this.angle);
    if (Math.abs(along) < RING.radius && Math.abs(Math.cos(this.angle)) > 0.45) {
      tell('hook', { ring: this, peg, isClean: !this.touched });
      return;
    }
    if (this.touched) tell('near-miss', { ring: this, peg });
    this.#giveUp();
  }

  /** One of the two tube circles against the peg, which is a capsule. */
  #touchPeg(side, peg) {
    const armX = Math.cos(this.angle) * RING.radius * side;
    const armY = Math.sin(this.angle) * RING.radius * side;
    const nearestY = clamp(this.y + armY, peg.base, peg.tip - PEG.thickness);
    const dx = this.x + armX - peg.x;
    const dy = this.y + armY - nearestY;
    const distance = Math.hypot(dx, dy) || 0.001;
    const depth = RING.tube + PEG.thickness - distance;
    if (depth <= 0) return false;
    this.#collide({ armX, armY, nx: dx / distance, ny: dy / distance, depth, wallX: peg.vx, wallY: peg.vy });
    return true;
  }

  #collide({ armX, armY, nx, ny, depth, wallX, wallY }) {
    this.x += nx * depth;
    this.y += ny * depth;
    const speed = (this.vx - this.spin * armY - wallX) * nx + (this.vy + this.spin * armX - wallY) * ny;
    if (speed >= 0) return;
    const lever = armX * ny - armY * nx;
    const impulse = (-(1 + BODY.bounce) * speed) / (1 / BODY.mass + (lever * lever) / BODY.inertia);
    this.vx += impulse * nx;
    this.vy += impulse * ny;
    this.spin = clamp(this.spin + (lever * impulse) / BODY.inertia, -9, 9);
  }

  bounceOff(bumper, tell) {
    const isHit = super.bounceOff(bumper, tell);
    if (isHit) this.leanSpin += 6;
    return isHit;
  }

  settle(seconds) {
    const goal = this.peg.base + 0.2 + this.slot * PEG.slot;
    this.vy = (this.vy - 26 * seconds) * Math.exp(-1.2 * seconds);
    this.y += this.vy * seconds;
    if (this.y < goal) {
      this.y = goal;
      this.vy = Math.abs(this.vy) > 1 ? -this.vy * 0.35 : 0;
    }
    const calm = Math.exp(-9 * seconds);
    this.x = this.peg.x + (this.x - this.peg.x) * calm;
    this.angle = Math.sin(this.angle) * Math.sign(Math.cos(this.angle) || 1) * calm;
    this.lean = 0.45 + (((this.lean - 0.45 + Math.PI) % (Math.PI * 2)) - Math.PI) * calm;
    this.depth *= calm;
  }
}
