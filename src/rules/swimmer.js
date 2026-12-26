/** Whatever you toss: it swims in the water, bounces off walls and bumpers, and can be held or let go. Rings and balls build on it. */
import { clamp } from './maths.js';
import { BODY, BUMPER, SHAPES, TANK } from './tuning.js';
import { floorAt } from './water.js';

let nextId = 1;

export class Swimmer {
  id = nextId++;
  vx = 0; vy = 0;
  angle = 0; spin = 0;
  depth = 1;                   // 0 = behind the rim or around the peg, 1 = in front of everything; only for the eye
  state = 'free';              // free, hooked, held (by a boss or a bubble) or gone
  peg = null; slot = 0;
  age = 0;
  /** The target this one is about to fall into, and whether it touched the edge on the way. */
  aiming = null; touched = false;
  #bumpRest = 0;

  /** @param toss what it is, see CUPS in rules/pegs.js @param twist 1 or -1: which way it likes to turn */
  constructor({ x, y, color, kind = 'plain', toss, twist = 1 }) {
    Object.assign(this, { x, y, color, kind, toss, twist });
    this.shape = { heavy: 1, bounce: BODY.bounce, curve: 0, flutter: 0, hop: 0, upright: 0, ...SHAPES[toss] };
  }

  get isFree() { return this.state === 'free'; }
  /** How far it reaches to the sides, and how round it is for bumpers. */
  get reach() { return 0.72; }
  get girth() { return 0.45; }

  push(x, y) {
    this.vx += x;
    this.vy += y;
  }

  /** @param world { water, targets, bumpers, table, assist, tell(event, data) } */
  step(seconds, world) {
    this.age += seconds;
    this.#bumpRest -= seconds;
    if (!this.isFree) return;
    const fromY = this.y;
    this.#swim(seconds, world.water.flowAt(this.x, this.y));
    this.aim(world.targets, world);
    if (this.aiming) this.fall(seconds, world);
    this.depth += ((this.aiming ? 0 : 1) - this.depth) * Math.min(1, 9 * seconds);
    if (!this.isFree) return;
    this.#hitWalls(world.tell);
    for (const bumper of world.bumpers) this.bounceOff(bumper, world.tell);
    world.table?.touch(this, fromY, world.tell);
  }

  #swim(seconds, flow) {
    const { drag, sink, fastest } = BODY;
    const { heavy, curve, flutter } = this.shape;
    const slipX = flow.x - this.vx;
    const slipY = flow.y - this.vy;
    const sideways = Math.cos(this.age * 4.2 + this.twist) * (this.vy < 0 ? flutter : 0) - this.spin * curve;
    this.vx = clamp(this.vx + (slipX * drag + sideways) * seconds, -fastest, fastest);
    this.vy = clamp(this.vy + ((slipY * drag) / Math.sqrt(heavy) - sink * heavy) * seconds, -fastest, fastest);
    this.x += this.vx * seconds;
    this.y += this.vy * seconds;
    this.tumble(seconds, slipX, slipY);
    this.angle += this.spin * seconds;
  }

  /** How it turns in the water: every shape has its own way. */
  tumble() {}
  /** Looks for a target below; `fall` tries to get in. */
  aim() {}
  fall() {}

  #hitWalls(tell) {
    const side = TANK.right - this.reach;
    if (Math.abs(this.x) > side) {
      const hard = Math.abs(this.vx);
      this.x = Math.sign(this.x) * side;
      this.vx = -Math.sign(this.x) * hard * (0.35 + this.shape.bounce * 0.48);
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
    const least = bumper.radius + this.girth;
    if (distance >= least || !this.isFree) return false;
    const nx = dx / distance;
    const ny = dy / distance;
    this.x = bumper.x + nx * least;
    this.y = bumper.y + ny * least;
    const inward = this.vx * nx + this.vy * ny;
    const kick = bumper.kick ?? BUMPER.kick;
    if (inward < kick) this.push(nx * (kick - inward), ny * (kick - inward));
    this.spin += nx * 5;
    if (this.#bumpRest > 0) return false;
    this.#bumpRest = BUMPER.rest;
    tell('bump', { ring: this, bumper });
    return true;
  }

  hookOn(peg, slot) {
    Object.assign(this, { state: 'hooked', peg, slot, aiming: null });
  }

  /** Slides to its place and stays there, wherever the target goes. */
  settle() {}

  release(vx = 0, vy = 0) { Object.assign(this, { state: 'free', peg: null, aiming: null, touched: false, vx, vy }); }
}

const PERSONAL_SPACE = 0.95;

/** Rings are slippery: they push each other away softly. */
export function keepApart(rings, seconds) {
  rings.forEach((a, i) => {
    for (const b of rings.slice(i + 1)) {
      const dx = b.x - a.x;
      const dy = (b.y - a.y) * 1.6;
      const distance = Math.hypot(dx, dy) || 0.01;
      if (distance >= PERSONAL_SPACE) continue;
      const push = (PERSONAL_SPACE - distance) * 30 * seconds;
      a.push((-dx / distance) * push, (-dy / distance) * push * 0.6);
      b.push((dx / distance) * push, (dy / distance) * push * 0.6);
    }
  });
}
