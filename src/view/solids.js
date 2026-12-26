/** Draws the 3D things: rings, pegs, pucks and bumpers. */
import { Copies, Program } from './gl/kit.js';
import { ballShape, pegShape, puckShape, torus } from './gl/shapes.js';
import { PEG, RING } from '../rules/tuning.js';
import { rainbow, ringColor } from './colors.js';
import { SOLID, SOLID_VERTEX } from './shaders/solids.js';

const FROST = [0.86, 0.95, 1];
const PRIZE = [1, 0.72, 0.12];         // the peg on a boss is gold: that is where it hurts
const DRY = 0.28;                       // how clear a peg is
const NO_STRETCH = 0;

export class Solids {
  #gl; #program; #rings; #pegs; #pucks; #balls;

  constructor(gl) {
    this.#gl = gl;
    this.#program = new Program(gl, SOLID_VERTEX, SOLID);
    const rows = [4, 4, 4];
    this.#rings = new Copies(gl, { shape: torus(RING.radius, RING.tube), rows, most: 90 });
    this.#pegs = new Copies(gl, { shape: pegShape(PEG.thickness), rows, most: 16 });
    this.#pucks = new Copies(gl, { shape: puckShape(), rows, most: 16 });
    this.#balls = new Copies(gl, { shape: ballShape(), rows, most: 40 });
  }

  draw(round, uniforms, { seconds, beat, lit = new Map() }) {
    for (const peg of round.targets) this.#addPeg(peg, seconds, lit.get(peg) ?? 0);
    for (const bumper of round.bumpers) this.#addBumper(bumper, round.seconds, beat);
    for (const ring of round.rings) this.#addRing(ring, round, seconds);
    const gl = this.#gl;
    gl.enable(gl.DEPTH_TEST);
    this.#program.use(uniforms);
    for (const copies of [this.#balls, this.#pucks, this.#rings, this.#pegs]) copies.draw(); // clear things last
    gl.disable(gl.DEPTH_TEST);
  }

  #addPeg(peg, seconds, lit) {
    if (peg.isHidden || peg.cup) return;
    const color = peg.color ? ringColor(peg.color) : peg.isBoss ? PRIZE : FROST;
    const pulse = peg.isMarked || peg.isBoss ? 0.25 + 0.25 * Math.sin(seconds * 7) : 0;
    const glow = lit * 0.9 + pulse;
    this.#pucks.add(peg.x, peg.base, 0, NO_STRETCH, 0, 0.32, 1, glow * 0.6, ...color, 0);
    this.#pegs.add(peg.x, peg.base + 0.04, 0, peg.height - PEG.thickness - 0.04, 0, 0, 1, glow, ...color.map((value) => 0.2 + value * 0.72), 1 - DRY);
  }

  #addBumper({ x, y, radius, hitAt = -9 }, seconds, beat) {
    const since = seconds - hitAt;
    const boing = Math.exp(-since * 5) * Math.cos(since * 34);
    const size = radius * (1 + 0.2 * boing + 0.03 * beat);
    const light = Math.exp(-since * 4);
    this.#balls.add(x, y, -0.4, NO_STRETCH, 0, 0.3, size, 0.12 + light * 0.9, 1, 0.32 + light * 0.3, 0.55, 0);
    this.#balls.add(x, y, 0.35, NO_STRETCH, 0, 0.3, size * 0.62, light, 0.93, 0.88, 0.8, 0);
    for (let i = 0; i < 6; i++) {
      const at = seconds * 0.8 + (i / 6) * Math.PI * 2;
      const isLit = Math.floor(seconds * 6) % 6 === i || light > 0.3;
      this.#balls.add(x + Math.cos(at) * size * 0.82, y + Math.sin(at) * size * 0.82, 0.55, NO_STRETCH, 0, 0, size * 0.11, isLit ? 1.1 : 0.05, 1, 0.85, 0.3, 0);
    }
  }

  #addRing(ring, round, seconds) {
    if (ring.state === 'gone' || ring.toss !== 'ring') return;
    const isGold = ring.kind === 'gold';
    const color = round.isRainbow && ring.isFree ? rainbow(seconds * 0.8 + ring.id * 0.17) : ringColor(ring.color);
    const newborn = Math.min(1, ring.age * 5);
    const size = newborn * (2 - newborn);
    const glow = (isGold ? 0.22 + 0.14 * Math.sin(seconds * 9 + ring.id) : 0) + Math.max(0, 0.5 - ring.age) * 0.8 + (ring.aiming ? 0.1 : 0);
    this.#rings.add(ring.x, ring.y, ring.depth * 1.1, NO_STRETCH, ring.angle, ring.lean, size, glow, ...color, 0);
  }
}
