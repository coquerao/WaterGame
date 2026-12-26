/** Feelings of the camera: shaking, flashes, waves that bend the picture, and leaning in when it gets exciting. */
import { approach, clamp } from '../rules/maths.js';

const SHAKE_SECONDS = 0.55;
const FLASH_REST = 0.5;            // seconds between two flashes: never more than two a second
const WAVE_SECONDS = 1.4;
const KICK = 0.32;

export class Camera {
  hit = 0; flash = 0; zoom = 0;
  zoomAt = [0, 7.5];
  look = null;                     // { x, y, zoom }: a film director points the camera
  isCalm = false;                  // for people who get dizzy: no shaking, no flashes, no zoom
  #kick = [0, 0]; #kickSpeed = [0, 0]; #trauma = 0; #waves = []; #seconds = 0; #flashedAt = -9;

  /** @param strength 0..1 */
  jolt(strength) {
    this.#trauma = Math.min(1, this.#trauma + strength);
    this.hit = Math.max(this.hit, strength);
  }

  /** A push that springs back. @param x, y in hundredths of the screen */
  kick(x, y) {
    this.#kickSpeed[0] += x;
    this.#kickSpeed[1] += y;
  }

  blink(strength) {
    if (this.isCalm || this.#seconds - this.#flashedAt < FLASH_REST) return;
    this.#flashedAt = this.#seconds;
    this.flash = strength;
  }

  wave(x, y, strength = 1) { this.#waves.push({ x, y, strength, age: 0 }); }

  /** @param focus { x, y } or null @param drama 0..1 */
  step(seconds, focus, drama) {
    this.#seconds += seconds;
    this.#trauma = Math.max(0, this.#trauma - seconds / SHAKE_SECONDS);
    for (const i of [0, 1]) {
      this.#kickSpeed[i] += (-900 * this.#kick[i] - 26 * this.#kickSpeed[i]) * seconds;
      this.#kick[i] += this.#kickSpeed[i] * seconds;
    }
    this.hit = approach(this.hit, 0, 7, seconds);
    this.flash = approach(this.flash, 0, 9, seconds);
    const goal = this.look?.zoom ?? drama * 0.3;
    this.zoom = approach(this.zoom, this.isCalm ? 0 : goal, 6, seconds);
    const target = this.look ?? focus;
    if (target) this.zoomAt = [approach(this.zoomAt[0], target.x, 5, seconds), approach(this.zoomAt[1], clamp(target.y, 3, 12.5), 5, seconds)];
    for (const wave of this.#waves) wave.age += seconds;
    this.#waves = this.#waves.filter(({ age }) => age < WAVE_SECONDS);
  }

  get shake() {
    if (this.isCalm) return [0, 0];
    const strength = this.#trauma ** 2 * 0.02;
    const [x, y] = this.#kick.map((part) => part * KICK);
    return [x + Math.sin(this.#seconds * 57) * strength, y + Math.sin(this.#seconds * 71 + 2) * strength * 0.8];
  }

  /** @returns the newest waves for the shader: x, y, age, strength */
  shocks(count) {
    const list = new Float32Array(count * 4);
    this.#waves.slice(-count).forEach(({ x, y, age, strength }, i) => list.set([x, y, age, strength * (1 - age / WAVE_SECONDS) ** 2], i * 4));
    return list;
  }
}
