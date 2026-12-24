/**
 * One ring in the water. Seen from the side it is two circles (where its tube is cut) on a stick, so a peg fits between them:
 * a ring really falls over a peg, or really bounces off its tip. While a ring rises it passes in front of the pegs.
 */
import { clamp } from './maths.js';
import { BODY, BUMPER, PEG, RING, TANK } from './tuning.js';
import { floorAt } from './water.js';

let nextId = 1;

export class Ring {
  id = nextId++;
  vx = 0; vy = 0;
  angle = 0; spin = 0;         // in the plane of the glass; 0 = flat
  lean = 0.45; leanSpin = 0;   // towards you; only for the eye
  depth = 0;                   // 0 = between the pegs, 1 = in front of them; only for the eye
  state = 'free';              // free, hooked, held (by a boss or a bubble) or gone
  peg = null; slot = 0;
  age = 0;
  #aiming = null; #touchedTip = false; #bumpRest = 0;

  constructor({ x, y, color, kind = 'plain' }) { Object.assign(this, { x, y, color, kind }); }

  get isFree() { return this.state === 'free'; }
  /** The peg this ring is about to fall on, if any. */
  get aiming() { return this.#aiming; }

  push(x, y) {
    this.vx += x;
    this.vy += y;
  }

  /** @param world { water, pegs, bumpers, assist, tell(event, data) } */
  step(seconds, world) {
    this.age += seconds;
    this.#bumpRest -= seconds;
    if (!this.isFree) return;
    this.#swim(seconds, world.water.flowAt(this.x, this.y));
    this.#aim(world.pegs);
    if (this.#aiming) this.#tryPeg(seconds, world);
    if (!this.isFree) return;
    this.#hitWalls(world.tell);
    for (const bumper of world.bumpers) this.bounceOff(bumper, world.tell);
  }

  #swim(seconds, flow) {
    const { drag, sink, righting, spinDrag, fastest } = BODY;
    const slipX = flow.x - this.vx;
    const slipY = flow.y - this.vy;
    this.vx = clamp(this.vx + slipX * drag * seconds, -fastest, fastest);
    this.vy = clamp(this.vy + (slipY * drag - sink) * seconds, -fastest, fastest);
    this.x += this.vx * seconds;
    this.y += this.vy * seconds;

    this.spin += (-righting * Math.sin(2 * this.angle) * 0.5 - this.spin * spinDrag - slipX * 0.5) * seconds;
    this.spin += (this.id % 2 ? 1 : -1) * Math.max(0, slipY - 6) * 0.9 * seconds; // a jet makes it tumble
    this.angle += this.spin * seconds;
    this.leanSpin += (-14 * Math.sin(this.lean - 0.45) - this.leanSpin * 1.9 + Math.max(0, slipY - 5) * 2.2) * seconds;
    this.lean += this.leanSpin * seconds;
    this.depth += ((this.#aiming ? 0 : 1) - this.depth) * Math.min(1, 9 * seconds);
  }

  #aim(pegs) {
    const near = (peg) => Math.abs(this.x - peg.x) < PEG.engageWidth && this.y > peg.tip - 0.02 && this.y < peg.tip + PEG.engageHeight;
    if (this.#aiming) {
      const lost = this.#aiming.isFull || Math.abs(this.x - this.#aiming.x) > PEG.engageWidth + 0.15 || this.y > this.#aiming.tip + PEG.engageHeight + 0.3;
      if (lost) this.#letGoOfPeg();
    }
    if (!this.#aiming && this.vy < 0.5) this.#aiming = pegs.find((peg) => !peg.isFull && near(peg)) ?? null;
  }

  #letGoOfPeg() {
    this.#aiming = null;
    this.#touchedTip = false;
  }

  #tryPeg(seconds, { assist, tell }) {
    const peg = this.#aiming;
    this.vx += ((peg.x - this.x) * PEG.assist * assist + (peg.vx - this.vx) * 0.8 * assist) * seconds;
    this.spin -= Math.sin(2 * this.angle) * BODY.righting * assist * seconds;
    for (const side of [-1, 1]) if (this.#touchPeg(side, peg)) {
      if (!this.#touchedTip) tell('tip', { ring: this, peg });
      this.#touchedTip = true;
    }
    if (this.y > peg.tip - 0.1) return;
    const along = (peg.x - this.x) * Math.cos(this.angle) + (peg.tip - this.y) * Math.sin(this.angle);
    if (Math.abs(along) < RING.radius && Math.abs(Math.cos(this.angle)) > 0.45) {
      tell('hook', { ring: this, peg });
      return;
    }
    if (this.#touchedTip) tell('near-miss', { ring: this, peg });
    this.#letGoOfPeg();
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

  #collide({ armX, armY, nx, ny, depth, wallX = 0, wallY = 0 }) {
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

  #hitWalls(tell) {
    const side = TANK.right - RING.reach;
    if (Math.abs(this.x) > side) {
      const hard = Math.abs(this.vx);
      this.x = Math.sign(this.x) * side;
      this.vx = -Math.sign(this.x) * hard * 0.55;
      if (hard > 4) tell('wall', { ring: this });
    }
    if (this.y > TANK.top - 0.5) {
      this.y = TANK.top - 0.5;
      this.vy = Math.min(this.vy, 0);
    }
    const floor = floorAt(this.x) + 0.2;
    if (this.y >= floor) return;
    this.y = floor;
    const slope = Math.sign(this.x) * Math.sign(Math.abs(this.x) - TANK.nozzleX) * TANK.slope;
    if (this.vy < -3.5) tell('floor', { ring: this });
    this.vy = Math.max(this.vy, -this.vy * 0.25);
    this.vx -= slope * 0.5;
    this.vx *= 0.97;
  }

  /** @returns whether it hit @param bumper { x, y, radius, kick } */
  bounceOff(bumper, tell = () => {}) {
    const dx = this.x - bumper.x;
    const dy = this.y - bumper.y;
    const distance = Math.hypot(dx, dy) || 0.001;
    const least = bumper.radius + RING.radius * 0.72;
    if (distance >= least || !this.isFree) return false;
    const nx = dx / distance;
    const ny = dy / distance;
    this.x = bumper.x + nx * least;
    this.y = bumper.y + ny * least;
    const inward = this.vx * nx + this.vy * ny;
    const kick = bumper.kick ?? BUMPER.kick;
    if (inward < kick) this.push(nx * (kick - inward), ny * (kick - inward));
    this.spin += nx * 5;
    this.leanSpin += 6;
    if (this.#bumpRest > 0) return false;
    this.#bumpRest = BUMPER.rest;
    tell('bump', { ring: this, bumper });
    return true;
  }

  hookOn(peg, slot) {
    Object.assign(this, { state: 'hooked', peg, slot });
    this.#letGoOfPeg();
  }

  /** A hooked ring slides down and wobbles to rest; it goes where its peg goes. */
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

  release(vx = 0, vy = 0) { Object.assign(this, { state: 'free', peg: null, vx, vy }); }
}
