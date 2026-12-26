/** The water: puffs from the two bellows, the sway they leave behind, and whatever bosses do to it. */
import { clamp } from './maths.js';
import { BLAST, JET, TANK } from './tuning.js';

export const SIDES = { left: -1, right: 1 };
const FAINT = 0.02;
let nextPuff = 1;

export class Water {
  /** 0..1: how round each rubber button is. */
  bellows = { left: 1, right: 1 };
  sway = 0;
  tilt = 0;        // -1..1, from tilting the phone
  #puffs = [];
  #vortices = new Set();
  #currents = new Set();

  get puffs() { return this.#puffs; }
  get vortices() { return this.#vortices; }

  /** @returns how strong the puff was, 0..1 */
  pump(side) {
    const power = Math.max(JET.weakest, this.bellows[side]);
    this.bellows[side] = 0;
    this.addPuff({ x: SIDES[side] * TANK.nozzleX, lean: -SIDES[side] * JET.lean, power });
    this.sway = clamp(this.sway - SIDES[side] * power * JET.sway, -JET.mostSway, JET.mostSway);
    return power;
  }

  /** Everything that was held back, at once. @param charge 0..1 */
  blast(side, charge) {
    const power = 1 + (BLAST.power - 1) * charge;
    this.bellows[side] = 0;
    this.addPuff({ x: SIDES[side] * TANK.nozzleX, lean: -SIDES[side] * JET.lean, power, width: 1 + (BLAST.width - 1) * charge, isBlast: true });
    this.sway = clamp(this.sway - SIDES[side] * power * JET.sway, -JET.mostSway, JET.mostSway);
    return power;
  }

  /** The same water, to try something out without touching the real one. */
  copy() {
    const copy = new Water();
    Object.assign(copy, { sway: this.sway, tilt: this.tilt, bellows: { ...this.bellows } });
    copy.#puffs = this.#puffs.map((puff) => ({ ...puff }));
    copy.#vortices = this.#vortices;
    copy.#currents = this.#currents;
    return copy;
  }

  addPuff({ x, lean = 0, power, width = 1, isBlast = false }) { this.#puffs.push({ id: nextPuff++, x, lean, power, width, isBlast, age: 0 }); }

  /** The puff that pushes hardest at one place. @returns { puff, speed } */
  hitAt(x, y) {
    let best = { puff: null, speed: 0 };
    for (const puff of this.#puffs) {
      const speed = puffSpeed(puff, x, y);
      if (speed > best.speed) best = { puff, speed };
    }
    return best;
  }

  /** @param vortex { x, y, pull, turn, radius } which its owner may change while it lasts @returns a function that ends it */
  addVortex(vortex) {
    this.#vortices.add(vortex);
    return () => this.#vortices.delete(vortex);
  }

  /** @param current { x, y } speed everywhere */
  addCurrent(current) {
    this.#currents.add(current);
    return () => this.#currents.delete(current);
  }

  step(seconds) {
    for (const side of Object.keys(this.bellows)) this.bellows[side] = Math.min(1, this.bellows[side] + seconds / JET.refill);
    this.sway *= Math.exp(-seconds / JET.swaySeconds);
    for (const puff of this.#puffs) puff.age += seconds;
    this.#puffs = this.#puffs.filter((puff) => strengthOf(puff) > FAINT);
  }

  /** The speed of the water at one place. */
  flowAt(x, y) {
    const flow = { x: 0, y: 0 };
    for (const puff of this.#puffs) addPuffFlow(flow, puff, x, y);
    flow.x += (this.sway + this.tilt * 3.2) * Math.cos((x / (TANK.right + 0.6)) * (Math.PI / 2)) * clamp(y / 3);
    for (const { x: speedX, y: speedY } of this.#currents) {
      flow.x += speedX;
      flow.y += speedY;
    }
    for (const vortex of this.#vortices) addVortexFlow(flow, vortex, x, y);
    return flow;
  }
}

const strengthOf = ({ power, age }) => power * Math.exp(-age / JET.seconds);

function puffSpeed(puff, x, y) {
  const height = y - TANK.floor;
  if (height > puff.age * JET.front + 1.2) return 0; // not there yet
  const middle = puff.x + puff.lean * height;
  const width = (JET.width + JET.widening * height) * puff.width;
  const across = (x - middle) / width;
  const reach = JET.reach * Math.sqrt(puff.power);
  return JET.speed * strengthOf(puff) * Math.exp(-across * across) * clamp(1 - height / reach);
}

function addPuffFlow(flow, puff, x, y) {
  const speed = puffSpeed(puff, x, y);
  flow.y += speed;
  flow.x += speed * puff.lean;
}

function addVortexFlow(flow, { x: middleX, y: middleY, pull, turn, radius }, x, y) {
  const dx = middleX - x;
  const dy = middleY - y;
  const distance = Math.hypot(dx, dy) || 1;
  const near = Math.exp(-((distance / radius) ** 2));
  flow.x += ((dx * pull - dy * turn) / distance) * near;
  flow.y += ((dy * pull + dx * turn) / distance) * near;
}

/** The floor is a funnel: whatever sinks slides to one of the two nozzles. */
export const floorAt = (x) => TANK.floor + Math.abs(Math.abs(x) - TANK.nozzleX) * TANK.slope;
