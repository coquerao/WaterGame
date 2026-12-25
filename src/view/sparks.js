/** Everything small that flies: bubbles carried by the real water, sparks, stars, waves and confetti. */
import { Copies, Program } from './gl/kit.js';
import { SPARK, SPARK_KINDS, SPARK_VERTEX } from './shaders/sprites.js';
import { TANK } from '../rules/tuning.js';

const MOST = 520;
const between = (low, high) => low + Math.random() * (high - low); // only for the eye, so it need not be repeatable

export class Sparks {
  #copies; #program; #all = [];

  constructor(gl) {
    this.#program = new Program(gl, SPARK_VERTEX, SPARK);
    this.#copies = new Copies(gl, { rows: [4, 4, 4], most: MOST + 60 });
  }

  /** @param spark { kind, x, y, vx, vy, size, grow, color, alpha, life, fall, drag, swims, spin, stretch } */
  add(spark) {
    if (this.#all.length >= MOST) this.#all.shift();
    this.#all.push({ vx: 0, vy: 0, grow: 0, alpha: 1, life: 0.6, fall: 0, drag: 1.5, angle: 0, spin: 0, stretch: 1, age: 0, swims: false, ...spark });
  }

  burst({ x, y, count, color, kind = 'spark', speed = 7, size = 0.2, life = 0.6, fall = 0, spread = Math.PI * 2, aim = Math.PI / 2, ...more }) {
    for (let i = 0; i < count; i++) {
      const at = aim + between(-0.5, 0.5) * spread;
      const fast = speed * between(0.35, 1);
      const paint = Array.isArray(color[0]) ? color[i % color.length] : color;
      this.add({ kind, x, y, vx: Math.cos(at) * fast, vy: Math.sin(at) * fast, size: size * between(0.6, 1.3), life: life * between(0.6, 1.2), color: paint, fall, angle: at, spin: between(-8, 8), ...more });
    }
  }

  wave({ x, y, color, size = 0.4, grow = 9, life = 0.5, alpha = 0.6 }) { this.add({ kind: 'wave', x, y, color, size, grow, life, alpha, drag: 0 }); }

  bubble(x, y, { size = between(0.05, 0.16), vx = 0, vy = 0, life = between(1.2, 2.8), color = [0.85, 0.97, 1] } = {}) {
    this.add({ kind: 'bubble', x, y, vx, vy, size, life, color, swims: true, alpha: 0.9 });
  }

  step(seconds, water) {
    for (const spark of this.#all) {
      spark.age += seconds;
      if (spark.swims) {
        const flow = water.flowAt(spark.x, spark.y);
        const follow = Math.min(1, 7 * seconds);
        spark.vx += (flow.x * 0.75 + Math.sin(spark.age * 9 + spark.size * 90) * 0.5 - spark.vx) * follow;
        spark.vy += (flow.y * 0.75 + 1.6 + spark.size * 5 - spark.vy) * follow;
        if (spark.y > TANK.top - 0.15) spark.age = spark.life;
      } else {
        const slow = Math.exp(-spark.drag * seconds);
        spark.vx *= slow;
        spark.vy = spark.vy * slow - spark.fall * seconds;
      }
      spark.x += spark.vx * seconds;
      spark.y += spark.vy * seconds;
      spark.angle += spark.spin * seconds;
      spark.size += spark.grow * seconds;
    }
    this.#all = this.#all.filter(({ age, life }) => age < life);
  }

  /** One frame only, for things that are drawn anew all the time. */
  flash(kind, x, y, size, color, { alpha = 1, angle = 0, stretch = 1 } = {}) { this.#copies.add(x, y, size, angle, ...color, alpha, SPARK_KINDS[kind], 0, stretch, 0); }

  /** Only what was flashed until now: things behind the pegs. */
  drawFlashes(uniforms) {
    if (this.#copies.isEmpty) return;
    this.#program.use(uniforms);
    this.#copies.draw();
  }

  draw(uniforms) {
    for (const { kind, x, y, size, angle, color, alpha, age, life, stretch } of this.#all) {
      const left = 1 - age / life;
      const fade = kind === 'bubble' ? Math.min(1, left * 6) : Math.min(1, left * 1.8);
      this.#copies.add(x, y, kind === 'spark' || kind === 'star' ? size * (0.35 + 0.65 * left) : size, kind === 'bubble' || kind === 'wave' ? 0 : angle, ...color, alpha * fade, SPARK_KINDS[kind], 1 - left, stretch, 0);
    }
    this.drawFlashes(uniforms);
  }

  clear() { this.#all = []; }
}
